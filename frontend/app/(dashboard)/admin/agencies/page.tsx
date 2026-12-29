"use client";

import { Building2 } from "lucide-react";
import { DashboardShell } from "@/_components/layout/DashboardShell";
import { AgencyShowcaseGrid } from "@/_components/modules/public/AgencyShowcaseGrid";
import { EmptyState } from "@/_components/shared/EmptyState";

export default function AdminAgenciesPage() {
  return (
    <DashboardShell
      title="Agencies"
      description="Inspect registered tenant agencies across the Sevior platform."
      allowedRoles={["admin"]}
    >
      {() => (
        <div className="space-y-6">
          <div className="rounded-sm border border-charcoal-900/20 dark:border-charcoal-700 overflow-hidden bg-ivory-50 dark:bg-charcoal-900">
            <AgencyShowcaseGrid />
          </div>
          <EmptyState
            icon={Building2}
            title="Subscription controls pending backend endpoint"
            description="Public storefront profiles load live from GET /api/v1/public/agencies. Tenant suspension and tier management will connect when the admin agencies API is added."
          />
        </div>
      )}
    </DashboardShell>
  );
}
