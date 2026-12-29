package tests

import (
	"bytes"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"sort"
	"strings"
	"sync"
	"testing"
	"time"

	"backend/internal/handler"
	"backend/internal/middleware"
	"backend/internal/model"
	"backend/internal/repository"
	"backend/internal/service"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

func strPtr(s string) *string {
	v := s
	return &v
}

// inMemoryDeveloperRepo mirrors GormDeveloperRepository semantics with strict agency_id isolation.
type inMemoryDeveloperRepo struct {
	mu     sync.RWMutex
	nextID int
	users  map[string]model.User
}

func newInMemoryDeveloperRepo() *inMemoryDeveloperRepo {
	return &inMemoryDeveloperRepo{
		nextID: 1,
		users:  make(map[string]model.User),
	}
}

func (r *inMemoryDeveloperRepo) seed(user model.User) model.User {
	r.mu.Lock()
	defer r.mu.Unlock()
	if user.ID == "" {
		user.ID = fmt.Sprintf("dev-uuid-%d", r.nextID)
		r.nextID++
	}
	r.users[user.ID] = user
	return user
}

func (r *inMemoryDeveloperRepo) List(params repository.DeveloperListParams) ([]model.User, int64, error) {
	r.mu.RLock()
	defer r.mu.RUnlock()

	search := strings.ToLower(strings.TrimSpace(params.Search))
	badge := strings.TrimSpace(params.JobBadge)

	filtered := make([]model.User, 0)
	for _, u := range r.users {
		if u.Role != middleware.RoleDeveloper || u.AgencyID == nil || *u.AgencyID != params.AgencyID {
			continue
		}
		if badge != "" && !strings.EqualFold(badge, "all") && u.JobBadge != badge {
			continue
		}
		if search != "" {
			gh := ""
			if u.GithubUser != nil {
				gh = *u.GithubUser
			}
			haystack := strings.ToLower(u.FullName + " " + u.Username + " " + u.Email + " " + gh)
			if !strings.Contains(haystack, search) {
				continue
			}
		}
		filtered = append(filtered, u)
	}

	asc := strings.EqualFold(params.Order, "asc")
	sort.Slice(filtered, func(i, j int) bool {
		var less bool
		switch strings.ToLower(strings.TrimSpace(params.SortBy)) {
		case "full_name":
			less = strings.ToLower(filtered[i].FullName) < strings.ToLower(filtered[j].FullName)
		case "activity_score":
			less = filtered[i].ActivityScore < filtered[j].ActivityScore
		default:
			less = filtered[i].CreatedAt.Before(filtered[j].CreatedAt)
		}
		if asc {
			return less
		}
		return !less
	})

	total := int64(len(filtered))
	page := params.Page
	if page < 1 {
		page = 1
	}
	limit := params.Limit
	if limit < 1 {
		limit = 10
	}
	start := (page - 1) * limit
	if start >= len(filtered) {
		return []model.User{}, total, nil
	}
	end := start + limit
	if end > len(filtered) {
		end = len(filtered)
	}
	return filtered[start:end], total, nil
}

func (r *inMemoryDeveloperRepo) FindByID(agencyID, id string) (*model.User, error) {
	r.mu.RLock()
	defer r.mu.RUnlock()

	u, ok := r.users[id]
	if !ok || u.Role != middleware.RoleDeveloper || u.AgencyID == nil || *u.AgencyID != agencyID {
		return nil, gorm.ErrRecordNotFound
	}
	copyUser := u
	return &copyUser, nil
}

func (r *inMemoryDeveloperRepo) Create(dev *model.User) error {
	r.mu.Lock()
	defer r.mu.Unlock()

	if dev.ID == "" {
		dev.ID = fmt.Sprintf("dev-uuid-%d", r.nextID)
		r.nextID++
	}
	r.users[dev.ID] = *dev
	return nil
}

func (r *inMemoryDeveloperRepo) Update(agencyID string, dev *model.User) error {
	r.mu.Lock()
	defer r.mu.Unlock()

	existing, ok := r.users[dev.ID]
	if !ok || existing.Role != middleware.RoleDeveloper || existing.AgencyID == nil || *existing.AgencyID != agencyID {
		return gorm.ErrRecordNotFound
	}
	r.users[dev.ID] = *dev
	return nil
}

func (r *inMemoryDeveloperRepo) Delete(agencyID, id string) error {
	r.mu.Lock()
	defer r.mu.Unlock()

	existing, ok := r.users[id]
	if !ok || existing.Role != middleware.RoleDeveloper || existing.AgencyID == nil || *existing.AgencyID != agencyID {
		return gorm.ErrRecordNotFound
	}
	delete(r.users, id)
	return nil
}

func (r *inMemoryDeveloperRepo) ExistsByEmail(email, excludeID string) (bool, error) {
	r.mu.RLock()
	defer r.mu.RUnlock()
	for _, u := range r.users {
		if u.ID != excludeID && strings.EqualFold(u.Email, email) {
			return true, nil
		}
	}
	return false, nil
}

func (r *inMemoryDeveloperRepo) ExistsByUsername(username, excludeID string) (bool, error) {
	r.mu.RLock()
	defer r.mu.RUnlock()
	for _, u := range r.users {
		if u.ID != excludeID && strings.EqualFold(u.Username, username) {
			return true, nil
		}
	}
	return false, nil
}

type developerTestEnv struct {
	router       *gin.Engine
	repo         *inMemoryDeveloperRepo
	owner1Token  string // owner1@nusantara.dev
	owner2Token  string // owner2@garuda.dev
	devRoleToken string // developer role blocked from /owner/developers
	dev1         model.User
	dev2         model.User
	garudaDev    model.User
}

func setupDeveloperTestEnv(t *testing.T) *developerTestEnv {
	t.Helper()
	t.Setenv("JWT_SECRET", "test-secret-for-owner-developer-isolation-tests")
	gin.SetMode(gin.TestMode)

	repo := newInMemoryDeveloperRepo()
	baseTime := time.Date(2026, 1, 1, 10, 0, 0, 0, time.UTC)

	dev1 := repo.seed(model.User{
		ID:            "nusantara-dev-1",
		AgencyID:      strPtr("agency-nusantara"),
		FullName:      "Leader Developer Nusantara",
		Username:      "dev_leader",
		Email:         "dev1@nusantara.dev",
		PasswordHash:  "hashed",
		Role:          middleware.RoleDeveloper,
		JobBadge:      "Software Engineering",
		GithubUser:    strPtr("setsuwww"),
		ActivityScore: 120,
		CreatedAt:     baseTime,
		UpdatedAt:     baseTime,
	})
	dev2 := repo.seed(model.User{
		ID:            "nusantara-dev-2",
		AgencyID:      strPtr("agency-nusantara"),
		FullName:      "Member Developer Nusantara",
		Username:      "dev_member",
		Email:         "dev2@nusantara.dev",
		PasswordHash:  "hashed",
		Role:          middleware.RoleDeveloper,
		JobBadge:      "Frontend Specialist",
		GithubUser:    strPtr("katir-dev"),
		ActivityScore: 85,
		CreatedAt:     baseTime.Add(time.Hour),
		UpdatedAt:     baseTime.Add(time.Hour),
	})
	garudaDev := repo.seed(model.User{
		ID:            "garuda-dev-1",
		AgencyID:      strPtr("agency-garuda"),
		FullName:      "Garuda Backend Engineer",
		Username:      "garuda_be",
		Email:         "dev1@garuda.dev",
		PasswordHash:  "hashed",
		Role:          middleware.RoleDeveloper,
		JobBadge:      "Backend Engineer",
		GithubUser:    strPtr("garuda-eng"),
		ActivityScore: 95,
		CreatedAt:     baseTime.Add(2 * time.Hour),
		UpdatedAt:     baseTime.Add(2 * time.Hour),
	})

	owner1Token, err := middleware.GenerateSessionToken("owner-nusantara-id", "agency-nusantara", middleware.RoleAgencyOwner, "Nusantara Digital Studio", "nusantara-digital", time.Hour)
	if err != nil {
		t.Fatalf("generate owner1 token: %v", err)
	}
	owner2Token, err := middleware.GenerateSessionToken("owner-garuda-id", "agency-garuda", middleware.RoleAgencyOwner, "Garuda Creative Labs", "garuda-creative", time.Hour)
	if err != nil {
		t.Fatalf("generate owner2 token: %v", err)
	}
	devRoleToken, err := middleware.GenerateSessionToken("nusantara-dev-1", "agency-nusantara", middleware.RoleDeveloper, "Nusantara Digital Studio", "nusantara-digital", time.Hour)
	if err != nil {
		t.Fatalf("generate dev token: %v", err)
	}

	svc := service.NewDeveloperService(repo)
	h := handler.NewOwnerDeveloperHandler(svc)

	r := gin.New()
	group := r.Group("/api/v1/owner/developers")
	group.Use(middleware.AuthAndTenantMiddleware(), middleware.RequireRole(middleware.RoleAgencyOwner))
	{
		group.GET("", h.List)
		group.POST("", h.Create)
		group.PUT("/:id", h.Update)
		group.DELETE("/:id", h.Delete)
	}

	return &developerTestEnv{
		router:       r,
		repo:         repo,
		owner1Token:  owner1Token,
		owner2Token:  owner2Token,
		devRoleToken: devRoleToken,
		dev1:         dev1,
		dev2:         dev2,
		garudaDev:    garudaDev,
	}
}

func TestOwnerDevelopers_CrossTenantIsolation(t *testing.T) {
	env := setupDeveloperTestEnv(t)

	// 1. owner2@garuda.dev listing developers MUST NOT see owner1@nusantara.dev's developers.
	listReq := httptest.NewRequest(http.MethodGet, "/api/v1/owner/developers", nil)
	listReq.Header.Set("Authorization", "Bearer "+env.owner2Token)
	listRec := httptest.NewRecorder()
	env.router.ServeHTTP(listRec, listReq)

	if listRec.Code != http.StatusOK {
		t.Fatalf("owner2 list expected 200, got %d (%s)", listRec.Code, listRec.Body.String())
	}

	var listResp struct {
		Success bool                    `json:"success"`
		Data    []model.User            `json:"data"`
		Meta    service.PaginationMeta  `json:"meta"`
	}
	if err := json.Unmarshal(listRec.Body.Bytes(), &listResp); err != nil {
		t.Fatalf("parse owner2 list JSON: %v", err)
	}
	if listResp.Meta.TotalItems != 1 || len(listResp.Data) != 1 || listResp.Data[0].ID != env.garudaDev.ID {
		t.Fatalf("owner2 should see only Garuda developer, got: %+v", listResp.Data)
	}

	// 2. owner2@garuda.dev attempting to EDIT owner1@nusantara.dev's developer MUST fail (404).
	updateBody, _ := json.Marshal(map[string]string{
		"full_name": "Tampered By Garuda",
		"job_badge": "UI/UX Designer",
	})
	putReq := httptest.NewRequest(http.MethodPut, "/api/v1/owner/developers/"+env.dev1.ID, bytes.NewReader(updateBody))
	putReq.Header.Set("Content-Type", "application/json")
	putReq.Header.Set("Authorization", "Bearer "+env.owner2Token)
	putRec := httptest.NewRecorder()
	env.router.ServeHTTP(putRec, putReq)

	if putRec.Code != http.StatusNotFound {
		t.Fatalf("expected 404 when owner2 tries to edit Nusantara developer, got %d (%s)", putRec.Code, putRec.Body.String())
	}

	// Confirm Nusantara developer was NOT modified.
	unchanged, err := env.repo.FindByID("agency-nusantara", env.dev1.ID)
	if err != nil || unchanged.FullName != env.dev1.FullName {
		t.Fatalf("Nusantara developer was unexpectedly modified or removed: %v", err)
	}

	// 3. owner2@garuda.dev attempting to DELETE owner1@nusantara.dev's developer MUST fail (404).
	delReq := httptest.NewRequest(http.MethodDelete, "/api/v1/owner/developers/"+env.dev2.ID, nil)
	delReq.Header.Set("Authorization", "Bearer "+env.owner2Token)
	delRec := httptest.NewRecorder()
	env.router.ServeHTTP(delRec, delReq)

	if delRec.Code != http.StatusNotFound {
		t.Fatalf("expected 404 when owner2 tries to delete Nusantara developer, got %d (%s)", delRec.Code, delRec.Body.String())
	}

	// Confirm Nusantara developer still exists.
	if _, err := env.repo.FindByID("agency-nusantara", env.dev2.ID); err != nil {
		t.Fatalf("Nusantara developer dev2 was unexpectedly deleted by owner2")
	}

	// 4. Developer role blocked by RequireRole("agency_owner") -> 403 Forbidden.
	devReq := httptest.NewRequest(http.MethodGet, "/api/v1/owner/developers", nil)
	devReq.Header.Set("Authorization", "Bearer "+env.devRoleToken)
	devRec := httptest.NewRecorder()
	env.router.ServeHTTP(devRec, devReq)
	if devRec.Code != http.StatusForbidden {
		t.Fatalf("expected 403 for developer role on /owner/developers, got %d", devRec.Code)
	}
}

func TestOwnerDevelopers_SearchFilterSortPaginationAndCRUD(t *testing.T) {
	env := setupDeveloperTestEnv(t)

	// Search by github_username
	req := httptest.NewRequest(http.MethodGet, "/api/v1/owner/developers?search=katir-dev", nil)
	req.Header.Set("Authorization", "Bearer "+env.owner1Token)
	rec := httptest.NewRecorder()
	env.router.ServeHTTP(rec, req)
	if rec.Code != http.StatusOK {
		t.Fatalf("search expected 200, got %d", rec.Code)
	}
	var searchResp struct {
		Data []model.User           `json:"data"`
		Meta service.PaginationMeta `json:"meta"`
	}
	if err := json.Unmarshal(rec.Body.Bytes(), &searchResp); err != nil {
		t.Fatalf("unmarshal search response: %v", err)
	}
	if searchResp.Meta.TotalItems != 1 || searchResp.Data[0].Username != "dev_member" {
		t.Fatalf("unexpected search result: %+v", searchResp)
	}

	// Filter by job_badge + sort by activity_score asc + pagination limit=1
	filterReq := httptest.NewRequest(http.MethodGet, "/api/v1/owner/developers?sort_by=activity_score&order=asc&page=1&limit=1", nil)
	filterReq.Header.Set("Authorization", "Bearer "+env.owner1Token)
	filterRec := httptest.NewRecorder()
	env.router.ServeHTTP(filterRec, filterReq)
	var filterResp struct {
		Data []model.User           `json:"data"`
		Meta service.PaginationMeta `json:"meta"`
	}
	if err := json.Unmarshal(filterRec.Body.Bytes(), &filterResp); err != nil {
		t.Fatalf("unmarshal filter response: %v", err)
	}
	if filterResp.Meta.TotalPages != 2 || len(filterResp.Data) != 1 || filterResp.Data[0].ActivityScore != 85 {
		t.Fatalf("unexpected sorted paginated result: %+v", filterResp)
	}

	// Create developer with spoofed role/agency_id -> locked server-side to agency-nusantara & role=developer
	createPayload, _ := json.Marshal(map[string]string{
		"full_name":       "New Backend Dev",
		"username":        "new_be_dev",
		"email":           "newbe@nusantara.dev",
		"password":        "StrongPass123!",
		"job_badge":       "Backend Engineer",
		"github_username": "new-be-gh",
		"role":            "admin",
		"agency_id":       "agency-garuda",
	})
	createReq := httptest.NewRequest(http.MethodPost, "/api/v1/owner/developers", bytes.NewReader(createPayload))
	createReq.Header.Set("Content-Type", "application/json")
	createReq.Header.Set("Authorization", "Bearer "+env.owner1Token)
	createRec := httptest.NewRecorder()
	env.router.ServeHTTP(createRec, createReq)

	if createRec.Code != http.StatusCreated {
		t.Fatalf("create expected 201, got %d (%s)", createRec.Code, createRec.Body.String())
	}
	var createResp struct {
		Success bool                   `json:"success"`
		Data    map[string]interface{} `json:"data"`
	}
	if err := json.Unmarshal(createRec.Body.Bytes(), &createResp); err != nil {
		t.Fatalf("unmarshal create response: %v", err)
	}
	if createResp.Data["role"] != middleware.RoleDeveloper {
		t.Fatalf("role was not locked to developer: %v", createResp.Data["role"])
	}
	if createResp.Data["agency_id"] != "agency-nusantara" {
		t.Fatalf("agency_id was not locked to JWT tenant: %v", createResp.Data["agency_id"])
	}
	if _, leaked := createResp.Data["password_hash"]; leaked {
		t.Fatalf("password_hash leaked in create response")
	}

	createdID := createResp.Data["id"].(string)

	// Duplicate email returns 409 Conflict
	dupReq := httptest.NewRequest(http.MethodPost, "/api/v1/owner/developers", bytes.NewReader(createPayload))
	dupReq.Header.Set("Content-Type", "application/json")
	dupReq.Header.Set("Authorization", "Bearer "+env.owner1Token)
	dupRec := httptest.NewRecorder()
	env.router.ServeHTTP(dupRec, dupReq)
	if dupRec.Code != http.StatusConflict {
		t.Fatalf("expected 409 Conflict for duplicate email/username, got %d", dupRec.Code)
	}

	// Owner1 updates own created developer -> 200 OK
	updateOwnPayload, _ := json.Marshal(map[string]string{
		"full_name": "Updated Backend Dev",
		"job_badge": "Software Engineering",
	})
	updateOwnReq := httptest.NewRequest(http.MethodPut, "/api/v1/owner/developers/"+createdID, bytes.NewReader(updateOwnPayload))
	updateOwnReq.Header.Set("Content-Type", "application/json")
	updateOwnReq.Header.Set("Authorization", "Bearer "+env.owner1Token)
	updateOwnRec := httptest.NewRecorder()
	env.router.ServeHTTP(updateOwnRec, updateOwnReq)
	if updateOwnRec.Code != http.StatusOK {
		t.Fatalf("owner1 update expected 200, got %d (%s)", updateOwnRec.Code, updateOwnRec.Body.String())
	}

	// Owner1 deletes own created developer -> 200 OK
	deleteOwnReq := httptest.NewRequest(http.MethodDelete, "/api/v1/owner/developers/"+createdID, nil)
	deleteOwnReq.Header.Set("Authorization", "Bearer "+env.owner1Token)
	deleteOwnRec := httptest.NewRecorder()
	env.router.ServeHTTP(deleteOwnRec, deleteOwnReq)
	if deleteOwnRec.Code != http.StatusOK {
		t.Fatalf("owner1 delete expected 200, got %d (%s)", deleteOwnRec.Code, deleteOwnRec.Body.String())
	}
}
