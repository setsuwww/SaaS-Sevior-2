import type {
  ApiEnvelope,
  PublicAgency,
  SessionRole,
  SessionUser,
  TenantProject,
} from "./session";

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "";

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

  const response = await fetch(`${API_BASE_URL}${path}`, {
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
  return apiFetch<SessionUser>("/api/v1/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function loginAccount(payload: LoginPayload): Promise<ApiEnvelope<SessionUser>> {
  return apiFetch<SessionUser>("/api/v1/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function getCurrentSession(): Promise<ApiEnvelope<SessionUser>> {
  return apiFetch<SessionUser>("/api/v1/auth/me", {
    method: "GET",
  });
}

export function logoutAccount(): Promise<ApiEnvelope<null>> {
  return apiFetch<null>("/api/v1/auth/logout", {
    method: "POST",
  });
}

export function getPublicAgencies(): Promise<ApiEnvelope<PublicAgency[]>> {
  return apiFetch<PublicAgency[]>("/api/v1/public/agencies", {
    method: "GET",
  });
}

export function getOwnerProjects(): Promise<ApiEnvelope<TenantProject[]>> {
  return apiFetch<TenantProject[]>("/api/v1/owner/projects", {
    method: "GET",
  });
}

export function getOwnerProjectById(projectId: string): Promise<ApiEnvelope<TenantProject>> {
  return apiFetch<TenantProject>(`/api/v1/owner/projects/${encodeURIComponent(projectId)}`, {
    method: "GET",
  });
}
