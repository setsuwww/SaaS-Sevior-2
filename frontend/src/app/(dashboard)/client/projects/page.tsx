"use client";

import { DashboardShell } from "@/components/layout/DashboardShell";
import { BranchTreeGraph } from "@/components/modules/client/BranchTreeGraph";
import { GitActivityFilterLog } from "@/components/modules/client/GitActivityFilterLog";

export default function ClientProjectsPage() {
  return (
    <DashboardShell
      title="Active Projects"
      description="Monitor branch progress and developer activity logs in read-only tracking mode."
      allowedRoles={["client", "agency_owner", "admin"]}
      fallbackRole="client"
    >
      {() => (
        <div className="space-y-6">
          <BranchTreeGraph branches={[]} />
          <GitActivityFilterLog logs={[]} />
        </div>
      )}
    </DashboardShell>
  );
}
