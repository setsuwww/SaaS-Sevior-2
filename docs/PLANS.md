Implementation Plan & Architectural Standards


1. Engineering Principles

Every line of code generated for Sevior must adhere to four core pillars:
1. Structured: Strict separation of concerns across layers (HTTP Handler -> Service/Usecase -> Repository -> Database). Never place SQL queries inside HTTP handlers or React components.
2. Consistent: Unified naming conventions (snake_case in PostgreSQL & JSON payloads, camelCase in TypeScript frontend, PascalCase for exported Go structs/TS types), standardized API response envelopes, and predictable error codes.
3. Scalable: Stateless Go backend ready for horizontal scaling, indexed database queries scoped by agency_id, server-side pagination for all list endpoints, and event-driven webhook ingestion for GitHub activity.
4. Maintainable: Small, single-responsibility functions (< 50 lines where possible), explicit TypeScript interfaces (zero any), comprehensive input validation, and clear domain boundaries.

2. Directory Structure Blueprint


Backend (server/ - Golang Gin)

Show Code
Download diagram SVG

Frontend (client/ - Next.js App Router)

text
client/
├── src/
│   ├── app/
│   │   ├── (auth)/              # Login, Register, Agency Onboarding
│   │   ├── (dashboard)/
│   │   │   ├── owner/           # Agency Owner routes
│   │   │   ├── developer/       # Developer routes
│   │   │   └── client/          # Client routes
│   ├── components/
│   │   ├── ui/                  # Shadcn/ui primitives
│   │   ├── shared/              # DataTable (debounce, pagination), Kanban, Milestone, BranchTree
│   │   └── modules/             # Domain-specific components (ChatRoom, HandoverForm, InvoiceTable)
│   ├── hooks/                   # Custom React hooks (useDebounce, usePagination, useTenantQuery)
│   ├── services/                # Typed Axios/Fetch API clients mapped to docs/servers/API_CONTRACT.md
│   └── types/                   # TypeScript interfaces mirroring backend DTOs
Use code with caution.

3. Phased Execution Roadmap

• Phase 1: Foundation & Multi-Tenant Auth: Database migrations (SCHEMA.md), JWT authentication, RBAC middleware, and agency_id context injection.
• Phase 2: Agency Owner Core: Developer CRUD (with debounced search, filter, sort, pagination), Client directory, Project approval (Accept/Reject), and Team assignment.
• Phase 3: Project Lifecycle & Handover: Sequential status dropdown state machine (Succeed -> Done), .zip upload handling, documentation validation, and My Project handover view.
• Phase 4: GitHub Track-Only Engine: GitHub API repo creation + auto-collaborator assignment, Webhook receiver endpoint, Branch Tree visualization, and Developer Activity Leaderboard.
• Phase 5: Real-Time Collaboration & Billing: Project comments, Leader-Client unlocked chat, Team chat room (with rename), Invoice management, and Client mandatory star rating/testimonial.
