import type { LucideIcon } from "lucide-react";
import {
  Briefcase,
  Building2,
  CheckCircle2,
  Code2,
  FolderKanban,
  GitBranch,
  Layers,
  LayoutDashboard,
  MessageSquare,
  Receipt,
  Settings,
  ShieldCheck,
  UserCog,
  Users,
} from "lucide-react";
import type { SessionRole } from "@/_lib/auth/session";

export type NavRoleKey = SessionRole | "internal_admin";

export interface SidebarNavItem {
  title: string;
  href: string;
  icon: LucideIcon;
  badge?: string;
}

export interface SidebarRoleConfig {
  label: string;
  items: readonly SidebarNavItem[];
}

const AGENCY_OWNER_NAV: SidebarRoleConfig = {
  label: "Agency Owner",
  items: [
    {
      title: "Dashboard",
      href: "/owner/dashboard",
      icon: LayoutDashboard,
    },
    {
      title: "Developers",
      href: "/owner/developers",
      icon: Users,
    },
    {
      title: "Clients",
      href: "/owner/clients",
      icon: Briefcase,
    },
    {
      title: "Projects",
      href: "/owner/projects",
      icon: FolderKanban,
    },
    {
      title: "Invoices",
      href: "/owner/invoices",
      icon: Receipt,
    },
    {
      title: "Settings",
      href: "/settings",
      icon: Settings,
    },
  ],
};

const DEVELOPER_NAV: SidebarRoleConfig = {
  label: "Developer",
  items: [
    {
      title: "Dashboard",
      href: "/developer/dashboard",
      icon: LayoutDashboard,
    },
    {
      title: "My Projects",
      href: "/developer/projects",
      icon: Code2,
    },
    {
      title: "GitHub Tracker",
      href: "/developer/github-tracker",
      icon: GitBranch,
    },
    {
      title: "Team Chat",
      href: "/developer/team-chat",
      icon: MessageSquare,
    },
    {
      title: "Profile & Badge",
      href: "/developer/profile",
      icon: UserCog,
    },
    {
      title: "Settings",
      href: "/settings",
      icon: Settings,
    },
  ],
};

const CLIENT_NAV: SidebarRoleConfig = {
  label: "Client Portal",
  items: [
    {
      title: "Dashboard",
      href: "/client/dashboard",
      icon: LayoutDashboard,
    },
    {
      title: "Active Projects",
      href: "/client/projects",
      icon: Layers,
    },
    {
      title: "My Projects (Completed)",
      href: "/client/my-projects",
      icon: CheckCircle2,
    },
    {
      title: "Settings",
      href: "/settings",
      icon: Settings,
    },
  ],
};

const ADMIN_NAV: SidebarRoleConfig = {
  label: "Internal Admin",
  items: [
    {
      title: "Platform Overview",
      href: "/admin/dashboard",
      icon: ShieldCheck,
    },
    {
      title: "Agencies",
      href: "/admin/agencies",
      icon: Building2,
    },
    {
      title: "Settings",
      href: "/settings",
      icon: Settings,
    },
  ],
};

export const SIDEBAR_NAV_BY_ROLE: Record<NavRoleKey, SidebarRoleConfig> = {
  agency_owner: AGENCY_OWNER_NAV,
  developer: DEVELOPER_NAV,
  client: CLIENT_NAV,
  admin: ADMIN_NAV,
  internal_admin: ADMIN_NAV,
};

export function getSidebarNavForRole(role?: string | null): SidebarRoleConfig {
  switch (role) {
    case "agency_owner":
      return SIDEBAR_NAV_BY_ROLE.agency_owner;
    case "developer":
      return SIDEBAR_NAV_BY_ROLE.developer;
    case "client":
      return SIDEBAR_NAV_BY_ROLE.client;
    case "admin":
    case "internal_admin":
      return SIDEBAR_NAV_BY_ROLE.admin;
    default:
      return SIDEBAR_NAV_BY_ROLE.client;
  }
}

export function getRouteBreadcrumb(pathname: string): {
  section: string;
  title: string;
} {
  const cleanPath = pathname.split("?")[0];
  const allGroups: Array<{ prefix: string; config: SidebarRoleConfig }> = [
    { prefix: "/owner", config: AGENCY_OWNER_NAV },
    { prefix: "/developer", config: DEVELOPER_NAV },
    { prefix: "/client", config: CLIENT_NAV },
    { prefix: "/admin", config: ADMIN_NAV },
  ];

  for (const group of allGroups) {
    if (cleanPath === group.prefix || cleanPath.startsWith(`${group.prefix}/`)) {
      const matched = group.config.items.find(
        (item) => cleanPath === item.href || cleanPath.startsWith(`${item.href}/`)
      );
      if (matched) {
        return { section: group.config.label, title: matched.title };
      }
      return { section: group.config.label, title: "Workspace" };
    }
  }

  if (cleanPath === "/settings" || cleanPath.startsWith("/settings/")) {
    return { section: "Account", title: "Settings" };
  }

  return { section: "Sevior", title: "Dashboard" };
}
