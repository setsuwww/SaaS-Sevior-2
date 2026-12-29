"use client";

import { useEffect, useState } from "react";
import { getCurrentSession } from "@/_lib/auth/apiClient";
import type { SessionRole, SessionUser } from "@/_lib/auth/session";
import { DashboardSidebar } from "./DashboardSidebar";
import { DashboardTopbar } from "./DashboardTopbar";
import { RoleGuard } from "./RoleGuard";

interface DashboardShellProps {
  title: string;
  description?: string;
  allowedRoles: SessionRole[];
  fallbackRole: SessionRole;
  children: (session: SessionUser | null) => React.ReactNode;
}

export function DashboardShell({
  title,
  description,
  allowedRoles,
  fallbackRole,
  children,
}: DashboardShellProps) {
  const [session, setSession] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getCurrentSession()
      .then((res) => {
        if (active) setSession(res.data);
      })
      .catch(() => {
        if (active) setSession(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-ivory-200 dark:bg-charcoal-950">
        <div className="w-8 h-8 border-2 border-ivory-400 border-t-forest-600 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-ivory-200 dark:bg-charcoal-950 text-charcoal-900 dark:text-ivory-100">
      <DashboardSidebar
        role={session?.role ?? fallbackRole}
        agencyName={session?.agency_name}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <DashboardTopbar title={title} session={session} />

        <main className="flex-1 p-6 lg:p-8 max-w-6xl w-full mx-auto space-y-6">
          <header className="border-b border-ivory-400 dark:border-charcoal-800 pb-4">
            <h1 className="text-2xl font-extrabold text-charcoal-900 dark:text-ivory-100">
              {title}
            </h1>
            {description && (
              <p className="text-sm text-charcoal-600 dark:text-charcoal-400 mt-1">
                {description}
              </p>
            )}
          </header>

          <RoleGuard currentRole={session?.role} allowedRoles={allowedRoles}>
            {children(session)}
          </RoleGuard>
        </main>
      </div>
    </div>
  );
}
