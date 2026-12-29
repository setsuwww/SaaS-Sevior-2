package model

import "time"

// Agency represents a tenant agency in the PostgreSQL `agencies` table.
type Agency struct {
	ID               string    `gorm:"type:uuid;default:gen_random_uuid();primaryKey" json:"id"`
	Name             string    `gorm:"type:varchar(150);not null" json:"name"`
	Slug             string    `gorm:"type:varchar(150);uniqueIndex;not null" json:"slug"`
	SubscriptionTier string    `gorm:"type:varchar(20);not null;default:'free'" json:"subscription_tier"`
	LogoURL          *string   `gorm:"type:text" json:"logo_url"`
	BannerURL        *string   `gorm:"type:text" json:"banner_url"`
	Phone            *string   `gorm:"type:varchar(30)" json:"phone"`
	Email            *string   `gorm:"type:varchar(150)" json:"email"`
	PortfolioURL     *string   `gorm:"type:text" json:"portfolio_url"`
	Description      *string   `gorm:"type:text" json:"description"`
	AverageRating    float64   `gorm:"type:numeric(3,2);default:0" json:"average_rating"`
	TotalReviews     int       `gorm:"default:0" json:"total_reviews"`
	CreatedAt        time.Time `json:"created_at"`
	UpdatedAt        time.Time `json:"updated_at"`
}

func (Agency) TableName() string {
	return "agencies"
}

// PublicAgency exposes public storefront fields for directory and showcase pages
// without leaking internal tenant data (subscription tier, developers, projects, comments, or invoices).
type PublicAgency struct {
	ID            string  `json:"id"`
	Name          string  `json:"name"`
	Slug          string  `json:"slug"`
	LogoURL       *string `json:"logo_url"`
	BannerURL     *string `json:"banner_url"`
	Phone         *string `json:"phone"`
	Email         *string `json:"email"`
	PortfolioURL  *string `json:"portfolio_url"`
	Description   *string `json:"description"`
	AverageRating float64 `json:"average_rating"`
	TotalReviews  int     `json:"total_reviews"`
}

// User represents a platform user in the PostgreSQL `users` table.
type User struct {
	ID            string    `gorm:"type:uuid;default:gen_random_uuid();primaryKey" json:"id"`
	AgencyID      *string   `gorm:"type:uuid;index" json:"agency_id"`
	FullName      string    `gorm:"type:varchar(150);not null" json:"full_name"`
	Username      string    `gorm:"type:varchar(100);uniqueIndex;not null" json:"username"`
	Email         string    `gorm:"type:varchar(150);uniqueIndex;not null" json:"email"`
	PasswordHash  string    `gorm:"type:text;not null" json:"-"`
	Role          string    `gorm:"type:varchar(30);not null" json:"role"`
	AvatarURL     *string   `gorm:"type:text" json:"avatar_url,omitempty"`
	JobBadge      string    `gorm:"type:varchar(100);default:'Web Development'" json:"job_badge"`
	GithubUser    *string   `gorm:"column:github_username;type:varchar(100)" json:"github_username,omitempty"`
	ActivityScore int       `gorm:"not null;default:0" json:"activity_score"`
	CreatedAt     time.Time `json:"created_at"`
	UpdatedAt     time.Time `json:"updated_at"`
	Agency        *Agency   `gorm:"foreignKey:AgencyID" json:"agency,omitempty"`
}

func (User) TableName() string {
	return "users"
}

// Project represents an agency-scoped project in the PostgreSQL `projects` table.
type Project struct {
	ID             string    `gorm:"type:uuid;default:gen_random_uuid();primaryKey" json:"id"`
	AgencyID       string    `gorm:"type:uuid;index;not null" json:"agency_id"`
	ClientID       string    `gorm:"type:uuid;index;not null" json:"client_id"`
	Title          string    `gorm:"type:varchar(200);not null" json:"title"`
	Description    string    `gorm:"type:text;not null" json:"description"`
	ApprovalStatus string    `gorm:"type:varchar(20);not null;default:'pending'" json:"approval_status"`
	LifecycleStage string    `gorm:"type:varchar(30);not null;default:'Succeed'" json:"lifecycle_stage"`
	CreatedAt      time.Time `json:"created_at"`
	UpdatedAt      time.Time `json:"updated_at"`
}

func (Project) TableName() string {
	return "projects"
}
