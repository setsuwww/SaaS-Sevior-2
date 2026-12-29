"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui";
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
    <header className="h-16 px-6 bg-snow-50 dark:bg-espresso-950 border-b border-snow-400 dark:border-espresso-800 flex items-center justify-between gap-4">
      <div className="min-w-0">
        <p className="text-sm font-bold text-espresso-900 dark:text-snow-100 truncate">
          {title}
        </p>
        {session?.agency_slug && (
          <p className="text-xs font-mono text-espresso-500 dark:text-espresso-400 truncate">
            {session.agency_slug}
          </p>
        )}
      </div>

      <div className="flex items-center gap-3 shrink-0">
        {session?.role && (
          <span className="hidden sm:inline-block text-xs font-mono text-espresso-600 dark:text-espresso-300">
            {session.role}
          </span>
        )}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleLogout}
          data-testid="logout-button"
          className="h-9 px-3 rounded-sm border-snow-500 bg-snow-100 hover:bg-snow-200 text-espresso-900 dark:border-espresso-700 dark:bg-espresso-900 dark:text-snow-100"
        >
          <LogOut className="w-3.5 h-3.5 mr-1.5" />
          Logout
        </Button>
      </div>
    </header>
  );
}
