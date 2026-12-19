"use client";

import * as PopoverPrimitive from "@radix-ui/react-popover";
import * as React from "react";

import { cn } from "@/lib/utils";

const popoverMotionClasses =
  "origin-[var(--radix-popover-content-transform-origin)] data-[state=open]:animate-[remos-menu-in_140ms_cubic-bezier(0.16,1,0.3,1)] data-[state=closed]:animate-[remos-menu-out_100ms_ease-in] motion-reduce:animate-none";

const Popover = PopoverPrimitive.Root;

const PopoverTrigger = PopoverPrimitive.Trigger;

const PopoverAnchor = PopoverPrimitive.Anchor;

const PopoverPortal = PopoverPrimitive.Portal;

const PopoverClose = PopoverPrimitive.Close;

export type PopoverProps = React.ComponentProps<typeof PopoverPrimitive.Root>;

export type PopoverTriggerProps = React.ComponentProps<
  typeof PopoverPrimitive.Trigger
>;

export type PopoverAnchorProps = React.ComponentProps<
  typeof PopoverPrimitive.Anchor
>;

export type PopoverPortalProps = React.ComponentProps<
  typeof PopoverPrimitive.Portal
>;

export type PopoverCloseProps = React.ComponentProps<
  typeof PopoverPrimitive.Close
>;

export type PopoverContentProps = React.ComponentProps<
  typeof PopoverPrimitive.Content
>;

function PopoverContent({
  className,
  align = "center",
  sideOffset = 6,
  collisionPadding = 8,
  ...props
}: PopoverContentProps) {
  return (
    <PopoverPortal>
      <PopoverPrimitive.Content
        data-slot="popover-content"
        align={align}
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
        className={cn(
          "z-[200] w-72 rounded-window elevation-2 border border-subtle p-4 text-primary outline-none backdrop-blur-xl",
          "focus-visible:ring-2 focus-visible:ring-focus",
          popoverMotionClasses,
          className,
        )}
        {...props}
      />
    </PopoverPortal>
  );
}

export {
  Popover,
  PopoverTrigger,
  PopoverAnchor,
  PopoverPortal,
  PopoverContent,
  PopoverClose,
};
