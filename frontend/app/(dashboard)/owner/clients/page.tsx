"use client";

import { Building2 } from "lucide-react";
import { DashboardShell } from "@/_components/layout/DashboardShell";
import { EmptyState } from "@/_components/shared/EmptyState";

export default function OwnerClientsPage() {
  return (
    <DashboardShell
      title="Clients"
      description="Directory of client organizations registered under your agency."
      allowedRoles={["agency_owner", "admin"]}
      fallbackRole="agency_owner"
    >
      {() => (
        <EmptyState
          icon={Building2}
          title="Client directory awaits API data"
          description="Registered clients belonging to your JWT agency_id will appear here once the agency clients endpoint is connected."
        />
      )}
    </DashboardShell>
  );
}
