package tests

import (
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync"
	"testing"
	"time"

	"backend/internal/handler"
	"backend/internal/middleware"
	"backend/internal/model"

	"github.com/gin-gonic/gin"
	"golang.org/x/crypto/bcrypt"
	"gorm.io/gorm"
)

type inMemorySettingsRepo struct {
	mu       sync.RWMutex
	users    map[string]model.User
	agencies map[string]model.Agency
}

func newInMemorySettingsRepo() *inMemorySettingsRepo {
	return &inMemorySettingsRepo{
		users:    make(map[string]model.User),
		agencies: make(map[string]model.Agency),
	}
}

func (r *inMemorySettingsRepo) FindUserByID(id string) (*model.User, error) {
	r.mu.RLock()
	defer r.mu.RUnlock()
	u, ok := r.users[id]
	if !ok {
		return nil, gorm.ErrRecordNotFound
	}
	copyUser := u
	if u.AgencyID != nil {
		if a, exists := r.agencies[*u.AgencyID]; exists {
			copyAgency := a
			copyUser.Agency = &copyAgency
		}
	}
	return &copyUser, nil
}

func (r *inMemorySettingsRepo) IsUsernameTaken(username, excludeUserID string) (bool, error) {
	r.mu.RLock()
	defer r.mu.RUnlock()
	for id, u := range r.users {
		if id != excludeUserID && strings.EqualFold(u.Username, username) {
			return true, nil
		}
	}
	return false, nil
}

func (r *inMemorySettingsRepo) UpdateUserFields(id string, updates map[string]interface{}) error {
	r.mu.Lock()
	defer r.mu.Unlock()
	u, ok := r.users[id]
	if !ok {
		return gorm.ErrRecordNotFound
	}
	if v, exists := updates["full_name"].(string); exists {
		u.FullName = v
	}
	if v, exists := updates["username"].(string); exists {
		u.Username = v
	}
	if v, exists := updates["password_hash"].(string); exists {
		u.PasswordHash = v
	}
	if v, exists := updates["job_badge"].(string); exists {
		u.JobBadge = v
	}
	if v, exists := updates["avatar_url"]; exists {
		if v == nil {
			u.AvatarURL = nil
		} else if s, ok := v.(string); ok {
			u.AvatarURL = strPtr(s)
		}
	}
	if v, exists := updates["github_username"]; exists {
		if v == nil {
			u.GithubUser = nil
		} else if s, ok := v.(string); ok {
			u.GithubUser = strPtr(s)
		}
	}
	r.users[id] = u
	return nil
}

func (r *inMemorySettingsRepo) FindAgencyByID(id string) (*model.Agency, error) {
	r.mu.RLock()
	defer r.mu.RUnlock()
	a, ok := r.agencies[id]
	if !ok {
		return nil, gorm.ErrRecordNotFound
	}
	copyAgency := a
	return &copyAgency, nil
}

func (r *inMemorySettingsRepo) UpdateAgencyFields(id string, updates map[string]interface{}) error {
	r.mu.Lock()
	defer r.mu.Unlock()
	a, ok := r.agencies[id]
	if !ok {
		return gorm.ErrRecordNotFound
	}
	if v, exists := updates["name"].(string); exists {
		a.Name = v
	}
	if v, exists := updates["description"]; exists {
		if p, ok := v.(*string); ok {
			a.Description = p
		}
	}
	if v, exists := updates["phone"]; exists {
		if p, ok := v.(*string); ok {
			a.Phone = p
		}
	}
	if v, exists := updates["email"]; exists {
		if p, ok := v.(*string); ok {
			a.Email = p
		}
	}
	if v, exists := updates["portfolio_url"]; exists {
		if p, ok := v.(*string); ok {
			a.PortfolioURL = p
		}
	}
	if v, exists := updates["logo_url"]; exists {
		if p, ok := v.(*string); ok {
			a.LogoURL = p
		}
	}
	if v, exists := updates["banner_url"]; exists {
		if p, ok := v.(*string); ok {
			a.BannerURL = p
		}
	}
	r.agencies[id] = a
	return nil
}

