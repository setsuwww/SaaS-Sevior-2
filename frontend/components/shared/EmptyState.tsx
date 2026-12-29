import type { LucideIcon } from "lucide-react";
import { Inbox } from "lucide-react";

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: LucideIcon;
  action?: React.ReactNode;
}

export function EmptyState({
  title,
  description,
  icon: Icon = Inbox,
  action,
}: EmptyStateProps) {
  return (
    <div className="rounded-sm border border-dashed border-ivory-500 dark:border-charcoal-700 bg-ivory-100 dark:bg-charcoal-900 px-6 py-12 text-center">
      <div className="w-10 h-10 mx-auto mb-3 rounded-xs border border-ivory-400 dark:border-charcoal-700 bg-ivory-50 dark:bg-charcoal-950 flex items-center justify-center text-forest-700 dark:text-forest-400">
        <Icon className="w-5 h-5" />
      </div>
      <h3 className="text-base font-bold text-charcoal-900 dark:text-ivory-100 mb-1">
        {title}
      </h3>
      <p className="text-sm text-charcoal-600 dark:text-charcoal-400 max-w-md mx-auto">
        {description}
      </p>
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}
