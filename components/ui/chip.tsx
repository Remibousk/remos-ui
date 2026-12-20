"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { X } from "lucide-react";
import * as React from "react";

import {
  CATEGORY_COLOR_IDS,
  type CategoryColorId,
} from "@/lib/theme/base-scales";
import { cn } from "@/lib/utils";

const chipVariants = cva(
  [
    "inline-flex shrink-0 items-center whitespace-nowrap rounded-full border font-medium",
    "transition-[background-color,border-color,color,box-shadow]",
  ],
  {
    variants: {
      selected: {
        false: "border-subtle bg-gray-a2 text-secondary hover:bg-gray-a3 hover:text-primary",
        true: "border-accent-border bg-accent-a3 text-accent hover:bg-accent-a4",
      },
      size: {
        sm: "h-6 text-xs",
        md: "h-7 text-xs",
      },
    },
    defaultVariants: {
      selected: false,
      size: "md",
    },
  },
);

const CATEGORY_SWATCH_CLASSES: Record<CategoryColorId, string> = {
  purple: "bg-category-purple",
  blue: "bg-category-blue",
  green: "bg-category-green",
  yellow: "bg-category-yellow",
  orange: "bg-category-orange",
  red: "bg-category-red",
  sky: "bg-category-sky",
};

function isCategoryColorId(value: string): value is CategoryColorId {
  return (CATEGORY_COLOR_IDS as readonly string[]).includes(value);
}

const focusRingClasses =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-window)]";

export interface ChipProps
  extends Omit<React.ComponentProps<"button">, "onChange">,
    Omit<VariantProps<typeof chipVariants>, "selected"> {
  selected?: boolean;
  pressed?: boolean;
  defaultSelected?: boolean;
  onSelectedChange?: (selected: boolean) => void;
  leading?: React.ReactNode;
  swatch?: CategoryColorId | string;
  onRemove?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  removeLabel?: string;
}

function renderSwatch(swatch: CategoryColorId | string | undefined) {
  if (!swatch) return null;
  if (isCategoryColorId(swatch)) {
    return (
      <span
        data-slot="chip-swatch"
        aria-hidden="true"
        className={cn(
          "size-2 shrink-0 rounded-full",
          CATEGORY_SWATCH_CLASSES[swatch],
        )}
      />
    );
  }
  return (
    <span
      data-slot="chip-swatch"
      aria-hidden="true"
      className="size-2 shrink-0 rounded-full"
      style={{ backgroundColor: swatch }}
    />
  );
}

function Chip({
  className,
  size = "md",
  selected,
  pressed,
  defaultSelected,
  onSelectedChange,
  leading,
  swatch,
  onRemove,
  removeLabel,
  disabled = false,
  type,
  onClick,
  children,
  "aria-pressed": ariaPressed,
  ...props
}: ChipProps) {
  const controlledSelected = pressed ?? selected;
  const isControlled = controlledSelected !== undefined;
  const isToggleable =
    isControlled ||
    defaultSelected !== undefined ||
    onSelectedChange !== undefined;

  const [uncontrolledSelected, setUncontrolledSelected] = React.useState(
    Boolean(defaultSelected),
  );

  const isSelected = isControlled
    ? Boolean(controlledSelected)
    : uncontrolledSelected;

  const resolvedAriaPressed =
    ariaPressed ?? (isToggleable ? isSelected : undefined);
  const resolvedSize = size ?? "md";

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (isToggleable) {
      const next = !isSelected;
      if (!isControlled) {
        setUncontrolledSelected(next);
      }
      onSelectedChange?.(next);
    }
    onClick?.(event);
  };

  const resolvedRemoveLabel =
    removeLabel ??
    (typeof children === "string" ? `Remove ${children}` : "Remove");

  const content = (
    <>
      {renderSwatch(swatch)}
      {leading !== undefined ? (
        <span
          data-slot="chip-leading"
          aria-hidden="true"
          className="inline-flex shrink-0 items-center [&_svg]:size-3.5"
        >
          {leading}
        </span>
      ) : null}
      <span>{children}</span>
    </>
  );

  if (!onRemove) {
    return (
      <button
        data-slot="chip"
        data-selected={isSelected ? "" : undefined}
        data-state={isSelected ? "on" : "off"}
        data-size={resolvedSize}
        type={type ?? "button"}
        disabled={disabled}
        aria-pressed={resolvedAriaPressed}
        onClick={handleClick}
        className={cn(
          chipVariants({ selected: isSelected, size: resolvedSize }),
          resolvedSize === "sm" ? "gap-1.5 px-2.5" : "gap-1.5 px-3",
          "cursor-pointer active:scale-[0.98] motion-reduce:transition-none",
          "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
          focusRingClasses,
          className,
        )}
        {...props}
      >
        {content}
      </button>
    );
  }

  return (
    <span
      data-slot="chip"
      data-selected={isSelected ? "" : undefined}
      data-state={isSelected ? "on" : "off"}
      data-size={resolvedSize}
      data-disabled={disabled ? "" : undefined}
      className={cn(
        chipVariants({ selected: isSelected, size: resolvedSize }),
        "gap-0.5",
        disabled && "pointer-events-none opacity-50",
        className,
      )}
    >
      <button
        data-slot="chip-action"
        type={type ?? "button"}
        disabled={disabled}
        aria-pressed={resolvedAriaPressed}
        onClick={handleClick}
        className={cn(
          "inline-flex h-full cursor-pointer items-center gap-1.5 rounded-l-full",
          resolvedSize === "sm" ? "pl-2.5 pr-1" : "pl-3 pr-1",
          "disabled:cursor-not-allowed",
          focusRingClasses,
        )}
        {...props}
      >
        {content}
      </button>
      <button
        data-slot="chip-remove"
        type="button"
        disabled={disabled}
        aria-label={resolvedRemoveLabel}
        onClick={onRemove}
        className={cn(
          "mr-1 inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-full text-current/75 transition-colors",
          "hover:bg-gray-a4 hover:text-current",
          "disabled:cursor-not-allowed",
          focusRingClasses,
        )}
      >
        <X aria-hidden="true" className="size-3" />
      </button>
    </span>
  );
}

export { Chip, chipVariants };
