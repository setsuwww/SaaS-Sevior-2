package handler

import (
	"errors"
	"net/http"

	"backend/internal/model"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

type PublicHandler struct {
	DB *gorm.DB
}

func NewPublicHandler(db *gorm.DB) *PublicHandler {
	return &PublicHandler{DB: db}
}

var publicAgencyColumns = []string{
	"id",
	"name",
	"slug",
	"logo_url",
	"banner_url",
	"phone",
	"email",
	"portfolio_url",
	"description",
	"average_rating",
	"total_reviews",
}

// ListAgencies exposes public storefront fields for directory display and registration selection.
// Internal tenant data (subscription tier, developers, projects, comments, invoices) is never queried or returned.
func (h *PublicHandler) ListAgencies(c *gin.Context) {
	agencies := make([]model.PublicAgency, 0)
	if err := h.DB.
		Model(&model.Agency{}).
		Select(publicAgencyColumns).
		Order("average_rating DESC, name ASC").
		Find(&agencies).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"success":    false,
			"message":    "Failed to fetch public agencies",
			"error_code": "DB_ERROR",
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"message": "Public agencies retrieved",
		"data":    agencies,
	})
}

// GetAgencyBySlug returns a single agency's public profile and its public client testimonials (rating + quote only).
func (h *PublicHandler) GetAgencyBySlug(c *gin.Context) {
	slug := c.Param("slug")
	var agency model.PublicAgency
	if err := h.DB.
		Model(&model.Agency{}).
		Select(publicAgencyColumns).
		Where("slug = ?", slug).
		First(&agency).Error; err != nil {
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
			"message":    "Failed to fetch agency profile",
			"error_code": "DB_ERROR",
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"message": "Public agency profile retrieved",
		"data":    agency,
	})
}
