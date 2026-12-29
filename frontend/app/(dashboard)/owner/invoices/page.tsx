"use client";

import { DashboardShell } from "@/_components/layout/DashboardShell";
import { InvoiceFilterTable } from "@/_components/modules/owner/InvoiceFilterTable";

export default function OwnerInvoicesPage() {
  return (
    <DashboardShell
      title="Invoices"
      description="Filter agency invoices by payment status, client, or project."
      allowedRoles={["agency_owner", "admin"]}
      fallbackRole="agency_owner"
    >
      {() => <InvoiceFilterTable invoices={[]} />}
    </DashboardShell>
  );
}
