"use client";

import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";

import { cn } from "@/lib/utils";

const buttonGroupVariants = cva(
  "inline-flex w-fit self-start items-center gap-0.5 border border-subtle bg-gray-a2 p-0.5",
  {
    variants: {
      size: {
        default: "rounded",
        sm: "rounded",
      },
    },
    defaultVariants: {
      size: "default",
    },
  },
);

const buttonGroupItemVariants = cva(
  "inline-flex items-center justify-center gap-1.5 whitespace-nowrap font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-1 focus-visible:ring-offset-[var(--bg-window)] disabled:pointer-events-none disabled:opacity-40",
  {
    variants: {
      size: {
        default: "rounded px-3 py-1.5 text-[12px]",
        sm: "rounded px-2.5 py-1 text-[11px]",
      },
      active: {
        true: "bg-surface text-primary shadow-[inset_0_0_0_1px_var(--border-default)]",
        false: "text-secondary hover:bg-gray-a3 hover:text-primary",
      },
    },
    defaultVariants: {
      size: "default",
      active: false,
    },
  },
);

export type ButtonGroupOption<T extends string> = {
  value: T;
  label: React.ReactNode;
  icon?: React.ReactNode;
  disabled?: boolean;
  "aria-label"?: string;
};

export interface ButtonGroupProps<T extends string>
  extends Omit<React.ComponentProps<"div">, "onChange">,
    VariantProps<typeof buttonGroupVariants> {
  value: T;
  onChange: (value: T) => void;
  options: ButtonGroupOption<T>[];
  ariaLabel?: string;
}

function findNextEnabledIndex<T extends string>(
  options: ButtonGroupOption<T>[],
  startIndex: number,
  direction: 1 | -1,
): number {
  const count = options.length;
  for (let step = 1; step <= count; step += 1) {
    const candidateIndex = (startIndex + direction * step + count) % count;
    if (!options[candidateIndex]?.disabled) {
      return candidateIndex;
    }
  }
  return -1;
}

function ButtonGroup<T extends string>({
  className,
  size,
  value,
  onChange,
  options,
  ariaLabel,
  "aria-label": ariaLabelProp,
  ...props
}: ButtonGroupProps<T>) {
  const buttonRefs = React.useRef<Array<HTMLButtonElement | null>>([]);

  const enabledIndices = options.reduce<number[]>((acc, option, index) => {
    if (!option.disabled) acc.push(index);
    return acc;
  }, []);

  const activeIndex = options.findIndex(
    (option) => option.value === value && !option.disabled,
  );
  const tabbableIndex = activeIndex >= 0 ? activeIndex : (enabledIndices[0] ?? -1);

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    if (enabledIndices.length === 0) return;

    let targetIndex = -1;
    switch (event.key) {
      case "ArrowRight":
      case "ArrowDown":
        targetIndex = findNextEnabledIndex(options, index, 1);
        break;
      case "ArrowLeft":
      case "ArrowUp":
        targetIndex = findNextEnabledIndex(options, index, -1);
        break;
      case "Home":
        targetIndex = enabledIndices[0];
        break;
      case "End":
        targetIndex = enabledIndices[enabledIndices.length - 1];
        break;
      default:
        return;
    }

    if (targetIndex < 0) return;
    event.preventDefault();
    buttonRefs.current[targetIndex]?.focus();
    const targetOption = options[targetIndex];
    if (targetOption) {
      onChange(targetOption.value);
    }
  };

  return (
    <div
      data-slot="button-group"
      role="group"
      aria-label={ariaLabel ?? ariaLabelProp}
      className={cn(buttonGroupVariants({ size }), className)}
      {...props}
    >
      {options.map((option, index) => {
        const isActive = option.value === value;
        return (
          <button
            key={option.value}
            ref={(el) => {
              buttonRefs.current[index] = el;
            }}
            data-slot="button-group-item"
            type="button"
            tabIndex={option.disabled ? -1 : index === tabbableIndex ? 0 : -1}
            onClick={() => onChange(option.value)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            disabled={option.disabled}
            aria-pressed={isActive}
            aria-label={option["aria-label"]}
            className={cn(buttonGroupItemVariants({ size, active: isActive }))}
          >
            {option.icon}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export { ButtonGroup, buttonGroupVariants, buttonGroupItemVariants };
