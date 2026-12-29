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
    <div className="rounded-sm border border-dashed border-snow-500 dark:border-espresso-700 bg-snow-100 dark:bg-espresso-900 px-6 py-12 text-center">
      <div className="w-10 h-10 mx-auto mb-3 rounded-xs border border-snow-400 dark:border-espresso-700 bg-snow-50 dark:bg-espresso-950 flex items-center justify-center text-brown-700 dark:text-brown-400">
        <Icon className="w-5 h-5" />
      </div>
      <h3 className="text-base font-bold text-espresso-900 dark:text-snow-100 mb-1">
        {title}
      </h3>
      <p className="text-sm text-espresso-600 dark:text-espresso-400 max-w-md mx-auto">
        {description}
      </p>
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}
