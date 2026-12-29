package middleware

import (
	"crypto/rand"
	"encoding/hex"
	"errors"
	"net/http"
	"os"
	"strings"
	"sync"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
)

const (
	// SessionCookieName is the HttpOnly cookie carrying the signed JWT session.
	SessionCookieName = "sevior_session"
	// SessionMaxAge is 7 days in seconds.
	SessionMaxAge = 7 * 24 * 3600
)

var (
	ephemeralSecretOnce sync.Once
	ephemeralSecret     []byte
)

// Claims defines the structured JWT payload injected into authenticated requests.
type Claims struct {
	UserID     string `json:"user_id"`
	AgencyID   string `json:"agency_id"`
	Role       string `json:"role"`
	AgencyName string `json:"agency_name,omitempty"`
	AgencySlug string `json:"agency_slug,omitempty"`
	jwt.RegisteredClaims
}

// GetJWTSecret returns the signing secret from JWT_SECRET or a process-local random fallback.
func GetJWTSecret() []byte {
	if secret := strings.TrimSpace(os.Getenv("JWT_SECRET")); secret != "" {
		return []byte(secret)
	}
	ephemeralSecretOnce.Do(func() {
		buf := make([]byte, 32)
		if _, err := rand.Read(buf); err != nil {
			panic("failed to generate ephemeral JWT secret: " + err.Error())
		}
		ephemeralSecret = []byte(hex.EncodeToString(buf))
	})
	return ephemeralSecret
}

// GenerateSessionToken creates a signed HS256 JWT containing user, role, and tenant claims.
func GenerateSessionToken(userID, agencyID, role, agencyName, agencySlug string, ttl time.Duration) (string, error) {
	if ttl <= 0 {
		ttl = time.Duration(SessionMaxAge) * time.Second
	}
	now := time.Now()
	claims := Claims{
		UserID:     userID,
		AgencyID:   agencyID,
		Role:       role,
		AgencyName: agencyName,
		AgencySlug: agencySlug,
		RegisteredClaims: jwt.RegisteredClaims{
			Subject:   userID,
			IssuedAt:  jwt.NewNumericDate(now),
			ExpiresAt: jwt.NewNumericDate(now.Add(ttl)),
		},
	}
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	return token.SignedString(GetJWTSecret())
}

// ParseAndValidateToken verifies signature, algorithm, and expiration of a JWT string.
func ParseAndValidateToken(tokenStr string) (*Claims, error) {
	if strings.TrimSpace(tokenStr) == "" {
		return nil, errors.New("empty token")
	}

	claims := &Claims{}
	token, err := jwt.ParseWithClaims(tokenStr, claims, func(t *jwt.Token) (interface{}, error) {
		if _, ok := t.Method.(*jwt.SigningMethodHMAC); !ok {
			return nil, errors.New("unexpected signing method")
		}
		return GetJWTSecret(), nil
	})
	if err != nil || !token.Valid {
		return nil, errors.New("invalid or expired token")
	}
	if strings.TrimSpace(claims.UserID) == "" || strings.TrimSpace(claims.Role) == "" {
		return nil, errors.New("missing required claims")
	}
	return claims, nil
}

// extractToken reads JWT from HttpOnly cookie sevior_session first, then Authorization: Bearer header.
func extractToken(c *gin.Context) string {
	if cookieToken, err := c.Cookie(SessionCookieName); err == nil && strings.TrimSpace(cookieToken) != "" {
		return strings.TrimSpace(cookieToken)
	}
	authHeader := c.GetHeader("Authorization")
	if strings.HasPrefix(authHeader, "Bearer ") {
		return strings.TrimSpace(strings.TrimPrefix(authHeader, "Bearer "))
	}
	return ""
}

// SetSessionCookie writes the persistent HttpOnly sevior_session cookie (7 days, SameSite=Lax).
func SetSessionCookie(c *gin.Context, token string) {
	secure := os.Getenv("GIN_MODE") == "release" || c.Request.TLS != nil || c.GetHeader("X-Forwarded-Proto") == "https"
	c.SetSameSite(http.SameSiteLaxMode)
	c.SetCookie(SessionCookieName, token, SessionMaxAge, "/", "", secure, true)
}

// ClearSessionCookie expires the sevior_session cookie immediately.
func ClearSessionCookie(c *gin.Context) {
	secure := os.Getenv("GIN_MODE") == "release" || c.Request.TLS != nil || c.GetHeader("X-Forwarded-Proto") == "https"
	c.SetSameSite(http.SameSiteLaxMode)
	c.SetCookie(SessionCookieName, "", -1, "/", "", secure, true)
}

// AuthMiddleware verifies JWT authentication from cookie or Bearer token and injects claims into context.
func AuthMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		tokenStr := extractToken(c)
		if tokenStr == "" {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{
				"success":    false,
				"message":    "Missing or invalid authentication token",
				"error_code": "UNAUTHORIZED",
			})
			return
		}

		claims, err := ParseAndValidateToken(tokenStr)
		if err != nil {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{
				"success":    false,
				"message":    "Expired or invalid authentication token",
				"error_code": "INVALID_TOKEN",
			})
			return
		}

		c.Set("user_id", claims.UserID)
		c.Set("agency_id", claims.AgencyID)
		c.Set("role", claims.Role)
		c.Set("agency_name", claims.AgencyName)
		c.Set("agency_slug", claims.AgencySlug)
		c.Next()
	}
}
