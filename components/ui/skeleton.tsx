import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";

import { cn } from "@/lib/utils";

const skeletonVariants = cva(
  "block animate-pulse bg-gray-a4 motion-reduce:animate-none",
  {
    variants: {
      variant: {
        rect: "rounded",
        circle: "rounded-full",
        text: "h-3.5 w-full rounded-sm",
      },
    },
    defaultVariants: {
      variant: "rect",
    },
  },
);

export interface SkeletonProps
  extends React.ComponentProps<"div">,
    VariantProps<typeof skeletonVariants> {
  /**
   * When set to a number greater than 1 (typically with `variant="text"`),
   * renders a vertical stack of skeleton lines with a shorter final line.
   */
  lines?: number;
}

function Skeleton({
  className,
  variant = "rect",
  lines,
  "aria-hidden": ariaHidden = true,
  ...props
}: SkeletonProps) {
  const resolvedVariant = variant ?? "rect";

  if (lines !== undefined && lines > 1) {
    return (
      <div
        data-slot="skeleton-group"
        aria-hidden={ariaHidden}
        className={cn("flex w-full flex-col gap-2", className)}
        {...props}
      >
        {Array.from({ length: lines }, (_, index) => (
          <div
            key={index}
            data-slot="skeleton"
            data-variant={resolvedVariant}
            className={cn(
              skeletonVariants({ variant: resolvedVariant }),
              index === lines - 1 && "w-3/4",
            )}
          />
        ))}
      </div>
    );
  }

  return (
    <div
      data-slot="skeleton"
      data-variant={resolvedVariant}
      aria-hidden={ariaHidden}
      className={cn(skeletonVariants({ variant: resolvedVariant }), className)}
      {...props}
    />
  );
}

export interface SkeletonTextProps extends React.ComponentProps<"div"> {
  lines?: number;
  lastLineWidth?: string;
  gap?: "sm" | "md";
}

function SkeletonText({
  lines = 3,
  lastLineWidth = "w-3/4",
  gap = "sm",
  className,
  "aria-hidden": ariaHidden = true,
  ...props
}: SkeletonTextProps) {
  const count = Math.max(1, lines);

  return (
    <div
      data-slot="skeleton-text"
      aria-hidden={ariaHidden}
      className={cn(
        "flex w-full flex-col",
        gap === "md" ? "gap-3" : "gap-2",
        className,
      )}
      {...props}
    >
      {Array.from({ length: count }, (_, index) => (
        <div
          key={index}
          data-slot="skeleton"
          data-variant="text"
          className={cn(
            skeletonVariants({ variant: "text" }),
            count > 1 && index === count - 1 && lastLineWidth,
          )}
        />
      ))}
    </div>
  );
}

export { Skeleton, SkeletonText, skeletonVariants };
