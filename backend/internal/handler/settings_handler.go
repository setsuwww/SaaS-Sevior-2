package handler

import (
	"errors"
	"net/http"
	"net/mail"
	"strings"

	"backend/internal/middleware"
	"backend/internal/model"

	"github.com/gin-gonic/gin"
	"golang.org/x/crypto/bcrypt"
	"gorm.io/gorm"
)

// SettingsRepository abstracts persistence for SettingsHandler so tests can run without an external DB driver.
type SettingsRepository interface {
	FindUserByID(id string) (*model.User, error)
	IsUsernameTaken(username, excludeUserID string) (bool, error)
	UpdateUserFields(id string, updates map[string]interface{}) error
	FindAgencyByID(id string) (*model.Agency, error)
	UpdateAgencyFields(id string, updates map[string]interface{}) error
}

type gormSettingsRepository struct {
	db *gorm.DB
}

func (r *gormSettingsRepository) FindUserByID(id string) (*model.User, error) {
	var user model.User
	if err := r.db.Preload("Agency").Where("id = ?", id).First(&user).Error; err != nil {
		return nil, err
	}
	return &user, nil
}

func (r *gormSettingsRepository) IsUsernameTaken(username, excludeUserID string) (bool, error) {
	var count int64
	if err := r.db.Model(&model.User{}).
		Where("LOWER(username) = LOWER(?) AND id <> ?", username, excludeUserID).
		Count(&count).Error; err != nil {
		return false, err
	}
	return count > 0, nil
}

func (r *gormSettingsRepository) UpdateUserFields(id string, updates map[string]interface{}) error {
	return r.db.Model(&model.User{}).Where("id = ?", id).Updates(updates).Error
}

func (r *gormSettingsRepository) FindAgencyByID(id string) (*model.Agency, error) {
	var agency model.Agency
	if err := r.db.Where("id = ?", id).First(&agency).Error; err != nil {
		return nil, err
	}
	return &agency, nil
}

func (r *gormSettingsRepository) UpdateAgencyFields(id string, updates map[string]interface{}) error {
	return r.db.Model(&model.Agency{}).Where("id = ?", id).Updates(updates).Error
}

type SettingsHandler struct {
	Repo SettingsRepository
}

func NewSettingsHandler(db *gorm.DB) *SettingsHandler {
	return &SettingsHandler{Repo: &gormSettingsRepository{db: db}}
}

func NewSettingsHandlerWithRepo(repo SettingsRepository) *SettingsHandler {
	return &SettingsHandler{Repo: repo}
}

type updateProfileRequest struct {
	FullName       string  `json:"full_name" binding:"required,min=2,max=150"`
	Username       string  `json:"username" binding:"required,min=3,max=100"`
	AvatarURL      *string `json:"avatar_url"`
	GithubUsername *string `json:"github_username"`
	JobBadge       *string `json:"job_badge"`
}

type updatePasswordRequest struct {
	CurrentPassword string `json:"current_password" binding:"required"`
	NewPassword     string `json:"new_password" binding:"required,min=8,max=128"`
	ConfirmPassword string `json:"confirm_password"`
}

type updateAgencySettingsRequest struct {
	Name         string  `json:"name" binding:"required,min=2,max=150"`
	Description  *string `json:"description"`
	Phone        *string `json:"phone"`
	Email        *string `json:"email"`
	PortfolioURL *string `json:"portfolio_url"`
	LogoURL      *string `json:"logo_url"`
	BannerURL    *string `json:"banner_url"`
}

type userProfileResponse struct {
	UserID         string  `json:"user_id"`
	AgencyID       string  `json:"agency_id"`
	Role           string  `json:"role"`
	AgencyName     string  `json:"agency_name,omitempty"`
	AgencySlug     string  `json:"agency_slug,omitempty"`
	FullName       string  `json:"full_name"`
	Username       string  `json:"username"`
	Email          string  `json:"email"`
	AvatarURL      *string `json:"avatar_url,omitempty"`
	JobBadge       string  `json:"job_badge,omitempty"`
	GithubUsername *string `json:"github_username,omitempty"`
	ActivityScore  int     `json:"activity_score"`
}

