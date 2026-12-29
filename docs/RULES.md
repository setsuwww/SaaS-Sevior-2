AI Coding Agent Rules & Guardrails


1. Multi-Tenancy Security Rules (CRITICAL)

• Rule 1.1: Every table holding agency-specific resources MUST include an agency_id foreign key.
• Rule 1.2: Extract agency_id exclusively from the verified JWT claims in Go middleware (c.GetString("agency_id")). NEVER trust agency_id passed in request bodies or query parameters from standard users.
• Rule 1.3: Every repository SELECT, UPDATE, and DELETE query MUST include WHERE agency_id = $1.

2. State Machine & Business Logic Rules

• Rule 2.1 (Sequential Stage Updates): Project stages must follow the strict sequence: Succeed -> Requirement -> Schema & UI/UX -> Initialization -> Development -> Testing -> Build -> Done. Reject invalid jumps unless explicitly authorized.
• Rule 2.2 (Mandatory Handover Payload): A project CANNOT transition to Done unless zip_file_url, github_repo_url, and documentation_content (minimum 50 characters) are all present and validated.
• Rule 2.3 (Client Review Lock): On completed (Done) projects, enforce the testimonial and star rating (1 to 5) submission flow for the client.
• Rule 2.4 (Client-Leader Chat Gate): Direct discussion between Client and Leader Developer remains locked (403 Forbidden) until the project status is Accepted by the agency_owner.

3. GitHub Integration Guardrails

• Rule 3.1 (Track-Only Scope): NEVER build code diff parsers, side-by-side file comparison UIs, or pull request merge endpoints. Only store and display metadata (event_type, branch_name, commit_hash, commit_message, files_added, author_username, timestamp).
• Rule 3.2 (Webhook Idempotency): Verify X-Hub-Signature-256 on all incoming GitHub webhooks and deduplicate events using delivery_id (X-GitHub-Delivery).

4. Frontend & Code Quality Rules

• Rule 4.1 (No any Type): Strict TypeScript mode enabled. Define explicit interfaces in src/types/ matching docs/servers/API_CONTRACT.md.
• Rule 4.2 (Debounced Search): All search inputs in tables (Developers, Invoices, Git Logs) must use a 300ms debounce hook before triggering API requests.
• Rule 4.3 (Standardized API Envelope): All Go endpoints must return JSON using the exact envelope defined in docs/servers/API_CONTRACT.md.
• Rule 4.4 (Strict Separation): STRICT SEPARATION: Never create Next.js Route Handlers (app/api/**/route.ts). All backend logic and REST endpoints must reside exclusively in backend/ (Golang).
