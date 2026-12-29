"use client";

import { useEffect, useState } from "react";
import { Code2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/_components/ui/card";
import { getCurrentSession } from "@/_lib/auth/apiClient";
import type { SessionUser } from "@/_lib/auth/session";

export default function DeveloperDashboardPage() {
  const [session, setSession] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getCurrentSession()
      .then((res) => {
        if (active) setSession(res.data);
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
      <div className="flex items-center gap-3 border-b border-charcoal-900/15 dark:border-charcoal-800 pb-4">
        <div className="w-10 h-10 rounded-sm bg-forest-600 text-ivory-50 flex items-center justify-center border border-forest-700">
          <Code2 className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-2xl font-extrabold text-charcoal-900 dark:text-ivory-100">
            Developer Workspace
          </h2>
          <p className="text-sm text-charcoal-600 dark:text-charcoal-400">
            {session?.agency_name || "Sevior Agency"}
          </p>
        </div>
      </div>

      <Card className="rounded-sm bg-ivory-50 dark:bg-charcoal-900 border-charcoal-900/20 dark:border-charcoal-700 shadow-none">
        <CardHeader className="border-b border-ivory-300 dark:border-charcoal-800">
          <CardTitle className="text-charcoal-900 dark:text-ivory-100">Session Verified</CardTitle>
          <CardDescription className="text-charcoal-500 dark:text-charcoal-400">
            Scoped to tenant agency ID:{" "}
            <span className="font-mono text-charcoal-800 dark:text-ivory-200">
              {session?.agency_id}
            </span>
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-4 text-sm text-charcoal-600 dark:text-charcoal-300">
          Role:{" "}
          <span className="font-mono font-semibold text-forest-700 dark:text-forest-400">
            {session?.role}
          </span>
        </CardContent>
      </Card>
    </div>
  );
}
