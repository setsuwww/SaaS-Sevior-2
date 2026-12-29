package service

import (
	"errors"
	"fmt"
	"math"
	"net/mail"
	"strings"
	"time"

	"backend/internal/middleware"
	"backend/internal/model"
	"backend/internal/repository"

	"golang.org/x/crypto/bcrypt"
	"gorm.io/gorm"
)

var (
	ErrDeveloperNotFound = errors.New("developer not found in your agency")
	ErrEmailExists       = errors.New("email is already registered")
	ErrUsernameExists    = errors.New("username is already taken")
	ErrInvalidInput      = errors.New("invalid developer input")
)

// ValidationError wraps a human-readable validation message.
type ValidationError struct {
	Message string
}

func (e *ValidationError) Error() string {
	return e.Message
}

func (e *ValidationError) Is(target error) bool {
	return target == ErrInvalidInput
}

// PaginationMeta matches the standardized API contract pagination metadata.
type PaginationMeta struct {
	Page       int   `json:"page"`
	Limit      int   `json:"limit"`
	TotalItems int64 `json:"total_items"`
	TotalPages int   `json:"total_pages"`
}

// DeveloperListResult wraps paginated developers and metadata.
type DeveloperListResult struct {
	Items []model.User   `json:"items"`
	Meta  PaginationMeta `json:"meta"`
}

// CreateDeveloperInput contains allowed fields when an agency owner creates a developer.
// Role and AgencyID are intentionally excluded and locked server-side.
type CreateDeveloperInput struct {
	FullName   string  `json:"full_name"`
	Username   string  `json:"username"`
	Email      string  `json:"email"`
	Password   string  `json:"password"`
	JobBadge   string  `json:"job_badge"`
	GithubUser *string `json:"github_username"`
	AvatarURL  *string `json:"avatar_url"`
}

// UpdateDeveloperInput contains allowed fields when an agency owner updates a developer.
type UpdateDeveloperInput struct {
	FullName   string  `json:"full_name"`
	Username   string  `json:"username"`
	Email      string  `json:"email"`
	Password   string  `json:"password"`
	JobBadge   string  `json:"job_badge"`
	GithubUser *string `json:"github_username"`
	AvatarURL  *string `json:"avatar_url"`
}

// DeveloperService orchestrates validation, bcrypt hashing, and tenant-locked CRUD.
type DeveloperService struct {
	Repo repository.DeveloperRepository
}

func NewDeveloperService(repo repository.DeveloperRepository) *DeveloperService {
	return &DeveloperService{Repo: repo}
}

func normalizeOptionalString(val *string) *string {
	if val == nil {
		return nil
	}
	trimmed := strings.TrimSpace(*val)
	if trimmed == "" {
		return nil
	}
	return &trimmed
}

func validateEmailAddress(email string) error {
	if email == "" || len(email) > 150 {
		return &ValidationError{Message: "A valid email address (max 150 characters) is required"}
	}
	if _, err := mail.ParseAddress(email); err != nil {
		return &ValidationError{Message: "Email format is invalid"}
	}
	return nil
}

// List returns paginated developers scoped strictly to the authenticated owner's agencyID.
func (s *DeveloperService) List(agencyID string, params repository.DeveloperListParams) (*DeveloperListResult, error) {
	trimmedAgencyID := strings.TrimSpace(agencyID)
	if trimmedAgencyID == "" {
		return nil, &ValidationError{Message: "Tenant agency context is required"}
	}

	page := params.Page
	if page < 1 {
		page = 1
	}
	limit := params.Limit
	if limit < 1 {
		limit = 10
	}
	if limit > 100 {
		limit = 100
	}

	params.AgencyID = trimmedAgencyID
	params.Page = page
	params.Limit = limit

	items, total, err := s.Repo.List(params)
	if err != nil {
		return nil, err
	}

	totalPages := int(math.Ceil(float64(total) / float64(limit)))
	if totalPages < 1 {
		totalPages = 1
	}

	return &DeveloperListResult{
		Items: items,
		Meta: PaginationMeta{
			Page:       page,
			Limit:      limit,
			TotalItems: total,
			TotalPages: totalPages,
		},
	}, nil
}

