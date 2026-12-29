"use client";

import { useEffect, useState } from "react";
import { FolderKanban } from "lucide-react";
import { DashboardShell } from "@/_components/layout/DashboardShell";
import { ProjectApprovalModal } from "@/_components/modules/owner/ProjectApprovalModal";
import { EmptyState } from "@/_components/shared/EmptyState";
import { Badge, Button } from "@/_components/ui";
import { getOwnerProjects } from "@/_lib/auth/apiClient";
import type { TenantProject } from "@/_lib/auth/session";

export default function OwnerProjectsPage() {
  const [projects, setProjects] = useState<TenantProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [approvalOpen, setApprovalOpen] = useState(false);

  useEffect(() => {
    let active = true;
    getOwnerProjects()
      .then((res) => {
        if (active) setProjects(Array.isArray(res.data) ? res.data : []);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Failed to load projects.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <DashboardShell
      title="Projects"
      description="Review active tenant projects and approve incoming project requests."
      allowedRoles={["agency_owner", "admin"]}
      fallbackRole="agency_owner"
    >
      {() => (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button
              type="button"
              onClick={() => setApprovalOpen(true)}
              className="h-9 px-4 rounded-sm bg-forest-600 hover:bg-forest-700 text-ivory-50 border border-forest-700 text-xs font-semibold"
            >
              Review Pending Request
            </Button>
          </div>

          {error && (
            <div className="rounded-sm border border-destructive/40 bg-destructive/10 px-4 py-3 text-xs text-destructive">
              {error}
            </div>
          )}

          {loading ? (
            <div className="h-40 rounded-sm border border-ivory-300 dark:border-charcoal-800 bg-ivory-100 dark:bg-charcoal-900 animate-pulse" />
          ) : projects.length === 0 ? (
            <EmptyState
              icon={FolderKanban}
              title="No agency projects yet"
              description="Projects scoped to your agency_id from the Golang backend will appear here."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {projects.map((project) => (
                <article
                  key={project.id}
                  className="rounded-sm border border-ivory-400 dark:border-charcoal-700 bg-ivory-50 dark:bg-charcoal-900 p-5 space-y-2"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="text-base font-bold text-charcoal-900 dark:text-ivory-100">
                      {project.title}
                    </h2>
                    <Badge
                      variant="outline"
                      className="rounded-xs border-forest-300 bg-forest-100 text-forest-800 dark:border-forest-700 dark:bg-forest-900/60 dark:text-forest-200 shrink-0"
                    >
                      {project.lifecycle_stage}
                    </Badge>
                  </div>
                  <p className="text-xs text-charcoal-600 dark:text-charcoal-300 leading-relaxed">
                    {project.description}
                  </p>
                </article>
              ))}
            </div>
          )}

          <ProjectApprovalModal
            open={approvalOpen}
            onOpenChange={setApprovalOpen}
            request={null}
            developers={[]}
          />
        </div>
      )}
    </DashboardShell>
  );
}