func isValidOptionalURL(raw string) bool {
	if raw == "" {
		return true
	}
	return strings.HasPrefix(raw, "https://") ||
		strings.HasPrefix(raw, "http://") ||
		strings.HasPrefix(raw, "/")
}

func normalizeOptionalString(ptr *string) *string {
	if ptr == nil {
		return nil
	}
	trimmed := strings.TrimSpace(*ptr)
	if trimmed == "" {
		return nil
	}
	return &trimmed
}

func buildUserProfileResponse(user *model.User) userProfileResponse {
	resp := userProfileResponse{
		UserID:         user.ID,
		Role:           user.Role,
		FullName:       user.FullName,
		Username:       user.Username,
		Email:          user.Email,
		AvatarURL:      user.AvatarURL,
		JobBadge:       user.JobBadge,
		GithubUsername: user.GithubUser,
		ActivityScore:  user.ActivityScore,
	}
	if user.AgencyID != nil {
		resp.AgencyID = *user.AgencyID
	}
	if user.Agency != nil {
		resp.AgencyName = user.Agency.Name
		resp.AgencySlug = user.Agency.Slug
	}
	return resp
}

func buildPublicAgencyResponse(agency *model.Agency) model.PublicAgency {
	return model.PublicAgency{
		ID:            agency.ID,
		Name:          agency.Name,
		Slug:          agency.Slug,
		LogoURL:       agency.LogoURL,
		BannerURL:     agency.BannerURL,
		Phone:         agency.Phone,
		Email:         agency.Email,
		PortfolioURL:  agency.PortfolioURL,
		Description:   agency.Description,
		AverageRating: agency.AverageRating,
		TotalReviews:  agency.TotalReviews,
	}
}

// UpdateMyProfile updates the authenticated user's own account profile.
// Developers may additionally update github_username and job_badge.
func (h *SettingsHandler) UpdateMyProfile(c *gin.Context) {
	userID := strings.TrimSpace(c.GetString("user_id"))
	if userID == "" {
		c.JSON(http.StatusUnauthorized, gin.H{
			"success":    false,
			"message":    "Authentication required",
			"error_code": "UNAUTHORIZED",
		})
		return
	}

	var req updateProfileRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"success":    false,
			"message":    "Invalid profile payload",
			"error_code": "VALIDATION_ERROR",
		})
		return
	}

	fullName := strings.TrimSpace(req.FullName)
	username := strings.TrimSpace(req.Username)
	if len(fullName) < 2 || len(username) < 3 {
		c.JSON(http.StatusBadRequest, gin.H{
			"success":    false,
			"message":    "Full name (min 2 chars) and username (min 3 chars) are required",
			"error_code": "VALIDATION_ERROR",
		})
		return
	}

	avatarVal := ""
	if req.AvatarURL != nil {
		avatarVal = strings.TrimSpace(*req.AvatarURL)
		if !isValidOptionalURL(avatarVal) {
			c.JSON(http.StatusBadRequest, gin.H{
				"success":    false,
				"message":    "Avatar URL must start with https://, http://, or /",
				"error_code": "VALIDATION_ERROR",
			})
			return
		}
	}

	user, err := h.Repo.FindUserByID(userID)
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			c.JSON(http.StatusNotFound, gin.H{
				"success":    false,
				"message":    "User account not found",
				"error_code": "NOT_FOUND",
			})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{
			"success":    false,
			"message":    "Failed to load user profile",
			"error_code": "DB_ERROR",
		})
		return
	}

	if !strings.EqualFold(user.Username, username) {
		taken, err := h.Repo.IsUsernameTaken(username, user.ID)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{
				"success":    false,
				"message":    "Failed to validate username uniqueness",
				"error_code": "DB_ERROR",
			})
			return
		}
		if taken {
			c.JSON(http.StatusConflict, gin.H{
				"success":    false,
				"message":    "Username is already taken",
				"error_code": "USERNAME_EXISTS",
			})
			return
		}
	}

	updates := map[string]interface{}{
		"full_name": fullName,
		"username":  username,
	}

	if req.AvatarURL != nil {
		if avatarVal == "" {
			updates["avatar_url"] = nil
		} else {
			updates["avatar_url"] = avatarVal
		}
	}

	// Only developers can modify developer-specific showcase fields.
	if user.Role == middleware.RoleDeveloper {
		if req.GithubUsername != nil {
			cleanedGH := strings.TrimPrefix(strings.TrimSpace(*req.GithubUsername), "@")
			if len(cleanedGH) > 100 {
				c.JSON(http.StatusBadRequest, gin.H{
					"success":    false,
					"message":    "GitHub username must be at most 100 characters",
					"error_code": "VALIDATION_ERROR",
				})
				return
			}
			if cleanedGH == "" {
				updates["github_username"] = nil
			} else {
				updates["github_username"] = cleanedGH
			}
		}

		if req.JobBadge != nil {
			badge := strings.TrimSpace(*req.JobBadge)
			if badge == "" || len(badge) > 100 {
				c.JSON(http.StatusBadRequest, gin.H{
					"success":    false,
					"message":    "Job badge must be between 1 and 100 characters",
					"error_code": "VALIDATION_ERROR",
				})
				return
			}
			updates["job_badge"] = badge
		}
	}

	if err := h.Repo.UpdateUserFields(user.ID, updates); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"success":    false,
			"message":    "Failed to update profile",
			"error_code": "DB_ERROR",
		})
		return
	}

	updatedUser, err := h.Repo.FindUserByID(user.ID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"success":    false,
			"message":    "Failed to reload updated profile",
			"error_code": "DB_ERROR",
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"message": "Profile updated successfully",
		"data":    buildUserProfileResponse(updatedUser),
	})
}

