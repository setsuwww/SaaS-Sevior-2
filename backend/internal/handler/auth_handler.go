package handler

import (
	"crypto/rand"
	"encoding/hex"
	"errors"
	"net/http"
	"regexp"
	"strings"
	"time"

	"backend/internal/middleware"
	"backend/internal/model"

	"github.com/gin-gonic/gin"
	"golang.org/x/crypto/bcrypt"
	"gorm.io/gorm"
)

type AuthHandler struct {
	DB *gorm.DB
}

func NewAuthHandler(db *gorm.DB) *AuthHandler {
	return &AuthHandler{DB: db}
}

type registerRequest struct {
	FullName   string `json:"full_name" binding:"required,min=2,max=150"`
	Username   string `json:"username"`
	Email      string `json:"email" binding:"required,email,max=150"`
	Password   string `json:"password" binding:"required,min=6,max=128"`
	Role       string `json:"role"`
	AgencyID   string `json:"agency_id"`
	AgencyName string `json:"agency_name"`
	AgencySlug string `json:"agency_slug"`
}

type loginRequest struct {
	Email    string `json:"email" binding:"required,email"`
	Password string `json:"password" binding:"required"`
}

type authUserPayload struct {
	UserID         string  `json:"user_id"`
	AgencyID       string  `json:"agency_id"`
	Role           string  `json:"role"`
	AgencyName     string  `json:"agency_name"`
	AgencySlug     string  `json:"agency_slug"`
	FullName       string  `json:"full_name,omitempty"`
	Username       string  `json:"username,omitempty"`
	Email          string  `json:"email,omitempty"`
	AvatarURL      *string `json:"avatar_url,omitempty"`
	JobBadge       string  `json:"job_badge,omitempty"`
	GithubUsername *string `json:"github_username,omitempty"`
	ActivityScore  int     `json:"activity_score,omitempty"`
}

var nonSlugChars = regexp.MustCompile(`[^a-z0-9]+`)

func makeSlug(input string) string {
	s := strings.ToLower(strings.TrimSpace(input))
	s = nonSlugChars.ReplaceAllString(s, "-")
	s = strings.Trim(s, "-")
	if s == "" {
		buf := make([]byte, 4)
		_, _ = rand.Read(buf)
		return "agency-" + hex.EncodeToString(buf)
	}
	return s
}

func makeUsername(email string) string {
	base := strings.Split(email, "@")[0]
	base = makeSlug(base)
	buf := make([]byte, 2)
	_, _ = rand.Read(buf)
	return base + "-" + hex.EncodeToString(buf)
}

func (h *AuthHandler) Register(c *gin.Context) {
	var req registerRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"success":    false,
			"message":    "Invalid registration payload",
			"error_code": "VALIDATION_ERROR",
		})
		return
	}

	role := strings.TrimSpace(req.Role)
	if role == "" {
		role = middleware.RoleAgencyOwner
	}
	// Never allow public self-registration as admin.
	if role != middleware.RoleAgencyOwner && role != middleware.RoleClient && role != middleware.RoleDeveloper {
		c.JSON(http.StatusForbidden, gin.H{
			"success":    false,
			"message":    "Selected role cannot be registered via public endpoint",
			"error_code": "INVALID_ROLE",
		})
		return
	}

	email := strings.ToLower(strings.TrimSpace(req.Email))
	username := strings.TrimSpace(req.Username)
	if username == "" {
		username = makeUsername(email)
	}

	passwordHash, err := bcrypt.GenerateFromPassword([]byte(req.Password), bcrypt.DefaultCost)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"success":    false,
			"message":    "Failed to hash password",
			"error_code": "INTERNAL_ERROR",
		})
		return
	}

	var createdUser model.User
	var linkedAgency model.Agency

	err = h.DB.Transaction(func(tx *gorm.DB) error {
		var existingCount int64
		if err := tx.Model(&model.User{}).Where("email = ?", email).Count(&existingCount).Error; err != nil {
			return err
		}
		if existingCount > 0 {
			return errors.New("EMAIL_EXISTS")
		}

		if role == middleware.RoleAgencyOwner {
			agencyName := strings.TrimSpace(req.AgencyName)
			if agencyName == "" {
				return errors.New("AGENCY_NAME_REQUIRED")
			}
			agencySlug := strings.TrimSpace(req.AgencySlug)
			if agencySlug == "" {
				agencySlug = makeSlug(agencyName)
			} else {
				agencySlug = makeSlug(agencySlug)
			}

			var slugCount int64
			if err := tx.Model(&model.Agency{}).Where("slug = ?", agencySlug).Count(&slugCount).Error; err != nil {
				return err
			}
			if slugCount > 0 {
				buf := make([]byte, 2)
				_, _ = rand.Read(buf)
				agencySlug = agencySlug + "-" + hex.EncodeToString(buf)
			}

			linkedAgency = model.Agency{
				Name:             agencyName,
				Slug:             agencySlug,
				SubscriptionTier: "free",
			}
			if err := tx.Create(&linkedAgency).Error; err != nil {
				return err
			}
		} else {
			agencyID := strings.TrimSpace(req.AgencyID)
			if agencyID == "" {
				return errors.New("AGENCY_ID_REQUIRED")
			}
			if err := tx.Where("id = ?", agencyID).First(&linkedAgency).Error; err != nil {
				if errors.Is(err, gorm.ErrRecordNotFound) {
					return errors.New("AGENCY_NOT_FOUND")
				}
				return err
			}
		}

		agencyIDCopy := linkedAgency.ID
		createdUser = model.User{
			AgencyID:     &agencyIDCopy,
			FullName:     strings.TrimSpace(req.FullName),
			Username:     username,
			Email:        email,
			PasswordHash: string(passwordHash),
			Role:         role,
		}
		return tx.Create(&createdUser).Error
	})

	if err != nil {
		switch err.Error() {
		case "EMAIL_EXISTS":
			c.JSON(http.StatusConflict, gin.H{
				"success":    false,
				"message":    "Email is already registered",
				"error_code": "EMAIL_EXISTS",
			})
		case "AGENCY_NAME_REQUIRED", "AGENCY_ID_REQUIRED":
			c.JSON(http.StatusBadRequest, gin.H{
				"success":    false,
				"message":    "Agency information is required",
				"error_code": err.Error(),
			})
		case "AGENCY_NOT_FOUND":
			c.JSON(http.StatusNotFound, gin.H{
				"success":    false,
				"message":    "Selected agency was not found",
				"error_code": "AGENCY_NOT_FOUND",
			})
		default:
			c.JSON(http.StatusInternalServerError, gin.H{
				"success":    false,
				"message":    "Failed to register account",
				"error_code": "REGISTER_FAILED",
			})
		}
		return
	}

	token, err := middleware.GenerateSessionToken(
		createdUser.ID,
		linkedAgency.ID,
		createdUser.Role,
		linkedAgency.Name,
		linkedAgency.Slug,
		time.Duration(middleware.SessionMaxAge)*time.Second,
	)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"success":    false,
			"message":    "Failed to create session token",
			"error_code": "TOKEN_ERROR",
		})
		return
	}

	middleware.SetSessionCookie(c, token)
	c.JSON(http.StatusCreated, gin.H{
		"success": true,
		"message": "Registration successful",
		"data": authUserPayload{
			UserID:     createdUser.ID,
			AgencyID:   linkedAgency.ID,
			Role:       createdUser.Role,
			AgencyName: linkedAgency.Name,
			AgencySlug: linkedAgency.Slug,
			FullName:   createdUser.FullName,
			Username:   createdUser.Username,
			Email:      createdUser.Email,
		},
	})
}