func setupSettingsTestRouter(t *testing.T) (*gin.Engine, *inMemorySettingsRepo, model.Agency, model.Agency, model.User, model.User, model.User) {
	t.Helper()
	t.Setenv("JWT_SECRET", "test-secret-settings-suite")
	gin.SetMode(gin.TestMode)

	hash, err := bcrypt.GenerateFromPassword([]byte("Password123!"), bcrypt.MinCost)
	if err != nil {
		t.Fatalf("failed to hash password: %v", err)
	}

	repo := newInMemorySettingsRepo()
	agency1 := model.Agency{
		ID:               "agency-1",
		Name:             "Nusantara Digital Studio",
		Slug:             "nusantara-digital",
		SubscriptionTier: "pro",
	}
	agency2 := model.Agency{
		ID:               "agency-2",
		Name:             "Garuda Creative Labs",
		Slug:             "garuda-creative",
		SubscriptionTier: "enterprise",
	}
	repo.agencies[agency1.ID] = agency1
	repo.agencies[agency2.ID] = agency2

	a1 := agency1.ID
	owner := model.User{
		ID:           "owner-1",
		AgencyID:     &a1,
		FullName:     "Owner Nusantara",
		Username:     "owner_nusantara",
		Email:        "owner1@nusantara.dev",
		PasswordHash: string(hash),
		Role:         middleware.RoleAgencyOwner,
	}
	dev := model.User{
		ID:           "dev-1",
		AgencyID:     &a1,
		FullName:     "Developer Satu",
		Username:     "dev_satu",
		Email:        "dev1@nusantara.dev",
		PasswordHash: string(hash),
		Role:         middleware.RoleDeveloper,
		JobBadge:     "Web Development",
	}
	admin := model.User{
		ID:           "admin-1",
		AgencyID:     nil,
		FullName:     "Sevior Admin",
		Username:     "sevior_admin",
		Email:        "admin@sevior.dev",
		PasswordHash: string(hash),
		Role:         middleware.Admin,
	}
	for _, u := range []model.User{owner, dev, admin} {
		repo.users[u.ID] = u
	}

	settingsHandler := handler.NewSettingsHandlerWithRepo(repo)
	r := gin.New()
	v1 := r.Group("/api/v1")
	{
		usersMe := v1.Group("/users/me")
		usersMe.Use(middleware.AuthAndTenantMiddleware())
		{
			usersMe.PATCH("/profile", settingsHandler.UpdateMyProfile)
			usersMe.PATCH("/password", settingsHandler.UpdateMyPassword)
		}
		ownerSettings := v1.Group("/owner/agency-settings")
		ownerSettings.Use(middleware.AuthAndTenantMiddleware(), middleware.RequireRole(middleware.RoleAgencyOwner))
		{
			ownerSettings.GET("", settingsHandler.GetOwnerAgencySettings)
			ownerSettings.PATCH("", settingsHandler.UpdateOwnerAgencySettings)
		}
	}

	return r, repo, agency1, agency2, owner, dev, admin
}

func makeSettingsTestCookie(t *testing.T, u model.User, agencyName, agencySlug string) *http.Cookie {
	t.Helper()
	agencyID := ""
	if u.AgencyID != nil {
		agencyID = *u.AgencyID
	}
	tok, err := middleware.GenerateSessionToken(u.ID, agencyID, u.Role, agencyName, agencySlug, time.Hour)
	if err != nil {
		t.Fatalf("generate token: %v", err)
	}
	return &http.Cookie{Name: middleware.SessionCookieName, Value: tok}
}

