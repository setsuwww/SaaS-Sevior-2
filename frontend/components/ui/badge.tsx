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
          "border-brown-700/20 bg-brown-600 text-snow-50 dark:border-brown-500/30 dark:bg-brown-500 dark:text-snow-50",
        secondary:
          "border-snow-400 bg-snow-100 text-espresso-800 dark:border-espresso-700 dark:bg-espresso-800 dark:text-snow-100",
        brown:
          "border-brown-300 bg-brown-50 text-brown-800 dark:border-brown-700 dark:bg-brown-950/70 dark:text-brown-200",
        destructive:
          "border-destructive/30 bg-destructive text-snow-50",
        outline:
          "border-snow-400 bg-transparent text-espresso-700 dark:border-espresso-600 dark:text-snow-200",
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