func (h *AuthHandler) Login(c *gin.Context) {
	var req loginRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"success":    false,
			"message":    "Valid email and password are required",
			"error_code": "VALIDATION_ERROR",
		})
		return
	}

	email := strings.ToLower(strings.TrimSpace(req.Email))
	var user model.User
	if err := h.DB.Preload("Agency").Where("email = ?", email).First(&user).Error; err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{
			"success":    false,
			"message":    "Invalid email or password",
			"error_code": "INVALID_CREDENTIALS",
		})
		return
	}

	if err := bcrypt.CompareHashAndPassword([]byte(user.PasswordHash), []byte(req.Password)); err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{
			"success":    false,
			"message":    "Invalid email or password",
			"error_code": "INVALID_CREDENTIALS",
		})
		return
	}

	var agencyID, agencyName, agencySlug string
	if user.AgencyID != nil {
		agencyID = *user.AgencyID
	}
	if user.Agency != nil {
		agencyName = user.Agency.Name
		agencySlug = user.Agency.Slug
	}

	token, err := middleware.GenerateSessionToken(
		user.ID,
		agencyID,
		user.Role,
		agencyName,
		agencySlug,
		time.Duration(middleware.SessionMaxAge)*time.Second,
	)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"success":    false,
			"message":    "Failed to create session token",
			"error_code": "TOKEN_ERROR",
		})
		return
	}

	middleware.SetSessionCookie(c, token)
	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"message": "Login successful",
		"data": authUserPayload{
			UserID:     user.ID,
			AgencyID:   agencyID,
			Role:       user.Role,
			AgencyName: agencyName,
			AgencySlug: agencySlug,
			FullName:   user.FullName,
			Username:   user.Username,
			Email:      user.Email,
		},
	})
}

func (h *AuthHandler) Me(c *gin.Context) {
	payload := authUserPayload{
		UserID:     c.GetString("user_id"),
		AgencyID:   c.GetString("agency_id"),
		Role:       c.GetString("role"),
		AgencyName: c.GetString("agency_name"),
		AgencySlug: c.GetString("agency_slug"),
	}

	if h.DB != nil && payload.UserID != "" {
		var user model.User
		if err := h.DB.Preload("Agency").Where("id = ?", payload.UserID).First(&user).Error; err == nil {
			payload.FullName = user.FullName
			payload.Username = user.Username
			payload.Email = user.Email
			payload.AvatarURL = user.AvatarURL
			payload.JobBadge = user.JobBadge
			payload.GithubUsername = user.GithubUser
			payload.ActivityScore = user.ActivityScore
			if user.Agency != nil {
				payload.AgencyName = user.Agency.Name
				payload.AgencySlug = user.Agency.Slug
			}
		}
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"message": "Session is valid",
		"data":    payload,
	})
}

func (h *AuthHandler) Logout(c *gin.Context) {
	middleware.ClearSessionCookie(c)
	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"message": "Logged out successfully",
		"data":    nil,
	})
}
