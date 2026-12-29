Sevior - Multi-Tenant Agency & Project Management SaaS


1. Product Vision & Tech Stack

• Domain: Multi-Tenant B2B SaaS for Digital Agencies, Developers, and Clients.
• Frontend: Next.js (App Router), TypeScript, Tailwind CSS, Shadcn/ui.
• Backend: Golang (Gin Framework), GORM / sqlc, PostgreSQL (Neon).
• Multi-Tenancy Core: Strict tenant isolation via agency_id. No cross-agency data leakage is permitted under any circumstance.

2. Role-Based Access Control (RBAC)

1. Internal Admin (@sevior.dev): Platform-wide subscription and tenant health monitoring.
2. Agency Owner (agency_owner): Full administrative control over their agency workspace, developers, project approvals, team assignments, and invoices.
3. Developer (developer): Assigned to project teams; operates either as Leader Developer (can initialize GitHub repositories) or Member Developer.
4. Client (client): Submits project proposals, tracks progress, communicates with the team, and reviews completed projects.

3. Functional Requirements by Role


A. Agency Owner (agency_owner)

1. Developer Management (CRUD):
	• Create, read, update, and delete developers scoped to agency_id.
	• Must support debounced search (300ms), multi-field filtering, column sorting (order), and server-side pagination.
2. Client & Project Directory (Read-Only):
	• View list of agency clients and drill down into their associated projects.
3. Project Oversight & Multi-View Visualization:
	• Switchable project views: Analytics Chart, Data Table, Kanban Board, and Milestone Timeline.
	• Triage: Approve (Accept) or decline (Reject) incoming client project requests.
	• Team Assignment: Assign developers to an accepted project and designate exactly one leader_developer.
	• Discussion: Participate in project comment threads with clients and developers.
4. Invoice Management:
	• Create and manage project invoices with statuses: Paid, Late, Unpaid, Cancelled, Overdue.
	• Support filtering by status and searching/filtering by date range (issued_date / due_date).

B. Developer (developer)

1. Project Lifecycle & Weekly Progress:
	• Update active project stage sequentially:
Succeed -> Requirement -> Schema & UI/UX -> Initialization -> Development -> Testing -> Build -> Done.
	• Handover Form (Triggered when status changes to Done):
		• Mandatory inputs: .zip archive upload, GitHub repository URL, and complete technical documentation (non-empty validation).
2. GitHub Integration (Track-Only):
	• Auto-Provisioning: Leader Developer creates a GitHub repository via backend API; backend automatically invites/assigns all developers in that project team as collaborators.
	• Event Tracking: Ingest GitHub Webhooks (create branch, push, pull_request) to log branch, add, commit, push, and pull activities.
	• Strict Exclusion: Track-only. Do NOT implement code diff viewers, file comparison tools, or PR merge buttons.
3. Team Chat Room:
	• Isolated real-time/polling chat room per project team.
	• Developers can send messages and rename their team chat room.
4. Profile & Agency Leaderboard:
	• Update username, password, avatar URL, and job specialty badge (e.g., Web Development -> Software Engineering).
	• Track contribution metrics (commits, pushes, stage updates) to compute and display the Most Active Developer in the agency.

C. Client (client)

1. Proposal & Multi-View Tracking:
	• Submit new project proposals to an agency.
	• Track active projects via Milestone, Kanban, and Branch Tree (Akar Branch) views.
	• View live project status (Succeed through Done).
2. Collaboration & Comments:
	• Post comments on active projects.
	• Unlock direct discussion with the Leader Developer once the Agency Owner approves (Accept) the project.
3. Developer Git Audit Log:
	• Inspect developer Git activities (add, commit, push, pull) on their project.
	• Filter logs by specific developer name.
4. Completed Handover (My Project) & Mandatory Review:
	• Completed (Done) projects move to My Project.
	• Clicking View displays the .zip archive download, full documentation, GitHub repo link, and full push/commit history.
	• Mandatory Review Gate: Client must submit a star rating (1–5) and written testimonial for the agency upon completion.
