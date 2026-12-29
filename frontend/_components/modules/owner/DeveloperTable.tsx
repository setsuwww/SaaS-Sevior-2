"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Github,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Users,
} from "lucide-react";
import {
  Badge,
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/_components/ui";
import { EmptyState } from "@/_components/shared/EmptyState";
import { useDebounce } from "@/hooks/useDebounce";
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
  password: z
    .string()
    .max(128, "Password must be at most 128 characters"),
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
        className="w-9 h-9 rounded-sm object-cover border border-ivory-400 dark:border-charcoal-700 shrink-0"
      />
    );
  }

  return (
    <div
      className="w-9 h-9 rounded-sm bg-forest-100 dark:bg-forest-900/60 border border-forest-300 dark:border-forest-700 flex items-center justify-center text-xs font-bold font-mono text-forest-800 dark:text-forest-200 shrink-0"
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
        full_name: values.full_name,
        username: values.username,
        email: values.email,
        password: values.password,
        job_badge: values.job_badge,
        github_username: values.github_username || undefined,
        avatar_url: values.avatar_url || undefined,
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: DEVELOPERS_QUERY_KEY });
      toast.success("Developer account created");
      onOpenChange(false);
    },
    onError: (err: Error) => {
      setServerError(err.message || "Failed to create developer");
    },
  });

  const updateMutation = useMutation({
    mutationFn: (values: DeveloperFormValues) => {
      if (!editingDeveloper) {
        throw new Error("No developer selected for update");
      }
      return updateOwnerDeveloper(editingDeveloper.id, {
        full_name: values.full_name,
        username: values.username,
        email: values.email,
        password: values.password || undefined,
        job_badge: values.job_badge,
        github_username: values.github_username,
        avatar_url: values.avatar_url,
      });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: DEVELOPERS_QUERY_KEY });
      toast.success("Developer account updated");
      onOpenChange(false);
    },
    onError: (err: Error) => {
      setServerError(err.message || "Failed to update developer");
    },
  });

  const isPending = createMutation.isPending || updateMutation.isPending;

  const onSubmit = (values: DeveloperFormValues) => {
    setServerError(null);
    if (!isEditing && values.password.length < 8) {
      form.setError("password", {
        message: "Password must be at least 8 characters",
      });
      return;
    }
    if (isEditing && values.password.length > 0 && values.password.length < 8) {
      form.setError("password", {
        message: "New password must be at least 8 characters",
      });
      return;
    }

    if (isEditing) {
      updateMutation.mutate(values);
    } else {
      createMutation.mutate(values);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-sm border-ivory-400 dark:border-charcoal-700 bg-ivory-50 dark:bg-charcoal-900 text-charcoal-900 dark:text-ivory-100 max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold">
            {isEditing ? "Edit Developer" : "Add Developer"}
          </DialogTitle>
          <DialogDescription className="text-charcoal-600 dark:text-charcoal-400">
            {isEditing
              ? "Update profile details for this agency developer. Leave password blank to keep it unchanged."
              : "Create a new developer account strictly scoped to your agency tenant."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <label
                htmlFor="dev-full-name"
                className="text-xs font-semibold text-charcoal-800 dark:text-ivory-200"
              >
                Full Name
              </label>
              <Input
                id="dev-full-name"
                {...form.register("full_name")}
                placeholder="Budi Santoso"
                className="h-9 rounded-sm bg-ivory-100 dark:bg-charcoal-950 border-ivory-400 dark:border-charcoal-700"
              />
              {form.formState.errors.full_name && (
                <p className="text-[11px] text-destructive">
                  {form.formState.errors.full_name.message}
                </p>
              )}
            </div>

            <div className="space-y-1">
              <label
                htmlFor="dev-username"
                className="text-xs font-semibold text-charcoal-800 dark:text-ivory-200"
              >
                Username
              </label>
              <Input
                id="dev-username"
                {...form.register("username")}
                placeholder="budi_dev"
                className="h-9 rounded-sm bg-ivory-100 dark:bg-charcoal-950 border-ivory-400 dark:border-charcoal-700 font-mono text-xs"
              />
              {form.formState.errors.username && (
                <p className="text-[11px] text-destructive">
                  {form.formState.errors.username.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <label
                htmlFor="dev-email"
                className="text-xs font-semibold text-charcoal-800 dark:text-ivory-200"
              >
                Email
              </label>
              <Input
                id="dev-email"
                type="email"
                {...form.register("email")}
                placeholder="budi@agency.dev"
                className="h-9 rounded-sm bg-ivory-100 dark:bg-charcoal-950 border-ivory-400 dark:border-charcoal-700"
              />
              {form.formState.errors.email && (
                <p className="text-[11px] text-destructive">
                  {form.formState.errors.email.message}
                </p>
              )}
            </div>

            <div className="space-y-1">
              <label
                htmlFor="dev-password"
                className="text-xs font-semibold text-charcoal-800 dark:text-ivory-200"
              >
                {isEditing ? "New Password (optional)" : "Password"}
              </label>
              <Input
                id="dev-password"
                type="password"
                {...form.register("password")}
                placeholder={isEditing ? "Leave blank to keep" : "Min. 8 characters"}
                className="h-9 rounded-sm bg-ivory-100 dark:bg-charcoal-950 border-ivory-400 dark:border-charcoal-700"
              />
              {form.formState.errors.password && (
                <p className="text-[11px] text-destructive">
                  {form.formState.errors.password.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <label
                htmlFor="dev-job-badge"
                className="text-xs font-semibold text-charcoal-800 dark:text-ivory-200"
              >
                Job Badge
              </label>
              <select
                id="dev-job-badge"
                {...form.register("job_badge")}
                className="w-full h-9 px-3 rounded-sm border border-ivory-400 dark:border-charcoal-700 bg-ivory-100 dark:bg-charcoal-950 text-xs font-medium text-charcoal-900 dark:text-ivory-100 focus:outline-none focus:ring-1 focus:ring-forest-600"
              >
                {JOB_BADGE_OPTIONS.map((badge) => (
                  <option key={badge} value={badge}>
                    {badge}
                  </option>
                ))}
              </select>
              {form.formState.errors.job_badge && (
                <p className="text-[11px] text-destructive">
                  {form.formState.errors.job_badge.message}
                </p>
              )}
            </div>

            <div className="space-y-1">
              <label
                htmlFor="dev-github"
                className="text-xs font-semibold text-charcoal-800 dark:text-ivory-200"
              >
                GitHub Username
              </label>
              <Input
                id="dev-github"
                {...form.register("github_username")}
                placeholder="octocat"
                className="h-9 rounded-sm bg-ivory-100 dark:bg-charcoal-950 border-ivory-400 dark:border-charcoal-700 font-mono text-xs"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label
              htmlFor="dev-avatar"
              className="text-xs font-semibold text-charcoal-800 dark:text-ivory-200"
            >
              Avatar URL (optional)
            </label>
            <Input
              id="dev-avatar"
              {...form.register("avatar_url")}
              placeholder="https://avatars.githubusercontent.com/u/..."
              className="h-9 rounded-sm bg-ivory-100 dark:bg-charcoal-950 border-ivory-400 dark:border-charcoal-700 text-xs"
            />
            {form.formState.errors.avatar_url && (
              <p className="text-[11px] text-destructive">
                {form.formState.errors.avatar_url.message}
              </p>
            )}
          </div>

          {serverError && (
            <p className="text-xs text-destructive bg-destructive/10 border border-destructive/30 rounded-sm px-3 py-2">
              {serverError}
            </p>
          )}

          <DialogFooter className="gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={() => onOpenChange(false)}
              className="h-9 rounded-sm border-ivory-500 bg-ivory-100 hover:bg-ivory-200 text-charcoal-900 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-ivory-100"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isPending}
              className="h-9 px-4 rounded-sm bg-forest-600 hover:bg-forest-700 text-ivory-50 border border-forest-700 text-xs font-semibold"
            >
              {isPending
                ? "Saving..."
                : isEditing
                  ? "Save Changes"
                  : "Create Developer"}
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
  const [jobBadge, setJobBadge] = useState("all");
  const [sortBy, setSortBy] = useState<DeveloperSortField>("activity_score");
  const [order, setOrder] = useState<SortOrder>("desc");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [formOpen, setFormOpen] = useState(false);
  const [editingDev, setEditingDev] = useState<DeveloperRecord | null>(null);
  const [deletingDev, setDeletingDev] = useState<DeveloperRecord | null>(null);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, jobBadge, sortBy, order, limit]);

  const queryParams = {
    search: debouncedSearch,
    job_badge: jobBadge,
    sort_by: sortBy,
    order,
    page,
    limit,
  };

  const { data, isLoading, isFetching, isError, error, refetch } = useQuery({
    queryKey: [...DEVELOPERS_QUERY_KEY, queryParams],
    queryFn: () => getOwnerDevelopers(queryParams),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteOwnerDeveloper(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: DEVELOPERS_QUERY_KEY });
      toast.success("Developer removed from agency");
      setDeletingDev(null);
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to delete developer");
    },
  });

  const developers = Array.isArray(data?.data) ? data.data : [];
  const meta = data?.meta ?? {
    page,
    limit,
    total_items: developers.length,
    total_pages: 1,
  };

  const openCreateModal = () => {
    setEditingDev(null);
    setFormOpen(true);
  };

  const openEditModal = (dev: DeveloperRecord) => {
    setEditingDev(dev);
    setFormOpen(true);
  };

  return (
    <div className="rounded-sm border border-ivory-400 dark:border-charcoal-700 bg-ivory-50 dark:bg-charcoal-900 p-5 space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 flex-1">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-charcoal-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search name, username, email, GitHub..."
              aria-label="Search developers"
              className="pl-9 h-9 rounded-sm bg-ivory-100 dark:bg-charcoal-950 border-ivory-400 dark:border-charcoal-700 text-charcoal-900 dark:text-ivory-100 text-xs"
            />
          </div>

          <select
            value={jobBadge}
            onChange={(e) => setJobBadge(e.target.value)}
            aria-label="Filter by job badge"
            className="h-9 px-3 rounded-sm border border-ivory-400 dark:border-charcoal-700 bg-ivory-100 dark:bg-charcoal-950 text-xs font-medium text-charcoal-900 dark:text-ivory-100 focus:outline-none focus:ring-1 focus:ring-forest-600"
          >
            <option value="all">All Job Badges</option>
            {JOB_BADGE_OPTIONS.map((badge) => (
              <option key={badge} value={badge}>
                {badge}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1.5">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as DeveloperSortField)}
              aria-label="Sort developers by"
              className="h-9 px-3 rounded-sm border border-ivory-400 dark:border-charcoal-700 bg-ivory-100 dark:bg-charcoal-950 text-xs font-medium text-charcoal-900 dark:text-ivory-100 focus:outline-none focus:ring-1 focus:ring-forest-600"
            >
              <option value="activity_score">Sort: Activity Score</option>
              <option value="full_name">Sort: Full Name</option>
              <option value="created_at">Sort: Created Date</option>
            </select>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setOrder((prev) => (prev === "asc" ? "desc" : "asc"))}
              aria-label={`Toggle sort order (currently ${order})`}
              className="h-9 px-2.5 rounded-sm border-ivory-400 bg-ivory-100 hover:bg-ivory-200 text-charcoal-900 dark:border-charcoal-700 dark:bg-charcoal-950 dark:text-ivory-100 font-mono text-xs"
            >
              {order === "asc" ? (
                <ArrowUp className="w-3.5 h-3.5 mr-1 text-forest-600 dark:text-forest-400" />
              ) : (
                <ArrowDown className="w-3.5 h-3.5 mr-1 text-forest-600 dark:text-forest-400" />
              )}
              {order.toUpperCase()}
            </Button>
          </div>
        </div>

        <Button
          type="button"
          onClick={openCreateModal}
          className="h-9 px-4 rounded-sm bg-forest-600 hover:bg-forest-700 text-ivory-50 border border-forest-700 text-xs font-semibold shrink-0"
        >
          <Plus className="w-4 h-4 mr-1.5" />
          Add Developer
        </Button>
      </div>

      {/* Data Table / States */}
      {isLoading ? (
        <div className="space-y-2 py-2">
          {[1, 2, 3, 4].map((row) => (
            <div
              key={row}
              className="h-14 rounded-sm border border-ivory-300 dark:border-charcoal-800 bg-ivory-100 dark:bg-charcoal-950 animate-pulse"
            />
          ))}
        </div>
      ) : isError ? (
        <EmptyState
          icon={Users}
          title="Unable to load developers"
          description={
            error instanceof Error
              ? error.message
              : "Check that the Golang backend API is running on NEXT_PUBLIC_API_URL."
          }
          action={
            <Button
              type="button"
              variant="outline"
              onClick={() => void refetch()}
              className="h-9 px-4 rounded-sm border-ivory-500 bg-ivory-100 hover:bg-ivory-200 text-charcoal-900 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-ivory-100 text-xs font-semibold"
            >
              <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
              Retry
            </Button>
          }
        />
      ) : developers.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No developers found"
          description={
            debouncedSearch || jobBadge !== "all"
              ? "Try clearing your search or job badge filter to view all agency developers."
              : "Add your first developer account to start assigning projects and tracking activity."
          }
          action={
            !debouncedSearch && jobBadge === "all" ? (
              <Button
                type="button"
                onClick={openCreateModal}
                className="h-9 px-4 rounded-sm bg-forest-600 hover:bg-forest-700 text-ivory-50 border border-forest-700 text-xs font-semibold"
              >
                <Plus className="w-3.5 h-3.5 mr-1.5" />
                Add Developer
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          <div className="overflow-x-auto border border-ivory-300 dark:border-charcoal-800 rounded-sm">
            <Table>
              <TableHeader className="bg-ivory-100 dark:bg-charcoal-950">
                <TableRow className="border-ivory-300 dark:border-charcoal-800">
                  <TableHead className="text-charcoal-700 dark:text-ivory-200 font-semibold">
                    Developer
                  </TableHead>
                  <TableHead className="text-charcoal-700 dark:text-ivory-200 font-semibold">
                    Email
                  </TableHead>
                  <TableHead className="text-charcoal-700 dark:text-ivory-200 font-semibold">
                    GitHub
                  </TableHead>
                  <TableHead className="text-charcoal-700 dark:text-ivory-200 font-semibold">
                    Job Badge
                  </TableHead>
                  <TableHead className="text-right text-charcoal-700 dark:text-ivory-200 font-semibold">
                    Activity Score
                  </TableHead>
                  <TableHead className="text-right text-charcoal-700 dark:text-ivory-200 font-semibold">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className={isFetching ? "opacity-75 transition-opacity" : ""}>
                {developers.map((dev) => (
                  <TableRow
                    key={dev.id}
                    className="border-ivory-300 dark:border-charcoal-800 hover:bg-ivory-100/70 dark:hover:bg-charcoal-800/40"
                  >
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <DeveloperAvatar developer={dev} />
                        <div className="min-w-0">
                          <p className="font-semibold text-sm text-charcoal-900 dark:text-ivory-100 truncate">
                            {dev.full_name}
                          </p>
                          <p className="font-mono text-xs text-charcoal-500 dark:text-charcoal-400 truncate">
                            @{dev.username}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-xs text-charcoal-700 dark:text-ivory-200">
                      {dev.email}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-charcoal-700 dark:text-ivory-200">
                      {dev.github_username ? (
                        <span className="inline-flex items-center gap-1.5">
                          <Github className="w-3.5 h-3.5 text-forest-600 dark:text-forest-400" />
                          {dev.github_username}
                        </span>
                      ) : (
                        <span className="text-charcoal-400">Not linked</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className="rounded-xs border-forest-300 bg-forest-50 text-forest-800 dark:border-forest-700 dark:bg-forest-900/50 dark:text-forest-200 font-medium whitespace-nowrap"
                      >
                        {dev.job_badge || "Software Engineering"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-mono tabular-nums font-semibold text-charcoal-900 dark:text-ivory-100">
                      {dev.activity_score}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => openEditModal(dev)}
                          aria-label={`Edit ${dev.full_name}`}
                          className="h-8 px-2.5 rounded-xs border-ivory-400 bg-ivory-100 hover:bg-ivory-200 text-charcoal-900 dark:border-charcoal-700 dark:bg-charcoal-950 dark:text-ivory-100"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setDeletingDev(dev)}
                          aria-label={`Delete ${dev.full_name}`}
                          className="h-8 px-2.5 rounded-xs border-destructive/40 bg-destructive/5 hover:bg-destructive/15 text-destructive"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Server-Side Pagination Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-4 border-t border-ivory-300 dark:border-charcoal-800 text-xs text-charcoal-600 dark:text-charcoal-400">
            <div className="flex flex-wrap items-center gap-3">
              <p className="font-mono tabular-nums">
                Page {meta.page} of {Math.max(1, meta.total_pages)} · {meta.total_items} total developers
              </p>
              <label className="inline-flex items-center gap-1.5">
                <span>Rows:</span>
                <select
                  value={limit}
                  onChange={(e) => setLimit(Number(e.target.value))}
                  aria-label="Rows per page"
                  className="h-8 px-2 rounded-xs border border-ivory-400 dark:border-charcoal-700 bg-ivory-100 dark:bg-charcoal-950 font-mono text-xs text-charcoal-900 dark:text-ivory-100 focus:outline-none focus:ring-1 focus:ring-forest-600"
                >
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                  <option value={50}>50</option>
                </select>
              </label>
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={meta.page <= 1}
                onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                className="h-8 px-2.5 rounded-sm border-ivory-400 bg-ivory-100 text-charcoal-900 hover:bg-ivory-200 dark:border-charcoal-700 dark:bg-charcoal-950 dark:text-ivory-100"
              >
                <ChevronLeft className="w-3.5 h-3.5 mr-1" />
                Previous
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={meta.page >= Math.max(1, meta.total_pages)}
                onClick={() =>
                  setPage((prev) => Math.min(Math.max(1, meta.total_pages), prev + 1))
                }
                className="h-8 px-2.5 rounded-sm border-ivory-400 bg-ivory-100 text-charcoal-900 hover:bg-ivory-200 dark:border-charcoal-700 dark:bg-charcoal-950 dark:text-ivory-100"
              >
                Next
                <ChevronRight className="w-3.5 h-3.5 ml-1" />
              </Button>
            </div>
          </div>
        </>
      )}

      {/* Create / Edit Modal */}
      <DeveloperFormModal
        open={formOpen}
        onOpenChange={setFormOpen}
        editingDeveloper={editingDev}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={Boolean(deletingDev)}
        onOpenChange={(next) => {
          if (!next) setDeletingDev(null);
        }}
      >
        <DialogContent className="rounded-sm border-ivory-400 dark:border-charcoal-700 bg-ivory-50 dark:bg-charcoal-900 text-charcoal-900 dark:text-ivory-100 max-w-md">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold">
              Delete Developer Account
            </DialogTitle>
            <DialogDescription className="text-charcoal-600 dark:text-charcoal-400">
              Are you sure you want to remove{" "}
              <span className="font-semibold text-charcoal-900 dark:text-ivory-100">
                {deletingDev?.full_name}
              </span>{" "}
              (@{deletingDev?.username}) from your agency? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={deleteMutation.isPending}
              onClick={() => setDeletingDev(null)}
              className="h-9 rounded-sm border-ivory-500 bg-ivory-100 hover:bg-ivory-200 text-charcoal-900 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-ivory-100"
            >
              Cancel
            </Button>
            <Button
              type="button"
              disabled={deleteMutation.isPending || !deletingDev}
              onClick={() => deletingDev && deleteMutation.mutate(deletingDev.id)}
              className="h-9 px-4 rounded-sm bg-destructive hover:bg-destructive/90 text-ivory-50 text-xs font-semibold"
            >
              {deleteMutation.isPending ? "Deleting..." : "Confirm Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
