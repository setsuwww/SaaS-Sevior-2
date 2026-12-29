"use client";

import { ShieldCheck } from "lucide-react";
import { DashboardShell } from "@/_components/layout/DashboardShell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/_components/ui/card";

export default function AdminDashboardPage() {
  return (
    <DashboardShell
      title="Platform Overview"
      description="Global platform governance and multi-tenant health summary for internal administrators."
      allowedRoles={["admin"]}
    >
      {(session) => (
        <Card className="rounded-sm bg-ivory-50 dark:bg-charcoal-900 border-charcoal-900/20 dark:border-charcoal-700 shadow-none max-w-2xl">
          <CardHeader className="border-b border-ivory-300 dark:border-charcoal-800">
            <CardTitle className="flex items-center gap-2 text-charcoal-900 dark:text-ivory-100">
              <ShieldCheck className="w-5 h-5 text-forest-600 dark:text-forest-400" />
              Internal Admin Session Active
            </CardTitle>
            <CardDescription className="text-charcoal-500 dark:text-charcoal-400">
              Authenticated with global platform scope from /api/v1/auth/me.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-4 text-sm space-y-2 text-charcoal-700 dark:text-ivory-200">
            <p>
              User:{" "}
              <span className="font-semibold text-charcoal-900 dark:text-ivory-100">
                {session?.full_name || session?.username || session?.user_id || "-"}
              </span>
            </p>
            <p>
              Role:{" "}
              <span className="font-mono font-semibold text-forest-700 dark:text-forest-400">
                {session?.role || "-"}
              </span>
            </p>
          </CardContent>
        </Card>
      )}
    </DashboardShell>
  );
}
