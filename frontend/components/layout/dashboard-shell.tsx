"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { getCurrentSession } from "@/_lib/auth/apiClient";
import type { SessionRole, SessionUser } from "@/_lib/auth/session";
import { useSidebarStore } from "@/_stores/sidebar";
import { DashboardHeader } from "./dashboard-header";
import { DashboardSidebar } from "./dashboard-sidebar";

function inferRoleFromPath(pathname: string): SessionRole {
  if (pathname.startsWith("/admin")) return "admin";
  if (pathname.startsWith("/owner")) return "agency_owner";
  if (pathname.startsWith("/developer")) return "developer";
  return "client";
}

interface DashboardShellProps {
  children: React.ReactNode;
}

export function DashboardShell({ children }: DashboardShellProps) {
  const pathname = usePathname();
  const isOpen = useSidebarStore((state) => state.isOpen);
  const setIsOpen = useSidebarStore((state) => state.setIsOpen);
  const [session, setSession] = useState<SessionUser | null>(null);

  useEffect(() => {
    let active = true;

    const loadSession = () => {
      getCurrentSession()
        .then((res) => {
          if (active && res.data) {
            setSession(res.data);
          }
        })
        .catch(() => {
          if (active) {
            setSession(null);
          }
        });
    };

    loadSession();
    window.addEventListener("sevior:session-updated", loadSession);

    return () => {
      active = false;
      window.removeEventListener("sevior:session-updated", loadSession);
    };
  }, []);

  // Legacy /dashboard/* routes keep their own dedicated admin/client layouts.
  if (pathname.startsWith("/dashboard")) {
    return <>{children}</>;
  }

  const effectiveRole = session?.role ?? inferRoleFromPath(pathname);

  return (
    <div className="min-h-screen flex bg-snow-100 dark:bg-espresso-950 text-espresso-900 dark:text-snow-100">
      <DashboardSidebar
        role={effectiveRole}
        agencyName={session?.agency_name}
        agencySlug={session?.agency_slug}
        mobileOpen={isOpen}
        onCloseMobile={() => setIsOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col border-l border-espresso-900/10 dark:border-espresso-800">
        <DashboardHeader
          session={session}
          onOpenMobileSidebar={() => setIsOpen(true)}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
