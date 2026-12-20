"use client";

import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";

import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium transition-[background-color,border-color,color,transform,box-shadow] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-window)] disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]",
  {
    variants: {
      variant: {
        default:
          "rounded border border-transparent bg-btn-primary text-btn-primary-text shadow-none hover:bg-btn-primary-hover active:bg-btn-primary-active",
        secondary:
          "rounded border border-btn-secondary-border bg-btn-secondary text-btn-secondary-text shadow-none hover:bg-btn-secondary-hover active:bg-btn-secondary-active",
        tertiary:
          "rounded border border-subtle bg-gray-a2 text-primary shadow-none hover:bg-gray-a3 active:bg-gray-a4",
        outline:
          "rounded border border-default bg-transparent text-primary shadow-none hover:bg-btn-ghost-hover active:bg-btn-ghost-active",
        ghost:
          "rounded border border-transparent bg-btn-ghost text-btn-ghost-text shadow-none hover:bg-btn-ghost-hover hover:text-primary active:bg-btn-ghost-active",
        destructive:
          "rounded border border-transparent bg-danger-solid text-danger-foreground shadow-none hover:bg-danger-solid-hover active:bg-danger-solid",
        link:
          "rounded border-0 bg-transparent text-accent underline-offset-4 shadow-none hover:underline active:scale-100",
        launcher:
          "h-auto w-auto min-w-0 flex-col items-center justify-center gap-0 rounded border-0 bg-transparent text-primary shadow-none hover:bg-btn-ghost-hover focus-visible:bg-btn-ghost-hover",
        unset: "",
      },
      size: {
        default: "px-4 py-2 text-base leading-normal",
        sm: "px-3 py-1.5 text-sm leading-normal",
        lg: "px-6 py-3 text-base leading-normal",
        icon: "size-10 rounded",
        unset: "h-auto min-h-0 min-w-0 p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ComponentProps<"button">,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  loading?: boolean;
}

function Button({
  className,
  variant,
  size,
  asChild = false,
  loading = false,
  disabled,
  type,
  children,
  ...props
}: ButtonProps) {
  const isDisabled = Boolean(disabled || loading);

  if (asChild) {
    return (
      <Slot
        data-slot="button"
        data-loading={loading ? "" : undefined}
        aria-busy={loading || undefined}
        aria-disabled={isDisabled || undefined}
        className={cn(buttonVariants({ variant, size }), className)}
        {...props}
      >
        {children}
      </Slot>
    );
  }

  return (
    <button
      data-slot="button"
      data-loading={loading ? "" : undefined}
      type={type ?? "button"}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    >
      {loading ? <Spinner size="sm" aria-hidden="true" /> : null}
      {children}
    </button>
  );
}

export { Button, buttonVariants };
