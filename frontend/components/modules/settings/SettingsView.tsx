"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import {
  Activity,
  AlertCircle,
  Building2,
  ExternalLink,
  Github,
  Loader2,
  Lock,
  Save,
  Star,
  User,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  getCurrentSession,
  getOwnerAgencySettings,
  updateMyPassword,
  updateMyProfile,
  updateOwnerAgencySettings,
} from "@/_lib/auth/apiClient";
import type { PublicAgency, SessionUser } from "@/_lib/auth/session";

const AUTH_ME_QUERY_KEY = ["auth-me"] as const;
const AGENCY_SETTINGS_QUERY_KEY = ["owner-agency-settings"] as const;

const DEVELOPER_BADGE_OPTIONS = [
  "Software Engineering",
  "Web Development",
  "Frontend Specialist",
  "Backend Engineer",
  "Full Stack Engineer",
  "UI/UX Designer",
  "DevOps Engineer",
] as const;

const optionalUrlSchema = z
  .string()
  .trim()
  .refine(
    (val) =>
      val === "" ||
      val.startsWith("https://") ||
      val.startsWith("http://") ||
      val.startsWith("/"),
    "URL must start with https://, http://, or /"
  );

const profileFormSchema = z.object({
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
  avatar_url: optionalUrlSchema,
  github_username: z.string().trim().max(100, "GitHub username is too long"),
  job_badge: z.string().trim().max(100, "Job badge is too long"),
});

type ProfileFormValues = z.infer<typeof profileFormSchema>;

const passwordFormSchema = z
  .object({
    current_password: z.string().min(1, "Current password is required"),
    new_password: z
      .string()
      .min(8, "New password must be at least 8 characters")
      .max(128, "New password must be at most 128 characters"),
    confirm_password: z.string().min(1, "Please confirm your new password"),
  })
  .refine((data) => data.new_password === data.confirm_password, {
    message: "New password and confirmation do not match",
    path: ["confirm_password"],
  });

type PasswordFormValues = z.infer<typeof passwordFormSchema>;

const agencyFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Agency name must be at least 2 characters")
    .max(150, "Agency name must be at most 150 characters"),
  description: z.string().trim().max(2000, "Description is too long"),
  phone: z.string().trim().max(30, "Phone number must be at most 30 characters"),
  email: z
    .string()
    .trim()
    .refine(
      (val) => val === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
      "Enter a valid email address"
    ),
  portfolio_url: optionalUrlSchema,
  logo_url: optionalUrlSchema,
  banner_url: optionalUrlSchema,
});

type AgencyFormValues = z.infer<typeof agencyFormSchema>;

