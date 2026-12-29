"use client";

import type { SessionRole } from "@/_lib/auth/session";
import { EmptyState } from "@/_components/shared/EmptyState";
import { ShieldAlert } from "lucide-react";

interface RoleGuardProps {
  currentRole?: SessionRole | null;
  allowedRoles: SessionRole[];
  children: React.ReactNode;
}

export function RoleGuard({ currentRole, allowedRoles, children }: RoleGuardProps) {
  if (!currentRole || !allowedRoles.includes(currentRole)) {
    return (
      <EmptyState
        icon={ShieldAlert}
        title="Access restricted"
        description="Your current role does not have permission to view this workspace section."
      />
    );
  }
  return <>{children}</>;
}
