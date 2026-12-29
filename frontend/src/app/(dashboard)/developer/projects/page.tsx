"use client";

import { useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import {
  StageProgressDropdown,
  type LifecycleStage,
} from "@/components/modules/developer/StageProgressDropdown";
import { HandoverZipForm } from "@/components/modules/developer/HandoverZipForm";

export default function DeveloperProjectsPage() {
  const [stage, setStage] = useState<LifecycleStage>("Requirement");

  return (
    <DashboardShell
      title="Assigned Projects"
      description="Advance delivery stages sequentially and submit mandatory handover artifacts before marking a project Done."
      allowedRoles={["developer", "agency_owner", "admin"]}
      fallbackRole="developer"
    >
      {() => (
        <div className="space-y-6">
          <StageProgressDropdown
            currentStage={stage}
            onStageChange={(nextStage) => {
              setStage(nextStage);
            }}
          />
          <HandoverZipForm />
        </div>
      )}
    </DashboardShell>
  );
}
