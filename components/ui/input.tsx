"use client";

import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";

import { useFieldControlProps } from "@/components/ui/field";
import { cn } from "@/lib/utils";

const inputVariants = cva(
  [
    "flex w-full rounded border border-input bg-input text-input transition-[background-color,border-color,box-shadow]",
    "placeholder:text-input-placeholder",
    "hover:border-input-hover",
    "focus-visible:outline-none focus-visible:border-focus focus-visible:ring-2 focus-visible:ring-focus",
    "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
    "aria-[invalid=true]:border-danger-solid aria-[invalid=true]:focus-visible:border-danger-solid aria-[invalid=true]:focus-visible:ring-danger-solid",
    "file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-primary",
  ],
  {
    variants: {
      size: {
        sm: "h-8 px-2.5 text-xs",
        md: "h-9 px-3 text-sm",
        lg: "h-10 px-3.5 text-base",
      },
    },
    defaultVariants: {
      size: "md",
    },
  },
);

const leadingPaddingBySize = {
  sm: "pl-8",
  md: "pl-9",
  lg: "pl-10",
} as const;

const trailingPaddingBySize = {
  sm: "pr-8",
  md: "pr-9",
  lg: "pr-10",
} as const;

const slotOffsetBySize = {
  sm: { leading: "left-2.5", trailing: "right-2" },
  md: { leading: "left-3", trailing: "right-2.5" },
  lg: { leading: "left-3.5", trailing: "right-3" },
} as const;

export interface InputProps
  extends Omit<React.ComponentProps<"input">, "size">,
    VariantProps<typeof inputVariants> {
  invalid?: boolean;
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
  wrapperClassName?: string;
}

function Input({
  className,
  wrapperClassName,
  size,
  type = "text",
  invalid,
  leading,
  trailing,
  id,
  disabled,
  required,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
  ...props
}: InputProps) {
  const resolvedSize = size ?? "md";
  const fieldControl = useFieldControlProps({
    id,
    invalid,
    disabled,
    required,
    "aria-invalid": ariaInvalid,
    "aria-describedby": ariaDescribedBy,
  });

  const hasSlots = leading !== undefined || trailing !== undefined;

  const inputElement = (
    <input
      data-slot="input"
      data-size={resolvedSize}
      data-invalid={fieldControl.isInvalid ? "" : undefined}
      type={type}
      id={fieldControl.id}
      disabled={fieldControl.disabled}
      required={fieldControl.required}
      aria-invalid={fieldControl["aria-invalid"]}
      aria-describedby={fieldControl["aria-describedby"]}
      className={cn(
        inputVariants({ size: resolvedSize }),
        leading !== undefined && leadingPaddingBySize[resolvedSize],
        trailing !== undefined && trailingPaddingBySize[resolvedSize],
        className,
      )}
      {...props}
    />
  );

  if (!hasSlots) {
    return inputElement;
  }

  const offsets = slotOffsetBySize[resolvedSize];

  return (
    <div
      data-slot="input-wrapper"
      data-size={resolvedSize}
      className={cn("relative flex w-full items-center", wrapperClassName)}
    >
      {leading !== undefined ? (
        <span
          data-slot="input-leading"
          className={cn(
            "pointer-events-none absolute flex items-center justify-center text-tertiary",
            offsets.leading,
          )}
        >
          {leading}
        </span>
      ) : null}
      {inputElement}
      {trailing !== undefined ? (
        <span
          data-slot="input-trailing"
          className={cn(
            "absolute flex items-center justify-center text-tertiary",
            offsets.trailing,
          )}
        >
          {trailing}
        </span>
      ) : null}
    </div>
  );
}

export { Input, inputVariants };
