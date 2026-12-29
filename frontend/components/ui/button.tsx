import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";

import { cn } from "@/_lib/utils";

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-sm border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-colors outline-none select-none cursor-pointer focus-visible:border-forest-600 focus-visible:ring-2 focus-visible:ring-forest-600/30 active:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-forest-600 border-forest-700 text-ivory-50 hover:bg-forest-700 dark:bg-forest-500 dark:border-forest-600 dark:text-ivory-50 dark:hover:bg-forest-600",
        outline:
          "border-ivory-400 bg-ivory-50 text-charcoal-800 hover:bg-ivory-100 hover:border-ivory-500 dark:border-charcoal-700 dark:bg-charcoal-900 dark:text-ivory-100 dark:hover:bg-charcoal-800",
        secondary:
          "border-ivory-300 bg-ivory-100 text-charcoal-900 hover:bg-ivory-200 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-ivory-100 dark:hover:bg-charcoal-700",
        ghost:
          "bg-transparent text-charcoal-700 hover:bg-ivory-200/80 hover:text-charcoal-950 dark:text-ivory-200 dark:hover:bg-charcoal-800 dark:hover:text-ivory-50",
        destructive:
          "border-destructive/30 bg-destructive text-ivory-50 hover:bg-destructive/90 focus-visible:border-destructive focus-visible:ring-destructive/25",
        link: "text-forest-700 underline-offset-4 hover:underline dark:text-forest-300",
      },
      size: {
        default: "h-9 gap-1.5 px-3.5",
        xs: "h-7 gap-1 rounded-xs px-2 text-xs [&_svg:not([class*='size-'])]:size-3",
        sm: "h-8 gap-1.5 rounded-xs px-2.5 text-xs [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-10 gap-2 px-4 text-sm",
        icon: "size-9",
        "icon-xs": "size-7 rounded-xs [&_svg:not([class*='size-'])]:size-3.5",
        "icon-sm": "size-8 rounded-xs [&_svg:not([class*='size-'])]:size-3.5",
        "icon-lg": "size-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot.Root : "button";

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
