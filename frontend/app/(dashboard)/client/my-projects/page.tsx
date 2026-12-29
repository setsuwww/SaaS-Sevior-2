"use client";

import { useState } from "react";
import { FolderCheck, Star } from "lucide-react";
import { DashboardShell } from "@/_components/layout/DashboardShell";
import { MandatoryReviewModal } from "@/_components/modules/client/MandatoryReviewModal";
import { EmptyState } from "@/_components/shared/EmptyState";
import { Button } from "@/_components/ui";

export default function ClientMyProjectsPage() {
  const [reviewOpen, setReviewOpen] = useState(false);

  return (
    <DashboardShell
      title="My Projects"
      description="Inspect completed deliveries, leave your mandatory agency review, and unlock handover downloads."
      allowedRoles={["client", "agency_owner", "admin"]}
      fallbackRole="client"
    >
      {(session) => (
        <div className="space-y-4">
          <EmptyState
            icon={FolderCheck}
            title="No completed projects awaiting handover"
            description="When your partner agency completes a project, you will submit a 1–5 star rating and testimonial here before downloading the source archive."
            action={
              <Button
                type="button"
                variant="outline"
                onClick={() => setReviewOpen(true)}
                className="h-9 px-4 rounded-sm border-ivory-500 bg-ivory-50 hover:bg-ivory-200 text-charcoal-900 dark:border-charcoal-700 dark:bg-charcoal-900 dark:text-ivory-100 text-xs font-semibold"
              >
                <Star className="w-3.5 h-3.5 mr-1.5 text-forest-600 dark:text-forest-400" />
                Preview Review Gate
              </Button>
            }
          />

          <MandatoryReviewModal
            open={reviewOpen}
            onOpenChange={setReviewOpen}
            projectTitle="Completed Delivery"
            agencyName={session?.agency_name || "Partner Agency"}
          />
        </div>
      )}
    </DashboardShell>
  );
}
