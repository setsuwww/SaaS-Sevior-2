import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface CollapseButtonProps {
    isCollapsed: boolean;
    onClick: () => void;
}

export function CollapseButton({ isCollapsed, onClick }: CollapseButtonProps) {
    return (
        <button
            onClick={onClick}
            className="absolute -right-3 top-[27px] w-6 h-6 bg-snow-50 border border-snow-300 rounded-sm flex items-center justify-center text-espresso-400 hover:text-espresso-900 hover:border-snow-400 shadow-sm transition-all z-50 focus:outline-none"
        >
            {isCollapsed ? (
                <ChevronRight className="w-3 h-3" />
            ) : (
                <ChevronLeft className="w-3 h-3" />
            )}
        </button>
    );
}
