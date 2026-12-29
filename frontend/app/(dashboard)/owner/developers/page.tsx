"use client";

import { DashboardShell } from "@/_components/layout/DashboardShell";
import { DeveloperTable } from "@/_components/modules/owner/DeveloperTable";

export default function OwnerDevelopersPage() {
  return (
    <DashboardShell
      title="Developers"
      description="Create, search, filter, sort, and manage engineering specialists scoped strictly to your agency tenant."
      allowedRoles={["agency_owner", "admin"]}
      fallbackRole="agency_owner"
    >
      {() => <DeveloperTable />}
    </DashboardShell>
  );
}
