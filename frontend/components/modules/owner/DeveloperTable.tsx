"use client";

import { useEffect, useState } from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import {
  Activity,
  AlertCircle,
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Github,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Users,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useDebounce } from "@/_hooks/use-debounce";
import {
  createOwnerDeveloper,
  deleteOwnerDeveloper,
  getOwnerDevelopers,
  updateOwnerDeveloper,
} from "@/_lib/auth/apiClient";
import {
  JOB_BADGE_OPTIONS,
  type DeveloperRecord,
  type DeveloperSortField,
  type SortOrder,
} from "@/types/developer";

export type { DeveloperRecord } from "@/types/developer";

const DEVELOPERS_QUERY_KEY = ["owner-developers"] as const;
const LIMIT_OPTIONS = [10, 20, 50] as const;

const developerFormSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(150, "Full name must be at most 150 characters"),
  username: z
    .string()
    .trim()
    .min(3, "Username must be at least 3 characters")
    .max(100, "Username must be at most 100 characters"),
  email: z
    .string()
    .trim()
    .email("Enter a valid email address")
    .max(150, "Email must be at most 150 characters"),
  password: z.string().max(128, "Password must be at most 128 characters"),
  job_badge: z.string().trim().min(1, "Select a job badge"),
  github_username: z.string().trim().max(100, "GitHub username is too long"),
  avatar_url: z
    .string()
    .trim()
    .refine(
      (val) =>
        val === "" ||
        val.startsWith("https://") ||
        val.startsWith("http://") ||
        val.startsWith("/"),
      "Avatar URL must start with https://, http://, or /"
    ),
});

type DeveloperFormValues = z.infer<typeof developerFormSchema>;

interface ApiErrorLike extends Error {
  status?: number;
  errorCode?: string;
}

function getInitials(name: string, username: string): string {
  const source = (name || username || "DV").trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

function safeImageUrl(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("/")
  ) {
    return trimmed;
  }
  return null;
}

function sanitizeGithubHandle(raw?: string | null): string | null {
  if (!raw) return null;
  const cleaned = raw.trim().replace(/^@+/, "");
  if (!/^[a-zA-Z0-9-]+$/.test(cleaned)) return null;
  return cleaned;
}

function getJobBadgeVariant(
  badge: string
): "forest" | "secondary" | "outline" {
  switch (badge) {
    case "Software Engineering":
      return "forest";
    case "Frontend Specialist":
      return "secondary";
    case "Backend Engineer":
      return "forest";
    case "UI/UX Designer":
      return "outline";
    default:
      return "secondary";
  }
}

function DeveloperAvatar({ developer }: { developer: DeveloperRecord }) {
  const [imgError, setImgError] = useState(false);
  const src = safeImageUrl(developer.avatar_url);

  if (src && !imgError) {
    return (
      <img
        src={src}
        alt={developer.full_name}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className="size-9 shrink-0 rounded-sm border border-ivory-400 object-cover dark:border-charcoal-700"
      />
    );
  }

  return (
    <div
      className="flex size-9 shrink-0 items-center justify-center rounded-sm border border-forest-300 bg-forest-100 font-mono text-xs font-bold text-forest-800 dark:border-forest-700 dark:bg-forest-900/60 dark:text-forest-200"
      aria-hidden="true"
    >
      {getInitials(developer.full_name, developer.username)}
    </div>
  );
}

interface DeveloperFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingDeveloper: DeveloperRecord | null;
}

