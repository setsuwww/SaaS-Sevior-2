"use client";

import { useEffect, useState } from "react";
import { Code2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
        <div className="w-8 h-8 border-2 border-snow-400 border-t-brown-600 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 border-b border-espresso-900/15 dark:border-espresso-800 pb-4">
        <div className="w-10 h-10 rounded-sm bg-brown-600 text-snow-50 flex items-center justify-center border border-brown-700">
          <Code2 className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-2xl font-extrabold text-espresso-900 dark:text-snow-100">
            Developer Workspace
          </h2>
          <p className="text-sm text-espresso-600 dark:text-espresso-400">
            {session?.agency_name || "Sevior Agency"}
          </p>
        </div>
      </div>

      <Card className="rounded-sm bg-snow-50 dark:bg-espresso-900 border-espresso-900/20 dark:border-espresso-700 shadow-none">
        <CardHeader className="border-b border-snow-300 dark:border-espresso-800">
          <CardTitle className="text-espresso-900 dark:text-snow-100">Session Verified</CardTitle>
          <CardDescription className="text-espresso-500 dark:text-espresso-400">
            Scoped to tenant agency ID:{" "}
            <span className="font-mono text-espresso-800 dark:text-snow-200">
              {session?.agency_id}
            </span>
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-4 text-sm text-espresso-600 dark:text-espresso-300">
          Role:{" "}
          <span className="font-mono font-semibold text-brown-700 dark:text-brown-400">
            {session?.role}
          </span>
        </CardContent>
      </Card>
    </div>
  );
}
