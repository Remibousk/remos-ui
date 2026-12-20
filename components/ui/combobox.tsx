"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { Check, ChevronsUpDown, X } from "lucide-react";
import * as React from "react";

import { Chip } from "@/components/ui/chip";
import { useFieldControlProps } from "@/components/ui/field";
import {
  Popover,
  PopoverAnchor,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { SearchInput } from "@/components/ui/search-input";
import {
  CATEGORY_COLOR_IDS,
  type CategoryColorId,
} from "@/lib/theme/base-scales";
import { cn } from "@/lib/utils";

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

function renderSwatchDot(swatch: CategoryColorId | string | undefined) {
  if (!swatch) return null;
  if (isCategoryColorId(swatch)) {
    return (
      <span
        data-slot="combobox-swatch"
        aria-hidden="true"
        className={cn(
          "size-2.5 shrink-0 rounded-full",
          CATEGORY_SWATCH_CLASSES[swatch],
        )}
      />
    );
  }
  return (
    <span
      data-slot="combobox-swatch"
      aria-hidden="true"
      className="size-2.5 shrink-0 rounded-full"
      style={{ backgroundColor: swatch }}
    />
  );
}

const comboboxContainerVariants = cva(
  [
    "relative flex w-full items-center gap-1.5 rounded border border-input bg-input text-input",
    "transition-[background-color,border-color,box-shadow]",
    "hover:border-input-hover",
    "has-[:focus-visible]:border-focus has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-focus",
    "data-[disabled]:pointer-events-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
    "data-[invalid]:border-danger-solid data-[invalid]:has-[:focus-visible]:border-danger-solid data-[invalid]:has-[:focus-visible]:ring-danger-solid",
  ],
  {
    variants: {
      size: {
        sm: "min-h-8 px-2 py-1 text-xs",
        md: "min-h-9 px-2.5 py-1 text-sm",
        lg: "min-h-10 px-3 py-1.5 text-base",
      },
    },
    defaultVariants: {
      size: "md",
    },
  },
);

export interface ComboboxOption {
  value: string;
  label: string;
  description?: string;
  keywords?: readonly string[];
  icon?: React.ReactNode;
  swatch?: CategoryColorId | string;
  badge?: React.ReactNode;
  disabled?: boolean;
}

export interface ComboboxBaseProps
  extends Omit<
      React.ComponentProps<"button">,
      "value" | "defaultValue" | "onChange"
    >,
    VariantProps<typeof comboboxContainerVariants> {
  options: readonly ComboboxOption[];
  placeholder?: string;
  searchPlaceholder?: string;
  emptyMessage?: React.ReactNode;
  invalid?: boolean;
  clearable?: boolean;
  clearLabel?: string;
  listboxLabel?: string;
  filterOption?: (option: ComboboxOption, query: string) => boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  align?: "start" | "center" | "end";
  contentClassName?: string;
  wrapperClassName?: string;
  /** Marks the field as required (also inherited from `<Field required>`). */
  required?: boolean;
}

export interface ComboboxSingleProps extends ComboboxBaseProps {
  multiple?: false;
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | undefined) => void;
}

export interface ComboboxMultipleProps extends ComboboxBaseProps {
  multiple: true;
  value?: readonly string[];
  defaultValue?: readonly string[];
  onValueChange?: (value: string[]) => void;
}

export type ComboboxProps = ComboboxSingleProps | ComboboxMultipleProps;

function defaultFilterOption(option: ComboboxOption, query: string): boolean {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return true;
  if (option.label.toLowerCase().includes(normalized)) return true;
  if (option.description?.toLowerCase().includes(normalized)) return true;
  if (option.value.toLowerCase().includes(normalized)) return true;
  if (
    option.keywords?.some((keyword) =>
      keyword.toLowerCase().includes(normalized),
    )
  ) {
    return true;
  }
  return false;
}

