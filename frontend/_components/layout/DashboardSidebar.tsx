"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Building2,
  Code2,
  FolderCheck,
  FolderKanban,
  GitBranch,
  LayoutDashboard,
  MessageSquare,
  Receipt,
  UserCircle,
  Users,
} from "lucide-react";
import type { SessionRole } from "@/_lib/auth/session";

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
}

const ROLE_NAV: Record<SessionRole, { heading: string; items: NavItem[] }> = {
  admin: {
    heading: "Owner & Admin",
    items: [
      { label: "Dashboard", href: "/owner/dashboard", icon: LayoutDashboard },
      { label: "Developers", href: "/owner/developers", icon: Users },
      { label: "Clients", href: "/owner/clients", icon: Building2 },
      { label: "Projects", href: "/owner/projects", icon: FolderKanban },
      { label: "Invoices", href: "/owner/invoices", icon: Receipt },
    ],
  },
  agency_owner: {
    heading: "Agency Owner",
    items: [
      { label: "Dashboard", href: "/owner/dashboard", icon: LayoutDashboard },
      { label: "Developers", href: "/owner/developers", icon: Users },
      { label: "Clients", href: "/owner/clients", icon: Building2 },
      { label: "Projects", href: "/owner/projects", icon: FolderKanban },
      { label: "Invoices", href: "/owner/invoices", icon: Receipt },
    ],
  },
  developer: {
    heading: "Developer",
    items: [
      { label: "Dashboard", href: "/developer/dashboard", icon: LayoutDashboard },
      { label: "Projects", href: "/developer/projects", icon: FolderKanban },
      { label: "GitHub Tracker", href: "/developer/github-tracker", icon: GitBranch },
      { label: "Team Chat", href: "/developer/team-chat", icon: MessageSquare },
      { label: "Profile", href: "/developer/profile", icon: UserCircle },
    ],
  },
  client: {
    heading: "Client Portal",
    items: [
      { label: "Dashboard", href: "/client/dashboard", icon: LayoutDashboard },
      { label: "Active Projects", href: "/client/projects", icon: Code2 },
      { label: "My Projects", href: "/client/my-projects", icon: FolderCheck },
    ],
  },
};

interface DashboardSidebarProps {
  role: SessionRole;
  agencyName?: string;
}

export function DashboardSidebar({ role, agencyName }: DashboardSidebarProps) {
  const pathname = usePathname();
  const section = ROLE_NAV[role] ?? ROLE_NAV.client;

  return (
    <aside className="hidden md:flex md:flex-col w-64 shrink-0 bg-ivory-100 dark:bg-charcoal-900 border-r border-ivory-400 dark:border-charcoal-800 min-h-screen">
      <div className="h-16 px-5 border-b border-ivory-400 dark:border-charcoal-800 flex items-center justify-between">
        <Link
          href="/"
          className="text-xl font-extrabold tracking-tight text-charcoal-900 dark:text-ivory-100 whitespace-nowrap"
        >
          Sevior<span className="text-forest-600">.</span>
        </Link>
      </div>

      <div className="px-4 py-4 border-b border-ivory-300 dark:border-charcoal-800">
        <p className="text-xs font-semibold text-forest-700 dark:text-forest-400">
          {section.heading}
        </p>
        <p className="text-sm font-bold text-charcoal-900 dark:text-ivory-100 truncate mt-0.5">
          {agencyName || "Workspace"}
        </p>
      </div>

      <nav className="flex-1 p-3 space-y-1" aria-label="Dashboard navigation">
        {section.items.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-sm text-sm font-medium transition-colors whitespace-nowrap ${
                active
                  ? "bg-forest-600 text-ivory-50"
                  : "text-charcoal-700 hover:bg-ivory-200 dark:text-ivory-200 dark:hover:bg-charcoal-800"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
