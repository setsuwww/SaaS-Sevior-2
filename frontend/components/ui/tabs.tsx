"use client";

import * as React from "react";
import { Tabs as TabsPrimitive } from "radix-ui";

import { cn } from "@/_lib/utils";

function Tabs({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Root>) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      className={cn("flex flex-col gap-5", className)}
      {...props}
    />
  );
}

function TabsList({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.List>) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      className={cn(
        "inline-flex w-fit max-w-full flex-wrap items-center gap-1 rounded-sm border border-espresso-900/20 bg-snow-200 p-1 text-espresso-700 dark:border-espresso-700 dark:bg-espresso-900 dark:text-snow-200",
        className
      )}
      {...props}
    />
  );
}

function TabsTrigger({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      className={cn(
        "inline-flex items-center justify-center gap-1.5 rounded-xs border border-transparent px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors outline-none cursor-pointer",
        "text-espresso-700 hover:bg-snow-100 hover:text-espresso-900",
        "data-[state=active]:border-brown-700 data-[state=active]:bg-brown-600 data-[state=active]:text-snow-50",
        "focus-visible:ring-2 focus-visible:ring-brown-600/30",
        "disabled:pointer-events-none disabled:opacity-50",
        "dark:text-snow-200 dark:hover:bg-espresso-800 dark:hover:text-snow-50",
        "dark:data-[state=active]:border-brown-500 dark:data-[state=active]:bg-brown-600 dark:data-[state=active]:text-snow-50",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5",
        className
      )}
      {...props}
    />
  );
}

function TabsContent({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      className={cn(
        "outline-none focus-visible:ring-2 focus-visible:ring-brown-600/25 rounded-sm",
        className
      )}
      {...props}
    />
  );
}

export { Tabs, TabsList, TabsTrigger, TabsContent };
