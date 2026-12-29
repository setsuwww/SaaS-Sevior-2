export const SESSION_COOKIE_NAME = "sevior_session";
export const SESSION_MAX_AGE_SECONDS = 7 * 24 * 3600;

export type SessionRole =
  | "admin"
  | "agency_owner"
  | "developer"
  | "client";

export interface SessionClaims {
  user_id: string;
  agency_id: string;
  role: SessionRole;
  agency_name?: string;
  agency_slug?: string;
  exp?: number;
  iat?: number;
}

export interface SessionUser {
  user_id: string;
  agency_id: string;
  role: SessionRole;
  agency_name: string;
  agency_slug: string;
  full_name?: string;
  username?: string;
  email?: string;
  avatar_url?: string | null;
  job_badge?: string;
  github_username?: string | null;
  activity_score?: number;
}

export interface PublicAgency {
  id: string;
  name: string;
  slug: string;
  logo_url?: string | null;
  banner_url?: string | null;
  phone?: string | null;
  email?: string | null;
  portfolio_url?: string | null;
  description?: string | null;
  average_rating?: number;
  total_reviews?: number;
}

export interface TenantProject {
  id: string;
  agency_id: string;
  client_id: string;
  title: string;
  description: string;
  approval_status: "pending" | "accepted" | "rejected";
  lifecycle_stage: string;
  created_at: string;
  updated_at: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total_items: number;
  total_pages: number;
}

export interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: PaginationMeta;
  error_code?: string;
}

const VALID_ROLES: ReadonlySet<string> = new Set<SessionRole>([
  "admin",
  "agency_owner",
  "developer",
  "client",
]);

const PROTECTED_PREFIXES: readonly string[] = [
  "/admin",
  "/owner",
  "/developer",
  "/client",
  "/dashboard",
  "/settings",
];

const PUBLIC_AUTH_PATHS: readonly string[] = ["/", "/login", "/register"];

export function isSessionRole(value: unknown): value is SessionRole {
  return typeof value === "string" && VALID_ROLES.has(value);
}

export function normalizeLegacyRole(value: unknown): SessionRole | null {
  if (isSessionRole(value)) return value;
  if (typeof value !== "string") return null;
  switch (value.toUpperCase()) {
    case "ADMIN":
      return "agency_owner";
    case "DEVELOPER":
      return "developer";
    case "CLIENT":
      return "client";
    case "SUPER_ADMIN":
    case "INTERNAL_ADMIN":
      return "admin";
    default:
      return null;
  }
}

export function getDashboardPathForRole(role: SessionRole): string {
  switch (role) {
    case "agency_owner":
      return "/owner/dashboard";
    case "developer":
      return "/developer/dashboard";
    case "client":
      return "/client/dashboard";
    case "admin":
      return "/owner/dashboard";
  }
}

function base64UrlToUtf8(input: string): string {
  const normalized = input.replace(/-/g, "+").replace(/_/g, "/");
  const padding = "=".repeat((4 - (normalized.length % 4)) % 4);
  const base64 = normalized + padding;
  if (typeof atob === "function") {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  }
  return Buffer.from(base64, "base64").toString("utf8");
}

/**
 * Safely decodes the JWT payload for Edge/UI routing decisions and checks expiration.
 * Cryptographic signature verification always happens on the backend server.
 */
export function decodeSessionPayload(
  token: string | undefined | null,
  nowSeconds: number = Math.floor(Date.now() / 1000)
): SessionClaims | null {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;

  try {
    const raw = JSON.parse(base64UrlToUtf8(parts[1])) as Record<string, unknown>;
    const role = normalizeLegacyRole(raw.role);
    const userId =
      typeof raw.user_id === "string"
        ? raw.user_id
        : typeof raw.user_id === "number"
          ? String(raw.user_id)
          : "";

    if (!role || !userId) return null;

    if (typeof raw.exp === "number" && raw.exp <= nowSeconds) {
      return null;
    }

    const agencyId = typeof raw.agency_id === "string" ? raw.agency_id : "";
    return {
      user_id: userId,
      agency_id: agencyId,
      role,
      agency_name: typeof raw.agency_name === "string" ? raw.agency_name : undefined,
      agency_slug: typeof raw.agency_slug === "string" ? raw.agency_slug : undefined,
      exp: typeof raw.exp === "number" ? raw.exp : undefined,
      iat: typeof raw.iat === "number" ? raw.iat : undefined,
    };
  } catch {
    return null;
  }
}

export function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export function isPublicAuthPath(pathname: string): boolean {
  return PUBLIC_AUTH_PATHS.some(
    (entry) =>
      pathname === entry ||
      (entry !== "/" && pathname.startsWith(`${entry}/`))
  );
}

/**
 * Pure redirect resolver used by Next.js middleware.ts and unit tests.
 * Returns the target pathname (or null if the request should proceed).
 */
export function resolveAuthRedirect(
  pathname: string,
  sessionToken: string | undefined | null,
  legacyRefreshToken?: string | undefined | null,
  nowSeconds?: number
): string | null {
  const session = decodeSessionPayload(sessionToken, nowSeconds);
  const protectedRoute = isProtectedPath(pathname);
  const publicAuthRoute = isPublicAuthPath(pathname);

  if (session && publicAuthRoute) {
    return getDashboardPathForRole(session.role);
  }

  if (protectedRoute && !session) {
    // Allow legacy refresh_token flow strictly for /dashboard/* pages.
    if (pathname.startsWith("/dashboard") && legacyRefreshToken) {
      return null;
    }
    return `/login?callbackUrl=${encodeURIComponent(pathname)}`;
  }

  if (session && pathname.startsWith("/admin") && session.role !== "admin") {
    return getDashboardPathForRole(session.role);
  }

  if (session && pathname.startsWith("/owner") && session.role !== "agency_owner" && session.role !== "admin") {
    return getDashboardPathForRole(session.role);
  }

  if (session && pathname.startsWith("/developer") && session.role !== "developer" && session.role !== "admin") {
    return getDashboardPathForRole(session.role);
  }

  if (session && pathname.startsWith("/client") && session.role !== "client" && session.role !== "admin") {
    return getDashboardPathForRole(session.role);
  }

  return null;
}
