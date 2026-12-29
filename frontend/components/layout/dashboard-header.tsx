"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ChevronRight, LogOut, Menu } from "lucide-react";
import { getRouteBreadcrumb } from "@/_constants/sidebar-nav";
import { logoutAccount } from "@/_lib/auth/apiClient";
import type { SessionUser } from "@/_lib/auth/session";
import { useAuthStore } from "@/_stores/auth";

interface DashboardHeaderProps {
  session: SessionUser | null;
  onOpenMobileSidebar: () => void;
}

function getInitials(label: string): string {
  const parts = label.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return (label || "US").slice(0, 2).toUpperCase();
}

export function DashboardHeader({
  session,
  onOpenMobileSidebar,
}: DashboardHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const resetAuth = useAuthStore((state) => state.resetAuth);
  const storeUser = useAuthStore((state) => state.user);
  const [loggingOut, setLoggingOut] = useState(false);

  const breadcrumb = getRouteBreadcrumb(pathname);

  const displayName =
    session?.full_name ||
    session?.username ||
    storeUser?.FullName ||
    session?.agency_name ||
    "Authenticated User";

  const displayEmail =
    session?.email || storeUser?.Email || session?.agency_slug || "";

  const displayBadge =
    session?.job_badge || session?.role || storeUser?.Role || "user";

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logoutAccount();
    } catch {
      // Proceed to clear client session state even if network request fails.
    } finally {
      resetAuth();
      setLoggingOut(false);
      router.replace("/login");
    }
  };

  return (
    <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 bg-ivory-50 dark:bg-charcoal-950 border-b border-charcoal-900/20 dark:border-charcoal-700 flex items-center justify-between gap-4">
      {/* Left: Mobile Drawer Toggle + Dynamic Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          aria-label="Open navigation menu"
          className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-sm border border-charcoal-900/20 dark:border-charcoal-700 bg-ivory-100 dark:bg-charcoal-900 text-charcoal-900 dark:text-ivory-100 hover:bg-ivory-200 dark:hover:bg-charcoal-800 shrink-0"
        >
          <Menu className="w-4 h-4" />
        </button>

        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 min-w-0 text-sm"
        >
          <span className="hidden sm:inline text-xs font-semibold uppercase tracking-wider text-charcoal-500 dark:text-charcoal-400 whitespace-nowrap">
            {breadcrumb.section}
          </span>
          <ChevronRight
            className="hidden sm:inline w-3.5 h-3.5 text-charcoal-400 shrink-0"
            aria-hidden="true"
          />
          <h1 className="text-sm sm:text-base font-bold text-charcoal-900 dark:text-ivory-100 truncate">
            {breadcrumb.title}
          </h1>
        </nav>
      </div>

      {/* Right: Account Summary + Logout */}
      <div className="flex items-center gap-3 shrink-0">
        <div className="hidden md:flex items-center gap-2.5 pr-3 border-r border-charcoal-900/15 dark:border-charcoal-800">
          <div
            className="w-8 h-8 rounded-xs bg-forest-600 text-ivory-50 border border-forest-700 flex items-center justify-center text-xs font-mono font-bold shrink-0"
            aria-hidden="true"
          >
            {getInitials(displayName)}
          </div>
          <div className="min-w-0 text-right leading-tight">
            <p className="text-xs font-bold text-charcoal-900 dark:text-ivory-100 truncate max-w-[160px]">
              {displayName}
            </p>
            {displayEmail && (
              <p className="text-[11px] text-charcoal-500 dark:text-charcoal-400 truncate max-w-[160px]">
                {displayEmail}
              </p>
            )}
          </div>
          <span className="px-2 py-0.5 rounded-xs border border-forest-400 bg-forest-100 text-forest-800 dark:border-forest-700 dark:bg-forest-900/60 dark:text-forest-200 text-[10px] font-mono font-semibold whitespace-nowrap">
            {displayBadge}
          </span>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          data-testid="logout-button"
          className="inline-flex items-center gap-1.5 h-9 px-3 rounded-sm border border-charcoal-900/25 bg-ivory-100 hover:bg-ivory-200 text-charcoal-900 dark:border-charcoal-700 dark:bg-charcoal-900 dark:hover:bg-charcoal-800 dark:text-ivory-100 text-xs font-semibold transition-colors disabled:opacity-60 whitespace-nowrap"
        >
          <LogOut className="w-3.5 h-3.5 text-forest-700 dark:text-forest-400" />
          <span>{loggingOut ? "Signing out..." : "Logout"}</span>
        </button>
      </div>
    </header>
  );
}
