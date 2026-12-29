import * as React from "react";

import { cn } from "@/_lib/utils";

interface InputProps extends React.ComponentProps<"input"> {
  typeSearch?: boolean;
}

function Input({
  className,
  type,
  typeSearch = false,
  ...props
}: InputProps) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "flex h-9 w-full min-w-0 rounded-sm border border-snow-400 bg-snow-50 px-3 py-1 text-sm text-espresso-900 placeholder:text-espresso-400 selection:bg-brown-200 selection:text-espresso-900 transition-colors outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-espresso-900 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
        "focus-visible:border-brown-600 focus-visible:ring-2 focus-visible:ring-brown-600/25",
        "aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20",
        "dark:border-espresso-700 dark:bg-espresso-950 dark:text-snow-100 dark:placeholder:text-espresso-400 dark:focus-visible:border-brown-400 dark:focus-visible:ring-brown-400/25",
        typeSearch && "border-snow-300 bg-snow-200/70 dark:border-espresso-700 dark:bg-espresso-800/70",
        className
      )}
      {...props}
    />
  );
}

export { Input };
