import * as React from "react";

import { cn } from "@/_lib/utils";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-24 w-full rounded-sm border border-snow-400 bg-snow-50 px-3 py-2 text-sm text-espresso-900 placeholder:text-espresso-400 transition-colors outline-none",
        "focus-visible:border-brown-600 focus-visible:ring-2 focus-visible:ring-brown-600/25",
        "aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20",
        "disabled:cursor-not-allowed disabled:opacity-50",
        "dark:border-espresso-700 dark:bg-espresso-950 dark:text-snow-100 dark:placeholder:text-espresso-400 dark:focus-visible:border-brown-400 dark:focus-visible:ring-brown-400/25",
        className
      )}
      {...props}
    />
  );
}

export { Textarea };
