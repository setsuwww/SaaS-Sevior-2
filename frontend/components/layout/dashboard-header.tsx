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
    <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 bg-snow-50 dark:bg-espresso-950 border-b border-espresso-900/20 dark:border-espresso-700 flex items-center justify-between gap-4">
      {/* Left: Mobile Drawer Toggle + Dynamic Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          aria-label="Open navigation menu"
          className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-sm border border-espresso-900/20 dark:border-espresso-700 bg-snow-100 dark:bg-espresso-900 text-espresso-900 dark:text-snow-100 hover:bg-snow-200 dark:hover:bg-espresso-800 shrink-0"
        >
          <Menu className="w-4 h-4" />
        </button>

        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 min-w-0 text-sm"
        >
          <span className="hidden sm:inline text-xs font-semibold uppercase tracking-wider text-espresso-500 dark:text-espresso-400 whitespace-nowrap">
            {breadcrumb.section}
          </span>
          <ChevronRight
            className="hidden sm:inline w-3.5 h-3.5 text-espresso-400 shrink-0"
            aria-hidden="true"
          />
          <h1 className="text-sm sm:text-base font-bold text-espresso-900 dark:text-snow-100 truncate">
            {breadcrumb.title}
          </h1>
        </nav>
      </div>

      {/* Right: Account Summary + Logout */}
      <div className="flex items-center gap-3 shrink-0">
        <div className="hidden md:flex items-center gap-2.5 pr-3 border-r border-espresso-900/15 dark:border-espresso-800">
          <div
            className="w-8 h-8 rounded-xs bg-brown-600 text-snow-50 border border-brown-700 flex items-center justify-center text-xs font-mono font-bold shrink-0"
            aria-hidden="true"
          >
            {getInitials(displayName)}
          </div>
          <div className="min-w-0 text-right leading-tight">
            <p className="text-xs font-bold text-espresso-900 dark:text-snow-100 truncate max-w-[160px]">
              {displayName}
            </p>
            {displayEmail && (
              <p className="text-[11px] text-espresso-500 dark:text-espresso-400 truncate max-w-[160px]">
                {displayEmail}
              </p>
            )}
          </div>
          <span className="px-2 py-0.5 rounded-xs border border-brown-400 bg-brown-100 text-brown-800 dark:border-brown-700 dark:bg-brown-900/60 dark:text-brown-200 text-[10px] font-mono font-semibold whitespace-nowrap">
            {displayBadge}
          </span>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          data-testid="logout-button"
          className="inline-flex items-center gap-1.5 h-9 px-3 rounded-sm border border-espresso-900/25 bg-snow-100 hover:bg-snow-200 text-espresso-900 dark:border-espresso-700 dark:bg-espresso-900 dark:hover:bg-espresso-800 dark:text-snow-100 text-xs font-semibold transition-colors disabled:opacity-60 whitespace-nowrap"
        >
          <LogOut className="w-3.5 h-3.5 text-brown-700 dark:text-brown-400" />
          <span>{loggingOut ? "Signing out..." : "Logout"}</span>
        </button>
      </div>
    </header>
  );
}
