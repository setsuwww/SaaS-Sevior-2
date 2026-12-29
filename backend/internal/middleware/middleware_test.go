package middleware

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"backend/internal/model"

	"github.com/gin-gonic/gin"
)

func setupTestRouter() *gin.Engine {
	gin.SetMode(gin.TestMode)
	r := gin.New()

	// Public directory exception: exposes ONLY id, name, slug.
	r.GET("/api/v1/public/agencies", func(c *gin.Context) {
		agencies := []model.PublicAgency{
			{ID: "agency-a-uuid", Name: "Agency A", Slug: "agency-a"},
			{ID: "agency-b-uuid", Name: "Agency B", Slug: "agency-b"},
		}
		c.JSON(http.StatusOK, gin.H{
			"success": true,
			"message": "Public agencies retrieved",
			"data":    agencies,
		})
	})

	protected := r.Group("/api/v1")
	protected.Use(AuthMiddleware(), TenantMiddleware())
	{
		owner := protected.Group("/owner")
		owner.Use(RequireRole(RoleAgencyOwner))
		owner.GET("/agencies/:agency_id/projects", func(c *gin.Context) {
			c.JSON(http.StatusOK, gin.H{
				"success":   true,
				"agency_id": GetAgencyID(c),
				"user_id":   c.GetString("user_id"),
				"role":      c.GetString("role"),
			})
		})
		owner.GET("/projects/:id", func(c *gin.Context) {
			// Simulated resource owned by Agency A
			resourceAgencyID := "agency-a-uuid"
			if c.Param("id") == "proj-b" {
				resourceAgencyID = "agency-b-uuid"
			}
			if !ValidateResourceAgency(c, resourceAgencyID) {
				return
			}
			c.JSON(http.StatusOK, gin.H{
				"success":    true,
				"project_id": c.Param("id"),
				"agency_id":  resourceAgencyID,
			})
		})
	}

	return r
}

func TestAuthMiddleware_CookieAndBearerAndFailures(t *testing.T) {
	t.Setenv("JWT_SECRET", "test-unit-secret-key-for-middleware-tests")
	router := setupTestRouter()

	validToken, err := GenerateSessionToken("user-1", "agency-a-uuid", RoleAgencyOwner, "Agency A", "agency-a", time.Hour)
	if err != nil {
		t.Fatalf("failed to generate valid token: %v", err)
	}
	expiredToken, err := GenerateSessionToken("user-1", "agency-a-uuid", RoleAgencyOwner, "Agency A", "agency-a", -time.Minute)
	if err != nil {
		t.Fatalf("failed to generate expired token: %v", err)
	}

	tests := []struct {
		name       string
		cookie     *http.Cookie
		authHeader string
		wantStatus int
	}{
		{
			name:       "valid token via HttpOnly sevior_session cookie",
			cookie:     &http.Cookie{Name: SessionCookieName, Value: validToken},
			wantStatus: http.StatusOK,
		},
		{
			name:       "valid token via Authorization Bearer header",
			authHeader: "Bearer " + validToken,
			wantStatus: http.StatusOK,
		},
		{
			name:       "missing token returns 401",
			wantStatus: http.StatusUnauthorized,
		},
		{
			name:       "expired cookie token returns 401",
			cookie:     &http.Cookie{Name: SessionCookieName, Value: expiredToken},
			wantStatus: http.StatusUnauthorized,
		},
		{
			name:       "expired bearer token returns 401",
			authHeader: "Bearer " + expiredToken,
			wantStatus: http.StatusUnauthorized,
		},
		{
			name:       "malformed token returns 401",
			authHeader: "Bearer not-a-valid-jwt",
			wantStatus: http.StatusUnauthorized,
		},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			req := httptest.NewRequest(http.MethodGet, "/api/v1/owner/projects/proj-a", nil)
			if tc.cookie != nil {
				req.AddCookie(tc.cookie)
			}
			if tc.authHeader != "" {
				req.Header.Set("Authorization", tc.authHeader)
			}
			rec := httptest.NewRecorder()
			router.ServeHTTP(rec, req)

			if rec.Code != tc.wantStatus {
				t.Errorf("expected status %d, got %d (body: %s)", tc.wantStatus, rec.Code, rec.Body.String())
			}
		})
	}
}

