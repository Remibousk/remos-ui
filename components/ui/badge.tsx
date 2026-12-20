import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";

import type { CategoryColorId } from "@/lib/theme/base-scales";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border font-medium transition-colors",
  {
    variants: {
      variant: {
        neutral: "border-subtle bg-gray-a3 text-secondary",
        accent: "border-accent-border bg-accent-a3 text-accent",
        info: "border-blue-a5 bg-blue-a3 text-blue-11",
        success: "border-green-a5 bg-green-a3 text-success-text",
        warning: "border-amber-a5 bg-amber-a3 text-warning-text",
        danger: "border-red-a5 bg-red-a3 text-danger-text",
        outline: "border-default bg-transparent text-primary",
      },
      size: {
        sm: "px-1.5 py-0.5 text-[11px] leading-4",
        md: "px-2.5 py-0.5 text-xs leading-4",
      },
    },
    defaultVariants: {
      variant: "neutral",
      size: "md",
    },
  },
);

const CATEGORY_BADGE_CLASSES: Record<CategoryColorId, string> = {
  purple: "border-category-purple-60 bg-category-purple-20 text-primary",
  blue: "border-category-blue-60 bg-category-blue-20 text-primary",
  green: "border-category-green-60 bg-category-green-20 text-primary",
  yellow: "border-category-yellow-60 bg-category-yellow-20 text-primary",
  orange: "border-category-orange-60 bg-category-orange-20 text-primary",
  red: "border-category-red-60 bg-category-red-20 text-primary",
  sky: "border-category-sky-60 bg-category-sky-20 text-primary",
};

const CATEGORY_DOT_CLASSES: Record<CategoryColorId, string> = {
  purple: "bg-category-purple",
  blue: "bg-category-blue",
  green: "bg-category-green",
  yellow: "bg-category-yellow",
  orange: "bg-category-orange",
  red: "bg-category-red",
  sky: "bg-category-sky",
};

const VARIANT_DOT_CLASSES = {
  neutral: "bg-gray-9",
  accent: "bg-accent-solid",
  info: "bg-blue-9",
  success: "bg-success-solid",
  warning: "bg-warning-solid",
  danger: "bg-danger-solid",
  outline: "bg-gray-9",
} as const;

export interface BadgeProps
  extends React.ComponentProps<"span">,
    VariantProps<typeof badgeVariants> {
  category?: CategoryColorId;
  dot?: boolean;
}

function Badge({
  className,
  variant = "neutral",
  size = "md",
  category,
  dot = false,
  children,
  ...props
}: BadgeProps) {
  const resolvedVariant = variant ?? "neutral";
  const resolvedSize = size ?? "md";
  const dotColorClass = category
    ? CATEGORY_DOT_CLASSES[category]
    : VARIANT_DOT_CLASSES[resolvedVariant];

  return (
    <span
      data-slot="badge"
      data-variant={category ? undefined : resolvedVariant}
      data-category={category}
      data-size={resolvedSize}
      className={cn(
        badgeVariants({ variant: resolvedVariant, size: resolvedSize }),
        category && CATEGORY_BADGE_CLASSES[category],
        className,
      )}
      {...props}
    >
      {dot ? (
        <span
          data-slot="badge-dot"
          aria-hidden="true"
          className={cn("size-1.5 shrink-0 rounded-full", dotColorClass)}
        />
      ) : null}
      {children}
    </span>
  );
}

export { Badge, badgeVariants };
