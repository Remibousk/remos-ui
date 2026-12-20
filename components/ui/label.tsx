"use client";

import * as LabelPrimitive from "@radix-ui/react-label";
import * as React from "react";

import { cn } from "@/lib/utils";

export type LabelProps = React.ComponentProps<typeof LabelPrimitive.Root> & {
  required?: boolean;
  disabled?: boolean;
};

function Label({
  className,
  required = false,
  disabled = false,
  children,
  ...props
}: LabelProps) {
  return (
    <LabelPrimitive.Root
      data-slot="label"
      data-disabled={disabled ? "" : undefined}
      className={cn(
        "inline-flex select-none items-center gap-1 text-sm font-medium leading-none text-primary",
        "peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
        "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
        className,
      )}
      {...props}
    >
      {children}
      {required ? (
        <span aria-hidden="true" className="text-danger-text">
          *
        </span>
      ) : null}
    </LabelPrimitive.Root>
  );
}

export { Label };