function findNextEnabled(
  items: readonly ComboboxOption[],
  fromIndex: number,
  step: 1 | -1,
): number {
  const len = items.length;
  if (len === 0) return -1;
  let index = fromIndex;
  for (let i = 0; i < len; i += 1) {
    index = (index + step + len) % len;
    if (!items[index]?.disabled) return index;
  }
  return -1;
}

function Combobox(props: ComboboxProps) {
  const {
    className,
    wrapperClassName,
    contentClassName,
    options,
    multiple = false,
    value: valueProp,
    defaultValue,
    onValueChange,
    placeholder = multiple ? "Select options…" : "Select option…",
    searchPlaceholder = "Search options…",
    emptyMessage = "No matching options.",
    size = "md",
    invalid,
    clearable = false,
    clearLabel = "Clear selection",
    listboxLabel = "Options",
    filterOption = defaultFilterOption,
    open: openProp,
    onOpenChange,
    align = "start",
    id,
    disabled,
    required,
    "aria-invalid": ariaInvalid,
    "aria-describedby": ariaDescribedBy,
    ref,
    ...restProps
  } = props;

  const fieldControl = useFieldControlProps({
    id,
    invalid,
    disabled,
    required,
    "aria-invalid": ariaInvalid,
    "aria-describedby": ariaDescribedBy,
  });

  const isControlled = valueProp !== undefined;

  const [uncontrolledSingle, setUncontrolledSingle] = React.useState<
    string | undefined
  >(() => {
    if (multiple) return undefined;
    const init = defaultValue as string | null | undefined;
    return init ?? undefined;
  });

  const [uncontrolledMultiple, setUncontrolledMultiple] = React.useState<
    string[]
  >(() => {
    if (!multiple) return [];
    const init = defaultValue as readonly string[] | undefined;
    return init ? [...init] : [];
  });

  const selectedValues = React.useMemo<string[]>(() => {
    if (multiple) {
      if (isControlled) {
        const val = valueProp as readonly string[] | undefined;
        return val ? [...val] : [];
      }
      return uncontrolledMultiple;
    }
    const single = isControlled
      ? ((valueProp as string | null | undefined) ?? undefined)
      : uncontrolledSingle;
    return single !== undefined ? [single] : [];
  }, [
    isControlled,
    multiple,
    uncontrolledMultiple,
    uncontrolledSingle,
    valueProp,
  ]);

  const selectedSet = React.useMemo(
    () => new Set(selectedValues),
    [selectedValues],
  );

  const selectedOptions = React.useMemo(() => {
    const map = new Map(options.map((opt) => [opt.value, opt]));
    return selectedValues
      .map((val) => map.get(val))
      .filter((opt): opt is ComboboxOption => Boolean(opt));
  }, [options, selectedValues]);

  const isOpenControlled = openProp !== undefined;
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(false);
  const isOpen = isOpenControlled ? Boolean(openProp) : uncontrolledOpen;

  const [query, setQuery] = React.useState("");
  const [rawActiveIndex, setActiveIndex] = React.useState<number>(-1);

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (!isOpenControlled) {
        setUncontrolledOpen(next);
      }
      if (!next) {
        setQuery("");
        setActiveIndex(-1);
      }
      onOpenChange?.(next);
    },
    [isOpenControlled, onOpenChange],
  );

  const filteredOptions = React.useMemo(
    () => options.filter((opt) => filterOption(opt, query)),
    [filterOption, options, query],
  );

  // Keep the active index pointing at a valid, enabled filtered option while
  // open. Derived during render so filtering never leaves a stale highlight.
  const activeIndex = React.useMemo(() => {
    if (!isOpen) return -1;
    if (
      rawActiveIndex >= 0 &&
      rawActiveIndex < filteredOptions.length &&
      !filteredOptions[rawActiveIndex]?.disabled
    ) {
      return rawActiveIndex;
    }
    return filteredOptions.findIndex((opt) => !opt.disabled);
  }, [filteredOptions, isOpen, rawActiveIndex]);

  const handleQueryChange = React.useCallback((next: string) => {
    setQuery(next);
    setActiveIndex(-1);
  }, []);

  const triggerRef = React.useRef<HTMLButtonElement | null>(null);
  const searchInputRef = React.useRef<HTMLInputElement | null>(null);
  const optionRefs = React.useRef<Map<number, HTMLDivElement>>(new Map());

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

  const listboxId = React.useId();
  const optionIdPrefix = React.useId();

  const getOptionId = React.useCallback(
    (index: number) => `${optionIdPrefix}-opt-${index}`,
    [optionIdPrefix],
  );

  const activeOptionId =
    isOpen && activeIndex >= 0 && activeIndex < filteredOptions.length
      ? getOptionId(activeIndex)
      : undefined;

  const commitSingle = React.useCallback(
    (next: string | undefined) => {
      if (!isControlled) {
        setUncontrolledSingle(next);
      }
      (onValueChange as ((v: string | undefined) => void) | undefined)?.(next);
    },
    [isControlled, onValueChange],
  );

  const commitMultiple = React.useCallback(
    (next: string[]) => {
      if (!isControlled) {
        setUncontrolledMultiple(next);
      }
      (onValueChange as ((v: string[]) => void) | undefined)?.(next);
    },
    [isControlled, onValueChange],
  );

  const handleToggleOption = React.useCallback(
    (option: ComboboxOption) => {
      if (option.disabled) return;
      if (multiple) {
        const exists = selectedSet.has(option.value);
        const next = exists
          ? selectedValues.filter((val) => val !== option.value)
          : [...selectedValues, option.value];
        commitMultiple(next);
      } else {
        commitSingle(option.value);
        setOpen(false);
        triggerRef.current?.focus();
      }
    },
    [
      commitMultiple,
      commitSingle,
      multiple,
      selectedSet,
      selectedValues,
      setOpen,
    ],
  );

  const handleRemoveChip = React.useCallback(
    (valueToRemove: string) => {
      if (fieldControl.disabled) return;
      if (multiple) {
        commitMultiple(selectedValues.filter((v) => v !== valueToRemove));
      } else {
        commitSingle(undefined);
      }
    },
    [commitMultiple, commitSingle, fieldControl.disabled, multiple, selectedValues],
  );

  const handleClear = React.useCallback(() => {
    if (fieldControl.disabled) return;
    if (multiple) {
      commitMultiple([]);
    } else {
      commitSingle(undefined);
    }
    triggerRef.current?.focus();
  }, [commitMultiple, commitSingle, fieldControl.disabled, multiple]);

  const handleSearchKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    switch (event.key) {
      case "ArrowDown": {
        event.preventDefault();
        const next = findNextEnabled(
          filteredOptions,
          activeIndex < 0 ? -1 : activeIndex,
          1,
        );
        setActiveIndex(next);
        if (next >= 0) {
          optionRefs.current.get(next)?.scrollIntoView({ block: "nearest" });
        }
        break;
      }
      case "ArrowUp": {
        event.preventDefault();
        const prev = findNextEnabled(
          filteredOptions,
          activeIndex < 0 ? 0 : activeIndex,
          -1,
        );
        setActiveIndex(prev);
        if (prev >= 0) {
          optionRefs.current.get(prev)?.scrollIntoView({ block: "nearest" });
        }
        break;
      }
      case "Home": {
        event.preventDefault();
        const first = filteredOptions.findIndex((opt) => !opt.disabled);
        setActiveIndex(first);
        if (first >= 0) {
          optionRefs.current.get(first)?.scrollIntoView({ block: "nearest" });
        }
        break;
      }
      case "End": {
        event.preventDefault();
        for (let i = filteredOptions.length - 1; i >= 0; i -= 1) {
          if (!filteredOptions[i]?.disabled) {
            setActiveIndex(i);
            optionRefs.current.get(i)?.scrollIntoView({ block: "nearest" });
            break;
          }
        }
        break;
      }
      case "Enter": {
        if (activeIndex >= 0 && activeIndex < filteredOptions.length) {
          event.preventDefault();
          handleToggleOption(filteredOptions[activeIndex]);
        }
        break;
      }
      case "Escape": {
        event.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
        break;
      }
      default:
        break;
    }
  };

  const handleTriggerKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
  ) => {
    if (
      (event.key === "ArrowDown" || event.key === "ArrowUp") &&
      !isOpen &&
      !fieldControl.disabled
    ) {
      event.preventDefault();
      setOpen(true);
    }
  };

  const resolvedSize = size ?? "md";
  const singleSelectedOption = !multiple ? selectedOptions[0] : undefined;
  const canClear =
    clearable && selectedValues.length > 0 && !fieldControl.disabled;

  return (
    <Popover open={isOpen} onOpenChange={setOpen}>
      <PopoverAnchor asChild>
        <div
          data-slot="combobox"
          data-multiple={multiple ? "" : undefined}
          data-size={resolvedSize}
          data-disabled={fieldControl.disabled ? "" : undefined}
          data-invalid={fieldControl.isInvalid ? "" : undefined}
          className={cn(
            comboboxContainerVariants({ size: resolvedSize }),
            multiple && "flex-wrap",
            wrapperClassName,
          )}
        >
          {multiple && selectedOptions.length > 0 ? (
            <div
              data-slot="combobox-chips"
              className="flex flex-wrap items-center gap-1"
            >
              {selectedOptions.map((option) => (
                <Chip
                  key={option.value}
                  size="sm"
                  selected
                  swatch={option.swatch}
                  leading={option.icon}
                  disabled={fieldControl.disabled}
                  onRemove={() => handleRemoveChip(option.value)}
                  removeLabel={`Remove ${option.label}`}
                >
                  {option.label}
                </Chip>
              ))}
            </div>
          ) : null}

          <PopoverTrigger asChild>
            <button
              ref={assignTriggerRef}
              data-slot="combobox-trigger"
              type="button"
              role="combobox"
              id={fieldControl.id}
              disabled={fieldControl.disabled}
              aria-expanded={isOpen}
              aria-haspopup="listbox"
              aria-controls={
                isOpen && filteredOptions.length > 0 ? listboxId : undefined
              }
              aria-invalid={fieldControl["aria-invalid"]}
              aria-required={fieldControl.required || undefined}
              aria-describedby={fieldControl["aria-describedby"]}
              onKeyDown={handleTriggerKeyDown}
              className={cn(
                "inline-flex min-w-[6rem] flex-1 items-center justify-between gap-2 bg-transparent text-left outline-none",
                "disabled:cursor-not-allowed",
                className,
              )}
              {...restProps}
            >
              <span className="inline-flex min-w-0 flex-1 items-center gap-2">
                {!multiple && singleSelectedOption ? (
                  <>
                    {renderSwatchDot(singleSelectedOption.swatch)}
                    {singleSelectedOption.icon ? (
                      <span
                        aria-hidden="true"
                        className="inline-flex shrink-0 items-center text-secondary [&_svg]:size-3.5"
                      >
                        {singleSelectedOption.icon}
                      </span>
                    ) : null}
                    <span className="truncate text-primary">
                      {singleSelectedOption.label}
                    </span>
                    {singleSelectedOption.badge ? (
                      <span className="shrink-0">
                        {singleSelectedOption.badge}
                      </span>
                    ) : null}
                  </>
                ) : (
                  <span className="truncate text-input-placeholder">
                    {multiple && selectedOptions.length > 0
                      ? "Add more…"
                      : placeholder}
                  </span>
                )}
              </span>

              <ChevronsUpDown
                aria-hidden="true"
                className="size-4 shrink-0 text-tertiary"
              />
            </button>
          </PopoverTrigger>

          {canClear ? (
            <button
              type="button"
              data-slot="combobox-clear"
              aria-label={clearLabel}
              onClick={handleClear}
              className={cn(
                "inline-flex shrink-0 items-center justify-center rounded-sm p-0.5 text-tertiary transition-colors",
                "hover:bg-gray-a3 hover:text-primary",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus",
              )}
            >
              <X aria-hidden="true" className="size-3.5" />
            </button>
          ) : null}
        </div>
      </PopoverAnchor>

      <PopoverContent
        align={align}
        data-slot="combobox-content"
        aria-label={listboxLabel}
        className={cn(
          "w-[max(var(--radix-popover-trigger-width),16rem)] p-2",
          contentClassName,
        )}
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          searchInputRef.current?.focus();
        }}
      >
        <div className="space-y-2">
          <SearchInput
            ref={searchInputRef}
            size="sm"
            value={query}
            onValueChange={handleQueryChange}
            onKeyDown={handleSearchKeyDown}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            role="combobox"
            aria-expanded={isOpen}
            aria-autocomplete="list"
            aria-controls={filteredOptions.length > 0 ? listboxId : undefined}
            aria-activedescendant={activeOptionId}
          />

          {filteredOptions.length > 0 ? (
            <div
              id={listboxId}
              role="listbox"
              data-slot="combobox-listbox"
              aria-label={listboxLabel}
              aria-multiselectable={multiple || undefined}
              className="max-h-60 overflow-y-auto py-0.5"
            >
              {filteredOptions.map((option, index) => {
                const isSelected = selectedSet.has(option.value);
                const isActive = index === activeIndex;

                return (
                  <div
                    key={option.value}
                    id={getOptionId(index)}
                    ref={(node) => {
                      if (node) {
                        optionRefs.current.set(index, node);
                      } else {
                        optionRefs.current.delete(index);
                      }
                    }}
                    role="option"
                    data-slot="combobox-option"
                    data-value={option.value}
                    data-selected={isSelected ? "" : undefined}
                    data-highlighted={isActive ? "" : undefined}
                    data-disabled={option.disabled ? "" : undefined}
                    aria-selected={isSelected}
                    aria-disabled={option.disabled || undefined}
                    onMouseEnter={() => {
                      if (!option.disabled) {
                        setActiveIndex(index);
                      }
                    }}
                    onMouseDown={(event) => {
                      // Prevent SearchInput from blurring before click finishes
                      event.preventDefault();
                    }}
                    onClick={() => handleToggleOption(option)}
                    className={cn(
                      "flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 text-sm transition-colors select-none",
                      isActive && "bg-gray-a3 text-primary",
                      !isActive && "text-primary hover:bg-gray-a2",
                      option.disabled &&
                        "pointer-events-none cursor-not-allowed text-disabled opacity-50",
                    )}
                  >
                    {renderSwatchDot(option.swatch)}
                    {option.icon ? (
                      <span
                        aria-hidden="true"
                        className="inline-flex shrink-0 items-center text-secondary [&_svg]:size-4"
                      >
                        {option.icon}
                      </span>
                    ) : null}
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate font-medium">
                        {option.label}
                      </span>
                      {option.description ? (
                        <span className="truncate type-xs text-secondary">
                          {option.description}
                        </span>
                      ) : null}
                    </span>
                    {option.badge ? (
                      <span className="shrink-0">{option.badge}</span>
                    ) : null}
                    <span
                      aria-hidden="true"
                      className="inline-flex size-4 shrink-0 items-center justify-center text-accent"
                    >
                      {isSelected ? <Check className="size-3.5" /> : null}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div
              role="status"
              data-slot="combobox-empty"
              className="px-2 py-6 text-center type-xs text-secondary"
            >
              {emptyMessage}
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

export { Combobox, comboboxContainerVariants };