func TestSettingsDeveloperProfileAndJobBadgeUpdate(t *testing.T) {
	r, repo, a1, _, _, dev, _ := setupSettingsTestRouter(t)
	cookie := makeSettingsTestCookie(t, dev, a1.Name, a1.Slug)

	payload := map[string]string{
		"full_name":       "Developer Lead Updated",
		"username":        "dev_lead_updated",
		"github_username": "@setsuwww",
		"job_badge":       "Software Engineering",
		"avatar_url":      "https://avatars.githubusercontent.com/u/1",
	}
	body, _ := json.Marshal(payload)
	req := httptest.NewRequest(http.MethodPatch, "/api/v1/users/me/profile", bytes.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	req.AddCookie(cookie)

	w := httptest.NewRecorder()
	r.ServeHTTP(w, req)

	if w.Code != http.StatusOK {
		t.Fatalf("expected 200, got %d: %s", w.Code, w.Body.String())
	}

	refreshed, err := repo.FindUserByID(dev.ID)
	if err != nil {
		t.Fatalf("reload dev: %v", err)
	}
	if refreshed.JobBadge != "Software Engineering" {
		t.Fatalf("expected job_badge Software Engineering, got %s", refreshed.JobBadge)
	}
	if refreshed.GithubUser == nil || *refreshed.GithubUser != "setsuwww" {
		t.Fatalf("expected github_username setsuwww, got %v", refreshed.GithubUser)
	}
}

func TestSettingsPasswordValidation(t *testing.T) {
	r, repo, a1, _, _, dev, _ := setupSettingsTestRouter(t)
	cookie := makeSettingsTestCookie(t, dev, a1.Name, a1.Slug)

	badBody, _ := json.Marshal(map[string]string{
		"current_password": "WrongPassword!",
		"new_password":     "NewStrongPassword123!",
		"confirm_password": "NewStrongPassword123!",
	})
	req1 := httptest.NewRequest(http.MethodPatch, "/api/v1/users/me/password", bytes.NewReader(badBody))
	req1.Header.Set("Content-Type", "application/json")
	req1.AddCookie(cookie)
	w1 := httptest.NewRecorder()
	r.ServeHTTP(w1, req1)
	if w1.Code != http.StatusBadRequest {
		t.Fatalf("expected 400 for wrong current_password, got %d: %s", w1.Code, w1.Body.String())
	}

	goodBody, _ := json.Marshal(map[string]string{
		"current_password": "Password123!",
		"new_password":     "NewStrongPassword123!",
		"confirm_password": "NewStrongPassword123!",
	})
	req2 := httptest.NewRequest(http.MethodPatch, "/api/v1/users/me/password", bytes.NewReader(goodBody))
	req2.Header.Set("Content-Type", "application/json")
	req2.AddCookie(cookie)
	w2 := httptest.NewRecorder()
	r.ServeHTTP(w2, req2)
	if w2.Code != http.StatusOK {
		t.Fatalf("expected 200 for valid password update, got %d: %s", w2.Code, w2.Body.String())
	}

	refreshed, _ := repo.FindUserByID(dev.ID)
	if err := bcrypt.CompareHashAndPassword([]byte(refreshed.PasswordHash), []byte("NewStrongPassword123!")); err != nil {
		t.Fatalf("new password hash did not match: %v", err)
	}
}

func TestSettingsOwnerAgencyRBACAndIsolation(t *testing.T) {
	r, repo, a1, a2, owner, dev, admin := setupSettingsTestRouter(t)

	devCookie := makeSettingsTestCookie(t, dev, a1.Name, a1.Slug)
	body, _ := json.Marshal(map[string]string{"name": "Tampered Studio"})
	reqDev := httptest.NewRequest(http.MethodPatch, "/api/v1/owner/agency-settings", bytes.NewReader(body))
	reqDev.Header.Set("Content-Type", "application/json")
	reqDev.AddCookie(devCookie)
	wDev := httptest.NewRecorder()
	r.ServeHTTP(wDev, reqDev)
	if wDev.Code != http.StatusForbidden {
		t.Fatalf("expected 403 for developer, got %d", wDev.Code)
	}

	ownerCookie := makeSettingsTestCookie(t, owner, a1.Name, a1.Slug)
	updatePayload, _ := json.Marshal(map[string]string{
		"name":          "Nusantara Digital Pro",
		"description":   "Updated public showcase description.",
		"phone":         "+62 812 0000 1111",
		"email":         "hello@nusantara.dev",
		"portfolio_url": "https://nusantara.dev",
	})
	reqSpoof := httptest.NewRequest(http.MethodPatch, "/api/v1/owner/agency-settings", bytes.NewReader(updatePayload))
	reqSpoof.Header.Set("Content-Type", "application/json")
	reqSpoof.Header.Set("X-Agency-ID", a2.ID)
	reqSpoof.AddCookie(ownerCookie)
	wSpoof := httptest.NewRecorder()
	r.ServeHTTP(wSpoof, reqSpoof)
	if wSpoof.Code != http.StatusForbidden {
		t.Fatalf("expected 403 for cross-tenant X-Agency-ID header, got %d", wSpoof.Code)
	}

	reqValid := httptest.NewRequest(http.MethodPatch, "/api/v1/owner/agency-settings", bytes.NewReader(updatePayload))
	reqValid.Header.Set("Content-Type", "application/json")
	reqValid.AddCookie(ownerCookie)
	wValid := httptest.NewRecorder()
	r.ServeHTTP(wValid, reqValid)
	if wValid.Code != http.StatusOK {
		t.Fatalf("expected 200 for owner agency update, got %d: %s", wValid.Code, wValid.Body.String())
	}

	refreshedA1, _ := repo.FindAgencyByID(a1.ID)
	refreshedA2, _ := repo.FindAgencyByID(a2.ID)
	if refreshedA1.Name != "Nusantara Digital Pro" {
		t.Fatalf("expected agency1 updated name, got %s", refreshedA1.Name)
	}
	if refreshedA2.Name != "Garuda Creative Labs" {
		t.Fatalf("agency2 should be untouched, got %s", refreshedA2.Name)
	}

	adminCookie := makeSettingsTestCookie(t, admin, "", "")
	adminBody, _ := json.Marshal(map[string]string{
		"full_name": "Sevior Platform Admin",
		"username":  "sevior_admin",
	})
	reqAdmin := httptest.NewRequest(http.MethodPatch, "/api/v1/users/me/profile", bytes.NewReader(adminBody))
	reqAdmin.Header.Set("Content-Type", "application/json")
	reqAdmin.AddCookie(adminCookie)
	wAdmin := httptest.NewRecorder()
	r.ServeHTTP(wAdmin, reqAdmin)
	if wAdmin.Code != http.StatusOK {
		t.Fatalf("expected 200 for admin profile update, got %d: %s", wAdmin.Code, wAdmin.Body.String())
	}
}
