"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { Check, ChevronDown } from "lucide-react";
import * as React from "react";

import { useFieldControlProps } from "@/components/ui/field";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export interface ColorSwatchOption {
  value: string;
  label: string;
  swatchColor: string;
  previewClassName?: string;
  disabled?: boolean;
}

export const REMOS_CATEGORY_SWATCHES: readonly ColorSwatchOption[] = [
  {
    value: "purple",
    label: "Purple",
    swatchColor: "var(--category-purple)",
    previewClassName: "bg-category-purple",
  },
  {
    value: "blue",
    label: "Blue",
    swatchColor: "var(--category-blue)",
    previewClassName: "bg-category-blue",
  },
  {
    value: "green",
    label: "Green",
    swatchColor: "var(--category-green)",
    previewClassName: "bg-category-green",
  },
  {
    value: "yellow",
    label: "Yellow",
    swatchColor: "var(--category-yellow)",
    previewClassName: "bg-category-yellow",
  },
  {
    value: "orange",
    label: "Orange",
    swatchColor: "var(--category-orange)",
    previewClassName: "bg-category-orange",
  },
  {
    value: "red",
    label: "Red",
    swatchColor: "var(--category-red)",
    previewClassName: "bg-category-red",
  },
  {
    value: "sky",
    label: "Sky",
    swatchColor: "var(--category-sky)",
    previewClassName: "bg-category-sky",
  },
] as const;

const colorSwatchTriggerVariants = cva(
  [
    "inline-flex items-center justify-between gap-2 rounded border border-input bg-input text-input",
    "transition-[background-color,border-color,box-shadow]",
    "hover:border-input-hover",
    "focus-visible:outline-none focus-visible:border-focus focus-visible:ring-2 focus-visible:ring-focus",
    "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
    "aria-[invalid=true]:border-danger-solid aria-[invalid=true]:focus-visible:border-danger-solid aria-[invalid=true]:focus-visible:ring-danger-solid",
  ],
  {
    variants: {
      variant: {
        field: "w-full text-left",
        swatch: "w-auto justify-center px-1.5",
      },
      size: {
        sm: "h-8 px-2.5 text-xs",
        md: "h-9 px-3 text-sm",
        lg: "h-10 px-3.5 text-base",
      },
    },
    compoundVariants: [
      { variant: "swatch", size: "sm", className: "size-8 p-0" },
      { variant: "swatch", size: "md", className: "size-9 p-0" },
      { variant: "swatch", size: "lg", className: "size-10 p-0" },
    ],
    defaultVariants: {
      variant: "field",
      size: "md",
    },
  },
);

export interface ColorSwatchPickerProps
  extends Omit<
      React.ComponentProps<"button">,
      "value" | "defaultValue" | "onChange"
    >,
    VariantProps<typeof colorSwatchTriggerVariants> {
  options?: readonly ColorSwatchOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  columns?: number;
  listboxLabel?: string;
  invalid?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  align?: "start" | "center" | "end";
  /** Marks the field as required (also inherited from `<Field required>`). */
  required?: boolean;
}

function findNextEnabledIndex(
  options: readonly ColorSwatchOption[],
  startIndex: number,
  step: number,
): number {
  const len = options.length;
  if (len === 0) return -1;
  let index = startIndex;
  for (let i = 0; i < len; i += 1) {
    index = (index + step + len) % len;
    if (!options[index]?.disabled) return index;
  }
  return -1;
}

