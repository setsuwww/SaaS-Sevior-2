package main

import (
	"errors"
	"log"
	"net/http"
	"os"
	"strings"
	"time"

	"backend/internal/config"
	"backend/internal/handler"
	"backend/internal/middleware"
	"backend/internal/model"
	"backend/internal/repository"
	"backend/internal/seeder"
	"backend/internal/service"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"
	"gorm.io/gorm"
)

func buildAllowedOrigins() []string {
	origins := []string{"http://localhost:3000"}
	if envURL := strings.TrimSpace(os.Getenv("FRONTEND_URL")); envURL != "" && envURL != "*" && envURL != "http://localhost:3000" {
		origins = append(origins, envURL)
	}
	return origins
}

func main() {
	if err := godotenv.Load(); err != nil {
		log.Println("No .env file found, using system environment variables")
	}

	db := config.ConnectSupabaseDB()
	if strings.EqualFold(os.Getenv("AUTO_SEED"), "true") && os.Getenv("GIN_MODE") != gin.ReleaseMode {
		if err := seeder.SeedDatabase(db); err != nil {
			log.Fatalf("Development auto-seed failed: %v", err)
		}
	}
	authHandler := handler.NewAuthHandler(db)
	publicHandler := handler.NewPublicHandler(db)
	settingsHandler := handler.NewSettingsHandler(db)
	devRepo := repository.NewDeveloperRepository(db)
	devService := service.NewDeveloperService(devRepo)
	ownerDevHandler := handler.NewOwnerDeveloperHandler(devService)

	r := gin.Default()
	r.Use(cors.New(cors.Config{
		AllowOrigins:     buildAllowedOrigins(),
		AllowMethods:     []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Authorization", "X-Requested-With"},
		ExposeHeaders:    []string{"Content-Length"},
		AllowCredentials: true,
		MaxAge:           12 * time.Hour,
	}))

	r.GET("/api/v1/health", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{
			"success": true,
			"message": "Sevior Golang API is running and connected to Supabase",
		})
	})

	v1 := r.Group("/api/v1")
	{
		// Public Directory Exception (exposes public storefront profile only)
		public := v1.Group("/public")
		{
			public.GET("/agencies", publicHandler.ListAgencies)
			public.GET("/agencies/:slug", publicHandler.GetAgencyBySlug)
		}

		// Authentication endpoints
		auth := v1.Group("/auth")
		{
			auth.POST("/register", authHandler.Register)
			auth.POST("/login", authHandler.Login)
			auth.POST("/logout", authHandler.Logout)
			auth.GET("/me", middleware.AuthMiddleware(), authHandler.Me)
		}

		// User account settings (all authenticated roles)
		usersMe := v1.Group("/users/me")
		usersMe.Use(middleware.AuthAndTenantMiddleware())
		{
			usersMe.PATCH("/profile", settingsHandler.UpdateMyProfile)
			usersMe.PATCH("/password", settingsHandler.UpdateMyPassword)
		}

		// Owner Developer Management CRUD (Auth + Tenant Isolation + RBAC agency_owner)
		ownerDevelopers := v1.Group("/owner/developers")
		ownerDevelopers.Use(middleware.AuthAndTenantMiddleware(), middleware.RequireRole(middleware.RoleAgencyOwner))
		{
			ownerDevelopers.GET("", ownerDevHandler.List)
			ownerDevelopers.POST("", ownerDevHandler.Create)
			ownerDevelopers.PUT("/:id", ownerDevHandler.Update)
			ownerDevelopers.DELETE("/:id", ownerDevHandler.Delete)
		}

		// Owner Public Agency Settings (Auth + Tenant Isolation + RBAC agency_owner)
		ownerAgencySettings := v1.Group("/owner/agency-settings")
		ownerAgencySettings.Use(middleware.AuthAndTenantMiddleware(), middleware.RequireRole(middleware.RoleAgencyOwner))
		{
			ownerAgencySettings.GET("", settingsHandler.GetOwnerAgencySettings)
			ownerAgencySettings.PATCH("", settingsHandler.UpdateOwnerAgencySettings)
		}

		// Tenant-isolated, RBAC-protected routes
		protected := v1.Group("/")
		protected.Use(middleware.AuthMiddleware(), middleware.TenantMiddleware())
		{
			admin := protected.Group("/admin")
			admin.Use(middleware.RequireRole(middleware.Admin))
			{
				admin.GET("/health", func(c *gin.Context) {
					c.JSON(http.StatusOK, gin.H{
						"success": true,
						"message": "Internal admin access verified",
						"data":    gin.H{"role": c.GetString("role")},
					})
				})
			}

			owner := protected.Group("/owner")
			owner.Use(middleware.RequireRole(middleware.RoleAgencyOwner))
			{
				owner.GET("/projects", func(c *gin.Context) {
					projects := make([]model.Project, 0)
					if err := db.Scopes(middleware.TenantScope(c)).Find(&projects).Error; err != nil {
						c.JSON(http.StatusInternalServerError, gin.H{
							"success":    false,
							"message":    "Failed to fetch projects",
							"error_code": "DB_ERROR",
						})
						return
					}
					c.JSON(http.StatusOK, gin.H{
						"success": true,
						"message": "Agency projects retrieved",
						"data":    projects,
					})
				})

				owner.GET("/projects/:id", func(c *gin.Context) {
					var project model.Project
					if err := db.Where("id = ?", c.Param("id")).First(&project).Error; err != nil {
						if errors.Is(err, gorm.ErrRecordNotFound) {
							c.JSON(http.StatusNotFound, gin.H{
								"success":    false,
								"message":    "Project not found",
								"error_code": "NOT_FOUND",
							})
							return
						}
						c.JSON(http.StatusInternalServerError, gin.H{
							"success":    false,
							"message":    "Failed to fetch project",
							"error_code": "DB_ERROR",
						})
						return
					}
					if !middleware.ValidateResourceAgency(c, project.AgencyID) {
						return
					}
					c.JSON(http.StatusOK, gin.H{
						"success": true,
						"message": "Project retrieved",
						"data":    project,
					})
				})
			}

			dev := protected.Group("/developer")
			dev.Use(middleware.RequireRole(middleware.RoleDeveloper))
			{
				dev.GET("/projects", func(c *gin.Context) {
					projects := make([]model.Project, 0)
					if err := db.Scopes(middleware.TenantScope(c)).Find(&projects).Error; err != nil {
						c.JSON(http.StatusInternalServerError, gin.H{
							"success":    false,
							"message":    "Failed to fetch developer projects",
							"error_code": "DB_ERROR",
						})
						return
					}
					c.JSON(http.StatusOK, gin.H{
						"success": true,
						"message": "Developer projects retrieved",
						"data":    projects,
					})
				})
			}

			client := protected.Group("/client")
			client.Use(middleware.RequireRole(middleware.RoleClient))
			{
				client.GET("/projects", func(c *gin.Context) {
					projects := make([]model.Project, 0)
					if err := db.Scopes(middleware.TenantScope(c)).
						Where("client_id = ?", c.GetString("user_id")).
						Find(&projects).Error; err != nil {
						c.JSON(http.StatusInternalServerError, gin.H{
							"success":    false,
							"message":    "Failed to fetch client projects",
							"error_code": "DB_ERROR",
						})
						return
					}
					c.JSON(http.StatusOK, gin.H{
						"success": true,
						"message": "Client projects retrieved",
						"data":    projects,
					})
				})
			}
		}
	}

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	log.Printf("Sevior server listening on port %s...", port)
	if err := r.Run(":" + port); err != nil {
		log.Fatal(err)
	}
}
