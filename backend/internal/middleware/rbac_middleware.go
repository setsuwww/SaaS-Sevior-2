package middleware

import (
	"net/http"

	"github.com/gin-gonic/gin"
)

// Supported RBAC roles matching docs/SCHEMA.md.
const (
	RoleInternalAdmin = "internal_admin"
	RoleAgencyOwner   = "agency_owner"
	RoleDeveloper     = "developer"
	RoleClient        = "client"
)

// RequireRole restricts endpoint access to callers holding one of allowedRoles.
func RequireRole(allowedRoles ...string) gin.HandlerFunc {
	return func(c *gin.Context) {
		userRole := c.GetString("role")
		if userRole == "" {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{
				"success":    false,
				"message":    "Authentication required",
				"error_code": "UNAUTHORIZED",
			})
			return
		}

		for _, role := range allowedRoles {
			if userRole == role {
				c.Next()
				return
			}
		}

		c.AbortWithStatusJSON(http.StatusForbidden, gin.H{
			"success":    false,
			"message":    "You do not have permission to access this resource",
			"error_code": "FORBIDDEN",
		})
	}
}
