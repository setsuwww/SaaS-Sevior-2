"use client";

import { DashboardShell } from "@/_components/layout/DashboardShell";
import { TeamChatRoom } from "@/_components/modules/developer/TeamChatRoom";

export default function DeveloperTeamChatPage() {
  return (
    <DashboardShell
      title="Team Chat"
      description="Internal agency engineering coordination room."
      allowedRoles={["developer", "agency_owner", "admin"]}
      fallbackRole="developer"
    >
      {(session) => (
        <TeamChatRoom
          channelName={session?.agency_slug || "engineering"}
          messages={[]}
        />
      )}
    </DashboardShell>
  );
}
