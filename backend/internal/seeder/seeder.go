package seeder

import (
	"fmt"
	"strings"

	"backend/internal/middleware"
	"backend/internal/model"

	"golang.org/x/crypto/bcrypt"
	"gorm.io/gorm"
)

// DefaultSeedPassword is the uniform testing password hashed with bcrypt for all seeded accounts.
const DefaultSeedPassword = "Password123!"

func strPtr(s string) *string {
	v := s
	return &v
}

// SeedDatabase populates idempotent development and multi-tenant testing records
// using GORM FirstOrCreate so it can safely be executed multiple times.
func SeedDatabase(db *gorm.DB) error {
	if db == nil {
		return fmt.Errorf("database instance is nil")
	}

	hashedBytes, err := bcrypt.GenerateFromPassword([]byte(DefaultSeedPassword), bcrypt.DefaultCost)
	if err != nil {
		return fmt.Errorf("failed to hash seed password: %w", err)
	}
	passwordHash := string(hashedBytes)

	// 1. Seed 2 Tenant Agencies
	agency1 := model.Agency{
		Name:             "Nusantara Digital Studio",
		Slug:             "nusantara-digital",
		SubscriptionTier: "pro",
	}

	if err := db.Where(model.Agency{Slug: agency1.Slug}).Attrs(agency1).FirstOrCreate(&agency1).Error; err != nil {
		return fmt.Errorf("failed to seed agency nusantara-digital: %w", err)
	}

	agency2 := model.Agency{
		Name:             "Garuda Creative Labs",
		Slug:             "garuda-creative",
		SubscriptionTier: "enterprise",
	}
	if err := db.Where(model.Agency{Slug: agency2.Slug}).Attrs(agency2).FirstOrCreate(&agency2).Error; err != nil {
		return fmt.Errorf("failed to seed agency garuda-creative: %w", err)
	}

	// 2. Seed Users (1 Admin, 2 Agency Owners, 2 Developers in Agency 1, 4 Clients across Agency 1 & 2)
	type userSeed struct {
		record     model.User
		agencySlug string
		label      string
	}

	userSeeds := []userSeed{
		{
			label:      "Internal Admin",
			agencySlug: "- (global)",
			record: model.User{
				AgencyID:      nil,
				FullName:      "Sevior Platform Admin",
				Username:      "sevior_admin",
				Email:         "admin@sevior.dev",
				PasswordHash:  passwordHash,
				Role:          middleware.Admin, // Matches docs/SCHEMA.md CHECK constraint & rbac_middleware.go ("admin")
				JobBadge:      "Platform Operations",
				ActivityScore: 0,
			},
		},
		{
			label:      "Agency Owner 1",
			agencySlug: agency1.Slug,
			record: model.User{
				AgencyID:      strPtr(agency1.ID),
				FullName:      "Owner Nusantara Digital",
				Username:      "owner_nusantara",
				Email:         "owner1@nusantara.dev",
				PasswordHash:  passwordHash,
				Role:          middleware.RoleAgencyOwner,
				JobBadge:      "Agency Management",
				ActivityScore: 0,
			},
		},
		{
			label:      "Agency Owner 2",
			agencySlug: agency2.Slug,
			record: model.User{
				AgencyID:      strPtr(agency2.ID),
				FullName:      "Owner Garuda Creative",
				Username:      "owner_garuda",
				Email:         "owner2@garuda.dev",
				PasswordHash:  passwordHash,
				Role:          middleware.RoleAgencyOwner,
				JobBadge:      "Agency Management",
				ActivityScore: 0,
			},
		},
		{
			label:      "Developer 1 (Leader)",
			agencySlug: agency1.Slug,
			record: model.User{
				AgencyID:      strPtr(agency1.ID),
				FullName:      "Leader Developer Nusantara",
				Username:      "dev_leader",
				Email:         "dev1@nusantara.dev",
				PasswordHash:  passwordHash,
				Role:          middleware.RoleDeveloper,
				JobBadge:      "Software Engineering",
				GithubUser:    strPtr("setsuwww"),
				ActivityScore: 120,
			},
		},
		{
			label:      "Developer 2 (Member)",
			agencySlug: agency1.Slug,
			record: model.User{
				AgencyID:      strPtr(agency1.ID),
				FullName:      "Member Developer Nusantara",
				Username:      "dev_member",
				Email:         "dev2@nusantara.dev",
				PasswordHash:  passwordHash,
				Role:          middleware.RoleDeveloper,
				JobBadge:      "Frontend Specialist",
				GithubUser:    strPtr("katir-dev"),
				ActivityScore: 85,
			},
		},
		{
			label:      "Client 1 (Agency 1)",
			agencySlug: agency1.Slug,
			record: model.User{
				AgencyID:      strPtr(agency1.ID),
				FullName:      "Acme Corporation Client",
				Username:      "client_acme",
				Email:         "client1@acme.com",
				PasswordHash:  passwordHash,
				Role:          middleware.RoleClient,
				JobBadge:      "Client Partner",
				ActivityScore: 0,
			},
		},
		{
			label:      "Client 2 (Agency 1)",
			agencySlug: agency1.Slug,
			record: model.User{
				AgencyID:      strPtr(agency1.ID),
				FullName:      "Bintang Pratama Client",
				Username:      "client_bintang",
				Email:         "client2@bintang.com",
				PasswordHash:  passwordHash,
				Role:          middleware.RoleClient,
				JobBadge:      "Client Partner",
				ActivityScore: 0,
			},
		},
		{
			label:      "Client 3 (Agency 2)",
			agencySlug: agency2.Slug,
			record: model.User{
				AgencyID:      strPtr(agency2.ID),
				FullName:      "Cakrawala Digital Client",
				Username:      "client_cakrawala",
				Email:         "client3@cakrawala.com",
				PasswordHash:  passwordHash,
				Role:          middleware.RoleClient,
				JobBadge:      "Client Partner",
				ActivityScore: 0,
			},
		},
		{
			label:      "Client 4 (Agency 2)",
			agencySlug: agency2.Slug,
			record: model.User{
				AgencyID:      strPtr(agency2.ID),
				FullName:      "Dirgantara Tech Client",
				Username:      "client_dirgantara",
				Email:         "client4@dirgantara.com",
				PasswordHash:  passwordHash,
				Role:          middleware.RoleClient,
				JobBadge:      "Client Partner",
				ActivityScore: 0,
			},
		},
	}

	usersByEmail := make(map[string]model.User, len(userSeeds))
	for _, seed := range userSeeds {
		var user model.User
		if err := db.Where(model.User{Email: seed.record.Email}).Attrs(seed.record).FirstOrCreate(&user).Error; err != nil {
			return fmt.Errorf("failed to seed user %s: %w", seed.record.Email, err)
		}
		usersByEmail[user.Email] = user
	}

	client1 := usersByEmail["client1@acme.com"]
	client3 := usersByEmail["client3@cakrawala.com"]

	// 3. Seed 2 Sample Projects across separate agencies for multi-tenant isolation testing
	projectSeeds := []model.Project{
		{
			AgencyID:       agency1.ID,
			ClientID:       client1.ID,
			Title:          "Acme Commerce Platform Rebuild",
			Description:    "Multi-tenant B2B storefront and order management platform delivered by Nusantara Digital Studio.",
			ApprovalStatus: "accepted",
			LifecycleStage: "Development",
		},
		{
			AgencyID:       agency2.ID,
			ClientID:       client3.ID,
			Title:          "Cakrawala Analytics Portal",
			Description:    "Executive reporting and telemetry dashboard proposal submitted to Garuda Creative Labs.",
			ApprovalStatus: "pending",
			LifecycleStage: "Succeed",
		},
	}

	seededProjects := make([]model.Project, 0, len(projectSeeds))
	for _, proj := range projectSeeds {
		var existing model.Project
		if err := db.Where(model.Project{
			AgencyID: proj.AgencyID,
			ClientID: proj.ClientID,
			Title:    proj.Title,
		}).Attrs(proj).FirstOrCreate(&existing).Error; err != nil {
			return fmt.Errorf("failed to seed project %q: %w", proj.Title, err)
		}
		seededProjects = append(seededProjects, existing)
	}

	// 4. Print seeded credentials and tenant summary
	sep := strings.Repeat("=", 86)
	fmt.Println()
	fmt.Println(sep)
	fmt.Println("SEVIOR DATABASE SEEDER COMPLETED (IDEMPOTENT)")
	fmt.Println(sep)
	fmt.Printf("Default Password (all dummy accounts): %s\n\n", DefaultSeedPassword)

	fmt.Println("Agencies:")
	fmt.Printf("  - %-26s | slug: %-18s | tier: %-10s | id: %s\n", agency1.Name, agency1.Slug, agency1.SubscriptionTier, agency1.ID)
	fmt.Printf("  - %-26s | slug: %-18s | tier: %-10s | id: %s\n\n", agency2.Name, agency2.Slug, agency2.SubscriptionTier, agency2.ID)

	fmt.Println("Accounts:")
	fmt.Printf("  %-22s | %-24s | %-18s | %-13s | %s\n", "LABEL", "EMAIL", "USERNAME", "ROLE", "AGENCY")
	fmt.Println("  " + strings.Repeat("-", 96))
	for _, seed := range userSeeds {
		fmt.Printf("  %-22s | %-24s | %-18s | %-13s | %s\n",
			seed.label, seed.record.Email, seed.record.Username, seed.record.Role, seed.agencySlug)
	}

	fmt.Println("\nSample Projects:")
	for _, proj := range seededProjects {
		fmt.Printf("  - %-34s | status: %-8s | stage: %-11s | agency_id: %s\n",
			proj.Title, proj.ApprovalStatus, proj.LifecycleStage, proj.AgencyID)
	}
	fmt.Println(sep)
	fmt.Println()

	return nil
}
