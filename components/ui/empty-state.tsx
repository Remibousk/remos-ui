"use client";

import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";

import { cn } from "@/lib/utils";

export type EmptyStateSize = "sm" | "md" | "lg";

const emptyStateVariants = cva(
  "flex w-full flex-col items-center justify-center text-center",
  {
    variants: {
      size: {
        sm: "gap-2 px-4 py-6",
        md: "gap-3 px-6 py-10",
        lg: "gap-4 px-8 py-16",
      },
    },
    defaultVariants: {
      size: "md",
    },
  },
);

const ICON_SIZE_CLASSES: Record<EmptyStateSize, string> = {
  sm: "size-9 rounded [&_svg]:size-4",
  md: "size-11 rounded-window [&_svg]:size-5",
  lg: "size-14 rounded-window [&_svg]:size-6",
};

const TITLE_SIZE_CLASSES: Record<EmptyStateSize, string> = {
  sm: "type-sm font-medium",
  md: "type-base font-semibold",
  lg: "type-lg font-semibold",
};

const DESCRIPTION_SIZE_CLASSES: Record<EmptyStateSize, string> = {
  sm: "type-xs max-w-xs",
  md: "type-sm max-w-sm",
  lg: "type-sm max-w-md",
};

export interface EmptyStateProps
  extends Omit<React.ComponentProps<"div">, "title">,
    VariantProps<typeof emptyStateVariants> {
  icon?: React.ReactNode;
  title?: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
}

function EmptyState({
  className,
  size = "md",
  icon,
  title,
  description,
  action,
  children,
  ...props
}: EmptyStateProps) {
  const resolvedSize: EmptyStateSize = size ?? "md";
  const hasActions =
    (action !== undefined && action !== null) ||
    (children !== undefined && children !== null);

  return (
    <div
      data-slot="empty-state"
      data-size={resolvedSize}
      className={cn(emptyStateVariants({ size: resolvedSize }), className)}
      {...props}
    >
      {icon !== undefined && icon !== null ? (
        <div
          data-slot="empty-state-icon"
          aria-hidden="true"
          className={cn(
            "flex shrink-0 items-center justify-center border border-subtle bg-gray-a2 text-secondary",
            ICON_SIZE_CLASSES[resolvedSize],
          )}
        >
          {icon}
        </div>
      ) : null}

      {title !== undefined && title !== null ||
      (description !== undefined && description !== null) ? (
        <div className="flex flex-col items-center gap-1">
          {title !== undefined && title !== null ? (
            <div
              data-slot="empty-state-title"
              className={cn("text-primary", TITLE_SIZE_CLASSES[resolvedSize])}
            >
              {title}
            </div>
          ) : null}
          {description !== undefined && description !== null ? (
            <p
              data-slot="empty-state-description"
              className={cn(
                "leading-relaxed text-secondary",
                DESCRIPTION_SIZE_CLASSES[resolvedSize],
              )}
            >
              {description}
            </p>
          ) : null}
        </div>
      ) : null}

      {hasActions ? (
        <div
          data-slot="empty-state-actions"
          className="flex flex-wrap items-center justify-center gap-2 pt-1"
        >
          {action}
          {children}
        </div>
      ) : null}
    </div>
  );
}

export { EmptyState, emptyStateVariants };
