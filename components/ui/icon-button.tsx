"use client";

import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";

import { cn } from "@/lib/utils";

const iconButtonVariants = cva(
  "inline-flex shrink-0 items-center justify-center rounded transition-[background-color,border-color,color,box-shadow,transform] active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-window)] disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default:
          "border border-subtle bg-gray-a2 text-primary hover:bg-gray-a3",
        ghost:
          "border border-transparent bg-transparent text-primary hover:bg-gray-a3",
        solid:
          "border-0 bg-accent-solid text-accent-foreground shadow-sm hover:bg-accent-solid-hover",
      },
      size: {
        sm: "size-7 [&_svg]:size-3.5",
        md: "size-8 [&_svg]:size-4",
        lg: "size-10 [&_svg]:size-5",
      },
      active: {
        true: "",
        false: "",
      },
    },
    compoundVariants: [
      {
        variant: ["default", "ghost"],
        active: true,
        className: "border-accent-border bg-accent-a3 text-accent hover:bg-accent-a4",
      },
      {
        variant: "solid",
        active: true,
        className: "bg-accent-solid-hover",
      },
    ],
    defaultVariants: {
      variant: "default",
      size: "md",
      active: false,
    },
  },
);

type IconButtonLabelProps =
  | { "aria-label": string; "aria-labelledby"?: string }
  | { "aria-labelledby": string; "aria-label"?: string };

export type IconButtonProps = Omit<
  React.ComponentProps<"button">,
  "aria-label" | "aria-labelledby"
> &
  VariantProps<typeof iconButtonVariants> &
  IconButtonLabelProps & {
    asChild?: boolean;
    pressed?: boolean;
  };

function IconButton({
  className,
  variant,
  size,
  type,
  asChild = false,
  active,
  pressed,
  "aria-pressed": ariaPressed,
  ...props
}: IconButtonProps) {
  const isActive = pressed ?? (active ?? undefined);
  const resolvedAriaPressed =
    ariaPressed ?? (isActive !== undefined ? isActive : undefined);
  const Comp = asChild ? Slot : "button";

  return (
    <Comp
      data-slot="icon-button"
      data-active={isActive ? "" : undefined}
      data-state={isActive ? "on" : undefined}
      aria-pressed={resolvedAriaPressed}
      type={asChild ? undefined : (type ?? "button")}
      className={cn(
        iconButtonVariants({ variant, size, active: Boolean(isActive) }),
        className,
      )}
      {...props}
    />
  );
}

export { IconButton, iconButtonVariants };
