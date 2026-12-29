"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, FolderKanban, LogOut, ShieldCheck } from "lucide-react";
import { Button } from "@/_components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/_components/ui/card";
import {
  getCurrentSession,
  getOwnerProjects,
  logoutAccount,
} from "@/_lib/auth/apiClient";
import type { SessionUser, TenantProject } from "@/_lib/auth/session";

export default function OwnerDashboardPage() {
  const router = useRouter();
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

  const handleLogout = async () => {
    await logoutAccount();
    router.replace("/login");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-10 h-10 border-4 border-gray-200 border-t-teal-600 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6 lg:p-10">
      <div className="max-w-5xl mx-auto space-y-6">
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-gray-200 pb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-600">
              Agency Owner Workspace
            </p>
            <h1 className="text-2xl font-bold text-gray-900" data-testid="owner-agency-name">
              {session?.agency_name || "Agency Dashboard"}
            </h1>
            <p className="text-sm text-gray-500">
              Slug: <span className="font-mono">{session?.agency_slug || "-"}</span>
            </p>
          </div>
          <Button variant="outline" onClick={handleLogout} data-testid="logout-button">
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </header>

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Tenant Isolation</CardDescription>
              <CardTitle className="text-base flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-teal-600" />
                Active Scope
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs font-mono text-gray-600 break-all" data-testid="owner-agency-id">
                {session?.agency_id}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Role</CardDescription>
              <CardTitle className="text-base flex items-center gap-2">
                <Building2 className="w-4 h-4 text-teal-600" />
                {session?.role}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-gray-500">Protected by RBAC guard</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Agency Projects</CardDescription>
              <CardTitle className="text-2xl flex items-center gap-2">
                <FolderKanban className="w-5 h-5 text-teal-600" />
                {projects.length}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-gray-500">Scoped strictly to your agency</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Projects</CardTitle>
            <CardDescription>Only projects matching your JWT agency_id are returned.</CardDescription>
          </CardHeader>
          <CardContent>
            {projects.length === 0 ? (
              <p className="text-sm text-gray-500 py-6 text-center">No projects found for this agency yet.</p>
            ) : (
              <ul className="divide-y divide-gray-200" data-testid="owner-project-list">
                {projects.map((project) => (
                  <li key={project.id} className="py-3 flex items-center justify-between gap-4">
                    <div>
                      <p className="font-medium text-gray-900">{project.title}</p>
                      <p className="text-sm text-gray-500">{project.description}</p>
                    </div>
                    <span className="text-xs font-medium px-2.5 py-1 rounded bg-teal-50 text-teal-700 border border-teal-200">
                      {project.lifecycle_stage}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
