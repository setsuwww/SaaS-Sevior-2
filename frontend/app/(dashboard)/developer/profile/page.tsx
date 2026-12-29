"use client";

import { UserCircle } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui";

export default function DeveloperProfilePage() {
  return (
    <DashboardShell
      title="Developer Profile"
      description="Review your authenticated tenant identity and role permissions."
      allowedRoles={["developer", "agency_owner", "admin"]}
      fallbackRole="developer"
    >
      {(session) => (
        <Card className="rounded-sm bg-snow-50 dark:bg-espresso-900 border-snow-400 dark:border-espresso-700 shadow-none max-w-2xl">
          <CardHeader className="border-b border-snow-300 dark:border-espresso-800">
            <CardTitle className="flex items-center gap-2 text-espresso-900 dark:text-snow-100">
              <UserCircle className="w-5 h-5 text-brown-600 dark:text-brown-400" />
              Account Session
            </CardTitle>
            <CardDescription className="text-espresso-500 dark:text-espresso-400">
              Verified directly from the backend /api/v1/auth/me endpoint.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-xs text-espresso-500 dark:text-espresso-400">User ID</p>
              <p className="font-mono text-xs text-espresso-900 dark:text-snow-100 mt-0.5 break-all">
                {session?.user_id || "-"}
              </p>
            </div>
            <div>
              <p className="text-xs text-espresso-500 dark:text-espresso-400">Role</p>
              <p className="font-mono text-xs font-semibold text-brown-700 dark:text-brown-400 mt-0.5">
                {session?.role || "-"}
              </p>
            </div>
            <div>
              <p className="text-xs text-espresso-500 dark:text-espresso-400">Agency</p>
              <p className="font-semibold text-espresso-900 dark:text-snow-100 mt-0.5">
                {session?.agency_name || "-"}
              </p>
            </div>
            <div>
              <p className="text-xs text-espresso-500 dark:text-espresso-400">Agency Slug</p>
              <p className="font-mono text-xs text-espresso-900 dark:text-snow-100 mt-0.5">
                {session?.agency_slug || "-"}
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </DashboardShell>
  );
}
