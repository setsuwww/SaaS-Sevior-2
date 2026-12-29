package main

import (
	"log"

	"backend/internal/config"
	"backend/internal/seeder"

	"github.com/joho/godotenv"
)

func main() {
	if err := godotenv.Load(); err != nil {
		log.Println("No .env file found, using system environment variables")
	}

	db := config.ConnectSupabaseDB()
	if err := seeder.SeedDatabase(db); err != nil {
		log.Fatalf("Database seeding failed: %v", err)
	}
}
