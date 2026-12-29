package handler

import (
	"errors"
	"net/http"
	"strconv"

	"backend/internal/middleware"
	"backend/internal/repository"
	"backend/internal/service"

	"github.com/gin-gonic/gin"
)

// OwnerDeveloperHandler handles agency_owner CRUD endpoints for developers.
type OwnerDeveloperHandler struct {
	Service *service.DeveloperService
}

func NewOwnerDeveloperHandler(svc *service.DeveloperService) *OwnerDeveloperHandler {
	return &OwnerDeveloperHandler{Service: svc}
}

func parsePositiveInt(raw string, fallback int) int {
	val, err := strconv.Atoi(raw)
	if err != nil || val < 1 {
		return fallback
	}
	return val
}

func writeDeveloperServiceError(c *gin.Context, err error) {
	var validationErr *service.ValidationError
	switch {
	case errors.As(err, &validationErr):
		c.JSON(http.StatusBadRequest, gin.H{
			"success":    false,
			"message":    validationErr.Message,
			"data":       nil,
			"error_code": "VALIDATION_ERROR",
		})
	case errors.Is(err, service.ErrEmailExists):
		c.JSON(http.StatusConflict, gin.H{
			"success":    false,
			"message":    "Email is already registered",
			"data":       nil,
			"error_code": "EMAIL_EXISTS",
		})
	case errors.Is(err, service.ErrUsernameExists):
		c.JSON(http.StatusConflict, gin.H{
			"success":    false,
			"message":    "Username is already taken",
			"data":       nil,
			"error_code": "USERNAME_EXISTS",
		})
	case errors.Is(err, service.ErrDeveloperNotFound):
		c.JSON(http.StatusNotFound, gin.H{
			"success":    false,
			"message":    "Developer not found in your agency",
			"data":       nil,
			"error_code": "NOT_FOUND",
		})
	default:
		c.JSON(http.StatusInternalServerError, gin.H{
			"success":    false,
			"message":    "An internal server error occurred",
			"data":       nil,
			"error_code": "INTERNAL_ERROR",
		})
	}
}

// List handles GET /api/v1/owner/developers
func (h *OwnerDeveloperHandler) List(c *gin.Context) {
	agencyID := middleware.GetAgencyID(c)
	params := repository.DeveloperListParams{
		AgencyID: agencyID,
		Search:   c.Query("search"),
		JobBadge: c.Query("job_badge"),
		SortBy:   c.DefaultQuery("sort_by", "created_at"),
		Order:    c.DefaultQuery("order", "desc"),
		Page:     parsePositiveInt(c.Query("page"), 1),
		Limit:    parsePositiveInt(c.Query("limit"), 10),
	}

	result, err := h.Service.List(agencyID, params)
	if err != nil {
		writeDeveloperServiceError(c, err)
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"message": "Developers retrieved successfully",
		"data":    result.Items,
		"meta":    result.Meta,
	})
}

// Create handles POST /api/v1/owner/developers
func (h *OwnerDeveloperHandler) Create(c *gin.Context) {
	var input service.CreateDeveloperInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"success":    false,
			"message":    "Invalid developer payload",
			"data":       nil,
			"error_code": "VALIDATION_ERROR",
		})
		return
	}

	dev, err := h.Service.Create(middleware.GetAgencyID(c), input)
	if err != nil {
		writeDeveloperServiceError(c, err)
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"success": true,
		"message": "Developer created successfully",
		"data":    dev,
	})
}

// Update handles PUT /api/v1/owner/developers/:id
func (h *OwnerDeveloperHandler) Update(c *gin.Context) {
	var input service.UpdateDeveloperInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"success":    false,
			"message":    "Invalid developer update payload",
			"data":       nil,
			"error_code": "VALIDATION_ERROR",
		})
		return
	}

	dev, err := h.Service.Update(middleware.GetAgencyID(c), c.Param("id"), input)
	if err != nil {
		writeDeveloperServiceError(c, err)
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"message": "Developer updated successfully",
		"data":    dev,
	})
}

// Delete handles DELETE /api/v1/owner/developers/:id
func (h *OwnerDeveloperHandler) Delete(c *gin.Context) {
	if err := h.Service.Delete(middleware.GetAgencyID(c), c.Param("id")); err != nil {
		writeDeveloperServiceError(c, err)
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"message": "Developer deleted successfully",
		"data":    nil,
	})
}