// UpdateMyPassword validates the current password with bcrypt before updating password_hash.
func (h *SettingsHandler) UpdateMyPassword(c *gin.Context) {
	userID := strings.TrimSpace(c.GetString("user_id"))
	if userID == "" {
		c.JSON(http.StatusUnauthorized, gin.H{
			"success":    false,
			"message":    "Authentication required",
			"error_code": "UNAUTHORIZED",
		})
		return
	}

	var req updatePasswordRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"success":    false,
			"message":    "Current password and new password (min 8 chars) are required",
			"error_code": "VALIDATION_ERROR",
		})
		return
	}

	if req.ConfirmPassword != "" && req.NewPassword != req.ConfirmPassword {
		c.JSON(http.StatusBadRequest, gin.H{
			"success":    false,
			"message":    "New password and confirmation do not match",
			"error_code": "PASSWORD_MISMATCH",
		})
		return
	}

	user, err := h.Repo.FindUserByID(userID)
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			c.JSON(http.StatusNotFound, gin.H{
				"success":    false,
				"message":    "User account not found",
				"error_code": "NOT_FOUND",
			})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{
			"success":    false,
			"message":    "Failed to load user account",
			"error_code": "DB_ERROR",
		})
		return
	}

	if err := bcrypt.CompareHashAndPassword([]byte(user.PasswordHash), []byte(req.CurrentPassword)); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"success":    false,
			"message":    "Current password is incorrect",
			"error_code": "INVALID_CURRENT_PASSWORD",
		})
		return
	}

	newHash, err := bcrypt.GenerateFromPassword([]byte(req.NewPassword), bcrypt.DefaultCost)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"success":    false,
			"message":    "Failed to hash new password",
			"error_code": "INTERNAL_ERROR",
		})
		return
	}

	if err := h.Repo.UpdateUserFields(user.ID, map[string]interface{}{
		"password_hash": string(newHash),
	}); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"success":    false,
			"message":    "Failed to update password",
			"error_code": "DB_ERROR",
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"message": "Password updated successfully",
		"data":    nil,
	})
}

// GetOwnerAgencySettings returns the authenticated agency owner's public agency profile for editing.
func (h *SettingsHandler) GetOwnerAgencySettings(c *gin.Context) {
	agencyID := middleware.GetAgencyID(c)
	if agencyID == "" {
		c.JSON(http.StatusForbidden, gin.H{
			"success":    false,
			"message":    "Tenant agency context is required",
			"error_code": "TENANT_REQUIRED",
		})
		return
	}

	agency, err := h.Repo.FindAgencyByID(agencyID)
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			c.JSON(http.StatusNotFound, gin.H{
				"success":    false,
				"message":    "Agency not found",
				"error_code": "NOT_FOUND",
			})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{
			"success":    false,
			"message":    "Failed to fetch agency settings",
			"error_code": "DB_ERROR",
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"message": "Agency settings retrieved",
		"data":    buildPublicAgencyResponse(agency),
	})
}

