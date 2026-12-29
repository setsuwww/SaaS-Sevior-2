"use client";

import { DashboardShell } from "@/components/layout/DashboardShell";
import { ActivityLeaderboard } from "@/components/modules/developer/ActivityLeaderboard";
import { BranchTreeGraph } from "@/components/modules/client/BranchTreeGraph";
import { GitActivityFilterLog } from "@/components/modules/client/GitActivityFilterLog";

export default function DeveloperGithubTrackerPage() {
  return (
    <DashboardShell
      title="GitHub Tracker"
      description="Track-only repository branch metadata, commit logs, and agency developer activity scores."
      allowedRoles={["developer", "agency_owner", "admin"]}
      fallbackRole="developer"
    >
      {() => (
        <div className="space-y-6">
          <ActivityLeaderboard entries={[]} />
          <BranchTreeGraph branches={[]} />
          <GitActivityFilterLog logs={[]} />
        </div>
      )}
    </DashboardShell>
  );
}
