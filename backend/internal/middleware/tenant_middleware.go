package middleware

import (
	"net/http"
	"strings"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

// GetAgencyID extracts the verified tenant agency_id exclusively from JWT context claims.
func GetAgencyID(c *gin.Context) string {
	return strings.TrimSpace(c.GetString("agency_id"))
}

// TenantMiddleware enforces strict multi-tenant isolation using agency_id from JWT claims.
// It rejects requests missing agency_id (except internal_admin) and blocks cross-tenant
// attempts via route param or query param agency_id mismatch.
func TenantMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		role := c.GetString("role")
		agencyID := GetAgencyID(c)

		if role == RoleInternalAdmin {
			c.Next()
			return
		}

		if agencyID == "" {
			c.AbortWithStatusJSON(http.StatusForbidden, gin.H{
				"success":    false,
				"message":    "Tenant agency context is required",
				"error_code": "TENANT_REQUIRED",
			})
			return
		}

		// Reject any explicit cross-tenant target passed in path, query, or header.
		if paramAgency := strings.TrimSpace(c.Param("agency_id")); paramAgency != "" && paramAgency != agencyID {
			c.AbortWithStatusJSON(http.StatusForbidden, gin.H{
				"success":    false,
				"message":    "Cross-tenant access is forbidden",
				"error_code": "TENANT_ISOLATION_VIOLATION",
			})
			return
		}
		if queryAgency := strings.TrimSpace(c.Query("agency_id")); queryAgency != "" && queryAgency != agencyID {
			c.AbortWithStatusJSON(http.StatusForbidden, gin.H{
				"success":    false,
				"message":    "Cross-tenant access is forbidden",
				"error_code": "TENANT_ISOLATION_VIOLATION",
			})
			return
		}
		if headerAgency := strings.TrimSpace(c.GetHeader("X-Agency-ID")); headerAgency != "" && headerAgency != agencyID {
			c.AbortWithStatusJSON(http.StatusForbidden, gin.H{
				"success":    false,
				"message":    "Cross-tenant access is forbidden",
				"error_code": "TENANT_ISOLATION_VIOLATION",
			})
			return
		}

		c.Next()
	}
}

// ValidateResourceAgency verifies that a loaded record's agency_id matches the JWT claim.
// Returns true if access is allowed; writes 403 Forbidden and returns false otherwise.
func ValidateResourceAgency(c *gin.Context, resourceAgencyID string) bool {
	if c.GetString("role") == RoleInternalAdmin {
		return true
	}
	jwtAgencyID := GetAgencyID(c)
	if jwtAgencyID == "" || strings.TrimSpace(resourceAgencyID) != jwtAgencyID {
		c.AbortWithStatusJSON(http.StatusForbidden, gin.H{
			"success":    false,
			"message":    "You cannot access resources belonging to another agency",
			"error_code": "TENANT_ISOLATION_VIOLATION",
		})
		return false
	}
	return true
}

// TenantScope returns a GORM scope that automatically applies WHERE agency_id = ?
// extracted exclusively from the verified JWT claims in gin.Context.
func TenantScope(c *gin.Context) func(db *gorm.DB) *gorm.DB {
	return func(db *gorm.DB) *gorm.DB {
		if c.GetString("role") == RoleInternalAdmin {
			return db
		}
		agencyID := GetAgencyID(c)
		if agencyID == "" {
			return db.Where("1 = 0")
		}
		return db.Where("agency_id = ?", agencyID)
	}
}