// UpdateOwnerAgencySettings updates the authenticated owner's public agency storefront profile.
// agency_id is extracted strictly from JWT claims.
func (h *SettingsHandler) UpdateOwnerAgencySettings(c *gin.Context) {
	agencyID := middleware.GetAgencyID(c)
	if agencyID == "" {
		c.JSON(http.StatusForbidden, gin.H{
			"success":    false,
			"message":    "Tenant agency context is required",
			"error_code": "TENANT_REQUIRED",
		})
		return
	}

	var req updateAgencySettingsRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"success":    false,
			"message":    "Invalid agency settings payload",
			"error_code": "VALIDATION_ERROR",
		})
		return
	}

	name := strings.TrimSpace(req.Name)
	if len(name) < 2 || len(name) > 150 {
		c.JSON(http.StatusBadRequest, gin.H{
			"success":    false,
			"message":    "Agency name must be between 2 and 150 characters",
			"error_code": "VALIDATION_ERROR",
		})
		return
	}

	emailPtr := normalizeOptionalString(req.Email)
	if emailPtr != nil {
		if len(*emailPtr) > 150 {
			c.JSON(http.StatusBadRequest, gin.H{
				"success":    false,
				"message":    "Agency email must be at most 150 characters",
				"error_code": "VALIDATION_ERROR",
			})
			return
		}
		if _, err := mail.ParseAddress(*emailPtr); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{
				"success":    false,
				"message":    "Agency email format is invalid",
				"error_code": "VALIDATION_ERROR",
			})
			return
		}
	}

	phonePtr := normalizeOptionalString(req.Phone)
	if phonePtr != nil && len(*phonePtr) > 30 {
		c.JSON(http.StatusBadRequest, gin.H{
			"success":    false,
			"message":    "Agency phone must be at most 30 characters",
			"error_code": "VALIDATION_ERROR",
		})
		return
	}

	urlFields := []struct {
		label string
		ptr   *string
	}{
		{label: "Portfolio URL", ptr: req.PortfolioURL},
		{label: "Logo URL", ptr: req.LogoURL},
		{label: "Banner URL", ptr: req.BannerURL},
	}
	for _, field := range urlFields {
		if field.ptr != nil && !isValidOptionalURL(strings.TrimSpace(*field.ptr)) {
			c.JSON(http.StatusBadRequest, gin.H{
				"success":    false,
				"message":    field.label + " must start with https://, http://, or /",
				"error_code": "VALIDATION_ERROR",
			})
			return
		}
	}

	agency, err := h.Repo.FindAgencyByID(agencyID)
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			c.JSON(http.StatusNotFound, gin.H{
				"success":    false,
				"message":    "Agency not found",
				"error_code": "NOT_FOUND",
			})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{
			"success":    false,
			"message":    "Failed to fetch agency record",
			"error_code": "DB_ERROR",
		})
		return
	}

	updates := map[string]interface{}{
		"name": name,
	}
	if req.Description != nil {
		updates["description"] = normalizeOptionalString(req.Description)
	}
	if req.Phone != nil {
		updates["phone"] = phonePtr
	}
	if req.Email != nil {
		updates["email"] = emailPtr
	}
	if req.PortfolioURL != nil {
		updates["portfolio_url"] = normalizeOptionalString(req.PortfolioURL)
	}
	if req.LogoURL != nil {
		updates["logo_url"] = normalizeOptionalString(req.LogoURL)
	}
	if req.BannerURL != nil {
		updates["banner_url"] = normalizeOptionalString(req.BannerURL)
	}

	if err := h.Repo.UpdateAgencyFields(agency.ID, updates); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"success":    false,
			"message":    "Failed to update agency settings",
			"error_code": "DB_ERROR",
		})
		return
	}

	updatedAgency, err := h.Repo.FindAgencyByID(agency.ID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"success":    false,
			"message":    "Failed to reload updated agency settings",
			"error_code": "DB_ERROR",
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"message": "Agency settings updated successfully",
		"data":    buildPublicAgencyResponse(updatedAgency),
	})
}
