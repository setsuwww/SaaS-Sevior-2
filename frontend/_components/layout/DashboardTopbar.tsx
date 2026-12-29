"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/_components/ui";
import { logoutAccount } from "@/_lib/auth/apiClient";
import type { SessionUser } from "@/_lib/auth/session";

interface DashboardTopbarProps {
  title: string;
  session: SessionUser | null;
}

export function DashboardTopbar({ title, session }: DashboardTopbarProps) {
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await logoutAccount();
    } finally {
      router.replace("/login");
    }
  };

  return (
    <header className="h-16 px-6 bg-ivory-50 dark:bg-charcoal-950 border-b border-ivory-400 dark:border-charcoal-800 flex items-center justify-between gap-4">
      <div className="min-w-0">
        <p className="text-sm font-bold text-charcoal-900 dark:text-ivory-100 truncate">
          {title}
        </p>
        {session?.agency_slug && (
          <p className="text-xs font-mono text-charcoal-500 dark:text-charcoal-400 truncate">
            {session.agency_slug}
          </p>
        )}
      </div>

      <div className="flex items-center gap-3 shrink-0">
        {session?.role && (
          <span className="hidden sm:inline-block text-xs font-mono text-charcoal-600 dark:text-charcoal-300">
            {session.role}
          </span>
        )}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleLogout}
          data-testid="logout-button"
          className="h-9 px-3 rounded-sm border-ivory-500 bg-ivory-100 hover:bg-ivory-200 text-charcoal-900 dark:border-charcoal-700 dark:bg-charcoal-900 dark:text-ivory-100"
        >
          <LogOut className="w-3.5 h-3.5 mr-1.5" />
          Logout
        </Button>
      </div>
    </header>
  );
}
