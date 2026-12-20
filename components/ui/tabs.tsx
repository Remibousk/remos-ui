"use client";

import * as TabsPrimitive from "@radix-ui/react-tabs";
import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";

import { cn } from "@/lib/utils";

export type TabsVariant = "underline" | "pill";
export type TabsSize = "sm" | "md";

type TabsContextValue = {
  variant: TabsVariant;
  size: TabsSize;
};

const TabsContext = React.createContext<TabsContextValue>({
  variant: "underline",
  size: "md",
});

const tabsListVariants = cva("inline-flex items-center", {
  variants: {
    variant: {
      underline: "gap-1 border-b border-subtle",
      pill: "gap-1 rounded border border-subtle bg-gray-a2 p-1",
    },
  },
  defaultVariants: {
    variant: "underline",
  },
});

const tabsTriggerVariants = cva(
  [
    "inline-flex cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap font-medium",
    "transition-[background-color,border-color,color,box-shadow]",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-window)]",
    "disabled:pointer-events-none disabled:opacity-50",
  ],
  {
    variants: {
      variant: {
        underline:
          "relative -mb-px border-b-2 border-transparent text-secondary hover:text-primary data-[state=active]:border-accent-solid data-[state=active]:text-primary",
        pill: "rounded text-secondary hover:bg-gray-a3 hover:text-primary data-[state=active]:bg-surface data-[state=active]:text-primary data-[state=active]:shadow-[inset_0_0_0_1px_var(--border-default)]",
      },
      size: {
        sm: "text-xs",
        md: "text-sm",
      },
    },
    compoundVariants: [
      {
        variant: "underline",
        size: "sm",
        className: "px-2.5 py-1.5",
      },
      {
        variant: "underline",
        size: "md",
        className: "px-3 py-2",
      },
      {
        variant: "pill",
        size: "sm",
        className: "px-2.5 py-1",
      },
      {
        variant: "pill",
        size: "md",
        className: "px-3 py-1.5",
      },
    ],
    defaultVariants: {
      variant: "underline",
      size: "md",
    },
  },
);

export type TabsProps = React.ComponentProps<typeof TabsPrimitive.Root> & {
  variant?: TabsVariant;
  size?: TabsSize;
};

export type TabsListProps = React.ComponentProps<typeof TabsPrimitive.List> &
  VariantProps<typeof tabsListVariants> & {
    size?: TabsSize;
  };

export type TabsTriggerProps = React.ComponentProps<
  typeof TabsPrimitive.Trigger
> &
  VariantProps<typeof tabsTriggerVariants>;

export type TabsContentProps = React.ComponentProps<
  typeof TabsPrimitive.Content
>;

function Tabs({
  className,
  variant = "underline",
  size = "md",
  ...props
}: TabsProps) {
  const contextValue = React.useMemo(
    () => ({ variant, size }),
    [variant, size],
  );

  return (
    <TabsContext.Provider value={contextValue}>
      <TabsPrimitive.Root
        data-slot="tabs"
        data-variant={variant}
        data-size={size}
        className={cn("flex flex-col", className)}
        {...props}
      />
    </TabsContext.Provider>
  );
}

function TabsList({ className, variant, size, ...props }: TabsListProps) {
  const parent = React.useContext(TabsContext);
  const resolvedVariant = variant ?? parent.variant;
  const resolvedSize = size ?? parent.size;
  const contextValue = React.useMemo(
    () => ({ variant: resolvedVariant, size: resolvedSize }),
    [resolvedVariant, resolvedSize],
  );

  return (
    <TabsContext.Provider value={contextValue}>
      <TabsPrimitive.List
        data-slot="tabs-list"
        data-variant={resolvedVariant}
        data-size={resolvedSize}
        className={cn(tabsListVariants({ variant: resolvedVariant }), className)}
        {...props}
      />
    </TabsContext.Provider>
  );
}

function TabsTrigger({
  className,
  variant,
  size,
  ...props
}: TabsTriggerProps) {
  const context = React.useContext(TabsContext);
  const resolvedVariant = variant ?? context.variant;
  const resolvedSize = size ?? context.size;

  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      data-variant={resolvedVariant}
      data-size={resolvedSize}
      className={cn(
        tabsTriggerVariants({ variant: resolvedVariant, size: resolvedSize }),
        className,
      )}
      {...props}
    />
  );
}

function TabsContent({ className, ...props }: TabsContentProps) {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      className={cn(
        "mt-3 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-window)]",
        className,
      )}
      {...props}
    />
  );
}

export {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  tabsListVariants,
  tabsTriggerVariants,
};
