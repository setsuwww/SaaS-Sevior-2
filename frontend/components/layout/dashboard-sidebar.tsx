"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { getSidebarNavForRole } from "@/_constants/sidebar-nav";
import type { SessionRole } from "@/_lib/auth/session";
import { cn } from "@/_lib/utils";

interface DashboardSidebarProps {
  role: SessionRole | "internal_admin" | string;
  agencyName?: string;
  agencySlug?: string;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function DashboardSidebar({
  role,
  agencyName,
  agencySlug,
  mobileOpen,
  onCloseMobile,
}: DashboardSidebarProps) {
  const pathname = usePathname();
  const config = getSidebarNavForRole(role);

  const sidebarContent = (
    <div className="flex h-full flex-col bg-ivory-100 dark:bg-charcoal-900 border-r border-charcoal-900/20 dark:border-charcoal-700">
      {/* Brand Header */}
      <div className="h-16 px-5 border-b border-charcoal-900/20 dark:border-charcoal-700 flex items-center justify-between gap-2 shrink-0">
        <Link
          href="/"
          onClick={onCloseMobile}
          className="text-xl font-extrabold tracking-tight text-charcoal-900 dark:text-ivory-100 whitespace-nowrap"
        >
          Sevior<span className="text-forest-600">.</span>
        </Link>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden inline-flex items-center justify-center w-8 h-8 rounded-xs border border-charcoal-900/20 dark:border-charcoal-700 bg-ivory-50 dark:bg-charcoal-950 text-charcoal-900 dark:text-ivory-100 hover:bg-ivory-200 dark:hover:bg-charcoal-800"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Active Agency & Role Block */}
      <div className="px-4 py-4 border-b border-charcoal-900/15 dark:border-charcoal-800 bg-ivory-50/70 dark:bg-charcoal-950/60 shrink-0">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-forest-700 dark:text-forest-400">
          {config.label}
        </p>
        <p className="text-sm font-bold text-charcoal-900 dark:text-ivory-100 truncate mt-0.5">
          {agencyName || (role === "admin" || role === "internal_admin" ? "Sevior Platform" : "Agency Workspace")}
        </p>
        {agencySlug && (
          <p className="text-[11px] font-mono text-charcoal-500 dark:text-charcoal-400 truncate mt-0.5">
            {agencySlug}
          </p>
        )}
      </div>

      {/* Navigation Links */}
      <nav
        className="flex-1 overflow-y-auto p-3 space-y-1"
        aria-label="Dashboard sidebar navigation"
      >
        {config.items.map((item) => {
          const Icon = item.icon;
          const isActive =
            pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onCloseMobile}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-sm text-sm font-medium transition-colors border",
                isActive
                  ? "bg-forest-600 text-ivory-50 border-forest-700"
                  : "border-transparent text-charcoal-800 hover:bg-ivory-200 hover:border-charcoal-900/15 dark:text-ivory-200 dark:hover:bg-charcoal-800 dark:hover:border-charcoal-700"
              )}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.title}</span>
              </span>
              {item.badge && (
                <span
                  className={cn(
                    "px-1.5 py-0.5 text-[10px] font-mono font-semibold rounded-xs border shrink-0",
                    isActive
                      ? "bg-forest-700 text-ivory-50 border-forest-500"
                      : "bg-ivory-200 text-charcoal-800 border-charcoal-900/20 dark:bg-charcoal-800 dark:text-ivory-200 dark:border-charcoal-700"
                  )}
                >
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation drawer"
        >
          <div
            className="fixed inset-0 bg-charcoal-950/60"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 max-w-[82vw] h-full">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
