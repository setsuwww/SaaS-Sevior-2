export type DeveloperStatus = "Active" | "Inactive" | "Available" | "Busy";

export interface Developer {
    id: string;
    fullName: string;
    email: string;
    phone: string;
    role: string;
    status: DeveloperStatus;
    joinedDate: string;
    performanceRating: number;
    currentProjects: number;
    completedProjects: number;
    bio: string;
    skills: string[];
    avatarUrl?: string;
    taskCompletionRate?: number;
}

export interface DeveloperStats {
    totalDevelopers: number;
    activeDevelopers: number;
    inactiveDevelopers: number;
    averagePerformanceRating: number;
}

export const JOB_BADGE_OPTIONS = [
  "Software Engineering",
  "Frontend Specialist",
  "Backend Engineer",
  "UI/UX Designer",
] as const;

export type DeveloperSortField = "activity_score" | "full_name" | "created_at";
export type SortOrder = "asc" | "desc";

export interface PaginationMeta {
  page: number;
  limit: number;
  total_items: number;
  total_pages: number;
}

export interface DeveloperRecord {
  id: string;
  agency_id?: string | null;
  full_name: string;
  username: string;
  email: string;
  role: "developer";
  avatar_url?: string | null;
  job_badge: string;
  github_username?: string | null;
  activity_score: number;
  created_at?: string;
  updated_at?: string;
}

export interface DeveloperQueryParams {
  search?: string;
  job_badge?: string;
  sort_by?: DeveloperSortField;
  order?: SortOrder;
  page?: number;
  limit?: number;
}

export interface DeveloperCreatePayload {
  full_name: string;
  username: string;
  email: string;
  password: string;
  job_badge: string;
  github_username?: string;
  avatar_url?: string;
}

export interface DeveloperUpdatePayload {
  full_name?: string;
  username?: string;
  email?: string;
  password?: string;
  job_badge?: string;
  github_username?: string;
  avatar_url?: string;
}
