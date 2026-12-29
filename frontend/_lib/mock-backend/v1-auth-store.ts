import crypto from "node:crypto";
import type { NextRequest, NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
  type PublicAgency,
  type SessionClaims,
  type SessionRole,
  type SessionUser,
  type TenantProject,
} from "@/_lib/auth/session";

export interface V1AgencyRecord {
  id: string;
  name: string;
  slug: string;
  subscription_tier: "free" | "pro" | "enterprise";
  created_at: string;
  updated_at: string;
}

export interface V1UserRecord {
  id: string;
  agency_id: string | null;
  full_name: string;
  username: string;
  email: string;
  password_hash: string;
  role: SessionRole;
  created_at: string;
  updated_at: string;
}

export interface V1Store {
  agencies: V1AgencyRecord[];
  users: V1UserRecord[];
  projects: TenantProject[];
}

declare global {
  var __seviorV1Store: V1Store | undefined;
  var __seviorV1JwtSecret: string | undefined;
}

function getSecret(): string {
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.trim().length > 0) {
    return process.env.JWT_SECRET;
  }
  if (!globalThis.__seviorV1JwtSecret) {
    globalThis.__seviorV1JwtSecret = crypto.randomBytes(32).toString("hex");
  }
  return globalThis.__seviorV1JwtSecret;
}

