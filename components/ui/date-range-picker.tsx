"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { Calendar as CalendarIcon, X } from "lucide-react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import {
  Calendar,
  focusCalendarTabStop,
  isValidDate,
  normalizeDate,
  type DateRange,
  type WeekdayIndex,
} from "@/components/ui/calendar";
import { useFieldControlProps } from "@/components/ui/field";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

const dateRangeTriggerVariants = cva(
  [
    "inline-flex w-full items-center justify-between gap-2 rounded border border-input bg-input text-left text-input",
    "transition-[background-color,border-color,box-shadow]",
    "hover:border-input-hover",
    "focus-visible:outline-none focus-visible:border-focus focus-visible:ring-2 focus-visible:ring-focus",
    "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
    "aria-[invalid=true]:border-danger-solid aria-[invalid=true]:focus-visible:border-danger-solid aria-[invalid=true]:focus-visible:ring-danger-solid",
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

export interface DateRangePreset {
  id: string;
  label: string;
  range: DateRange;
}

export interface DateRangePickerProps
  extends Omit<
      React.ComponentProps<"button">,
      "value" | "defaultValue" | "onChange"
    >,
    VariantProps<typeof dateRangeTriggerVariants> {
  value?: DateRange | null;
  defaultValue?: DateRange | null;
  onValueChange?: (range: DateRange | undefined) => void;
  includeEndDate?: boolean;
  defaultIncludeEndDate?: boolean;
  onIncludeEndDateChange?: (includeEndDate: boolean) => void;
  allowSingleDateToggle?: boolean;
  endDateToggleLabel?: string;
  presets?: readonly DateRangePreset[];
  placeholder?: string;
  invalid?: boolean;
  clearable?: boolean;
  clearLabel?: string;
  doneLabel?: string;
  minDate?: Date;
  maxDate?: Date;
  isDateDisabled?: (date: Date) => boolean;
  weekStartsOn?: WeekdayIndex;
  locale?: string;
  today?: Date;
  formatDate?: (date: Date) => string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  align?: "start" | "center" | "end";
  /** Marks the field as required (also inherited from `<Field required>`). */
  required?: boolean;
}

function normalizeRange(
  range: DateRange | null | undefined,
): DateRange | undefined {
  if (!range) return undefined;
  const from =
    range.from && isValidDate(range.from) ? normalizeDate(range.from) : undefined;
  const to =
    range.to && isValidDate(range.to) ? normalizeDate(range.to) : undefined;
  if (!from && !to) return undefined;
  return { from, to };
}

function defaultFormatDate(date: Date, locale?: string): string {
  return new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function DateRangePicker({
  className,
  size = "md",
  value: valueProp,
  defaultValue,
  onValueChange,
  includeEndDate: includeEndDateProp,
  defaultIncludeEndDate,
  onIncludeEndDateChange,
  allowSingleDateToggle = true,
  endDateToggleLabel = "Include end date",
  presets,
  placeholder = "Select date",
  invalid,
  clearable = true,
  clearLabel = "Clear",
  doneLabel = "Done",
  minDate,
  maxDate,
  isDateDisabled,
  weekStartsOn = 0,
  locale,
  today,
  formatDate,
  open: openProp,
  onOpenChange,
  align = "start",
  id,
  disabled,
  required,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
  ...props
}: DateRangePickerProps) {
  const fieldControl = useFieldControlProps({
    id,
    invalid,
    disabled,
    required,
    "aria-invalid": ariaInvalid,
    "aria-describedby": ariaDescribedBy,
  });

  const isValueControlled = valueProp !== undefined;
  const [uncontrolledValue, setUncontrolledValue] = React.useState<
    DateRange | undefined
  >(() => normalizeRange(defaultValue));

  const currentRange = React.useMemo(
    () => (isValueControlled ? normalizeRange(valueProp) : uncontrolledValue),
    [isValueControlled, uncontrolledValue, valueProp],
  );

  const isIncludeEndControlled = includeEndDateProp !== undefined;
  const [uncontrolledIncludeEnd, setUncontrolledIncludeEnd] = React.useState(
    () => {
      if (defaultIncludeEndDate !== undefined) return defaultIncludeEndDate;
      if (!allowSingleDateToggle) return true;
      return Boolean(normalizeRange(valueProp ?? defaultValue)?.to);
    },
  );
  const includeEndDate = allowSingleDateToggle
    ? isIncludeEndControlled
      ? Boolean(includeEndDateProp)
      : uncontrolledIncludeEnd
    : true;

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

  const [activeTab, setActiveTab] = React.useState<"start" | "end" | "presets">(
    "start",
  );
  const [displayMonth, setDisplayMonth] = React.useState<Date>(
    () => currentRange?.from ?? today ?? new Date(),
  );

  const format = React.useCallback(
    (date: Date) => (formatDate ? formatDate(date) : defaultFormatDate(date, locale)),
    [formatDate, locale],
  );

  const updateRange = React.useCallback(
    (next: DateRange | undefined) => {
      if (!isValueControlled) {
        setUncontrolledValue(next);
      }
      onValueChange?.(next);
    },
    [isValueControlled, onValueChange],
  );

  const handleToggleIncludeEndDate = (checked: boolean) => {
    if (!isIncludeEndControlled) {
      setUncontrolledIncludeEnd(checked);
    }
    onIncludeEndDateChange?.(checked);

    if (!checked) {
      if (activeTab === "end") {
        setActiveTab("start");
      }
      if (currentRange?.to) {
        updateRange(currentRange.from ? { from: currentRange.from } : undefined);
      }
    } else if (currentRange?.from && !currentRange.to) {
      setActiveTab("end");
    }
  };

  const handleSingleSelect = (date: Date | undefined) => {
    if (!date) {
      updateRange(undefined);
      return;
    }
    updateRange({ from: date });
    setDisplayMonth(date);
  };

  const handleRangeSelect = (next: DateRange | undefined) => {
    updateRange(next);
    if (activeTab === "start" && next?.from && !next.to) {
      setActiveTab("end");
    }
  };

  const handlePresetSelect = (preset: DateRangePreset) => {
    const normalized = normalizeRange(preset.range);
    if (normalized?.to && !includeEndDate && allowSingleDateToggle) {
      if (!isIncludeEndControlled) {
        setUncontrolledIncludeEnd(true);
      }
      onIncludeEndDateChange?.(true);
    }
    updateRange(normalized);
    if (normalized?.from) {
      setDisplayMonth(normalized.from);
    }
    setActiveTab("start");
  };

  const handleClear = () => {
    updateRange(undefined);
    setActiveTab("start");
  };

  const summaryText = React.useMemo(() => {
    if (!currentRange?.from && !currentRange?.to) return null;
    if (currentRange.from && includeEndDate && currentRange.to) {
      return `${format(currentRange.from)} – ${format(currentRange.to)}`;
    }
    if (currentRange.from) {
      return format(currentRange.from);
    }
    if (currentRange.to) {
      return `Until ${format(currentRange.to)}`;
    }
    return null;
  }, [currentRange, format, includeEndDate]);

  const toggleSwitchId = React.useId();
  const resolvedSize = size ?? "md";
  const hasPresets = Boolean(presets && presets.length > 0);
  const iconSizeClass = resolvedSize === "sm" ? "size-3.5" : "size-4";

  return (
    <Popover open={isOpen} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        {/* eslint-disable-next-line jsx-a11y/role-supports-aria-props -- surfaces <Field> validation state on the trigger */}
        <button
          data-slot="date-range-picker-trigger"
          data-size={resolvedSize}
          type="button"
          id={fieldControl.id}
          disabled={fieldControl.disabled}
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          aria-invalid={fieldControl["aria-invalid"]}
          aria-describedby={fieldControl["aria-describedby"]}
          className={cn(
            dateRangeTriggerVariants({ size: resolvedSize }),
            className,
          )}
          {...props}
        >
          <span className="inline-flex min-w-0 items-center gap-2">
            <CalendarIcon
              aria-hidden="true"
              className={cn("shrink-0 text-tertiary", iconSizeClass)}
            />
            <span
              className={cn(
                "truncate",
                summaryText ? "text-primary" : "text-input-placeholder",
              )}
            >
              {summaryText ?? placeholder}
            </span>
          </span>
        </button>
      </PopoverTrigger>

      <PopoverContent
        align={align}
        data-slot="date-range-picker-content"
        aria-label="Choose date range"
        className="w-auto min-w-[18.5rem] space-y-3 p-3"
        onOpenAutoFocus={focusCalendarTabStop}
      >
        <Tabs
          variant="pill"
          size="sm"
          value={activeTab}
          onValueChange={(next) => {
            const tab = next as "start" | "end" | "presets";
            setActiveTab(tab);
            if (tab === "start" && currentRange?.from) {
              setDisplayMonth(currentRange.from);
            } else if (tab === "end" && (currentRange?.to ?? currentRange?.from)) {
              setDisplayMonth((currentRange?.to ?? currentRange?.from)!);
            }
          }}
        >
          <TabsList className="w-full">
            <TabsTrigger value="start" className="flex-1">
              {includeEndDate ? "Start" : "Date"}
            </TabsTrigger>
            {includeEndDate ? (
              <TabsTrigger value="end" className="flex-1">
                End
              </TabsTrigger>
            ) : null}
            {hasPresets ? (
              <TabsTrigger value="presets" className="flex-1">
                Quick
              </TabsTrigger>
            ) : null}
          </TabsList>

          <TabsContent value="start" className="mt-3">
            {includeEndDate ? (
              <Calendar
                mode="range"
                selected={currentRange ?? null}
                onSelect={handleRangeSelect}
                activeRangeEndpoint="from"
                month={displayMonth}
                onMonthChange={setDisplayMonth}
                minDate={minDate}
                maxDate={maxDate}
                isDateDisabled={isDateDisabled}
                weekStartsOn={weekStartsOn}
                locale={locale}
                today={today}
                className="w-full"
              />
            ) : (
              <Calendar
                mode="single"
                selected={currentRange?.from ?? null}
                onSelect={handleSingleSelect}
                month={displayMonth}
                onMonthChange={setDisplayMonth}
                minDate={minDate}
                maxDate={maxDate}
                isDateDisabled={isDateDisabled}
                weekStartsOn={weekStartsOn}
                locale={locale}
                today={today}
                className="w-full"
              />
            )}
          </TabsContent>

          {includeEndDate ? (
            <TabsContent value="end" className="mt-3">
              <Calendar
                mode="range"
                selected={currentRange ?? null}
                onSelect={handleRangeSelect}
                activeRangeEndpoint="to"
                month={displayMonth}
                onMonthChange={setDisplayMonth}
                minDate={minDate}
                maxDate={maxDate}
                isDateDisabled={isDateDisabled}
                weekStartsOn={weekStartsOn}
                locale={locale}
                today={today}
                className="w-full"
              />
            </TabsContent>
          ) : null}

          {hasPresets ? (
            <TabsContent value="presets" className="mt-3">
              <div
                data-slot="date-range-presets"
                className="flex flex-col gap-1"
              >
                {presets!.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handlePresetSelect(preset)}
                    className={cn(
                      "flex w-full items-center justify-between rounded px-2.5 py-2 text-left text-xs font-medium text-primary transition-colors",
                      "hover:bg-gray-a3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus",
                    )}
                  >
                    <span>{preset.label}</span>
                    {preset.range.from ? (
                      <span className="text-tertiary">
                        {preset.range.to
                          ? `${format(preset.range.from)} – ${format(preset.range.to)}`
                          : format(preset.range.from)}
                      </span>
                    ) : null}
                  </button>
                ))}
              </div>
            </TabsContent>
          ) : null}
        </Tabs>

        {allowSingleDateToggle ? (
          <>
            <Separator />
            <div className="flex items-center justify-between gap-3">
              <label
                htmlFor={toggleSwitchId}
                className="cursor-pointer select-none type-xs font-medium text-secondary"
              >
                {endDateToggleLabel}
              </label>
              <Switch
                id={toggleSwitchId}
                size="sm"
                checked={includeEndDate}
                onCheckedChange={handleToggleIncludeEndDate}
              />
            </div>
          </>
        ) : null}

        <Separator />
        <div className="flex items-center justify-between gap-2">
          {clearable ? (
            <Button
              variant="ghost"
              size="sm"
              disabled={!currentRange?.from && !currentRange?.to}
              onClick={handleClear}
              className="px-2"
            >
              <X aria-hidden="true" className="size-3.5" />
              {clearLabel}
            </Button>
          ) : (
            <span />
          )}
          <Button size="sm" onClick={() => setOpen(false)}>
            {doneLabel}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

export { DateRangePicker, dateRangeTriggerVariants };
