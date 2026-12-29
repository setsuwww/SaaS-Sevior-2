"use client";

import { useEffect, useState } from "react";
import { getCurrentSession } from "@/_lib/auth/apiClient";
import type { SessionRole, SessionUser } from "@/_lib/auth/session";
import { RoleGuard } from "./RoleGuard";

interface DashboardShellProps {
  title: string;
  description?: string;
  allowedRoles: SessionRole[];
  fallbackRole?: SessionRole;
  children: (session: SessionUser | null) => React.ReactNode;
}

/**
 * Page-level section wrapper rendered inside app/(dashboard)/layout.tsx.
 * Sidebar and header chrome are owned exclusively by components/layout/dashboard-shell.tsx.
 */
export function DashboardShell({
  title,
  description,
  allowedRoles,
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
      <div className="min-h-[40vh] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-ivory-400 border-t-forest-600 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="border-b border-charcoal-900/15 dark:border-charcoal-800 pb-4">
        <h2 className="text-2xl font-extrabold text-charcoal-900 dark:text-ivory-100">
          {title}
        </h2>
        {description && (
          <p className="text-sm text-charcoal-600 dark:text-charcoal-400 mt-1">
            {description}
          </p>
        )}
      </header>

      <RoleGuard currentRole={session?.role} allowedRoles={allowedRoles}>
        {children(session)}
      </RoleGuard>
    </div>
  );
}
