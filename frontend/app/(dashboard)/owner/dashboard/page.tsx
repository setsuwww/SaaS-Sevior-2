"use client";

import { useEffect, useState } from "react";
import { Building2, FolderKanban, ShieldCheck } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/_components/ui/card";
import { getCurrentSession, getOwnerProjects } from "@/_lib/auth/apiClient";
import type { SessionUser, TenantProject } from "@/_lib/auth/session";

export default function OwnerDashboardPage() {
  const [session, setSession] = useState<SessionUser | null>(null);
  const [projects, setProjects] = useState<TenantProject[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [meRes, projectsRes] = await Promise.all([
          getCurrentSession(),
          getOwnerProjects(),
        ]);
        if (!active) return;
        setSession(meRes.data);
        setProjects(projectsRes.data);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load owner dashboard");
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-[40vh] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-ivory-400 border-t-forest-600 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-charcoal-900/15 dark:border-charcoal-800 pb-4">
        <p className="text-xs font-semibold tracking-wider text-forest-700 dark:text-forest-400 mb-1">
          Agency Owner Workspace
        </p>
        <h2
          className="text-2xl font-extrabold text-charcoal-900 dark:text-ivory-100"
          data-testid="owner-agency-name"
        >
          {session?.agency_name || "Agency Dashboard"}
        </h2>
        <p className="text-sm text-charcoal-600 dark:text-charcoal-400">
          Slug:{" "}
          <span className="font-mono text-charcoal-800 dark:text-ivory-200">
            {session?.agency_slug || "-"}
          </span>
        </p>
      </div>

      {error && (
        <div className="rounded-sm border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="rounded-sm bg-ivory-50 dark:bg-charcoal-900 border-charcoal-900/20 dark:border-charcoal-700 shadow-none">
          <CardHeader className="pb-2">
            <CardDescription className="text-charcoal-500 dark:text-charcoal-400">
              Tenant Isolation
            </CardDescription>
            <CardTitle className="text-base flex items-center gap-2 text-charcoal-900 dark:text-ivory-100">
              <ShieldCheck className="w-4 h-4 text-forest-600 dark:text-forest-400" />
              Active Scope
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p
              className="text-xs font-mono text-charcoal-700 dark:text-ivory-200 break-all"
              data-testid="owner-agency-id"
            >
              {session?.agency_id}
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-sm bg-ivory-50 dark:bg-charcoal-900 border-charcoal-900/20 dark:border-charcoal-700 shadow-none">
          <CardHeader className="pb-2">
            <CardDescription className="text-charcoal-500 dark:text-charcoal-400">
              Role
            </CardDescription>
            <CardTitle className="text-base flex items-center gap-2 text-charcoal-900 dark:text-ivory-100">
              <Building2 className="w-4 h-4 text-forest-600 dark:text-forest-400" />
              {session?.role}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-charcoal-500 dark:text-charcoal-400">
              Protected by RBAC guard
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-sm bg-ivory-50 dark:bg-charcoal-900 border-charcoal-900/20 dark:border-charcoal-700 shadow-none">
          <CardHeader className="pb-2">
            <CardDescription className="text-charcoal-500 dark:text-charcoal-400">
              Agency Projects
            </CardDescription>
            <CardTitle className="text-2xl font-mono tabular-nums flex items-center gap-2 text-charcoal-900 dark:text-ivory-100">
              <FolderKanban className="w-5 h-5 text-forest-600 dark:text-forest-400" />
              {projects.length}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-charcoal-500 dark:text-charcoal-400">
              Scoped strictly to your agency
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-sm bg-ivory-50 dark:bg-charcoal-900 border-charcoal-900/20 dark:border-charcoal-700 shadow-none">
        <CardHeader className="border-b border-ivory-300 dark:border-charcoal-800">
          <CardTitle className="text-charcoal-900 dark:text-ivory-100">Projects</CardTitle>
          <CardDescription className="text-charcoal-500 dark:text-charcoal-400">
            Only projects matching your JWT agency_id are returned.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-2">
          {projects.length === 0 ? (
            <p className="text-sm text-charcoal-500 dark:text-charcoal-400 py-8 text-center">
              No projects found for this agency yet.
            </p>
          ) : (
            <ul
              className="divide-y divide-ivory-300 dark:divide-charcoal-800"
              data-testid="owner-project-list"
            >
              {projects.map((project) => (
                <li key={project.id} className="py-3.5 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-semibold text-charcoal-900 dark:text-ivory-100">
                      {project.title}
                    </p>
                    <p className="text-sm text-charcoal-600 dark:text-charcoal-300">
                      {project.description}
                    </p>
                  </div>
                  <span className="text-xs font-medium px-2.5 py-1 rounded-xs bg-forest-100 text-forest-800 border border-forest-300 dark:bg-forest-900/60 dark:text-forest-200 dark:border-forest-700 whitespace-nowrap shrink-0">
                    {project.lifecycle_stage}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
