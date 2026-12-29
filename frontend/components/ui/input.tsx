import * as React from "react";

import { cn } from "@/_lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "flex h-9 w-full min-w-0 rounded-sm border border-ivory-400 bg-ivory-50 px-3 py-1 text-sm text-charcoal-900 placeholder:text-charcoal-400 selection:bg-forest-200 selection:text-charcoal-900 transition-colors outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-charcoal-900 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
        "focus-visible:border-forest-600 focus-visible:ring-2 focus-visible:ring-forest-600/25",
        "aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20",
        "dark:border-charcoal-700 dark:bg-charcoal-950 dark:text-ivory-100 dark:placeholder:text-charcoal-400 dark:focus-visible:border-forest-400 dark:focus-visible:ring-forest-400/25",
        className
      )}
      {...props}
    />
  );
}

export { Input };
