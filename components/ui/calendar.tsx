"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import * as React from "react";

import { IconButton } from "@/components/ui/icon-button";
import { cn } from "@/lib/utils";

export type CalendarMode = "single" | "range";

export interface DateRange {
  from?: Date;
  to?: Date;
}

export type WeekdayIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6;

/* ------------------------------------------------------------------ */
/* Pure date helpers (local-midnight normalized)                      */
/* ------------------------------------------------------------------ */

export function normalizeDate(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function isValidDate(date: unknown): date is Date {
  return date instanceof Date && !Number.isNaN(date.getTime());
}

export function isSameDay(
  a: Date | null | undefined,
  b: Date | null | undefined,
): boolean {
  if (!a || !b) return false;
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function isBeforeDay(a: Date, b: Date): boolean {
  return normalizeDate(a).getTime() < normalizeDate(b).getTime();
}

export function isAfterDay(a: Date, b: Date): boolean {
  return normalizeDate(a).getTime() > normalizeDate(b).getTime();
}

export function isSameMonth(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}

export function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export function addDays(date: Date, amount: number): Date {
  const next = normalizeDate(date);
  next.setDate(next.getDate() + amount);
  return next;
}

export function addMonths(date: Date, amount: number): Date {
  const targetYear = date.getFullYear();
  const targetMonth = date.getMonth() + amount;
  const maxDay = new Date(targetYear, targetMonth + 1, 0).getDate();
  const clampedDay = Math.min(date.getDate(), maxDay);
  return new Date(targetYear, targetMonth, clampedDay);
}

export function formatIsoDate(date: Date): string {
  const year = String(date.getFullYear()).padStart(4, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function dateKey(date: Date): string {
  return formatIsoDate(date);
}

const MONTH_NAME_MAP: Record<string, number> = {
  jan: 0,
  january: 0,
  feb: 1,
  february: 1,
  mar: 2,
  march: 2,
  apr: 3,
  april: 3,
  may: 4,
  jun: 5,
  june: 5,
  jul: 6,
  july: 6,
  aug: 7,
  august: 7,
  sep: 8,
  sept: 8,
  september: 8,
  oct: 9,
  october: 9,
  nov: 10,
  november: 10,
  dec: 11,
  december: 11,
};

function makeStrictDate(year: number, monthIndex: number, day: number): Date | null {
  if (
    !Number.isInteger(year) ||
    !Number.isInteger(monthIndex) ||
    !Number.isInteger(day) ||
    year < 1 ||
    year > 9999 ||
    monthIndex < 0 ||
    monthIndex > 11 ||
    day < 1 ||
    day > 31
  ) {
    return null;
  }
  const candidate = new Date(year, monthIndex, day);
  if (
    candidate.getFullYear() !== year ||
    candidate.getMonth() !== monthIndex ||
    candidate.getDate() !== day
  ) {
    return null;
  }
  return candidate;
}

/**
 * Parses common user-typed date strings into a local-midnight `Date`, or `null`
 * if invalid or representing an impossible calendar date (e.g. Feb 31).
 *
 * Supported formats:
 * - `YYYY-MM-DD` / `YYYY/MM/DD`
 * - `MM/DD/YYYY` / `M/D/YYYY`
 * - `MMM D, YYYY` / `MMMM D, YYYY` (e.g. `Jun 15, 2026`)
 * - `D MMM YYYY` / `D MMMM YYYY` (e.g. `15 Jun 2026`)
 */
export function parseDateString(raw: string): Date | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // YYYY-MM-DD or YYYY/MM/DD
  const isoMatch = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/.exec(trimmed);
  if (isoMatch) {
    return makeStrictDate(
      Number(isoMatch[1]),
      Number(isoMatch[2]) - 1,
      Number(isoMatch[3]),
    );
  }

  // MM/DD/YYYY or M/D/YYYY
  const usMatch = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(trimmed);
  if (usMatch) {
    return makeStrictDate(
      Number(usMatch[3]),
      Number(usMatch[1]) - 1,
      Number(usMatch[2]),
    );
  }

  // "Jun 15, 2026" or "June 15 2026"
  const monthFirstMatch = /^([a-zA-Z]+)\s+(\d{1,2}),?\s+(\d{4})$/.exec(trimmed);
  if (monthFirstMatch) {
    const monthIndex = MONTH_NAME_MAP[monthFirstMatch[1].toLowerCase()];
    if (monthIndex !== undefined) {
      return makeStrictDate(
        Number(monthFirstMatch[3]),
        monthIndex,
        Number(monthFirstMatch[2]),
      );
    }
  }

  // "15 Jun 2026" or "15 June, 2026"
  const dayFirstMatch = /^(\d{1,2})\s+([a-zA-Z]+),?\s+(\d{4})$/.exec(trimmed);
  if (dayFirstMatch) {
    const monthIndex = MONTH_NAME_MAP[dayFirstMatch[2].toLowerCase()];
    if (monthIndex !== undefined) {
      return makeStrictDate(
        Number(dayFirstMatch[3]),
        monthIndex,
        Number(dayFirstMatch[1]),
      );
    }
  }

  return null;
}

function getMonthGridWeeks(
  month: Date,
  weekStartsOn: WeekdayIndex,
): Date[][] {
  const first = startOfMonth(month);
  const firstWeekday = first.getDay();
  const leadingOffset = (firstWeekday - weekStartsOn + 7) % 7;
  const gridStart = addDays(first, -leadingOffset);

  const daysInMonth = new Date(
    month.getFullYear(),
    month.getMonth() + 1,
    0,
  ).getDate();
  const totalCells = leadingOffset + daysInMonth;
  const weekCount = Math.ceil(totalCells / 7);

  const weeks: Date[][] = [];
  for (let w = 0; w < weekCount; w += 1) {
    const row: Date[] = [];
    for (let d = 0; d < 7; d += 1) {
      row.push(addDays(gridStart, w * 7 + d));
    }
    weeks.push(row);
  }
  return weeks;
}

function getWeekdayLabels(
  locale: string | undefined,
  weekStartsOn: WeekdayIndex,
): Array<{ short: string; long: string }> {
  // 2024-01-07 is a Sunday
  const sunday = new Date(2024, 0, 7);
  const shortFmt = new Intl.DateTimeFormat(locale, { weekday: "short" });
  const longFmt = new Intl.DateTimeFormat(locale, { weekday: "long" });
  return Array.from({ length: 7 }, (_, index) => {
    const day = addDays(sunday, (weekStartsOn + index) % 7);
    return {
      short: shortFmt.format(day),
      long: longFmt.format(day),
    };
  });
}

/**
 * `onOpenAutoFocus` handler for popovers hosting a `Calendar`: moves focus to
 * the grid's roving tab stop (selected day, else today) instead of the
 * previous-month button, so arrow keys work immediately.
 */
export function focusCalendarTabStop(event: Event) {
  const container = event.currentTarget;
  if (!(container instanceof HTMLElement)) return;
  const day = container.querySelector<HTMLElement>(
    '[data-slot="calendar-day"][tabindex="0"]',
  );
  if (day) {
    event.preventDefault();
    day.focus();
  }
}

/* ------------------------------------------------------------------ */
/* Calendar component                                                 */
/* ------------------------------------------------------------------ */

export interface CalendarBaseProps
  extends Omit<React.ComponentProps<"div">, "onSelect" | "defaultValue"> {
  month?: Date;
  defaultMonth?: Date;
  onMonthChange?: (month: Date) => void;
  minDate?: Date;
  maxDate?: Date;
  isDateDisabled?: (date: Date) => boolean;
  weekStartsOn?: WeekdayIndex;
  locale?: string;
  today?: Date;
  showOutsideDays?: boolean;
}

export interface CalendarSingleProps extends CalendarBaseProps {
  mode?: "single";
  selected?: Date | null;
  defaultSelected?: Date | null;
  onSelect?: (date: Date | undefined) => void;
}

export interface CalendarRangeProps extends CalendarBaseProps {
  mode: "range";
  selected?: DateRange | null;
  defaultSelected?: DateRange | null;
  onSelect?: (range: DateRange | undefined) => void;
  /**
   * Optional endpoint hint used by composites like `DateRangePicker` when
   * switching between Start and End tabs.
   */
  activeRangeEndpoint?: "from" | "to";
}

export type CalendarProps = CalendarSingleProps | CalendarRangeProps;

function Calendar(props: CalendarProps) {
  const {
    className,
    month: monthProp,
    defaultMonth,
    onMonthChange,
    minDate,
    maxDate,
    isDateDisabled,
    weekStartsOn = 0,
    locale,
    today: todayProp,
    showOutsideDays = true,
    mode = "single",
    selected: selectedProp,
    defaultSelected,
    onSelect,
    ref,
    ...restProps
  } = props;

  // Strip range-only prop before spreading onto DOM div
  const activeRangeEndpoint =
    props.mode === "range" ? props.activeRangeEndpoint : undefined;
  const domProps = { ...restProps } as React.ComponentProps<"div">;
  if ("activeRangeEndpoint" in domProps) {
    delete (domProps as Record<string, unknown>).activeRangeEndpoint;
  }

  const today = React.useMemo(
    () => normalizeDate(todayProp ?? new Date()),
    [todayProp],
  );

  const isSelectedControlled = selectedProp !== undefined;

  const [uncontrolledSingle, setUncontrolledSingle] = React.useState<
    Date | undefined
  >(() => {
    if (mode !== "single") return undefined;
    const init = defaultSelected as Date | null | undefined;
    return init && isValidDate(init) ? normalizeDate(init) : undefined;
  });

  const [uncontrolledRange, setUncontrolledRange] = React.useState<
    DateRange | undefined
  >(() => {
    if (mode !== "range") return undefined;
    const init = defaultSelected as DateRange | null | undefined;
    if (!init) return undefined;
    return {
      from: init.from && isValidDate(init.from) ? normalizeDate(init.from) : undefined,
      to: init.to && isValidDate(init.to) ? normalizeDate(init.to) : undefined,
    };
  });

  const resolvedSingle: Date | undefined = React.useMemo(() => {
    if (mode !== "single") return undefined;
    if (isSelectedControlled) {
      const val = selectedProp as Date | null | undefined;
      return val && isValidDate(val) ? normalizeDate(val) : undefined;
    }
    return uncontrolledSingle;
  }, [isSelectedControlled, mode, selectedProp, uncontrolledSingle]);

  const resolvedRange: DateRange | undefined = React.useMemo(() => {
    if (mode !== "range") return undefined;
    if (isSelectedControlled) {
      const val = selectedProp as DateRange | null | undefined;
      if (!val) return undefined;
      return {
        from: val.from && isValidDate(val.from) ? normalizeDate(val.from) : undefined,
        to: val.to && isValidDate(val.to) ? normalizeDate(val.to) : undefined,
      };
    }
    return uncontrolledRange;
  }, [isSelectedControlled, mode, selectedProp, uncontrolledRange]);

  const initialAnchorDate = React.useMemo(() => {
    if (monthProp && isValidDate(monthProp)) return normalizeDate(monthProp);
    if (defaultMonth && isValidDate(defaultMonth)) return normalizeDate(defaultMonth);
    if (mode === "single" && resolvedSingle) return resolvedSingle;
    if (mode === "range") {
      if (activeRangeEndpoint === "to" && resolvedRange?.to) return resolvedRange.to;
      if (resolvedRange?.from) return resolvedRange.from;
      if (resolvedRange?.to) return resolvedRange.to;
    }
    return today;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isMonthControlled = monthProp !== undefined;
  const [uncontrolledMonth, setUncontrolledMonth] = React.useState<Date>(() =>
    startOfMonth(initialAnchorDate),
  );
  const displayMonth = React.useMemo(
    () =>
      isMonthControlled && isValidDate(monthProp)
        ? startOfMonth(monthProp)
        : uncontrolledMonth,
    [isMonthControlled, monthProp, uncontrolledMonth],
  );

  const setDisplayMonth = React.useCallback(
    (next: Date) => {
      const normalized = startOfMonth(next);
      if (!isMonthControlled) {
        setUncontrolledMonth(normalized);
      }
      onMonthChange?.(normalized);
    },
    [isMonthControlled, onMonthChange],
  );

  const [focusedDate, setFocusedDate] = React.useState<Date>(initialAnchorDate);
  const [hoveredDate, setHoveredDate] = React.useState<Date | null>(null);
  const dayButtonRefs = React.useRef<Map<string, HTMLButtonElement>>(new Map());
  const pendingFocusKeyRef = React.useRef<string | null>(null);

  React.useEffect(() => {
    const key = pendingFocusKeyRef.current;
    if (!key) return;
    const btn = dayButtonRefs.current.get(key);
    if (btn) {
      btn.focus();
      pendingFocusKeyRef.current = null;
    }
  }, [displayMonth, focusedDate]);

  const isDisabled = React.useCallback(
    (date: Date): boolean => {
      if (minDate && isBeforeDay(date, minDate)) return true;
      if (maxDate && isAfterDay(date, maxDate)) return true;
      if (isDateDisabled?.(date)) return true;
      return false;
    },
    [isDateDisabled, maxDate, minDate],
  );

  const monthHeadingId = React.useId();

  const monthHeading = React.useMemo(
    () =>
      new Intl.DateTimeFormat(locale, {
        month: "long",
        year: "numeric",
      }).format(displayMonth),
    [displayMonth, locale],
  );

  const weekdays = React.useMemo(
    () => getWeekdayLabels(locale, weekStartsOn),
    [locale, weekStartsOn],
  );

  const fullDateFormatter = React.useMemo(
    () =>
      new Intl.DateTimeFormat(locale, {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
      }),
    [locale],
  );

  const weeks = React.useMemo(
    () => getMonthGridWeeks(displayMonth, weekStartsOn),
    [displayMonth, weekStartsOn],
  );

  // Ensure the roving tabIndex always targets a rendered date in the current grid
  const visibleFocusKey = React.useMemo(() => {
    const flat = weeks.flat();
    const focusedKey = dateKey(focusedDate);
    if (
      flat.some(
        (d) =>
          dateKey(d) === focusedKey &&
          (showOutsideDays || isSameMonth(d, displayMonth)),
      )
    ) {
      return focusedKey;
    }
    const candidate =
      (mode === "single" &&
        resolvedSingle &&
        isSameMonth(resolvedSingle, displayMonth) &&
        resolvedSingle) ||
      (mode === "range" &&
        resolvedRange?.from &&
        isSameMonth(resolvedRange.from, displayMonth) &&
        resolvedRange.from) ||
      (isSameMonth(today, displayMonth) ? today : startOfMonth(displayMonth));
    return dateKey(candidate);
  }, [
    displayMonth,
    focusedDate,
    mode,
    resolvedRange,
    resolvedSingle,
    showOutsideDays,
    today,
    weeks,
  ]);

  const moveFocusToDate = React.useCallback(
    (target: Date) => {
      const normalized = normalizeDate(target);
      const key = dateKey(normalized);
      pendingFocusKeyRef.current = key;
      setFocusedDate(normalized);
      if (!isSameMonth(normalized, displayMonth)) {
        setDisplayMonth(normalized);
      } else {
        const btn = dayButtonRefs.current.get(key);
        if (btn) {
          btn.focus();
          pendingFocusKeyRef.current = null;
        }
      }
    },
    [displayMonth, setDisplayMonth],
  );

  const handleDaySelect = React.useCallback(
    (date: Date) => {
      if (isDisabled(date)) return;
      const normalized = normalizeDate(date);
      setFocusedDate(normalized);

      if (!isSameMonth(normalized, displayMonth)) {
        setDisplayMonth(normalized);
      }

      if (mode === "single") {
        if (!isSelectedControlled) {
          setUncontrolledSingle(normalized);
        }
        (onSelect as ((d: Date | undefined) => void) | undefined)?.(normalized);
        return;
      }

      // Range mode
      const current = resolvedRange;
      let next: DateRange;

      if (activeRangeEndpoint === "from") {
        if (current?.to && isAfterDay(normalized, current.to)) {
          next = { from: normalized, to: undefined };
        } else {
          next = { from: normalized, to: current?.to };
        }
      } else if (activeRangeEndpoint === "to") {
        if (current?.from && isBeforeDay(normalized, current.from)) {
          next = { from: normalized, to: current.from };
        } else {
          next = { from: current?.from ?? normalized, to: normalized };
        }
      } else if (!current?.from || (current.from && current.to)) {
        next = { from: normalized, to: undefined };
      } else if (isBeforeDay(normalized, current.from)) {
        next = { from: normalized, to: current.from };
      } else {
        next = { from: current.from, to: normalized };
      }

      if (!isSelectedControlled) {
        setUncontrolledRange(next);
      }
      (onSelect as ((r: DateRange | undefined) => void) | undefined)?.(next);
    },
    [
      activeRangeEndpoint,
      displayMonth,
      isDisabled,
      isSelectedControlled,
      mode,
      onSelect,
      resolvedRange,
      setDisplayMonth,
    ],
  );

  const handleDayKeyDown = React.useCallback(
    (event: React.KeyboardEvent<HTMLButtonElement>, date: Date) => {
      let target: Date | null = null;
      switch (event.key) {
        case "ArrowRight":
          target = addDays(date, 1);
          break;
        case "ArrowLeft":
          target = addDays(date, -1);
          break;
        case "ArrowDown":
          target = addDays(date, 7);
          break;
        case "ArrowUp":
          target = addDays(date, -7);
          break;
        case "Home": {
          const offset = (date.getDay() - weekStartsOn + 7) % 7;
          target = addDays(date, -offset);
          break;
        }
        case "End": {
          const offset = (date.getDay() - weekStartsOn + 7) % 7;
          target = addDays(date, 6 - offset);
          break;
        }
        case "PageUp":
          target = addMonths(date, event.shiftKey ? -12 : -1);
          break;
        case "PageDown":
          target = addMonths(date, event.shiftKey ? 12 : 1);
          break;
        default:
          return;
      }

      if (target) {
        event.preventDefault();
        moveFocusToDate(target);
      }
    },
    [moveFocusToDate, weekStartsOn],
  );

  // Preview range while hovering in range mode with only `from` picked
  const previewRange = React.useMemo<DateRange | null>(() => {
    if (mode !== "range" || !hoveredDate) return null;
    if (resolvedRange?.from && !resolvedRange.to) {
      return isBeforeDay(hoveredDate, resolvedRange.from)
        ? { from: hoveredDate, to: resolvedRange.from }
        : { from: resolvedRange.from, to: hoveredDate };
    }
    return null;
  }, [hoveredDate, mode, resolvedRange]);

  return (
    <div
      ref={ref}
      data-slot="calendar"
      data-mode={mode}
      className={cn("inline-flex w-fit flex-col gap-3 select-none", className)}
      onMouseLeave={() => setHoveredDate(null)}
      {...domProps}
    >
      <div
        data-slot="calendar-header"
        className="flex items-center justify-between gap-2"
      >
        <IconButton
          data-slot="calendar-prev-month"
          variant="ghost"
          size="sm"
          aria-label="Previous month"
          onClick={() => setDisplayMonth(addMonths(displayMonth, -1))}
        >
          <ChevronLeft aria-hidden="true" />
        </IconButton>
        <div
          id={monthHeadingId}
          data-slot="calendar-heading"
          aria-live="polite"
          className="type-sm font-semibold text-primary"
        >
          {monthHeading}
        </div>
        <IconButton
          data-slot="calendar-next-month"
          variant="ghost"
          size="sm"
          aria-label="Next month"
          onClick={() => setDisplayMonth(addMonths(displayMonth, 1))}
        >
          <ChevronRight aria-hidden="true" />
        </IconButton>
      </div>

      <table
        data-slot="calendar-grid"
        role="grid"
        aria-labelledby={monthHeadingId}
        className="w-full border-collapse"
      >
        <thead>
          <tr>
            {weekdays.map((day) => (
              <th
                key={day.long}
                scope="col"
                aria-label={day.long}
                className="w-8 pb-1.5 text-center type-2xs font-medium text-tertiary"
              >
                {day.short}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week) => (
            <tr key={dateKey(week[0])}>
              {week.map((day) => {
                const key = dateKey(day);
                const outside = !isSameMonth(day, displayMonth);
                if (outside && !showOutsideDays) {
                  return <td key={key} className="p-0" />;
                }

                const disabled = isDisabled(day);
                const isToday = isSameDay(day, today);

                const isSingleSelected =
                  mode === "single" && isSameDay(day, resolvedSingle);

                const isRangeStart =
                  mode === "range" && isSameDay(day, resolvedRange?.from);
                const isRangeEnd =
                  mode === "range" && isSameDay(day, resolvedRange?.to);
                const isRangeSingleDay =
                  isRangeStart && (!resolvedRange?.to || isRangeEnd);
                const isRangeMiddle =
                  mode === "range" &&
                  Boolean(resolvedRange?.from && resolvedRange?.to) &&
                  isAfterDay(day, resolvedRange!.from!) &&
                  isBeforeDay(day, resolvedRange!.to!);

                const isPreviewMiddle =
                  !isRangeMiddle &&
                  !isRangeStart &&
                  !isRangeEnd &&
                  Boolean(previewRange?.from && previewRange?.to) &&
                  !isBeforeDay(day, previewRange!.from!) &&
                  !isAfterDay(day, previewRange!.to!);

                const isSelected =
                  isSingleSelected || isRangeStart || isRangeEnd;
                const isTabStop = key === visibleFocusKey;

                return (
                  <td
                    key={key}
                    role="gridcell"
                    aria-selected={isSelected || isRangeMiddle ? true : undefined}
                    className={cn(
                      "relative p-0 text-center",
                      isRangeMiddle && "bg-accent-a3",
                      isPreviewMiddle && "bg-accent-a2",
                      isRangeStart &&
                        resolvedRange?.to &&
                        !isRangeEnd &&
                        "rounded-l bg-accent-a3",
                      isRangeEnd &&
                        resolvedRange?.from &&
                        !isRangeStart &&
                        "rounded-r bg-accent-a3",
                    )}
                  >
                    <button
                      ref={(node) => {
                        if (node) {
                          dayButtonRefs.current.set(key, node);
                        } else {
                          dayButtonRefs.current.delete(key);
                        }
                      }}
                      type="button"
                      data-slot="calendar-day"
                      data-date={key}
                      data-today={isToday ? "" : undefined}
                      data-outside={outside ? "" : undefined}
                      data-selected={isSelected ? "" : undefined}
                      data-range-start={isRangeStart ? "" : undefined}
                      data-range-end={isRangeEnd ? "" : undefined}
                      data-range-middle={isRangeMiddle ? "" : undefined}
                      tabIndex={isTabStop ? 0 : -1}
                      // `aria-disabled` (not `disabled`) keeps unavailable days
                      // focusable so arrow-key roving never strands the tab stop.
                      aria-disabled={disabled || undefined}
                      data-disabled={disabled ? "" : undefined}
                      aria-label={fullDateFormatter.format(day)}
                      aria-current={isToday ? "date" : undefined}
                      onClick={() => handleDaySelect(day)}
                      onKeyDown={(event) => handleDayKeyDown(event, day)}
                      onFocus={() => setFocusedDate(day)}
                      onMouseEnter={() => {
                        if (mode === "range" && !disabled) {
                          setHoveredDate(day);
                        }
                      }}
                      className={cn(
                        "relative inline-flex size-8 items-center justify-center text-xs tabular-nums transition-colors",
                        "focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus",
                        "aria-disabled:cursor-not-allowed aria-disabled:text-disabled aria-disabled:opacity-45 aria-disabled:hover:bg-transparent",
                        !isRangeMiddle && "rounded",
                        isRangeMiddle &&
                          "rounded-none text-primary hover:bg-accent-a4",
                        isRangeStart &&
                          !isRangeSingleDay &&
                          "rounded-l rounded-r-none",
                        isRangeEnd &&
                          !isRangeSingleDay &&
                          "rounded-r rounded-l-none",
                        isSelected &&
                          "bg-accent-solid font-medium text-accent-foreground hover:bg-accent-solid-hover",
                        !isSelected &&
                          !isRangeMiddle &&
                          !outside &&
                          "text-primary hover:bg-gray-a3",
                        !isSelected &&
                          !isRangeMiddle &&
                          outside &&
                          "text-tertiary opacity-60 hover:bg-gray-a2",
                        isToday &&
                          !isSelected &&
                          "font-semibold text-accent ring-1 ring-inset ring-accent-border",
                      )}
                    >
                      <span>{day.getDate()}</span>
                      {isToday && !isSelected ? (
                        <span
                          aria-hidden="true"
                          className="absolute bottom-1 left-1/2 size-1 -translate-x-1/2 rounded-full bg-accent-solid"
                        />
                      ) : null}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export { Calendar };
