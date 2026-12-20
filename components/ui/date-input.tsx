"use client";

import { Calendar as CalendarIcon, X } from "lucide-react";
import * as React from "react";

import {
  Calendar,
  focusCalendarTabStop,
  formatIsoDate,
  isAfterDay,
  isBeforeDay,
  isValidDate,
  normalizeDate,
  parseDateString,
  type WeekdayIndex,
} from "@/components/ui/calendar";
import { useFieldControlProps } from "@/components/ui/field";
import { Input, type InputProps } from "@/components/ui/input";
import {
  Popover,
  PopoverAnchor,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export interface DateInputProps
  extends Omit<
    React.ComponentProps<"input">,
    "size" | "value" | "defaultValue" | "onChange"
  > {
  value?: Date | null;
  defaultValue?: Date | null;
  onValueChange?: (date: Date | undefined) => void;
  size?: InputProps["size"];
  invalid?: boolean;
  clearable?: boolean;
  clearLabel?: string;
  openCalendarLabel?: string;
  formatDate?: (date: Date) => string;
  parseDate?: (input: string) => Date | null;
  minDate?: Date;
  maxDate?: Date;
  isDateDisabled?: (date: Date) => boolean;
  weekStartsOn?: WeekdayIndex;
  locale?: string;
  today?: Date;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  align?: "start" | "center" | "end";
  wrapperClassName?: string;
}

function assignRef<T>(ref: React.Ref<T> | undefined, value: T | null) {
  if (typeof ref === "function") {
    ref(value);
  } else if (ref && typeof ref === "object") {
    ref.current = value;
  }
}

function DateInput({
  className,
  wrapperClassName,
  size = "md",
  value: valueProp,
  defaultValue,
  onValueChange,
  invalid,
  clearable = true,
  clearLabel = "Clear date",
  openCalendarLabel = "Open calendar",
  placeholder = "YYYY-MM-DD",
  formatDate = formatIsoDate,
  parseDate = parseDateString,
  minDate,
  maxDate,
  isDateDisabled,
  weekStartsOn = 0,
  locale,
  today,
  open: openProp,
  onOpenChange,
  align = "start",
  id,
  disabled,
  readOnly,
  required,
  onBlur,
  onKeyDown,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
  ref,
  ...props
}: DateInputProps) {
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
    Date | undefined
  >(() =>
    defaultValue && isValidDate(defaultValue)
      ? normalizeDate(defaultValue)
      : undefined,
  );

  const selectedDate = React.useMemo(() => {
    if (isControlled) {
      return valueProp && isValidDate(valueProp)
        ? normalizeDate(valueProp)
        : undefined;
    }
    return uncontrolledValue;
  }, [isControlled, uncontrolledValue, valueProp]);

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

  const [textValue, setTextValue] = React.useState(() =>
    selectedDate ? formatDate(selectedDate) : "",
  );
  const [calendarMonth, setCalendarMonth] = React.useState<Date>(
    () => selectedDate ?? today ?? new Date(),
  );

  // Sync input text and calendar month when the value changes externally
  // (derived during render instead of in an effect to avoid cascading renders).
  const selectedKey = selectedDate ? formatIsoDate(selectedDate) : "";
  const [syncedKey, setSyncedKey] = React.useState(selectedKey);
  if (syncedKey !== selectedKey) {
    setSyncedKey(selectedKey);
    setTextValue(selectedDate ? formatDate(selectedDate) : "");
    if (selectedDate) {
      setCalendarMonth(selectedDate);
    }
  }

  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const setRefs = React.useCallback(
    (node: HTMLInputElement | null) => {
      inputRef.current = node;
      assignRef(ref, node);
    },
    [ref],
  );

  const isDateAllowed = React.useCallback(
    (date: Date) => {
      if (minDate && isBeforeDay(date, minDate)) return false;
      if (maxDate && isAfterDay(date, maxDate)) return false;
      if (isDateDisabled?.(date)) return false;
      return true;
    },
    [isDateDisabled, maxDate, minDate],
  );

  const commitDate = React.useCallback(
    (next: Date | undefined) => {
      if (!isControlled) {
        setUncontrolledValue(next);
      }
      setTextValue(next ? formatDate(next) : "");
      if (next) {
        setCalendarMonth(next);
      }
      onValueChange?.(next);
    },
    [formatDate, isControlled, onValueChange],
  );

  const commitText = React.useCallback(
    (raw: string) => {
      const trimmed = raw.trim();
      if (!trimmed) {
        if (selectedDate !== undefined) {
          commitDate(undefined);
        } else {
          setTextValue("");
        }
        return;
      }

      const parsed = parseDate(trimmed);
      if (parsed && isDateAllowed(parsed)) {
        commitDate(normalizeDate(parsed));
      } else {
        setTextValue(selectedDate ? formatDate(selectedDate) : "");
      }
    },
    [commitDate, formatDate, isDateAllowed, parseDate, selectedDate],
  );

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const nextText = event.target.value;
    setTextValue(nextText);

    // Live-sync calendar month while typing a valid date
    const parsed = parseDate(nextText);
    if (parsed && isDateAllowed(parsed)) {
      setCalendarMonth(parsed);
    }
  };

  const handleInputBlur = (event: React.FocusEvent<HTMLInputElement>) => {
    if (!readOnly && !fieldControl.disabled) {
      commitText(textValue);
    }
    onBlur?.(event);
  };

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      if (!readOnly && !fieldControl.disabled) {
        commitText(textValue);
      }
    } else if (event.key === "ArrowDown" && !isOpen && !fieldControl.disabled && !readOnly) {
      event.preventDefault();
      setOpen(true);
    }
    onKeyDown?.(event);
  };

  const handleClear = () => {
    commitDate(undefined);
    inputRef.current?.focus();
  };

  const handleCalendarSelect = (date: Date | undefined) => {
    commitDate(date);
    setOpen(false);
    inputRef.current?.focus();
  };

  const resolvedSize = size ?? "md";
  const iconSizeClass = resolvedSize === "sm" ? "size-3.5" : "size-4";
  const canClear =
    clearable &&
    Boolean(selectedDate || textValue.length > 0) &&
    !fieldControl.disabled &&
    !readOnly;

  return (
    <Popover open={isOpen} onOpenChange={setOpen}>
      <PopoverAnchor asChild>
        <div
          data-slot="date-input"
          data-size={resolvedSize}
          className={cn("relative w-full", wrapperClassName)}
        >
          <Input
            ref={setRefs}
            id={fieldControl.id}
            size={resolvedSize}
            value={textValue}
            placeholder={placeholder}
            disabled={fieldControl.disabled}
            readOnly={readOnly}
            required={fieldControl.required}
            aria-invalid={fieldControl["aria-invalid"]}
            aria-describedby={fieldControl["aria-describedby"]}
            onChange={handleInputChange}
            onBlur={handleInputBlur}
            onKeyDown={handleInputKeyDown}
            className={cn(
              canClear
                ? resolvedSize === "sm"
                  ? "pr-14"
                  : "pr-16"
                : undefined,
              className,
            )}
            trailing={
              <span className="inline-flex items-center gap-0.5">
                {canClear ? (
                  <button
                    type="button"
                    data-slot="date-input-clear"
                    aria-label={clearLabel}
                    onClick={handleClear}
                    className={cn(
                      "inline-flex items-center justify-center rounded-sm p-1 text-tertiary transition-colors",
                      "hover:bg-gray-a3 hover:text-primary",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus",
                    )}
                  >
                    <X aria-hidden="true" className={iconSizeClass} />
                  </button>
                ) : null}
                <PopoverTrigger asChild>
                  <button
                    type="button"
                    data-slot="date-input-trigger"
                    aria-label={openCalendarLabel}
                    disabled={fieldControl.disabled || readOnly}
                    className={cn(
                      "inline-flex items-center justify-center rounded-sm p-1 text-tertiary transition-colors",
                      "hover:bg-gray-a3 hover:text-primary",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus",
                      "disabled:pointer-events-none disabled:opacity-50",
                    )}
                  >
                    <CalendarIcon aria-hidden="true" className={iconSizeClass} />
                  </button>
                </PopoverTrigger>
              </span>
            }
            {...props}
          />
        </div>
      </PopoverAnchor>

      <PopoverContent
        align={align}
        className="w-auto p-3"
        aria-label="Choose date"
        onOpenAutoFocus={focusCalendarTabStop}
      >
        <Calendar
          mode="single"
          selected={selectedDate ?? null}
          onSelect={handleCalendarSelect}
          month={calendarMonth}
          onMonthChange={setCalendarMonth}
          minDate={minDate}
          maxDate={maxDate}
          isDateDisabled={isDateDisabled}
          weekStartsOn={weekStartsOn}
          locale={locale}
          today={today}
        />
      </PopoverContent>
    </Popover>
  );
}

export { DateInput };