function safePreviewUrl(raw?: string | null): string | null {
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

function getInitials(label: string): string {
  const parts = label.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return (label || "US").slice(0, 2).toUpperCase();
}

function roleDisplayLabel(role?: string): string {
  switch (role) {
    case "agency_owner":
      return "Agency Owner";
    case "developer":
      return "Developer";
    case "client":
      return "Client";
    case "admin":
    case "internal_admin":
      return "Internal Admin";
    default:
      return "Member";
  }
}

function ProfileTab({ session }: { session: SessionUser }) {
  const queryClient = useQueryClient();
  const isDeveloper = session.role === "developer";
  const [serverError, setServerError] = useState<string | null>(null);
  const [avatarError, setAvatarError] = useState(false);

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      full_name: session.full_name || "",
      username: session.username || "",
      avatar_url: session.avatar_url || "",
      github_username: session.github_username || "",
      job_badge: session.job_badge || "Software Engineering",
    },
  });

  useEffect(() => {
    form.reset({
      full_name: session.full_name || "",
      username: session.username || "",
      avatar_url: session.avatar_url || "",
      github_username: session.github_username || "",
      job_badge: session.job_badge || "Software Engineering",
    });
    setAvatarError(false);
  }, [session, form]);

  const watchedAvatar = safePreviewUrl(form.watch("avatar_url"));
  const watchedName = form.watch("full_name") || session.username || "User";

  const mutation = useMutation({
    mutationFn: (values: ProfileFormValues) =>
      updateMyProfile({
        full_name: values.full_name.trim(),
        username: values.username.trim(),
        avatar_url: values.avatar_url.trim(),
        ...(isDeveloper
          ? {
              github_username: values.github_username.trim(),
              job_badge: values.job_badge.trim(),
            }
          : {}),
      }),
    onSuccess: () => {
      setServerError(null);
      void queryClient.invalidateQueries({ queryKey: AUTH_ME_QUERY_KEY });
      window.dispatchEvent(new Event("sevior:session-updated"));
      toast.success("Profile updated successfully");
    },
    onError: (err: Error) => {
      const msg = err.message || "Failed to update profile";
      setServerError(msg);
      toast.error(msg);
    },
  });

  const handleSubmit = form.handleSubmit((values) => {
    setServerError(null);
    mutation.mutate(values);
  });

  const badgeChoices = DEVELOPER_BADGE_OPTIONS.includes(
    (session.job_badge || "") as (typeof DEVELOPER_BADGE_OPTIONS)[number]
  )
    ? [...DEVELOPER_BADGE_OPTIONS]
    : session.job_badge
      ? [session.job_badge, ...DEVELOPER_BADGE_OPTIONS]
      : [...DEVELOPER_BADGE_OPTIONS];

  return (
    <Card>
      <CardHeader className="border-b">
        <CardTitle>Profile Details</CardTitle>
        <CardDescription>
          {isDeveloper
            ? "Manage your personal profile, specialization badge, and GitHub handle."
            : "Update your display name, username, and avatar visible inside the workspace."}
        </CardDescription>
      </CardHeader>

      <CardContent className="pt-2">
        <form onSubmit={handleSubmit} className="space-y-6">
          {serverError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-sm border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-xs text-destructive"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              <span>{serverError}</span>
            </div>
          )}

          {/* Avatar preview & identity summary */}
          <div className="flex flex-col gap-4 rounded-sm border border-snow-300 bg-snow-100/80 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-espresso-700 dark:bg-espresso-950/60">
            <div className="flex items-center gap-3.5">
              {watchedAvatar && !avatarError ? (
                <img
                  src={watchedAvatar}
                  alt={watchedName}
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarError(true)}
                  className="size-14 shrink-0 rounded-sm border border-espresso-900/20 object-cover dark:border-espresso-700"
                />
              ) : (
                <div className="flex size-14 shrink-0 items-center justify-center rounded-sm border border-brown-300 bg-brown-100 font-mono text-base font-bold text-brown-800 dark:border-brown-700 dark:bg-brown-900/60 dark:text-brown-200">
                  {getInitials(watchedName)}
                </div>
              )}

              <div className="min-w-0 space-y-1">
                <p className="truncate font-heading text-base font-bold text-espresso-900 dark:text-snow-50">
                  {watchedName}
                </p>
                <p className="truncate text-xs text-espresso-500 dark:text-espresso-300">
                  {session.email || "No email loaded"}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="brown">{roleDisplayLabel(session.role)}</Badge>
              {isDeveloper && (
                <Badge variant="secondary" className="font-mono tabular-nums">
                  <Activity className="size-3" />
                  {session.activity_score ?? 0} pts
                </Badge>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="settings-full-name">Full Name</Label>
              <Input
                id="settings-full-name"
                placeholder="Your full name"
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
              <Label htmlFor="settings-username">Username</Label>
              <Input
                id="settings-username"
                placeholder="unique_username"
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
              <Label htmlFor="settings-email">Email Address</Label>
              <Input
                id="settings-email"
                value={session.email || ""}
                disabled
                readOnly
                className="bg-snow-200/70 text-espresso-600 dark:bg-espresso-800/60 dark:text-snow-300"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="settings-avatar-url">Avatar URL</Label>
              <Input
                id="settings-avatar-url"
                placeholder="https://avatars.githubusercontent.com/u/..."
                aria-invalid={Boolean(form.formState.errors.avatar_url)}
                {...form.register("avatar_url", {
                  onChange: () => setAvatarError(false),
                })}
              />
              {form.formState.errors.avatar_url && (
                <p className="text-xs text-destructive">
                  {form.formState.errors.avatar_url.message}
                </p>
              )}
            </div>
          </div>

          {isDeveloper && (
            <div className="grid grid-cols-1 gap-4 border-t border-snow-300 pt-5 sm:grid-cols-2 dark:border-espresso-700">
              <div className="space-y-1.5">
                <Label htmlFor="settings-job-badge">Job Badge</Label>
                <Controller
                  name="job_badge"
                  control={form.control}
                  render={({ field }) => (
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                      disabled={mutation.isPending}
                    >
                      <SelectTrigger id="settings-job-badge">
                        <SelectValue placeholder="Select specialization" />
                      </SelectTrigger>
                      <SelectContent>
                        {badgeChoices.map((option) => (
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
                <Label htmlFor="settings-github-username">GitHub Username</Label>
                <div className="relative">
                  <Github className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-espresso-400" />
                  <Input
                    id="settings-github-username"
                    placeholder="octocat"
                    className="pl-8 font-mono"
                    aria-invalid={Boolean(form.formState.errors.github_username)}
                    {...form.register("github_username")}
                  />
                </div>
                {form.formState.errors.github_username && (
                  <p className="text-xs text-destructive">
                    {form.formState.errors.github_username.message}
                  </p>
                )}
              </div>
            </div>
          )}

          <div className="flex justify-end border-t border-snow-300 pt-4 dark:border-espresso-700">
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Save className="size-4" />
              )}
              Save Profile
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

function SecurityTab() {
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordFormSchema),
    defaultValues: {
      current_password: "",
      new_password: "",
      confirm_password: "",
    },
  });

  const mutation = useMutation({
    mutationFn: (values: PasswordFormValues) =>
      updateMyPassword({
        current_password: values.current_password,
        new_password: values.new_password,
        confirm_password: values.confirm_password,
      }),
    onSuccess: () => {
      setServerError(null);
      form.reset();
      toast.success("Password updated successfully");
    },
    onError: (err: Error) => {
      const msg = err.message || "Failed to update password";
      setServerError(msg);
      toast.error(msg);
    },
  });

  const handleSubmit = form.handleSubmit((values) => {
    setServerError(null);
    mutation.mutate(values);
  });

  return (
    <Card>
      <CardHeader className="border-b">
        <CardTitle>Change Password</CardTitle>
        <CardDescription>
          Verify your current password before setting a new password (minimum 8
          characters).
        </CardDescription>
      </CardHeader>

      <CardContent className="pt-2">
        <form onSubmit={handleSubmit} className="max-w-lg space-y-4">
          {serverError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-sm border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-xs text-destructive"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              <span>{serverError}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="settings-current-password">Current Password</Label>
            <Input
              id="settings-current-password"
              type="password"
              autoComplete="current-password"
              placeholder="Enter current password"
              aria-invalid={Boolean(form.formState.errors.current_password)}
              {...form.register("current_password")}
            />
            {form.formState.errors.current_password && (
              <p className="text-xs text-destructive">
                {form.formState.errors.current_password.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="settings-new-password">New Password</Label>
            <Input
              id="settings-new-password"
              type="password"
              autoComplete="new-password"
              placeholder="Minimum 8 characters"
              aria-invalid={Boolean(form.formState.errors.new_password)}
              {...form.register("new_password")}
            />
            {form.formState.errors.new_password && (
              <p className="text-xs text-destructive">
                {form.formState.errors.new_password.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="settings-confirm-password">
              Confirm New Password
            </Label>
            <Input
              id="settings-confirm-password"
              type="password"
              autoComplete="new-password"
              placeholder="Re-enter new password"
              aria-invalid={Boolean(form.formState.errors.confirm_password)}
              {...form.register("confirm_password")}
            />
            {form.formState.errors.confirm_password && (
              <p className="text-xs text-destructive">
                {form.formState.errors.confirm_password.message}
              </p>
            )}
          </div>

          <div className="flex justify-end border-t border-snow-300 pt-4 dark:border-espresso-700">
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Lock className="size-4" />
              )}
              Update Password
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

function AgencyProfileTab() {
  const queryClient = useQueryClient();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    data: agencyResponse,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: AGENCY_SETTINGS_QUERY_KEY,
    queryFn: getOwnerAgencySettings,
  });

  const agency: PublicAgency | null = agencyResponse?.data ?? null;

  const form = useForm<AgencyFormValues>({
    resolver: zodResolver(agencyFormSchema),
    defaultValues: {
      name: "",
      description: "",
      phone: "",
      email: "",
      portfolio_url: "",
      logo_url: "",
      banner_url: "",
    },
  });

  useEffect(() => {
    if (!agency) return;
    form.reset({
      name: agency.name || "",
      description: agency.description || "",
      phone: agency.phone || "",
      email: agency.email || "",
      portfolio_url: agency.portfolio_url || "",
      logo_url: agency.logo_url || "",
      banner_url: agency.banner_url || "",
    });
  }, [agency, form]);

  const mutation = useMutation({
    mutationFn: (values: AgencyFormValues) =>
      updateOwnerAgencySettings({
        name: values.name.trim(),
        description: values.description.trim(),
        phone: values.phone.trim(),
        email: values.email.trim(),
        portfolio_url: values.portfolio_url.trim(),
        logo_url: values.logo_url.trim(),
        banner_url: values.banner_url.trim(),
      }),
    onSuccess: () => {
      setServerError(null);
      void queryClient.invalidateQueries({ queryKey: AGENCY_SETTINGS_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: AUTH_ME_QUERY_KEY });
      window.dispatchEvent(new Event("sevior:session-updated"));
      toast.success("Agency storefront settings updated");
    },
    onError: (err: Error) => {
      const msg = err.message || "Failed to update agency settings";
      setServerError(msg);
      toast.error(msg);
    },
  });

  const handleSubmit = form.handleSubmit((values) => {
    setServerError(null);
    mutation.mutate(values);
  });

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center gap-2 py-10 text-sm text-espresso-500">
          <Loader2 className="size-4 animate-spin text-brown-600" />
          Loading agency settings...
        </CardContent>
      </Card>
    );
  }

  if (isError) {
    return (
      <Card>
        <CardContent className="flex flex-col items-start justify-between gap-3 py-8 sm:flex-row sm:items-center">
          <div className="flex items-start gap-2 text-sm text-destructive">
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <div>
              <p className="font-semibold">Unable to load agency settings</p>
              <p className="text-xs opacity-90">
                {error instanceof Error ? error.message : "Please try again."}
              </p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={() => void refetch()}>
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  const watchedBanner = safePreviewUrl(form.watch("banner_url"));
  const watchedLogo = safePreviewUrl(form.watch("logo_url"));
  const watchedName = form.watch("name") || agency?.name || "Your Agency";

  return (
    <Card>
      <CardHeader className="border-b">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
          <div className="space-y-1.5">
            <CardTitle>Public Agency Profile</CardTitle>
            <CardDescription>
              Customize the storefront details displayed on the Sevior public
              directory and agency showcase page.
            </CardDescription>
          </div>
          {agency && (
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="font-mono tabular-nums">
                <Star className="size-3 fill-brown-600 text-brown-600" />
                {(agency.average_rating ?? 0).toFixed(1)} ({agency.total_reviews ?? 0})
              </Badge>
              {agency.slug && (
                <a
                  href={`/agencies/${agency.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-7 items-center gap-1 rounded-xs border border-espresso-900/20 bg-snow-100 px-2.5 text-xs font-semibold text-brown-700 hover:bg-snow-200 dark:border-espresso-700 dark:bg-espresso-800 dark:text-brown-300"
                >
                  View Storefront
                  <ExternalLink className="size-3" />
                </a>
              )}
            </div>
          )}
        </div>
      </CardHeader>

      <CardContent className="pt-2">
        <form onSubmit={handleSubmit} className="space-y-6">
          {serverError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-sm border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-xs text-destructive"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              <span>{serverError}</span>
            </div>
          )}

          {/* Compact Storefront Preview */}
          <div className="overflow-hidden rounded-sm border border-snow-300 bg-snow-100 dark:border-espresso-700 dark:bg-espresso-950/60">
            <div className="relative h-24 w-full bg-espresso-900/10 dark:bg-espresso-800">
              {watchedBanner && (
                <img
                  src={watchedBanner}
                  alt={`${watchedName} banner preview`}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              )}
            </div>
            <div className="flex items-center gap-3 px-4 py-3">
              {watchedLogo ? (
                <img
                  src={watchedLogo}
                  alt={`${watchedName} logo preview`}
                  referrerPolicy="no-referrer"
                  className="size-10 shrink-0 rounded-sm border border-espresso-900/20 object-cover dark:border-espresso-700"
                />
              ) : (
                <div className="flex size-10 shrink-0 items-center justify-center rounded-sm border border-brown-300 bg-brown-100 font-mono text-xs font-bold text-brown-800">
                  {getInitials(watchedName)}
                </div>
              )}
              <div className="min-w-0">
                <p className="truncate font-heading text-sm font-bold text-espresso-900 dark:text-snow-50">
                  {watchedName}
                </p>
                <p className="truncate font-mono text-[11px] text-espresso-500 dark:text-espresso-300">
                  /agencies/{agency?.slug || "your-agency"}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="agency-name">Agency Name</Label>
              <Input
                id="agency-name"
                placeholder="Nusantara Digital Studio"
                aria-invalid={Boolean(form.formState.errors.name)}
                {...form.register("name")}
              />
              {form.formState.errors.name && (
                <p className="text-xs text-destructive">
                  {form.formState.errors.name.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="agency-email">Public Contact Email</Label>
              <Input
                id="agency-email"
                type="email"
                placeholder="hello@agency.dev"
                aria-invalid={Boolean(form.formState.errors.email)}
                {...form.register("email")}
              />
              {form.formState.errors.email && (
                <p className="text-xs text-destructive">
                  {form.formState.errors.email.message}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="agency-description">Description</Label>
            <Textarea
              id="agency-description"
              placeholder="Describe your agency specialties, delivery process, and ideal clients..."
              aria-invalid={Boolean(form.formState.errors.description)}
              {...form.register("description")}
            />
            {form.formState.errors.description && (
              <p className="text-xs text-destructive">
                {form.formState.errors.description.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="agency-phone">Phone Number</Label>
              <Input
                id="agency-phone"
                placeholder="+62 812 3456 7890"
                className="font-mono"
                aria-invalid={Boolean(form.formState.errors.phone)}
                {...form.register("phone")}
              />
              {form.formState.errors.phone && (
                <p className="text-xs text-destructive">
                  {form.formState.errors.phone.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="agency-portfolio-url">Portfolio URL</Label>
              <Input
                id="agency-portfolio-url"
                placeholder="https://agency.dev"
                aria-invalid={Boolean(form.formState.errors.portfolio_url)}
                {...form.register("portfolio_url")}
              />
              {form.formState.errors.portfolio_url && (
                <p className="text-xs text-destructive">
                  {form.formState.errors.portfolio_url.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="agency-logo-url">Logo URL</Label>
              <Input
                id="agency-logo-url"
                placeholder="https://.../logo.png"
                aria-invalid={Boolean(form.formState.errors.logo_url)}
                {...form.register("logo_url")}
              />
              {form.formState.errors.logo_url && (
                <p className="text-xs text-destructive">
                  {form.formState.errors.logo_url.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="agency-banner-url">Banner URL</Label>
              <Input
                id="agency-banner-url"
                placeholder="https://.../banner.jpg"
                aria-invalid={Boolean(form.formState.errors.banner_url)}
                {...form.register("banner_url")}
              />
              {form.formState.errors.banner_url && (
                <p className="text-xs text-destructive">
                  {form.formState.errors.banner_url.message}
                </p>
              )}
            </div>
          </div>

          <div className="flex justify-end border-t border-snow-300 pt-4 dark:border-espresso-700">
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Save className="size-4" />
              )}
              Save Agency Settings
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

export function SettingsView() {
  const {
    data: sessionResponse,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: AUTH_ME_QUERY_KEY,
    queryFn: getCurrentSession,
  });

  const session = sessionResponse?.data ?? null;

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 rounded-sm border border-espresso-900/20 bg-snow-50 px-5 py-10 text-sm text-espresso-600 dark:border-espresso-700 dark:bg-espresso-900 dark:text-snow-200">
        <Loader2 className="size-4 animate-spin text-brown-600" />
        Loading account settings...
      </div>
    );
  }

  if (isError || !session) {
    return (
      <div className="flex flex-col items-start justify-between gap-3 rounded-sm border border-destructive/40 bg-destructive/10 px-5 py-6 text-sm text-destructive sm:flex-row sm:items-center">
        <div className="flex items-start gap-2">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <div>
            <p className="font-semibold">Unable to load account settings</p>
            <p className="text-xs opacity-90">
              {error instanceof Error
                ? error.message
                : "Please ensure the backend API is running and you are signed in."}
            </p>
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={() => void refetch()}>
          Retry
        </Button>
      </div>
    );
  }

  const isAgencyOwner = session.role === "agency_owner";

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="font-heading text-2xl font-bold tracking-tight text-espresso-900 dark:text-snow-50">
          Settings
        </h1>
        <p className="text-sm text-espresso-600 dark:text-espresso-300">
          Manage your profile, password security
          {isAgencyOwner ? ", and public agency storefront configuration." : "."}
        </p>
      </div>

      <Tabs defaultValue="profile" className="w-full">
        <TabsList>
          <TabsTrigger value="profile">
            <User />
            Profile
          </TabsTrigger>
          <TabsTrigger value="security">
            <Lock />
            Security
          </TabsTrigger>
          {isAgencyOwner && (
            <TabsTrigger value="agency">
              <Building2 />
              Agency Profile
            </TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="profile">
          <ProfileTab session={session} />
        </TabsContent>

        <TabsContent value="security">
          <SecurityTab />
        </TabsContent>

        {isAgencyOwner && (
          <TabsContent value="agency">
            <AgencyProfileTab />
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
}