func TestRBACMiddleware_ClientBlockedFromOwnerRoute(t *testing.T) {
	t.Setenv("JWT_SECRET", "test-unit-secret-key-for-middleware-tests")
	router := setupTestRouter()

	clientToken, err := GenerateSessionToken("client-1", "agency-a-uuid", RoleClient, "Agency A", "agency-a", time.Hour)
	if err != nil {
		t.Fatalf("failed to generate client token: %v", err)
	}

	req := httptest.NewRequest(http.MethodGet, "/api/v1/owner/projects/proj-a", nil)
	req.AddCookie(&http.Cookie{Name: SessionCookieName, Value: clientToken})
	rec := httptest.NewRecorder()
	router.ServeHTTP(rec, req)

	if rec.Code != http.StatusForbidden {
		t.Fatalf("expected 403 Forbidden for client accessing /owner/*, got %d (body: %s)", rec.Code, rec.Body.String())
	}

	devToken, err := GenerateSessionToken("dev-1", "agency-a-uuid", RoleDeveloper, "Agency A", "agency-a", time.Hour)
	if err != nil {
		t.Fatalf("failed to generate developer token: %v", err)
	}
	devReq := httptest.NewRequest(http.MethodGet, "/api/v1/owner/projects/proj-a", nil)
	devReq.Header.Set("Authorization", "Bearer "+devToken)
	devRec := httptest.NewRecorder()
	router.ServeHTTP(devRec, devReq)

	if devRec.Code != http.StatusForbidden {
		t.Fatalf("expected 403 Forbidden for developer accessing /owner/*, got %d", devRec.Code)
	}
}

func TestTenantIsolation_BlocksCrossAgencyAccess(t *testing.T) {
	t.Setenv("JWT_SECRET", "test-unit-secret-key-for-middleware-tests")
	router := setupTestRouter()

	agencyAToken, err := GenerateSessionToken("owner-a", "agency-a-uuid", RoleAgencyOwner, "Agency A", "agency-a", time.Hour)
	if err != nil {
		t.Fatalf("failed to generate Agency A token: %v", err)
	}

	// 1. Cross-tenant route param mismatch -> 403
	reqParam := httptest.NewRequest(http.MethodGet, "/api/v1/owner/agencies/agency-b-uuid/projects", nil)
	reqParam.AddCookie(&http.Cookie{Name: SessionCookieName, Value: agencyAToken})
	recParam := httptest.NewRecorder()
	router.ServeHTTP(recParam, reqParam)
	if recParam.Code != http.StatusForbidden {
		t.Fatalf("expected 403 for cross-agency path param, got %d", recParam.Code)
	}

	// 2. Cross-tenant query param mismatch -> 403
	reqQuery := httptest.NewRequest(http.MethodGet, "/api/v1/owner/projects/proj-a?agency_id=agency-b-uuid", nil)
	reqQuery.AddCookie(&http.Cookie{Name: SessionCookieName, Value: agencyAToken})
	recQuery := httptest.NewRecorder()
	router.ServeHTTP(recQuery, reqQuery)
	if recQuery.Code != http.StatusForbidden {
		t.Fatalf("expected 403 for cross-agency query param, got %d", recQuery.Code)
	}

	// 3. Cross-tenant resource ownership check -> 403
	reqResource := httptest.NewRequest(http.MethodGet, "/api/v1/owner/projects/proj-b", nil)
	reqResource.AddCookie(&http.Cookie{Name: SessionCookieName, Value: agencyAToken})
	recResource := httptest.NewRecorder()
	router.ServeHTTP(recResource, reqResource)
	if recResource.Code != http.StatusForbidden {
		t.Fatalf("expected 403 for Agency A accessing Agency B resource, got %d", recResource.Code)
	}

	// 4. Same-tenant access succeeds -> 200
	reqOwn := httptest.NewRequest(http.MethodGet, "/api/v1/owner/projects/proj-a", nil)
	reqOwn.AddCookie(&http.Cookie{Name: SessionCookieName, Value: agencyAToken})
	recOwn := httptest.NewRecorder()
	router.ServeHTTP(recOwn, reqOwn)
	if recOwn.Code != http.StatusOK {
		t.Fatalf("expected 200 for same-agency access, got %d", recOwn.Code)
	}
}

func TestPublicAgenciesDirectory_ExposesOnlyPublicStorefrontFields(t *testing.T) {
	router := setupTestRouter()

	req := httptest.NewRequest(http.MethodGet, "/api/v1/public/agencies", nil)
	rec := httptest.NewRecorder()
	router.ServeHTTP(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("expected 200 OK for public agencies directory, got %d", rec.Code)
	}

	var payload struct {
		Success bool                     `json:"success"`
		Data    []map[string]interface{} `json:"data"`
	}
	if err := json.Unmarshal(rec.Body.Bytes(), &payload); err != nil {
		t.Fatalf("failed to parse JSON response: %v", err)
	}
	if !payload.Success || len(payload.Data) != 2 {
		t.Fatalf("unexpected response payload: %s", rec.Body.String())
	}

	allowedKeys := map[string]bool{
		"id":             true,
		"name":           true,
		"slug":           true,
		"logo_url":       true,
		"banner_url":     true,
		"phone":          true,
		"email":          true,
		"portfolio_url":  true,
		"description":    true,
		"average_rating": true,
		"total_reviews":  true,
	}
	forbiddenKeys := []string{"subscription_tier", "password_hash", "developers", "projects", "comments", "invoices"}
	for _, item := range payload.Data {
		for k := range item {
			if !allowedKeys[k] {
				t.Errorf("unexpected leaked field %q in public agencies response", k)
			}
		}
		for _, fk := range forbiddenKeys {
			if _, leaked := item[fk]; leaked {
				t.Errorf("forbidden internal field %q leaked in public agencies response", fk)
			}
		}
	}
}
