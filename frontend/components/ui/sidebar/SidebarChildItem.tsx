"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSidebarStore } from "@/_stores/sidebar";
import { NavItemType } from "./types";

export function SidebarChildItem({ title, href, icon: Icon }: NavItemType) {
    const pathname = usePathname();
    const setIsOpen = useSidebarStore((state) => state.setIsOpen);

    const isActive = href ? pathname === href : false;

    return (
        <Link
            href={href || "#"}
            onClick={() => {
                if (window.innerWidth < 1024) setIsOpen(false);
            }}
            className={`flex items-center rounded-sm transition-colors relative group h-9 px-3 pl-3 ${isActive
                ? "bg-forest-50/40 text-forest-700 font-medium"
                : "text-charcoal-500 hover:text-charcoal-900 hover:bg-ivory-100 font-normal"
                }`}
        >
            {isActive && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 bg-forest-600 rounded-r-sm"></div>
            )}

            {Icon ? (
                <Icon
                    className={`w-4.5 h-4.5 mr-2.5 shrink-0 ${isActive ? "text-forest-600" : "text-charcoal-400 group-hover:text-charcoal-500"
                        }`}
                />
            ) : (
                <div className={`w-1.5 h-1.5 rounded-full mr-3 shrink-0 ${isActive ? "bg-forest-600" : "bg-ivory-400 group-hover:bg-ivory-500"}`} />
            )}

            <span className="text-sm truncate">
                {title}
            </span>
        </Link>
    );
}
