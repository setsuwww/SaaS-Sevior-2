import type {
  ApiEnvelope,
  PublicAgency,
  SessionRole,
  SessionUser,
  TenantProject,
} from "./session";
import type {
  DeveloperCreatePayload,
  DeveloperQueryParams,
  DeveloperRecord,
  DeveloperUpdatePayload,
} from "@/types/developer";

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

export function getPublicAgencyBySlug(slug: string): Promise<ApiEnvelope<PublicAgency>> {
  return apiFetch<PublicAgency>(`/public/agencies/${encodeURIComponent(slug)}`, {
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

export function getOwnerDevelopers(
  params: DeveloperQueryParams = {}
): Promise<ApiEnvelope<DeveloperRecord[]>> {
  const query = new URLSearchParams();
  if (params.search && params.search.trim() !== "") {
    query.set("search", params.search.trim());
  }
  if (params.job_badge && params.job_badge !== "all") {
    query.set("job_badge", params.job_badge);
  }
  if (params.sort_by) {
    query.set("sort_by", params.sort_by);
  }
  if (params.order) {
    query.set("order", params.order);
  }
  if (params.page) {
    query.set("page", String(params.page));
  }
  if (params.limit) {
    query.set("limit", String(params.limit));
  }

  const suffix = query.toString() ? `?${query.toString()}` : "";
  return apiFetch<DeveloperRecord[]>(`/owner/developers${suffix}`, {
    method: "GET",
  });
}

export function createOwnerDeveloper(
  payload: DeveloperCreatePayload
): Promise<ApiEnvelope<DeveloperRecord>> {
  return apiFetch<DeveloperRecord>("/owner/developers", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateOwnerDeveloper(
  id: string,
  payload: DeveloperUpdatePayload
): Promise<ApiEnvelope<DeveloperRecord>> {
  return apiFetch<DeveloperRecord>(`/owner/developers/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function deleteOwnerDeveloper(id: string): Promise<ApiEnvelope<null>> {
  return apiFetch<null>(`/owner/developers/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

export interface UpdateMyProfilePayload {
  full_name: string;
  username: string;
  avatar_url?: string;
  github_username?: string;
  job_badge?: string;
}

export interface UpdateMyPasswordPayload {
  current_password: string;
  new_password: string;
  confirm_password?: string;
}

export interface UpdateAgencySettingsPayload {
  name: string;
  description?: string;
  phone?: string;
  email?: string;
  portfolio_url?: string;
  logo_url?: string;
  banner_url?: string;
}

export function updateMyProfile(
  payload: UpdateMyProfilePayload
): Promise<ApiEnvelope<SessionUser>> {
  return apiFetch<SessionUser>("/users/me/profile", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function updateMyPassword(
  payload: UpdateMyPasswordPayload
): Promise<ApiEnvelope<null>> {
  return apiFetch<null>("/users/me/password", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function getOwnerAgencySettings(): Promise<ApiEnvelope<PublicAgency>> {
  return apiFetch<PublicAgency>("/owner/agency-settings", {
    method: "GET",
  });
}

export function updateOwnerAgencySettings(
  payload: UpdateAgencySettingsPayload
): Promise<ApiEnvelope<PublicAgency>> {
  return apiFetch<PublicAgency>("/owner/agency-settings", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

