"use client";

import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import { cva, type VariantProps } from "class-variance-authority";
import { Check, Minus } from "lucide-react";
import * as React from "react";

import { useFieldControlProps } from "@/components/ui/field";
import { cn } from "@/lib/utils";

const checkboxVariants = cva(
  [
    "peer group/checkbox relative inline-flex shrink-0 cursor-pointer items-center justify-center",
    "border border-default bg-input text-primary",
    "transition-[background-color,border-color,color,box-shadow,transform] active:scale-[0.95] motion-reduce:transition-none",
    "before:absolute before:-inset-1 before:content-['']",
    "hover:border-strong",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-window)]",
    "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
    "aria-[invalid=true]:border-danger-solid",
  ],
  {
    variants: {
      variant: {
        square: [
          "rounded-[min(var(--radius),6px)]",
          "data-[state=checked]:border-accent-solid data-[state=checked]:bg-accent-solid data-[state=checked]:text-accent-foreground",
          "data-[state=indeterminate]:border-accent-solid data-[state=indeterminate]:bg-accent-solid data-[state=indeterminate]:text-accent-foreground",
        ],
        circle: [
          "rounded-full",
          "data-[state=checked]:border-[var(--success-solid)] data-[state=checked]:bg-[var(--success-solid)] data-[state=checked]:text-inverse",
          "data-[state=indeterminate]:border-[var(--success-solid)] data-[state=indeterminate]:bg-[var(--success-solid)] data-[state=indeterminate]:text-inverse",
        ],
      },
      size: {
        sm: "size-4 [&_svg]:size-3",
        md: "size-5 [&_svg]:size-3.5",
      },
    },
    defaultVariants: {
      variant: "square",
      size: "md",
    },
  },
);

export type CheckboxCheckedState = CheckboxPrimitive.CheckedState;

export type CheckboxProps = React.ComponentProps<typeof CheckboxPrimitive.Root> &
  VariantProps<typeof checkboxVariants> & {
    invalid?: boolean;
  };

function Checkbox({
  className,
  variant = "square",
  size = "md",
  invalid,
  id,
  disabled,
  required,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
  ...props
}: CheckboxProps) {
  const fieldControl = useFieldControlProps({
    id,
    invalid,
    disabled,
    required,
    "aria-invalid": ariaInvalid,
    "aria-describedby": ariaDescribedBy,
  });

  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      data-variant={variant ?? "square"}
      data-size={size ?? "md"}
      id={fieldControl.id}
      disabled={fieldControl.disabled}
      required={fieldControl.required}
      aria-invalid={fieldControl["aria-invalid"]}
      aria-describedby={fieldControl["aria-describedby"]}
      className={cn(checkboxVariants({ variant, size }), className)}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="flex items-center justify-center text-current"
      >
        <Check
          aria-hidden="true"
          strokeWidth={2.75}
          className="hidden group-data-[state=checked]/checkbox:block"
        />
        <Minus
          aria-hidden="true"
          strokeWidth={2.75}
          className="hidden group-data-[state=indeterminate]/checkbox:block"
        />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}

export { Checkbox, checkboxVariants };
