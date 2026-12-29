const apiUrl = (Cypress.env("API_URL") as string | undefined) || "http://localhost:8080/api/v1";

describe("Authentication, Persistent Session, and Multi-Tenant Isolation", () => {
  it("exposes ONLY id, name, and slug in the public agencies directory on the front page", () => {
    cy.request(`${apiUrl}/public/agencies`).then((response) => {
      expect(response.status).to.eq(200);
      expect(response.body.success).to.eq(true);
      expect(response.body.data).to.be.an("array").and.not.be.empty;

      response.body.data.forEach((agency: Record<string, unknown>) => {
        expect(Object.keys(agency).sort()).to.deep.eq(["id", "name", "slug"]);
      });
    });

    cy.visit("/");
    cy.get('[data-testid="public-agency-directory"]').should("be.visible");
    cy.contains("Sevior Alpha Studio").should("be.visible");
    cy.contains("Northstar Digital Labs").should("be.visible");
  });

  it("registers an Agency Owner, persists session across reload and /, and lands on /owner/dashboard", () => {
    const uniqueId = Date.now();
    const ownerEmail = `owner.${uniqueId}@example.com`;
    const agencyName = `Cypress Studio ${uniqueId}`;

    cy.request("POST", `${apiUrl}/auth/register`, {
      full_name: "Cypress Owner",
      email: ownerEmail,
      password: "password123",
      role: "agency_owner",
      agency_name: agencyName,
    }).then((response) => {
      expect(response.status).to.eq(201);
      expect(response.body.success).to.eq(true);
      expect(response.body.data.role).to.eq("agency_owner");
      expect(response.body.data.agency_name).to.eq(agencyName);
    });

    // Browser automatically holds HttpOnly sevior_session cookie.
    cy.getCookie("sevior_session").should("exist").and("have.property", "httpOnly", true);

    // Navigating to / or /login while authenticated redirects to /owner/dashboard.
    cy.visit("/");
    cy.url().should("include", "/owner/dashboard");
    cy.get('[data-testid="owner-agency-name"]').should("contain.text", agencyName);

    // Simulated reload / tab reopen preserves session.
    cy.reload();
    cy.url().should("include", "/owner/dashboard");
    cy.get('[data-testid="owner-agency-name"]').should("contain.text", agencyName);

    // Visiting /login still redirects back to /owner/dashboard.
    cy.visit("/login");
    cy.url().should("include", "/owner/dashboard");
  });

  it("logs in Agency B and blocks cross-tenant access to Agency A project", () => {
    cy.clearCookies();
    cy.visit("/login");
    cy.get("#email").type("owner.beta@sevior.dev");
    cy.get("#password").type("password123");
    cy.get('button[type="submit"]').click();

    cy.url().should("include", "/owner/dashboard");
    cy.get('[data-testid="owner-agency-name"]').should("contain.text", "Northstar Digital Labs");

    // Agency B MUST receive 403 when attempting to read Agency A's resource.
    cy.request({
      method: "GET",
      url: `${apiUrl}/owner/projects/proj-alpha-001`,
      failOnStatusCode: false,
    }).then((response) => {
      expect(response.status).to.eq(403);
      expect(response.body.error_code).to.eq("TENANT_ISOLATION_VIOLATION");
    });

    // Agency B can only list its own projects.
    cy.request("GET", `${apiUrl}/owner/projects`).then((response) => {
      expect(response.status).to.eq(200);
      const titles = response.body.data.map((p: { title: string }) => p.title);
      expect(titles).to.include("Beta Enterprise Billing Suite");
      expect(titles).to.not.include("Alpha SaaS Analytics Portal");
    });
  });
});
