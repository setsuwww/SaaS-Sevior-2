PostgreSQL Database Schema (Neon)


1. Entity Relationship Overview

• agencies (1) -> (N) users
• agencies (1) -> (N) projects
• projects (1) -> (1) project_teams -> (N) project_team_members
• projects (1) -> (1) project_handovers
• projects (1) -> (1) project_reviews
• projects (1) -> (N) git_activity_logs
• projects (1) -> (N) project_comments
• projects (1) -> (N) invoices
• project_teams (1) -> (1) team_chat_rooms -> (N) team_chat_messages

2. Table Definitions (SQL DDL)

sql
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Agencies (Tenants)
CREATE TABLE agencies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(150) NOT NULL,
    slug VARCHAR(150) UNIQUE NOT NULL,
    subscription_tier VARCHAR(20) NOT NULL DEFAULT 'free', -- free, pro, enterprise
    logo_url TEXT,
    banner_url TEXT,
    phone VARCHAR(30),
    email VARCHAR(150),
    portfolio_url TEXT,
    description TEXT,
    average_rating NUMERIC(3,2) NOT NULL DEFAULT 0,
    total_reviews INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Users (RBAC & Profiles)
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    agency_id UUID REFERENCES agencies(id) ON DELETE CASCADE, -- NULL only for @sevior.dev internal staff
    full_name VARCHAR(150) NOT NULL,
    username VARCHAR(100) UNIQUE NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role VARCHAR(30) NOT NULL CHECK (role IN ('admin', 'agency_owner', 'developer', 'client')),
    avatar_url TEXT,
    job_badge VARCHAR(100) DEFAULT 'Web Development', -- e.g., Web Development, Software Engineering
    github_username VARCHAR(100),
    activity_score INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_users_agency_role ON users(agency_id, role);

-- 3. Projects
CREATE TABLE projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    agency_id UUID NOT NULL REFERENCES agencies(id) ON DELETE CASCADE,
    client_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    approval_status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (approval_status IN ('pending', 'accepted', 'rejected')),
    lifecycle_stage VARCHAR(30) NOT NULL DEFAULT 'Succeed' CHECK (
        lifecycle_stage IN ('Succeed', 'Requirement', 'Schema & UI/UX', 'Initialization', 'Development', 'Testing', 'Build', 'Done')
    ),
    github_repo_name VARCHAR(150),
    github_repo_url TEXT,
    github_webhook_secret TEXT,
    deadline DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_projects_agency ON projects(agency_id);
CREATE INDEX idx_projects_client ON projects(client_id);

-- 4. Project Teams & Members
CREATE TABLE project_teams (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    agency_id UUID NOT NULL REFERENCES agencies(id) ON DELETE CASCADE,
    project_id UUID UNIQUE NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    room_name VARCHAR(120) NOT NULL DEFAULT 'General Team Room',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE project_team_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    team_id UUID NOT NULL REFERENCES project_teams(id) ON DELETE CASCADE,
    developer_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    is_leader BOOLEAN NOT NULL DEFAULT FALSE,
    assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(team_id, developer_id)
);

-- 5. Project Handovers (Required when lifecycle_stage = 'Done')
CREATE TABLE project_handovers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    agency_id UUID NOT NULL REFERENCES agencies(id) ON DELETE CASCADE,
    project_id UUID UNIQUE NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    submitted_by UUID NOT NULL REFERENCES users(id),
    zip_file_url TEXT NOT NULL,
    github_repo_url TEXT NOT NULL,
    documentation_content TEXT NOT NULL,
    submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Client Mandatory Reviews & Testimonials
CREATE TABLE project_reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    agency_id UUID NOT NULL REFERENCES agencies(id) ON DELETE CASCADE,
    project_id UUID UNIQUE NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    client_id UUID NOT NULL REFERENCES users(id),
    rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
    testimonial TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. GitHub Track-Only Activity Logs
CREATE TABLE git_activity_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    agency_id UUID NOT NULL REFERENCES agencies(id) ON DELETE CASCADE,
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    developer_id UUID REFERENCES users(id) ON DELETE SET NULL,
    github_username VARCHAR(100) NOT NULL,
    delivery_id VARCHAR(100) UNIQUE NOT NULL, -- For webhook idempotency
    event_type VARCHAR(20) NOT NULL CHECK (event_type IN ('branch', 'add', 'commit', 'push', 'pull')),
    branch_name VARCHAR(150) NOT NULL,
    parent_branch VARCHAR(150), -- Used for Branch Tree (Akar Branch) visualization
    commit_hash VARCHAR(64),
    commit_message TEXT,
    occurred_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_git_logs_project_dev ON git_activity_logs(project_id, developer_id);

-- 8. Project Comments (Client <-> Agency Owner / Leader Developer)
CREATE TABLE project_comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    agency_id UUID NOT NULL REFERENCES agencies(id) ON DELETE CASCADE,
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    sender_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    message TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Team Chat Messages (Developer Internal Room)
CREATE TABLE team_chat_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    agency_id UUID NOT NULL REFERENCES agencies(id) ON DELETE CASCADE,
    team_id UUID NOT NULL REFERENCES project_teams(id) ON DELETE CASCADE,
    sender_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    message TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. Invoices
CREATE TABLE invoices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    agency_id UUID NOT NULL REFERENCES agencies(id) ON DELETE CASCADE,
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE RESTRICT,
    client_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    invoice_number VARCHAR(50) UNIQUE NOT NULL,
    amount NUMERIC(15, 2) NOT NULL,
    status VARCHAR(20) NOT NULL CHECK (status IN ('Paid', 'Late', 'Unpaid', 'Cancelled', 'Overdue')),
    issued_date DATE NOT NULL,
    due_date DATE NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_invoices_agency_status_date ON invoices(agency_id, status, issued_date);
Use code with caution.