export function hashPasswordV1(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPasswordV1(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const expected = Buffer.from(keyHex, "hex");
  const actual = crypto.scryptSync(password, salt, 64);
  if (expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(expected, actual);
}

function base64UrlEncode(value: Buffer | string): string {
  return Buffer.from(value)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function base64UrlDecode(value: string): string {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const pad = "=".repeat((4 - (normalized.length % 4)) % 4);
  return Buffer.from(normalized + pad, "base64").toString("utf8");
}

export function signSessionJwt(
  payload: Omit<SessionClaims, "iat" | "exp">,
  ttlSeconds: number = SESSION_MAX_AGE_SECONDS
): string {
  const now = Math.floor(Date.now() / 1000);
  const claims: SessionClaims = {
    ...payload,
    iat: now,
    exp: now + ttlSeconds,
  };
  const header = base64UrlEncode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const body = base64UrlEncode(JSON.stringify(claims));
  const sig = base64UrlEncode(
    crypto.createHmac("sha256", getSecret()).update(`${header}.${body}`).digest()
  );
  return `${header}.${body}.${sig}`;
}

export function verifySessionJwt(token: string): SessionClaims | null {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [header, body, sig] = parts;
  const expectedSig = base64UrlEncode(
    crypto.createHmac("sha256", getSecret()).update(`${header}.${body}`).digest()
  );
  const actualBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (actualBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(actualBuf, expectedBuf)) {
    return null;
  }
  try {
    const claims = JSON.parse(base64UrlDecode(body)) as SessionClaims;
    if (!claims.user_id || !claims.role) return null;
    if (typeof claims.exp !== "number" || claims.exp <= Math.floor(Date.now() / 1000)) {
      return null;
    }
    return claims;
  } catch {
    return null;
  }
}

export function extractSessionClaims(request: NextRequest): SessionClaims | null {
  const cookieToken = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (cookieToken) {
    const verified = verifySessionJwt(cookieToken);
    if (verified) return verified;
    return null;
  }
  const authHeader = request.headers.get("authorization") ?? "";
  if (authHeader.startsWith("Bearer ")) {
    const bearer = authHeader.slice(7).trim();
    return verifySessionJwt(bearer);
  }
  return null;
}

export function isSameOriginMutation(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!host) return false;
  try {
    const parsed = new URL(origin);
    return parsed.host === host;
  } catch {
    return false;
  }
}

export function setV1SessionCookie(
  response: NextResponse,
  request: NextRequest,
  token: string
): void {
  const proto = request.headers.get("x-forwarded-proto") ?? "";
  const isSecure = proto === "https" || request.url.startsWith("https://");
  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    path: "/",
    sameSite: "lax",
    secure: isSecure,
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export function clearV1SessionCookie(
  response: NextResponse,
  request: NextRequest
): void {
  const proto = request.headers.get("x-forwarded-proto") ?? "";
  const isSecure = proto === "https" || request.url.startsWith("https://");
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    path: "/",
    sameSite: "lax",
    secure: isSecure,
    maxAge: 0,
  });
}

export function makeSlug(input: string): string {
  const slug = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || `agency-${crypto.randomBytes(3).toString("hex")}`;
}

export function toSessionUser(
  user: V1UserRecord,
  agency: V1AgencyRecord | null
): SessionUser {
  return {
    user_id: user.id,
    agency_id: user.agency_id ?? "",
    role: user.role,
    agency_name: agency?.name ?? "",
    agency_slug: agency?.slug ?? "",
    full_name: user.full_name,
    username: user.username,
    email: user.email,
  };
}

export function getPublicAgenciesList(): PublicAgency[] {
  return getV1Store()
    .agencies.slice()
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((agency) => ({
      id: agency.id,
      name: agency.name,
      slug: agency.slug,
    }));
}

function createInitialV1Store(): V1Store {
  const now = new Date().toISOString();
  const passwordHash = hashPasswordV1("password123");

  const agencyA: V1AgencyRecord = {
    id: "11111111-1111-4111-8111-111111111111",
    name: "Sevior Alpha Studio",
    slug: "sevior-alpha",
    subscription_tier: "pro",
    created_at: now,
    updated_at: now,
  };

  const agencyB: V1AgencyRecord = {
    id: "22222222-2222-4222-8222-222222222222",
    name: "Northstar Digital Labs",
    slug: "northstar-digital",
    subscription_tier: "enterprise",
    created_at: now,
    updated_at: now,
  };

  const users: V1UserRecord[] = [
    {
      id: "aaaa0001-0000-4000-8000-000000000001",
      agency_id: agencyA.id,
      full_name: "Alpha Owner",
      username: "alpha-owner",
      email: "owner.alpha@sevior.dev",
      password_hash: passwordHash,
      role: "agency_owner",
      created_at: now,
      updated_at: now,
    },
    {
      id: "aaaa0002-0000-4000-8000-000000000002",
      agency_id: agencyA.id,
      full_name: "Alpha Developer",
      username: "alpha-dev",
      email: "dev.alpha@sevior.dev",
      password_hash: passwordHash,
      role: "developer",
      created_at: now,
      updated_at: now,
    },
    {
      id: "aaaa0003-0000-4000-8000-000000000003",
      agency_id: agencyA.id,
      full_name: "Alpha Client",
      username: "alpha-client",
      email: "client.alpha@sevior.dev",
      password_hash: passwordHash,
      role: "client",
      created_at: now,
      updated_at: now,
    },
    {
      id: "bbbb0001-0000-4000-8000-000000000001",
      agency_id: agencyB.id,
      full_name: "Beta Owner",
      username: "beta-owner",
      email: "owner.beta@sevior.dev",
      password_hash: passwordHash,
      role: "agency_owner",
      created_at: now,
      updated_at: now,
    },
  ];

  const projects: TenantProject[] = [
    {
      id: "proj-alpha-001",
      agency_id: agencyA.id,
      client_id: "aaaa0003-0000-4000-8000-000000000003",
      title: "Alpha SaaS Analytics Portal",
      description: "Internal multi-tenant analytics dashboard for Sevior Alpha.",
      approval_status: "accepted",
      lifecycle_stage: "Development",
      created_at: now,
      updated_at: now,
    },
    {
      id: "proj-beta-001",
      agency_id: agencyB.id,
      client_id: "bbbb0001-0000-4000-8000-000000000001",
      title: "Beta Enterprise Billing Suite",
      description: "Confidential billing modernization for Northstar Digital.",
      approval_status: "accepted",
      lifecycle_stage: "Testing",
      created_at: now,
      updated_at: now,
    },
  ];

  return {
    agencies: [agencyA, agencyB],
    users,
    projects,
  };
}

export function getV1Store(): V1Store {
  if (!globalThis.__seviorV1Store) {
    globalThis.__seviorV1Store = createInitialV1Store();
  }
  return globalThis.__seviorV1Store;
}
