package middleware

import "github.com/gin-gonic/gin"

// AuthAndTenantMiddleware combines authentication and strict tenant isolation
// for backwards compatibility with existing route groups.
func AuthAndTenantMiddleware() gin.HandlerFunc {
	auth := AuthMiddleware()
	tenant := TenantMiddleware()
	return func(c *gin.Context) {
		auth(c)
		if c.IsAborted() {
			return
		}
		tenant(c)
	}
}
