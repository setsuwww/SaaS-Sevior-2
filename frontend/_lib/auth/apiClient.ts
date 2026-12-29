import type {
  ApiEnvelope,
  PublicAgency,
  SessionRole,
  SessionUser,
  TenantProject,
} from "./session";

const DEFAULT_BACKEND_API_URL = "http://localhost:8080/api/v1";

function normalizeApiBaseUrl(rawUrl: string | undefined): string {
  const trimmed = (rawUrl || DEFAULT_BACKEND_API_URL).trim().replace(/\/+$/, "");
  return trimmed.endsWith("/api/v1") ? trimmed : `${trimmed}/api/v1`;
}

export const API_BASE_URL = normalizeApiBaseUrl(process.env.NEXT_PUBLIC_API_URL);

function buildBackendUrl(path: string): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const relativePath = normalizedPath.startsWith("/api/v1/")
    ? normalizedPath.slice("/api/v1".length)
    : normalizedPath === "/api/v1"
      ? ""
      : normalizedPath;
  return `${API_BASE_URL}${relativePath}`;
}

export interface RegisterPayload {
  full_name: string;
  username?: string;
  email: string;
  password: string;
  role?: SessionRole;
  agency_id?: string;
  agency_name?: string;
  agency_slug?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export async function apiFetch<T>(
  path: string,
  init: RequestInit = {}
): Promise<ApiEnvelope<T>> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(buildBackendUrl(path), {
    ...init,
    headers,
    credentials: "include",
    cache: "no-store",
  });

  const payload = (await response.json().catch(() => ({
    success: false,
    message: "Invalid server response",
    data: null as T,
    error_code: "INVALID_RESPONSE",
  }))) as ApiEnvelope<T>;

  if (!response.ok) {
    const err = new Error(payload.message || `Request failed with status ${response.status}`) as Error & {
      status?: number;
      errorCode?: string;
    };
    err.status = response.status;
    err.errorCode = payload.error_code;
    throw err;
  }

  return payload;
}

export function registerAccount(payload: RegisterPayload): Promise<ApiEnvelope<SessionUser>> {
  return apiFetch<SessionUser>("/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function loginAccount(payload: LoginPayload): Promise<ApiEnvelope<SessionUser>> {
  return apiFetch<SessionUser>("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function getCurrentSession(): Promise<ApiEnvelope<SessionUser>> {
  return apiFetch<SessionUser>("/auth/me", {
    method: "GET",
  });
}

export function logoutAccount(): Promise<ApiEnvelope<null>> {
  return apiFetch<null>("/auth/logout", {
    method: "POST",
  });
}

export function getPublicAgencies(): Promise<ApiEnvelope<PublicAgency[]>> {
  return apiFetch<PublicAgency[]>("/public/agencies", {
    method: "GET",
  });
}

export function getOwnerProjects(): Promise<ApiEnvelope<TenantProject[]>> {
  return apiFetch<TenantProject[]>("/owner/projects", {
    method: "GET",
  });
}

export function getOwnerProjectById(projectId: string): Promise<ApiEnvelope<TenantProject>> {
  return apiFetch<TenantProject>(`/owner/projects/${encodeURIComponent(projectId)}`, {
    method: "GET",
  });
}
