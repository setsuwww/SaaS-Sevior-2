import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { middleware } from "@/middleware";
import { apiFetch, getPublicAgencies } from "@/_lib/auth/apiClient";
import {
  decodeSessionPayload,
  getDashboardPathForRole,
  resolveAuthRedirect,
  SESSION_COOKIE_NAME,
} from "@/_lib/auth/session";

function createFakeJwt(payload: Record<string, unknown>): string {
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${header}.${body}.test-signature`;
}

describe("session helpers & persistent redirect rules", () => {
  const nowSec = Math.floor(Date.now() / 1000);
  const futureExp = nowSec + 3600;
  const pastExp = nowSec - 60;

  it("maps each role to its canonical dashboard path", () => {
    expect(getDashboardPathForRole("agency_owner")).toBe("/owner/dashboard");
    expect(getDashboardPathForRole("developer")).toBe("/developer/dashboard");
    expect(getDashboardPathForRole("client")).toBe("/client/dashboard");
    expect(getDashboardPathForRole("admin")).toBe("/owner/dashboard");
  });

  it("decodes valid unexpired sevior_session tokens and rejects expired or malformed ones", () => {
    const valid = createFakeJwt({
      user_id: "u-1",
      agency_id: "a-1",
      role: "agency_owner",
      agency_name: "Alpha Studio",
      agency_slug: "alpha-studio",
      exp: futureExp,
    });
    const decoded = decodeSessionPayload(valid, nowSec);
    expect(decoded).not.toBeNull();
    expect(decoded?.role).toBe("agency_owner");
    expect(decoded?.agency_id).toBe("a-1");

    const expired = createFakeJwt({
      user_id: "u-1",
      agency_id: "a-1",
      role: "agency_owner",
      exp: pastExp,
    });
    expect(decodeSessionPayload(expired, nowSec)).toBeNull();
    expect(decodeSessionPayload("invalid.token", nowSec)).toBeNull();
    expect(decodeSessionPayload(undefined, nowSec)).toBeNull();
  });

  it("redirects authenticated users away from /, /login, and /register to their role dashboard", () => {
    const ownerToken = createFakeJwt({ user_id: "u-1", agency_id: "a-1", role: "agency_owner", exp: futureExp });
    const devToken = createFakeJwt({ user_id: "u-2", agency_id: "a-1", role: "developer", exp: futureExp });
    const clientToken = createFakeJwt({ user_id: "u-3", agency_id: "a-1", role: "client", exp: futureExp });

    expect(resolveAuthRedirect("/", ownerToken, null, nowSec)).toBe("/owner/dashboard");
    expect(resolveAuthRedirect("/login", ownerToken, null, nowSec)).toBe("/owner/dashboard");
    expect(resolveAuthRedirect("/register", ownerToken, null, nowSec)).toBe("/owner/dashboard");
    expect(resolveAuthRedirect("/login", devToken, null, nowSec)).toBe("/developer/dashboard");
    expect(resolveAuthRedirect("/register", clientToken, null, nowSec)).toBe("/client/dashboard");
  });

  it("redirects unauthenticated users from protected dashboards to /login", () => {
    expect(resolveAuthRedirect("/owner/dashboard", null, null, nowSec)).toBe(
      "/login?callbackUrl=%2Fowner%2Fdashboard"
    );
    expect(resolveAuthRedirect("/developer/dashboard", undefined, null, nowSec)).toBe(
      "/login?callbackUrl=%2Fdeveloper%2Fdashboard"
    );
    expect(resolveAuthRedirect("/client/dashboard", "bad-token", null, nowSec)).toBe(
      "/login?callbackUrl=%2Fclient%2Fdashboard"
    );
  });

  it("enforces role boundaries on cross-role dashboard access", () => {
    const clientToken = createFakeJwt({ user_id: "u-3", agency_id: "a-1", role: "client", exp: futureExp });
    expect(resolveAuthRedirect("/owner/dashboard", clientToken, null, nowSec)).toBe("/client/dashboard");
    expect(resolveAuthRedirect("/client/dashboard", clientToken, null, nowSec)).toBeNull();
  });
});

describe("Next.js middleware.ts cookie handling", () => {
  const futureExp = Math.floor(Date.now() / 1000) + 3600;

  it("redirects / to /owner/dashboard when sevior_session cookie is valid", () => {
    const token = createFakeJwt({
      user_id: "u-1",
      agency_id: "a-1",
      role: "agency_owner",
      exp: futureExp,
    });
    const req = new NextRequest("http://localhost:3000/", {
      headers: { cookie: `${SESSION_COOKIE_NAME}=${token}` },
    });
    const res = middleware(req);
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe("http://localhost:3000/owner/dashboard");
  });

  it("redirects /owner/dashboard to /login when sevior_session cookie is missing", () => {
    const req = new NextRequest("http://localhost:3000/owner/dashboard");
    const res = middleware(req);
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe(
      "http://localhost:3000/login?callbackUrl=%2Fowner%2Fdashboard"
    );
  });

  it("allows unauthenticated access to / and /login", () => {
    expect(middleware(new NextRequest("http://localhost:3000/")).status).toBe(200);
    expect(middleware(new NextRequest("http://localhost:3000/login")).status).toBe(200);
  });
});

describe("apiClient credentials & envelope handling", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("always sends credentials: include on API requests", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          message: "Public agencies retrieved",
          data: [{ id: "1", name: "Sevior Alpha Studio", slug: "sevior-alpha" }],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );

    const res = await getPublicAgencies();
    expect(res.success).toBe(true);
    expect(res.data[0]).toEqual({ id: "1", name: "Sevior Alpha Studio", slug: "sevior-alpha" });
    expect(fetchSpy).toHaveBeenCalledWith(
      "http://localhost:8080/api/v1/public/agencies",
      expect.objectContaining({ credentials: "include" })
    );
  });

  it("throws typed error with status and errorCode when API returns 403", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          success: false,
          message: "Cross-tenant access is forbidden",
          data: null,
          error_code: "TENANT_ISOLATION_VIOLATION",
        }),
        { status: 403, headers: { "Content-Type": "application/json" } }
      )
    );

    await expect(apiFetch("/api/v1/owner/projects/proj-beta-001")).rejects.toMatchObject({
      message: "Cross-tenant access is forbidden",
      status: 403,
      errorCode: "TENANT_ISOLATION_VIOLATION",
    });
    expect(fetchSpy).toHaveBeenCalledWith(
      "http://localhost:8080/api/v1/owner/projects/proj-beta-001",
      expect.objectContaining({ credentials: "include" })
    );
  });
});
