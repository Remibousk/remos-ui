"use client";

import { Search, X } from "lucide-react";
import * as React from "react";

import { Input, type InputProps } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export interface SearchInputProps
  extends Omit<InputProps, "leading" | "trailing" | "type"> {
  type?: "search" | "text";
  clearLabel?: string;
  showClearButton?: boolean;
  onClear?: () => void;
  onValueChange?: (value: string) => void;
}

function assignRef<T>(ref: React.Ref<T> | undefined, value: T | null) {
  if (typeof ref === "function") {
    ref(value);
  } else if (ref && typeof ref === "object") {
    ref.current = value;
  }
}

function toStringValue(value: InputProps["value"] | InputProps["defaultValue"]): string {
  if (value === undefined || value === null) return "";
  return Array.isArray(value) ? value.join(",") : String(value);
}

function SearchInput({
  className,
  size = "md",
  type = "search",
  value,
  defaultValue,
  disabled,
  readOnly,
  clearLabel = "Clear search",
  showClearButton = true,
  onChange,
  onClear,
  onValueChange,
  ref,
  ...props
}: SearchInputProps) {
  const isControlled = value !== undefined;
  const [uncontrolledValue, setUncontrolledValue] = React.useState(() =>
    toStringValue(defaultValue),
  );
  const inputRef = React.useRef<HTMLInputElement | null>(null);

  const currentValue = isControlled ? toStringValue(value) : uncontrolledValue;
  const hasValue = currentValue.length > 0;
  const canClear = showClearButton && hasValue && !disabled && !readOnly;

  const setRefs = React.useCallback(
    (node: HTMLInputElement | null) => {
      inputRef.current = node;
      assignRef(ref, node);
    },
    [ref],
  );

  const handleChange = React.useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      if (!isControlled) {
        setUncontrolledValue(event.target.value);
      }
      onChange?.(event);
      onValueChange?.(event.target.value);
    },
    [isControlled, onChange, onValueChange],
  );

  const handleClear = React.useCallback(() => {
    const el = inputRef.current;

    if (!isControlled) {
      setUncontrolledValue("");
    }

    if (el) {
      const valueSetter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      if (valueSetter) {
        valueSetter.call(el, "");
      } else {
        el.value = "";
      }
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.focus();
    } else {
      onValueChange?.("");
    }

    onClear?.();
  }, [isControlled, onClear, onValueChange]);

  const iconSizeClass = size === "sm" ? "size-3.5" : "size-4";

  return (
    <Input
      ref={setRefs}
      data-slot="search-input"
      type={type}
      size={size}
      value={isControlled ? currentValue : undefined}
      defaultValue={isControlled ? undefined : defaultValue}
      disabled={disabled}
      readOnly={readOnly}
      onChange={handleChange}
      leading={<Search aria-hidden="true" className={iconSizeClass} />}
      trailing={
        canClear ? (
          <button
            type="button"
            data-slot="search-input-clear"
            aria-label={clearLabel}
            onClick={handleClear}
            className={cn(
              "inline-flex items-center justify-center rounded-sm p-0.5 text-tertiary transition-colors",
              "hover:bg-gray-a3 hover:text-primary",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus",
            )}
          >
            <X aria-hidden="true" className={iconSizeClass} />
          </button>
        ) : undefined
      }
      className={cn(
        "[&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden",
        className,
      )}
      {...props}
    />
  );
}

export { SearchInput };
