import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";

import { cn } from "@/_lib/utils";

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-sm border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-colors outline-none select-none cursor-pointer focus-visible:border-brown-600 focus-visible:ring-2 focus-visible:ring-brown-600/30 active:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-brown-600 border-brown-700 text-snow-50 hover:bg-brown-700 dark:bg-brown-500 dark:border-brown-600 dark:text-snow-50 dark:hover:bg-brown-600",
        outline:
          "border-snow-400 bg-snow-50 text-espresso-800 hover:bg-snow-100 hover:border-snow-500 dark:border-espresso-700 dark:bg-espresso-900 dark:text-snow-100 dark:hover:bg-espresso-800",
        secondary:
          "border-snow-300 bg-snow-100 text-espresso-900 hover:bg-snow-200 dark:border-espresso-700 dark:bg-espresso-800 dark:text-snow-100 dark:hover:bg-espresso-700",
        ghost:
          "bg-transparent text-espresso-700 hover:bg-snow-200/80 hover:text-espresso-950 dark:text-snow-200 dark:hover:bg-espresso-800 dark:hover:text-snow-50",
        destructive:
          "border-destructive/30 bg-destructive text-snow-50 hover:bg-destructive/90 focus-visible:border-destructive focus-visible:ring-destructive/25",
        link: "text-brown-700 underline-offset-4 hover:underline dark:text-brown-300",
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
