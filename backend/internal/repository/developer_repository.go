package repository

import (
	"fmt"
	"strings"

	"backend/internal/middleware"
	"backend/internal/model"

	"gorm.io/gorm"
)

// DeveloperListParams holds validated query parameters for listing agency developers.
type DeveloperListParams struct {
	AgencyID string
	Search   string
	JobBadge string
	SortBy   string
	Order    string
	Page     int
	Limit    int
}

// DeveloperRepository defines strict tenant-scoped persistence operations for developers.
type DeveloperRepository interface {
	List(params DeveloperListParams) ([]model.User, int64, error)
	FindByID(agencyID, id string) (*model.User, error)
	Create(dev *model.User) error
	Update(agencyID string, dev *model.User) error
	Delete(agencyID, id string) error
	ExistsByEmail(email, excludeID string) (bool, error)
	ExistsByUsername(username, excludeID string) (bool, error)
}

var allowedDeveloperSortColumns = map[string]string{
	"full_name":      "full_name",
	"activity_score": "activity_score",
	"created_at":     "created_at",
}

// GormDeveloperRepository implements DeveloperRepository using PostgreSQL via GORM.
type GormDeveloperRepository struct {
	DB *gorm.DB
}

func NewDeveloperRepository(db *gorm.DB) *GormDeveloperRepository {
	return &GormDeveloperRepository{DB: db}
}

func normalizeSortColumn(sortBy string) string {
	key := strings.ToLower(strings.TrimSpace(sortBy))
	if col, ok := allowedDeveloperSortColumns[key]; ok {
		return col
	}
	return "created_at"
}

func normalizeSortOrder(order string) string {
	if strings.EqualFold(strings.TrimSpace(order), "asc") {
		return "ASC"
	}
	return "DESC"
}

// List returns paginated developers strictly scoped to params.AgencyID and role = 'developer'.
func (r *GormDeveloperRepository) List(params DeveloperListParams) ([]model.User, int64, error) {
	agencyID := strings.TrimSpace(params.AgencyID)
	if agencyID == "" {
		return []model.User{}, 0, nil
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

	query := r.DB.Model(&model.User{}).
		Where("agency_id = ? AND role = ?", agencyID, middleware.RoleDeveloper)

	if search := strings.TrimSpace(params.Search); search != "" {
		pattern := "%" + search + "%"
		query = query.Where(
			"(full_name ILIKE ? OR username ILIKE ? OR email ILIKE ? OR COALESCE(github_username, '') ILIKE ?)",
			pattern, pattern, pattern, pattern,
		)
	}

	if badge := strings.TrimSpace(params.JobBadge); badge != "" && !strings.EqualFold(badge, "all") {
		query = query.Where("job_badge = ?", badge)
	}

	var total int64
	if err := query.Count(&total).Error; err != nil {
		return nil, 0, fmt.Errorf("count developers: %w", err)
	}

	orderClause := fmt.Sprintf("%s %s", normalizeSortColumn(params.SortBy), normalizeSortOrder(params.Order))
	offset := (page - 1) * limit

	developers := make([]model.User, 0)
	if err := query.Order(orderClause).Limit(limit).Offset(offset).Find(&developers).Error; err != nil {
		return nil, 0, fmt.Errorf("list developers: %w", err)
	}

	return developers, total, nil
}

// FindByID retrieves a single developer strictly scoped to agencyID and role = 'developer'.
func (r *GormDeveloperRepository) FindByID(agencyID, id string) (*model.User, error) {
	var dev model.User
	err := r.DB.Model(&model.User{}).
		Where("id = ? AND agency_id = ? AND role = ?", strings.TrimSpace(id), strings.TrimSpace(agencyID), middleware.RoleDeveloper).
		First(&dev).Error
	if err != nil {
		return nil, err
	}
	return &dev, nil
}

// Create inserts a new developer record.
func (r *GormDeveloperRepository) Create(dev *model.User) error {
	return r.DB.Create(dev).Error
}

// Update persists allowed developer fields strictly scoped to agencyID and role = 'developer'.
func (r *GormDeveloperRepository) Update(agencyID string, dev *model.User) error {
	updates := map[string]interface{}{
		"full_name":       dev.FullName,
		"username":        dev.Username,
		"email":           dev.Email,
		"job_badge":       dev.JobBadge,
		"github_username": dev.GithubUser,
		"avatar_url":      dev.AvatarURL,
		"password_hash":   dev.PasswordHash,
		"updated_at":      dev.UpdatedAt,
	}

	result := r.DB.Model(&model.User{}).
		Where("id = ? AND agency_id = ? AND role = ?", dev.ID, strings.TrimSpace(agencyID), middleware.RoleDeveloper).
		Updates(updates)
	if result.Error != nil {
		return result.Error
	}
	if result.RowsAffected == 0 {
		return gorm.ErrRecordNotFound
	}
	return nil
}

// Delete removes a developer record strictly scoped to agencyID and role = 'developer'.
func (r *GormDeveloperRepository) Delete(agencyID, id string) error {
	result := r.DB.Where(
		"id = ? AND agency_id = ? AND role = ?",
		strings.TrimSpace(id),
		strings.TrimSpace(agencyID),
		middleware.RoleDeveloper,
	).Delete(&model.User{})
	if result.Error != nil {
		return result.Error
	}
	if result.RowsAffected == 0 {
		return gorm.ErrRecordNotFound
	}
	return nil
}

// ExistsByEmail checks if any user already holds email (case-insensitive), optionally excluding excludeID.
func (r *GormDeveloperRepository) ExistsByEmail(email, excludeID string) (bool, error) {
	query := r.DB.Model(&model.User{}).Where("LOWER(email) = LOWER(?)", strings.TrimSpace(email))
	if strings.TrimSpace(excludeID) != "" {
		query = query.Where("id <> ?", strings.TrimSpace(excludeID))
	}
	var count int64
	if err := query.Count(&count).Error; err != nil {
		return false, err
	}
	return count > 0, nil
}

// ExistsByUsername checks if any user already holds username (case-insensitive), optionally excluding excludeID.
func (r *GormDeveloperRepository) ExistsByUsername(username, excludeID string) (bool, error) {
	query := r.DB.Model(&model.User{}).Where("LOWER(username) = LOWER(?)", strings.TrimSpace(username))
	if strings.TrimSpace(excludeID) != "" {
		query = query.Where("id <> ?", strings.TrimSpace(excludeID))
	}
	var count int64
	if err := query.Count(&count).Error; err != nil {
		return false, err
	}
	return count > 0, nil
}
