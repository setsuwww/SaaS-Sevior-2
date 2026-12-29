System Workflows & State Diagrams


1. End-to-End Project Lifecycle Flow

Show Code
Download diagram SVG

2. GitHub Track-Only & Branch Tree Flow

1. Repo Initialization: Leader Developer clicks Initialize Repository on an accepted project. Golang backend calls POST /orgs/{org}/repos (or user repos), saves github_repo_url, registers a webhook pointing to /api/v1/webhooks/github, and loops through project_team_members to call PUT /repos/{owner}/{repo}/collaborators/{github_username}.
2. Webhook Ingestion:
	• Developer executes git branch, git add, git commit, git push, or git pull locally/remotely.
	• GitHub fires push / create webhook events to Golang server.
	• Server validates HMAC signature, maps sender.login to users.github_username, inserts rows into git_activity_logs, and increments users.activity_score.
3. Client Visualization:
	• Branch Tree (Akar Branch): Frontend queries /api/v1/projects/:id/git-logs and renders a node graph using branch_name and parent_branch.
	• Developer Audit Filter: Client selects a developer from dropdown -> filters git_activity_logs by developer_id.

3. Invoice Management Flow

1. Agency Owner generates an invoice linked to a project_id and client_id.
2. Status defaults to Unpaid.
3. Scheduled cron job (or query-time evaluation) flags Unpaid invoices past due_date as Overdue.
4. Owner filters list via status (Paid, Late, Unpaid, Cancelled, Overdue) and date range (start_date to end_date).
