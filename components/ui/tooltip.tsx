"use client";

import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import * as React from "react";

import { cn } from "@/lib/utils";

const tooltipMotionClasses =
  "origin-[var(--radix-tooltip-content-transform-origin)] data-[state=delayed-open]:animate-[remos-menu-in_120ms_cubic-bezier(0.16,1,0.3,1)] data-[state=instant-open]:animate-[remos-menu-in_120ms_cubic-bezier(0.16,1,0.3,1)] data-[state=closed]:animate-[remos-menu-out_90ms_ease-in] motion-reduce:animate-none";

export type TooltipProviderProps = React.ComponentProps<
  typeof TooltipPrimitive.Provider
>;

function TooltipProvider({
  delayDuration = 300,
  ...props
}: TooltipProviderProps) {
  return (
    <TooltipPrimitive.Provider delayDuration={delayDuration} {...props} />
  );
}

export type TooltipTriggerProps = React.ComponentProps<
  typeof TooltipPrimitive.Trigger
>;

const TooltipTrigger = TooltipPrimitive.Trigger;

export type TooltipContentProps = React.ComponentProps<
  typeof TooltipPrimitive.Content
>;

function TooltipContent({
  className,
  sideOffset = 6,
  ...props
}: TooltipContentProps) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Content
        data-slot="tooltip-content"
        sideOffset={sideOffset}
        className={cn(
          "z-[300] max-w-xs overflow-hidden rounded px-2.5 py-1.5 text-xs font-medium elevation-4",
          tooltipMotionClasses,
          className,
        )}
        {...props}
      />
    </TooltipPrimitive.Portal>
  );
}

export type TooltipArrowProps = React.ComponentProps<
  typeof TooltipPrimitive.Arrow
>;

function TooltipArrow({ className, ...props }: TooltipArrowProps) {
  return (
    <TooltipPrimitive.Arrow
      data-slot="tooltip-arrow"
      className={cn("fill-[var(--bg-inverse)]", className)}
      {...props}
    />
  );
}

export type TooltipProps = React.ComponentProps<typeof TooltipPrimitive.Root> & {
  /**
   * Optional shorthand content. When provided, `children` is automatically
   * wrapped in `<TooltipTrigger asChild>` and paired with `<TooltipContent>`.
   */
  content?: React.ReactNode;
  side?: TooltipContentProps["side"];
  align?: TooltipContentProps["align"];
  sideOffset?: TooltipContentProps["sideOffset"];
  contentClassName?: string;
};

function Tooltip({
  content,
  side,
  align,
  sideOffset,
  contentClassName,
  children,
  ...props
}: TooltipProps) {
  if (content !== undefined && content !== null) {
    return (
      <TooltipPrimitive.Root {...props}>
        <TooltipTrigger asChild>{children}</TooltipTrigger>
        <TooltipContent
          side={side}
          align={align}
          sideOffset={sideOffset}
          className={contentClassName}
        >
          {content}
        </TooltipContent>
      </TooltipPrimitive.Root>
    );
  }

  return <TooltipPrimitive.Root {...props}>{children}</TooltipPrimitive.Root>;
}

export {
  TooltipProvider,
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  TooltipArrow,
};
