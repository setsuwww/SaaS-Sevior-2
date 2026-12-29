"use client";

import { ShieldCheck } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminDashboardPage() {
  return (
    <DashboardShell
      title="Platform Overview"
      description="Global platform governance and multi-tenant health summary for internal administrators."
      allowedRoles={["admin"]}
    >
      {(session) => (
        <Card className="rounded-sm bg-snow-50 dark:bg-espresso-900 border-espresso-900/20 dark:border-espresso-700 shadow-none max-w-2xl">
          <CardHeader className="border-b border-snow-300 dark:border-espresso-800">
            <CardTitle className="flex items-center gap-2 text-espresso-900 dark:text-snow-100">
              <ShieldCheck className="w-5 h-5 text-brown-600 dark:text-brown-400" />
              Internal Admin Session Active
            </CardTitle>
            <CardDescription className="text-espresso-500 dark:text-espresso-400">
              Authenticated with global platform scope from /api/v1/auth/me.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-4 text-sm space-y-2 text-espresso-700 dark:text-snow-200">
            <p>
              User:{" "}
              <span className="font-semibold text-espresso-900 dark:text-snow-100">
                {session?.full_name || session?.username || session?.user_id || "-"}
              </span>
            </p>
            <p>
              Role:{" "}
              <span className="font-mono font-semibold text-brown-700 dark:text-brown-400">
                {session?.role || "-"}
              </span>
            </p>
          </CardContent>
        </Card>
      )}
    </DashboardShell>
  );
}