// Create validates input, enforces unique email/username, hashes the password with bcrypt,
// and locks role = "developer" and agency_id = authenticated owner's agencyID.
func (s *DeveloperService) Create(agencyID string, input CreateDeveloperInput) (*model.User, error) {
	trimmedAgencyID := strings.TrimSpace(agencyID)
	if trimmedAgencyID == "" {
		return nil, &ValidationError{Message: "Tenant agency context is required"}
	}

	fullName := strings.TrimSpace(input.FullName)
	username := strings.TrimSpace(input.Username)
	email := strings.ToLower(strings.TrimSpace(input.Email))
	jobBadge := strings.TrimSpace(input.JobBadge)
	if jobBadge == "" {
		jobBadge = "Software Engineering"
	}

	if len(fullName) < 2 || len(fullName) > 150 {
		return nil, &ValidationError{Message: "Full name must be between 2 and 150 characters"}
	}
	if len(username) < 3 || len(username) > 100 {
		return nil, &ValidationError{Message: "Username must be between 3 and 100 characters"}
	}
	if err := validateEmailAddress(email); err != nil {
		return nil, err
	}
	if len(input.Password) < 8 || len(input.Password) > 128 {
		return nil, &ValidationError{Message: "Password must be between 8 and 128 characters"}
	}

	emailExists, err := s.Repo.ExistsByEmail(email, "")
	if err != nil {
		return nil, fmt.Errorf("check email uniqueness: %w", err)
	}
	if emailExists {
		return nil, ErrEmailExists
	}

	usernameExists, err := s.Repo.ExistsByUsername(username, "")
	if err != nil {
		return nil, fmt.Errorf("check username uniqueness: %w", err)
	}
	if usernameExists {
		return nil, ErrUsernameExists
	}

	hashed, err := bcrypt.GenerateFromPassword([]byte(input.Password), bcrypt.DefaultCost)
	if err != nil {
		return nil, fmt.Errorf("hash password: %w", err)
	}

	now := time.Now().UTC()
	lockedAgencyID := trimmedAgencyID
	dev := &model.User{
		AgencyID:      &lockedAgencyID,
		FullName:      fullName,
		Username:      username,
		Email:         email,
		PasswordHash:  string(hashed),
		Role:          middleware.RoleDeveloper,
		JobBadge:      jobBadge,
		GithubUser:    normalizeOptionalString(input.GithubUser),
		AvatarURL:     normalizeOptionalString(input.AvatarURL),
		ActivityScore: 0,
		CreatedAt:     now,
		UpdatedAt:     now,
	}

	if err := s.Repo.Create(dev); err != nil {
		return nil, fmt.Errorf("create developer: %w", err)
	}
	return dev, nil
}

// Update modifies a developer strictly owned by agencyID while preserving role and agency_id.
func (s *DeveloperService) Update(agencyID, id string, input UpdateDeveloperInput) (*model.User, error) {
	trimmedAgencyID := strings.TrimSpace(agencyID)
	trimmedID := strings.TrimSpace(id)
	if trimmedAgencyID == "" || trimmedID == "" {
		return nil, &ValidationError{Message: "Developer ID and agency context are required"}
	}

	existing, err := s.Repo.FindByID(trimmedAgencyID, trimmedID)
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, ErrDeveloperNotFound
		}
		return nil, fmt.Errorf("find developer: %w", err)
	}

	fullName := strings.TrimSpace(input.FullName)
	username := strings.TrimSpace(input.Username)
	email := strings.ToLower(strings.TrimSpace(input.Email))
	jobBadge := strings.TrimSpace(input.JobBadge)

	if fullName != "" {
		if len(fullName) < 2 || len(fullName) > 150 {
			return nil, &ValidationError{Message: "Full name must be between 2 and 150 characters"}
		}
		existing.FullName = fullName
	}

	if username != "" {
		if len(username) < 3 || len(username) > 100 {
			return nil, &ValidationError{Message: "Username must be between 3 and 100 characters"}
		}
		if !strings.EqualFold(username, existing.Username) {
			taken, err := s.Repo.ExistsByUsername(username, existing.ID)
			if err != nil {
				return nil, fmt.Errorf("check username uniqueness: %w", err)
			}
			if taken {
				return nil, ErrUsernameExists
			}
		}
		existing.Username = username
	}

	if email != "" {
		if err := validateEmailAddress(email); err != nil {
			return nil, err
		}
		if !strings.EqualFold(email, existing.Email) {
			taken, err := s.Repo.ExistsByEmail(email, existing.ID)
			if err != nil {
				return nil, fmt.Errorf("check email uniqueness: %w", err)
			}
			if taken {
				return nil, ErrEmailExists
			}
		}
		existing.Email = email
	}

	if input.Password != "" {
		if len(input.Password) < 8 || len(input.Password) > 128 {
			return nil, &ValidationError{Message: "Password must be between 8 and 128 characters"}
		}
		hashed, err := bcrypt.GenerateFromPassword([]byte(input.Password), bcrypt.DefaultCost)
		if err != nil {
			return nil, fmt.Errorf("hash password: %w", err)
		}
		existing.PasswordHash = string(hashed)
	}

	if jobBadge != "" {
		existing.JobBadge = jobBadge
	}
	if input.GithubUser != nil {
		existing.GithubUser = normalizeOptionalString(input.GithubUser)
	}
	if input.AvatarURL != nil {
		existing.AvatarURL = normalizeOptionalString(input.AvatarURL)
	}

	// Always keep role and agency_id locked.
	lockedAgencyID := trimmedAgencyID
	existing.AgencyID = &lockedAgencyID
	existing.Role = middleware.RoleDeveloper
	existing.UpdatedAt = time.Now().UTC()

	if err := s.Repo.Update(trimmedAgencyID, existing); err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, ErrDeveloperNotFound
		}
		return nil, fmt.Errorf("update developer: %w", err)
	}

	return existing, nil
}

// Delete removes a developer strictly owned by agencyID.
func (s *DeveloperService) Delete(agencyID, id string) error {
	trimmedAgencyID := strings.TrimSpace(agencyID)
	trimmedID := strings.TrimSpace(id)
	if trimmedAgencyID == "" || trimmedID == "" {
		return &ValidationError{Message: "Developer ID and agency context are required"}
	}

	err := s.Repo.Delete(trimmedAgencyID, trimmedID)
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return ErrDeveloperNotFound
		}
		return fmt.Errorf("delete developer: %w", err)
	}
	return nil
}
