package handler

import (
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

// ListAgencies exposes ONLY id, name, and slug for public agency selection.
// No internal tenant fields (tier, timestamps, emails, etc.) are queried or returned.
func (h *PublicHandler) ListAgencies(c *gin.Context) {
	agencies := make([]model.PublicAgency, 0)
	if err := h.DB.
		Model(&model.Agency{}).
		Select("id", "name", "slug").
		Order("name ASC").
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