function DeveloperFormModal({
  open,
  onOpenChange,
  editingDeveloper,
}: DeveloperFormModalProps) {
  const queryClient = useQueryClient();
  const isEditing = Boolean(editingDeveloper);
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<DeveloperFormValues>({
    resolver: zodResolver(developerFormSchema),
    defaultValues: {
      full_name: "",
      username: "",
      email: "",
      password: "",
      job_badge: JOB_BADGE_OPTIONS[0],
      github_username: "",
      avatar_url: "",
    },
  });

  useEffect(() => {
    if (!open) return;
    setServerError(null);

    if (editingDeveloper) {
      form.reset({
        full_name: editingDeveloper.full_name,
        username: editingDeveloper.username,
        email: editingDeveloper.email,
        password: "",
        job_badge: editingDeveloper.job_badge || JOB_BADGE_OPTIONS[0],
        github_username: editingDeveloper.github_username || "",
        avatar_url: editingDeveloper.avatar_url || "",
      });
    } else {
      form.reset({
        full_name: "",
        username: "",
        email: "",
        password: "",
        job_badge: JOB_BADGE_OPTIONS[0],
        github_username: "",
        avatar_url: "",
      });
    }
  }, [open, editingDeveloper, form]);

  const createMutation = useMutation({
    mutationFn: (values: DeveloperFormValues) =>
      createOwnerDeveloper({
        full_name: values.full_name.trim(),
        username: values.username.trim(),
        email: values.email.trim(),
        password: values.password,
        job_badge: values.job_badge.trim(),
        github_username: values.github_username.trim() || undefined,
        avatar_url: values.avatar_url.trim() || undefined,
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: DEVELOPERS_QUERY_KEY });
      toast.success("Developer created successfully");
      onOpenChange(false);
    },
    onError: (err: ApiErrorLike) => {
      const msg = err.message || "Failed to create developer";
      setServerError(msg);
      toast.error(msg);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({
      id,
      values,
    }: {
      id: string;
      values: DeveloperFormValues;
    }) =>
      updateOwnerDeveloper(id, {
        full_name: values.full_name.trim(),
        username: values.username.trim(),
        email: values.email.trim(),
        password: values.password.trim() ? values.password : undefined,
        job_badge: values.job_badge.trim(),
        github_username: values.github_username.trim(),
        avatar_url: values.avatar_url.trim(),
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: DEVELOPERS_QUERY_KEY });
      toast.success("Developer updated successfully");
      onOpenChange(false);
    },
    onError: (err: ApiErrorLike) => {
      const msg = err.message || "Failed to update developer";
      setServerError(msg);
      toast.error(msg);
    },
  });

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  const handleSubmit = form.handleSubmit((values) => {
    setServerError(null);

    if (!isEditing && values.password.length < 8) {
      form.setError("password", {
        type: "manual",
        message: "Password must be at least 8 characters",
      });
      return;
    }

    if (
      isEditing &&
      values.password.trim().length > 0 &&
      values.password.length < 8
    ) {
      form.setError("password", {
        type: "manual",
        message: "New password must be at least 8 characters",
      });
      return;
    }

    if (isEditing && editingDeveloper) {
      updateMutation.mutate({ id: editingDeveloper.id, values });
    } else {
      createMutation.mutate(values);
    }
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="md">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit Developer" : "Add Developer"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update developer profile details, specialization badge, and GitHub handle."
              : "Invite a new developer account scoped strictly to your agency tenant."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {serverError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-sm border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              <span>{serverError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="dev-full-name">Full Name</Label>
              <Input
                id="dev-full-name"
                placeholder="Budi Santoso"
                aria-invalid={Boolean(form.formState.errors.full_name)}
                {...form.register("full_name")}
              />
              {form.formState.errors.full_name && (
                <p className="text-xs text-destructive">
                  {form.formState.errors.full_name.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="dev-username">Username</Label>
              <Input
                id="dev-username"
                placeholder="budi_dev"
                aria-invalid={Boolean(form.formState.errors.username)}
                {...form.register("username")}
              />
              {form.formState.errors.username && (
                <p className="text-xs text-destructive">
                  {form.formState.errors.username.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="dev-email">Email</Label>
              <Input
                id="dev-email"
                type="email"
                placeholder="budi@agency.dev"
                aria-invalid={Boolean(form.formState.errors.email)}
                {...form.register("email")}
              />
              {form.formState.errors.email && (
                <p className="text-xs text-destructive">
                  {form.formState.errors.email.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="dev-password">
                {isEditing ? "New Password (Optional)" : "Password"}
              </Label>
              <Input
                id="dev-password"
                type="password"
                placeholder={isEditing ? "Leave blank to keep current" : "Minimum 8 characters"}
                aria-invalid={Boolean(form.formState.errors.password)}
                {...form.register("password")}
              />
              {form.formState.errors.password && (
                <p className="text-xs text-destructive">
                  {form.formState.errors.password.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="dev-job-badge">Job Badge</Label>
              <Controller
                name="job_badge"
                control={form.control}
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onValueChange={field.onChange}
                    disabled={isSubmitting}
                  >
                    <SelectTrigger
                      id="dev-job-badge"
                      aria-invalid={Boolean(form.formState.errors.job_badge)}
                    >
                      <SelectValue placeholder="Select specialization" />
                    </SelectTrigger>
                    <SelectContent>
                      {JOB_BADGE_OPTIONS.map((option) => (
                        <SelectItem key={option} value={option}>
                          {option}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {form.formState.errors.job_badge && (
                <p className="text-xs text-destructive">
                  {form.formState.errors.job_badge.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="dev-github">GitHub Username</Label>
              <Input
                id="dev-github"
                placeholder="octocat"
                aria-invalid={Boolean(form.formState.errors.github_username)}
                {...form.register("github_username")}
              />
              {form.formState.errors.github_username && (
                <p className="text-xs text-destructive">
                  {form.formState.errors.github_username.message}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="dev-avatar-url">Avatar URL (Optional)</Label>
            <Input
              id="dev-avatar-url"
              placeholder="https://avatars.githubusercontent.com/u/..."
              aria-invalid={Boolean(form.formState.errors.avatar_url)}
              {...form.register("avatar_url")}
            />
            {form.formState.errors.avatar_url && (
              <p className="text-xs text-destructive">
                {form.formState.errors.avatar_url.message}
              </p>
            )}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="size-4 animate-spin" />}
              {isEditing ? "Save Changes" : "Create Developer"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function DeveloperTable() {
  const queryClient = useQueryClient();

  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebounce(searchInput, 300);

  const [jobBadgeFilter, setJobBadgeFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<DeveloperSortField>("activity_score");
  const [sortOrder, setSortOrder] = useState<SortOrder>("desc");
  const [page, setPage] = useState<number>(1);
  const [limit, setLimit] = useState<number>(10);

  const [formOpen, setFormOpen] = useState(false);
  const [editingDeveloper, setEditingDeveloper] =
    useState<DeveloperRecord | null>(null);
  const [deletingDeveloper, setDeletingDeveloper] =
    useState<DeveloperRecord | null>(null);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, jobBadgeFilter, sortBy, sortOrder, limit]);

  const queryParams = {
    search: debouncedSearch,
    job_badge: jobBadgeFilter,
    sort_by: sortBy,
    order: sortOrder,
    page,
    limit,
  };

  const {
    data: response,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: [...DEVELOPERS_QUERY_KEY, queryParams],
    queryFn: () => getOwnerDevelopers(queryParams),
    placeholderData: keepPreviousData,
  });

  const developers: DeveloperRecord[] = response?.data ?? [];
  const meta = response?.meta ?? {
    page,
    limit,
    total_items: developers.length,
    total_pages: 1,
  };

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteOwnerDeveloper(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: DEVELOPERS_QUERY_KEY });
      toast.success("Developer deleted successfully");
      setDeletingDeveloper(null);
      if (developers.length === 1 && page > 1) {
        setPage((prev) => Math.max(1, prev - 1));
      }
    },
    onError: (err: ApiErrorLike) => {
      toast.error(err.message || "Failed to delete developer");
    },
  });

  const handleOpenCreate = () => {
    setEditingDeveloper(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (developer: DeveloperRecord) => {
    setEditingDeveloper(developer);
    setFormOpen(true);
  };

  const handleToggleSortOrder = () => {
    setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
  };

  const handleResetFilters = () => {
    setSearchInput("");
    setJobBadgeFilter("all");
    setSortBy("activity_score");
    setSortOrder("desc");
    setPage(1);
  };

  const hasActiveFilters =
    debouncedSearch.trim().length > 0 || jobBadgeFilter !== "all";
  const totalPages = Math.max(1, meta.total_pages || 1);
  const startItem =
    meta.total_items === 0 ? 0 : (meta.page - 1) * meta.limit + 1;
  const endItem = Math.min(meta.total_items, meta.page * meta.limit);

  return (
    <div className="space-y-4">
      <div className="rounded-sm border border-ivory-400 bg-ivory-50 p-4 dark:border-charcoal-700 dark:bg-charcoal-900">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
            <div className="space-y-1.5 sm:col-span-2 lg:col-span-5">
              <Label htmlFor="developer-search">Search</Label>
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-charcoal-400" />
                <Input
                  id="developer-search"
                  placeholder="Name, username, email, or GitHub..."
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>

            <div className="space-y-1.5 lg:col-span-3">
              <Label htmlFor="developer-badge-filter">Job Badge</Label>
              <Select
                value={jobBadgeFilter}
                onValueChange={setJobBadgeFilter}
              >
                <SelectTrigger id="developer-badge-filter">
                  <SelectValue placeholder="All Badges" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Badges</SelectItem>
                  {JOB_BADGE_OPTIONS.map((option) => (
                    <SelectItem key={option} value={option}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5 lg:col-span-4">
              <Label htmlFor="developer-sort-by">Sort</Label>
              <div className="flex items-center gap-2">
                <Select
                  value={sortBy}
                  onValueChange={(value) =>
                    setSortBy(value as DeveloperSortField)
                  }
                >
                  <SelectTrigger id="developer-sort-by" className="flex-1">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="activity_score">
                      Activity Score
                    </SelectItem>
                    <SelectItem value="full_name">Full Name</SelectItem>
                    <SelectItem value="created_at">Date Joined</SelectItem>
                  </SelectContent>
                </Select>

                <Button
                  type="button"
                  variant="outline"
                  onClick={handleToggleSortOrder}
                  aria-label={`Sort order ${sortOrder === "asc" ? "ascending" : "descending"}`}
                  className="shrink-0 font-mono text-xs uppercase"
                >
                  {sortOrder === "asc" ? (
                    <ArrowUp className="size-3.5" />
                  ) : (
                    <ArrowDown className="size-3.5" />
                  )}
                  {sortOrder}
                </Button>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => void refetch()}
              disabled={isFetching}
              aria-label="Refresh developer list"
            >
              <RefreshCw
                className={isFetching ? "size-4 animate-spin" : "size-4"}
              />
            </Button>

            <Button type="button" onClick={handleOpenCreate}>
              <Plus className="size-4" />
              Add Developer
            </Button>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-ivory-300 pt-3 text-xs text-charcoal-600 dark:border-charcoal-800 dark:text-charcoal-300">
          <div className="flex items-center gap-2">
            <Users className="size-3.5 text-forest-600 dark:text-forest-400" />
            <span className="font-mono font-medium">
              {meta.total_items} developer{meta.total_items === 1 ? "" : "s"}
            </span>
            {isFetching && !isLoading && (
              <Badge variant="outline" className="text-[11px]">
                Syncing
              </Badge>
            )}
          </div>

          {hasActiveFilters && (
            <Button
              type="button"
              variant="link"
              size="xs"
              onClick={handleResetFilters}
            >
              Clear filters
            </Button>
          )}
        </div>
      </div>

      {isError && (
        <div
          role="alert"
          className="flex flex-col items-start justify-between gap-3 rounded-sm border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive sm:flex-row sm:items-center"
        >
          <div className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <div>
              <p className="font-semibold">Unable to load developers</p>
              <p className="text-xs opacity-90">
                {error instanceof Error
                  ? error.message
                  : "Please ensure the backend API is running and your session is active."}
              </p>
            </div>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void refetch()}
          >
            <RefreshCw className="size-3.5" />
            Retry
          </Button>
        </div>
      )}

      <div className="overflow-hidden rounded-sm border border-ivory-400 bg-ivory-50 dark:border-charcoal-700 dark:bg-charcoal-900">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Developer</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Job Badge</TableHead>
              <TableHead>GitHub</TableHead>
              <TableHead>Activity Score</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, idx) => (
                <TableRow key={`skeleton-${idx}`}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="size-9 animate-pulse rounded-sm bg-ivory-200 dark:bg-charcoal-800" />
                      <div className="space-y-1.5">
                        <div className="h-3.5 w-28 animate-pulse rounded-xs bg-ivory-200 dark:bg-charcoal-800" />
                        <div className="h-3 w-20 animate-pulse rounded-xs bg-ivory-200 dark:bg-charcoal-800" />
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="h-3.5 w-36 animate-pulse rounded-xs bg-ivory-200 dark:bg-charcoal-800" />
                  </TableCell>
                  <TableCell>
                    <div className="h-5 w-28 animate-pulse rounded-xs bg-ivory-200 dark:bg-charcoal-800" />
                  </TableCell>
                  <TableCell>
                    <div className="h-3.5 w-20 animate-pulse rounded-xs bg-ivory-200 dark:bg-charcoal-800" />
                  </TableCell>
                  <TableCell>
                    <div className="h-5 w-16 animate-pulse rounded-xs bg-ivory-200 dark:bg-charcoal-800" />
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="ml-auto h-7 w-16 animate-pulse rounded-xs bg-ivory-200 dark:bg-charcoal-800" />
                  </TableCell>
                </TableRow>
              ))
            ) : developers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="py-12">
                  <div className="mx-auto flex max-w-sm flex-col items-center gap-3 text-center">
                    <div className="flex size-10 items-center justify-center rounded-sm border border-ivory-400 bg-ivory-100 text-charcoal-500 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-ivory-200">
                      <Users className="size-5" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-charcoal-900 dark:text-ivory-50">
                        {hasActiveFilters
                          ? "No matching developers"
                          : "No developers yet"}
                      </p>
                      <p className="text-xs text-charcoal-500 dark:text-charcoal-300">
                        {hasActiveFilters
                          ? "Adjust your search keyword or job badge filter to view more results."
                          : "Add your first developer account to start assigning projects and tracking activity."}
                      </p>
                    </div>
                    {hasActiveFilters ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleResetFilters}
                      >
                        Reset Filters
                      </Button>
                    ) : (
                      <Button
                        type="button"
                        size="sm"
                        onClick={handleOpenCreate}
                      >
                        <Plus className="size-3.5" />
                        Add Developer
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              developers.map((developer) => {
                const githubHandle = sanitizeGithubHandle(
                  developer.github_username
                );

                return (
                  <TableRow key={developer.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <DeveloperAvatar developer={developer} />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-charcoal-900 dark:text-ivory-50">
                            {developer.full_name}
                          </p>
                          <p className="truncate font-mono text-xs text-charcoal-500 dark:text-charcoal-300">
                            @{developer.username}
                          </p>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell className="text-sm text-charcoal-700 dark:text-ivory-200">
                      {developer.email}
                    </TableCell>

                    <TableCell>
                      <Badge variant={getJobBadgeVariant(developer.job_badge)}>
                        {developer.job_badge || "Developer"}
                      </Badge>
                    </TableCell>

                    <TableCell>
                      {githubHandle ? (
                        <a
                          href={`https://github.com/${githubHandle}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-forest-700 hover:underline dark:text-forest-300"
                        >
                          <Github className="size-3.5" />
                          @{githubHandle}
                        </a>
                      ) : (
                        <span className="font-mono text-xs text-charcoal-400">
                          —
                        </span>
                      )}
                    </TableCell>

                    <TableCell>
                      <Badge
                        variant={
                          developer.activity_score >= 100
                            ? "forest"
                            : "secondary"
                        }
                        className="font-mono"
                      >
                        <Activity className="size-3" />
                        {developer.activity_score}
                      </Badge>
                    </TableCell>

                    <TableCell className="text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => handleOpenEdit(developer)}
                          aria-label={`Edit ${developer.full_name}`}
                        >
                          <Pencil className="size-3.5" />
                          Edit
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setDeletingDeveloper(developer)}
                          aria-label={`Delete ${developer.full_name}`}
                          className="border-destructive/30 text-destructive hover:border-destructive/60 hover:bg-destructive/10"
                        >
                          <Trash2 className="size-3.5" />
                          Delete
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>

        <div className="flex flex-col gap-3 border-t border-ivory-300 bg-ivory-100/60 px-4 py-3 sm:flex-row sm:items-center sm:justify-between dark:border-charcoal-800 dark:bg-charcoal-800/40">
          <div className="flex flex-wrap items-center gap-3 text-xs text-charcoal-600 dark:text-charcoal-300">
            <span className="font-mono">
              Showing {startItem}–{endItem} of {meta.total_items}
            </span>

            <div className="flex items-center gap-2">
              <Label htmlFor="developer-limit-select" className="font-normal">
                Rows per page
              </Label>
              <Select
                value={String(limit)}
                onValueChange={(value) => setLimit(Number(value))}
              >
                <SelectTrigger
                  id="developer-limit-select"
                  size="sm"
                  className="w-[74px]"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {LIMIT_OPTIONS.map((option) => (
                    <SelectItem key={option} value={String(option)}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-charcoal-600 dark:text-charcoal-300">
              Page {meta.page} of {totalPages}
            </span>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setPage((prev) => Math.max(1, prev - 1))}
              disabled={meta.page <= 1 || isFetching}
            >
              <ChevronLeft className="size-3.5" />
              Previous
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
              disabled={meta.page >= totalPages || isFetching}
            >
              Next
              <ChevronRight className="size-3.5" />
            </Button>
          </div>
        </div>
      </div>

      <DeveloperFormModal
        open={formOpen}
        onOpenChange={setFormOpen}
        editingDeveloper={editingDeveloper}
      />

      <AlertDialog
        open={Boolean(deletingDeveloper)}
        onOpenChange={(open) => {
          if (!open && !deleteMutation.isPending) {
            setDeletingDeveloper(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Developer</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove{" "}
              <span className="font-semibold text-charcoal-900 dark:text-ivory-100">
                {deletingDeveloper?.full_name}
              </span>{" "}
              (@{deletingDeveloper?.username}) from your agency? This action
              cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteMutation.isPending}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={deleteMutation.isPending}
              onClick={(e) => {
                e.preventDefault();
                if (deletingDeveloper) {
                  deleteMutation.mutate(deletingDeveloper.id);
                }
              }}
            >
              {deleteMutation.isPending && (
                <Loader2 className="size-4 animate-spin" />
              )}
              Confirm Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
