import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";

import { cn } from "@/_lib/utils";

const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-xs border px-2 py-0.5 text-xs font-medium whitespace-nowrap transition-colors [&>svg]:pointer-events-none [&>svg]:size-3",
  {
    variants: {
      variant: {
        default:
          "border-forest-700/20 bg-forest-600 text-ivory-50 dark:border-forest-500/30 dark:bg-forest-500 dark:text-ivory-50",
        secondary:
          "border-ivory-400 bg-ivory-100 text-charcoal-800 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-ivory-100",
        forest:
          "border-forest-300 bg-forest-50 text-forest-800 dark:border-forest-700 dark:bg-forest-950/70 dark:text-forest-200",
        destructive:
          "border-destructive/30 bg-destructive text-ivory-50",
        outline:
          "border-ivory-400 bg-transparent text-charcoal-700 dark:border-charcoal-600 dark:text-ivory-200",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

function Badge({
  className,
  variant = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "span";

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  );
}

export { Badge, badgeVariants };