function ColorSwatchPicker({
  className,
  options = REMOS_CATEGORY_SWATCHES,
  value: valueProp,
  defaultValue,
  onValueChange,
  placeholder = "Choose color",
  variant = "field",
  size = "md",
  columns,
  listboxLabel = "Choose color",
  invalid,
  open: openProp,
  onOpenChange,
  align = "start",
  id,
  disabled,
  required,
  "aria-label": ariaLabel,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
  ref,
  ...props
}: ColorSwatchPickerProps) {
  const fieldControl = useFieldControlProps({
    id,
    invalid,
    disabled,
    required,
    "aria-invalid": ariaInvalid,
    "aria-describedby": ariaDescribedBy,
  });

  const isControlled = valueProp !== undefined;
  const [uncontrolledValue, setUncontrolledValue] = React.useState<
    string | undefined
  >(() => defaultValue);
  const currentValue = isControlled ? valueProp : uncontrolledValue;

  const selectedOption = React.useMemo(
    () => options.find((opt) => opt.value === currentValue),
    [currentValue, options],
  );

  const isOpenControlled = openProp !== undefined;
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(false);
  const isOpen = isOpenControlled ? Boolean(openProp) : uncontrolledOpen;

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (!isOpenControlled) {
        setUncontrolledOpen(next);
      }
      onOpenChange?.(next);
    },
    [isOpenControlled, onOpenChange],
  );

  const resolvedColumns = React.useMemo(() => {
    if (columns && columns > 0) return columns;
    return Math.min(Math.max(options.length, 1), 7);
  }, [columns, options.length]);

  const [focusedIndex, setFocusedIndex] = React.useState<number>(() => {
    const selectedIdx = options.findIndex(
      (opt) => opt.value === currentValue && !opt.disabled,
    );
    if (selectedIdx >= 0) return selectedIdx;
    return options.findIndex((opt) => !opt.disabled);
  });

  const [hoveredIndex, setHoveredIndex] = React.useState<number | null>(null);
  const optionRefs = React.useRef<Array<HTMLDivElement | null>>([]);
  const triggerRef = React.useRef<HTMLButtonElement | null>(null);

  const assignTriggerRef = React.useCallback(
    (node: HTMLButtonElement | null) => {
      triggerRef.current = node;
      if (typeof ref === "function") {
        ref(node);
      } else if (ref && typeof ref === "object") {
        ref.current = node;
      }
    },
    [ref],
  );

  // Reset the roving focus target whenever the popover opens (and clear hover
  // on close). Derived during render to avoid a cascading effect re-render.
  const [prevIsOpen, setPrevIsOpen] = React.useState(isOpen);
  if (prevIsOpen !== isOpen) {
    setPrevIsOpen(isOpen);
    if (isOpen) {
      const selectedIdx = options.findIndex(
        (opt) => opt.value === currentValue && !opt.disabled,
      );
      const initialIdx =
        selectedIdx >= 0
          ? selectedIdx
          : options.findIndex((opt) => !opt.disabled);
      if (initialIdx >= 0) {
        setFocusedIndex(initialIdx);
      }
    } else {
      setHoveredIndex(null);
    }
  }

  const handleSelect = React.useCallback(
    (option: ColorSwatchOption) => {
      if (option.disabled) return;
      if (!isControlled) {
        setUncontrolledValue(option.value);
      }
      onValueChange?.(option.value);
      setOpen(false);
      triggerRef.current?.focus();
    },
    [isControlled, onValueChange, setOpen],
  );

  const moveFocus = React.useCallback((nextIndex: number) => {
    if (nextIndex < 0) return;
    setFocusedIndex(nextIndex);
    optionRefs.current[nextIndex]?.focus();
  }, []);

  const handleOptionKeyDown = (
    event: React.KeyboardEvent<HTMLDivElement>,
    index: number,
  ) => {
    const option = options[index];
    switch (event.key) {
      case "ArrowRight": {
        event.preventDefault();
        moveFocus(findNextEnabledIndex(options, index, 1));
        break;
      }
      case "ArrowLeft": {
        event.preventDefault();
        moveFocus(findNextEnabledIndex(options, index, -1));
        break;
      }
      case "ArrowDown": {
        event.preventDefault();
        const nextIdx = index + resolvedColumns;
        if (nextIdx < options.length && !options[nextIdx]?.disabled) {
          moveFocus(nextIdx);
        } else {
          moveFocus(findNextEnabledIndex(options, index, 1));
        }
        break;
      }
      case "ArrowUp": {
        event.preventDefault();
        const prevIdx = index - resolvedColumns;
        if (prevIdx >= 0 && !options[prevIdx]?.disabled) {
          moveFocus(prevIdx);
        } else {
          moveFocus(findNextEnabledIndex(options, index, -1));
        }
        break;
      }
      case "Home": {
        event.preventDefault();
        const firstEnabled = options.findIndex((opt) => !opt.disabled);
        moveFocus(firstEnabled);
        break;
      }
      case "End": {
        event.preventDefault();
        for (let i = options.length - 1; i >= 0; i -= 1) {
          if (!options[i]?.disabled) {
            moveFocus(i);
            break;
          }
        }
        break;
      }
      case "Enter":
      case " ": {
        event.preventDefault();
        if (option && !option.disabled) {
          handleSelect(option);
        }
        break;
      }
      default:
        break;
    }
  };

  const resolvedVariant = variant ?? "field";
  const resolvedSize = size ?? "md";
  const previewOption =
    hoveredIndex !== null
      ? options[hoveredIndex]
      : options[focusedIndex] ?? selectedOption;

  const swatchDotSize =
    resolvedSize === "sm"
      ? "size-3.5"
      : resolvedSize === "lg"
        ? "size-5"
        : "size-4";

  const triggerAriaLabel =
    ariaLabel ??
    (resolvedVariant === "swatch"
      ? selectedOption
        ? `Color: ${selectedOption.label}`
        : placeholder
      : undefined);

  return (
    <Popover open={isOpen} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        {/* eslint-disable-next-line jsx-a11y/role-supports-aria-props -- surfaces <Field> validation state on the trigger */}
        <button
          ref={assignTriggerRef}
          data-slot="color-swatch-picker-trigger"
          data-variant={resolvedVariant}
          data-size={resolvedSize}
          type="button"
          id={fieldControl.id}
          disabled={fieldControl.disabled}
          aria-label={triggerAriaLabel}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-invalid={fieldControl["aria-invalid"]}
          aria-describedby={fieldControl["aria-describedby"]}
          className={cn(
            colorSwatchTriggerVariants({
              variant: resolvedVariant,
              size: resolvedSize,
            }),
            className,
          )}
          {...props}
        >
          {resolvedVariant === "swatch" ? (
            <span
              data-slot="color-swatch-preview"
              aria-hidden="true"
              className={cn(
                "shrink-0 rounded-full ring-1 ring-inset ring-default",
                swatchDotSize,
                selectedOption?.previewClassName ??
                  (!selectedOption && "bg-gray-a4"),
              )}
              style={
                selectedOption && !selectedOption.previewClassName
                  ? { backgroundColor: selectedOption.swatchColor }
                  : undefined
              }
            />
          ) : (
            <>
              <span className="inline-flex min-w-0 items-center gap-2">
                <span
                  data-slot="color-swatch-preview"
                  aria-hidden="true"
                  className={cn(
                    "shrink-0 rounded-full ring-1 ring-inset ring-default",
                    swatchDotSize,
                    selectedOption?.previewClassName ??
                      (!selectedOption && "bg-gray-a4"),
                  )}
                  style={
                    selectedOption && !selectedOption.previewClassName
                      ? { backgroundColor: selectedOption.swatchColor }
                      : undefined
                  }
                />
                <span
                  className={cn(
                    "truncate",
                    selectedOption ? "text-primary" : "text-input-placeholder",
                  )}
                >
                  {selectedOption?.label ?? placeholder}
                </span>
              </span>
              <ChevronDown
                aria-hidden="true"
                className="size-4 shrink-0 text-tertiary"
              />
            </>
          )}
        </button>
      </PopoverTrigger>

      <PopoverContent
        align={align}
        data-slot="color-swatch-picker-content"
        aria-label={listboxLabel}
        className="w-auto space-y-2.5 p-3"
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          const target =
            optionRefs.current[focusedIndex] ??
            optionRefs.current.find(Boolean);
          target?.focus();
        }}
      >
        <div
          role="listbox"
          data-slot="color-swatch-listbox"
          aria-label={listboxLabel}
          className="grid gap-2"
          style={{
            gridTemplateColumns: `repeat(${resolvedColumns}, minmax(0, 1fr))`,
          }}
        >
          {options.map((option, index) => {
            const isSelected = option.value === currentValue;
            const isTabStop = index === focusedIndex;

            return (
              <div
                key={option.value}
                ref={(node) => {
                  optionRefs.current[index] = node;
                }}
                role="option"
                data-slot="color-swatch-option"
                data-value={option.value}
                data-selected={isSelected ? "" : undefined}
                aria-label={option.label}
                aria-selected={isSelected}
                aria-disabled={option.disabled || undefined}
                tabIndex={option.disabled ? -1 : isTabStop ? 0 : -1}
                onClick={() => handleSelect(option)}
                onKeyDown={(event) => handleOptionKeyDown(event, index)}
                onFocus={() => setFocusedIndex(index)}
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
                className={cn(
                  "relative inline-flex size-7 cursor-pointer items-center justify-center rounded-full ring-1 ring-inset ring-subtle transition-transform",
                  "hover:scale-110 motion-reduce:transition-none",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-panel)]",
                  isSelected &&
                    "ring-2 ring-focus ring-offset-2 ring-offset-[var(--bg-panel)]",
                  option.disabled &&
                    "pointer-events-none cursor-not-allowed opacity-40",
                  option.previewClassName,
                )}
                style={
                  option.previewClassName
                    ? undefined
                    : { backgroundColor: option.swatchColor }
                }
              >
                {isSelected ? (
                  <span
                    data-slot="color-swatch-check"
                    aria-hidden="true"
                    className="inline-flex size-4 items-center justify-center rounded-full bg-window text-primary ring-1 ring-subtle"
                  >
                    <Check className="size-2.5 stroke-[3]" />
                  </span>
                ) : null}
              </div>
            );
          })}
        </div>

        <div
          data-slot="color-swatch-caption"
          aria-live="polite"
          className="flex items-center justify-between gap-2 border-t border-subtle pt-2 type-xs text-secondary"
        >
          <span>{previewOption?.label ?? placeholder}</span>
          {selectedOption && previewOption === selectedOption ? (
            <span className="text-tertiary">Selected</span>
          ) : null}
        </div>
      </PopoverContent>
    </Popover>
  );
}

export { ColorSwatchPicker, colorSwatchTriggerVariants };
