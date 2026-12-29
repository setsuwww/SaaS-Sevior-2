"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Code2, LogOut } from "lucide-react";
import { Button } from "@/_components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/_components/ui/card";
import { getCurrentSession, logoutAccount } from "@/_lib/auth/apiClient";
import type { SessionUser } from "@/_lib/auth/session";

export default function DeveloperDashboardPage() {
  const router = useRouter();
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

  const handleLogout = async () => {
    await logoutAccount();
    router.replace("/login");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-10 h-10 border-4 border-gray-200 border-t-teal-600 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6 lg:p-10">
      <div className="max-w-4xl mx-auto space-y-6">
        <header className="flex items-center justify-between border-b border-gray-200 pb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-teal-600 text-white flex items-center justify-center">
              <Code2 className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Developer Workspace</h1>
              <p className="text-sm text-gray-500">{session?.agency_name || "Sevior Agency"}</p>
            </div>
          </div>
          <Button variant="outline" onClick={handleLogout}>
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </header>

        <Card>
          <CardHeader>
            <CardTitle>Session Verified</CardTitle>
            <CardDescription>Scoped to tenant agency ID: {session?.agency_id}</CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-gray-600">
            Role: <span className="font-mono font-semibold text-gray-900">{session?.role}</span>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
