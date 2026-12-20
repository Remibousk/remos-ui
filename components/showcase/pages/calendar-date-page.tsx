"use client";

import { useMemo, useState } from "react";

import { DsSection } from "@/components/showcase/components/ds-section";
import { DsShowcase } from "@/components/showcase/components/ds-showcase";
import { Badge } from "@/components/ui/badge";
import {
  addDays,
  Calendar,
  formatIsoDate,
  type DateRange,
} from "@/components/ui/calendar";
import { DateInput } from "@/components/ui/date-input";
import {
  DateRangePicker,
  type DateRangePreset,
} from "@/components/ui/date-range-picker";
import {
  Field,
  FieldControl,
  FieldDescription,
  FieldLabel,
} from "@/components/ui/field";

export function CalendarDatePage() {
  const today = useMemo(() => new Date(2026, 3, 14), []);
  const [singleDate, setSingleDate] = useState<Date | undefined>(
    () => new Date(2026, 3, 18),
  );
  const [calendarRange, setCalendarRange] = useState<DateRange | undefined>(
    () => ({
      from: new Date(2026, 3, 10),
      to: new Date(2026, 3, 17),
    }),
  );
  const [inputDate, setInputDate] = useState<Date | undefined>(
    () => new Date(2026, 3, 22),
  );
  const [milestoneRange, setMilestoneRange] = useState<DateRange | undefined>(
    () => ({
      from: new Date(2026, 3, 14),
      to: new Date(2026, 3, 21),
    }),
  );
  const [includeEndDate, setIncludeEndDate] = useState(true);

  const presets = useMemo<DateRangePreset[]>(
    () => [
      {
        id: "today",
        label: "Today",
        range: { from: today },
      },
      {
        id: "next-7",
        label: "Next 7 days",
        range: { from: today, to: addDays(today, 6) },
      },
      {
        id: "next-14",
        label: "Two-week sprint",
        range: { from: today, to: addDays(today, 13) },
      },
    ],
    [today],
  );

  return (
    <div className="space-y-10">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-primary">
          Calendar &amp; Date Pickers
        </h1>
        <p className="max-w-xl text-sm leading-relaxed text-secondary">
          Zero-dependency date composites built on native{" "}
          <code className="type-xs">Date</code> and{" "}
          <code className="type-xs">Intl.DateTimeFormat</code> with full
          keyboard grid navigation, typed date parsing, and an optional end-date
          range toggle.
        </p>
      </div>

      <DsSection
        title="Calendar Grid"
        description="Supports single-date and range modes, keyboard Arrow / Home / End / PageUp / PageDown navigation, today indicator, and disabled dates."
      >
        <div className="grid gap-6 md:grid-cols-2">
          <DsShowcase title="Single Date">
            <div className="flex flex-col items-start gap-3">
              <div className="rounded-window border border-subtle bg-panel p-3">
                <Calendar
                  mode="single"
                  today={today}
                  defaultMonth={today}
                  selected={singleDate}
                  onSelect={setSingleDate}
                />
              </div>
              <Badge variant="neutral">
                Selected: {singleDate ? formatIsoDate(singleDate) : "None"}
              </Badge>
            </div>
          </DsShowcase>

          <DsShowcase title="Date Range">
            <div className="flex flex-col items-start gap-3">
              <div className="rounded-window border border-subtle bg-panel p-3">
                <Calendar
                  mode="range"
                  today={today}
                  defaultMonth={today}
                  selected={calendarRange}
                  onSelect={setCalendarRange}
                />
              </div>
              <Badge variant="neutral">
                Range:{" "}
                {calendarRange?.from ? formatIsoDate(calendarRange.from) : "—"}
                {" → "}
                {calendarRange?.to ? formatIsoDate(calendarRange.to) : "—"}
              </Badge>
            </div>
          </DsShowcase>
        </div>
      </DsSection>

      <DsSection
        title="DateInput"
        description="Tokenized text input paired with a Popover calendar, clean YYYY-MM-DD and natural date parsing, optional clear button, and Field integration."
      >
        <DsShowcase title="Sizes & Field Integration">
          <div className="grid max-w-2xl gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel>Target launch date</FieldLabel>
              <FieldControl>
                <DateInput
                  today={today}
                  value={inputDate}
                  onValueChange={setInputDate}
                />
              </FieldControl>
              <FieldDescription>
                Type YYYY-MM-DD, MM/DD/YYYY, or pick from the calendar.
              </FieldDescription>
            </Field>

            <Field invalid error="Deadline must be on or after April 14, 2026.">
              <FieldLabel>Validation state</FieldLabel>
              <FieldControl>
                <DateInput
                  size="sm"
                  today={today}
                  minDate={today}
                  defaultValue={new Date(2026, 3, 20)}
                />
              </FieldControl>
            </Field>
          </div>
        </DsShowcase>
      </DsSection>

      <DsSection
        title="DateRangePicker"
        description="Combines Popover, Calendar, Tabs, and Switch so a single milestone date can seamlessly expand into a date range or pick from quick presets."
      >
        <DsShowcase title="Milestone Date / Range Toggle">
          <div className="flex max-w-md flex-col gap-3">
            <Field>
              <FieldLabel>Milestone schedule</FieldLabel>
              <FieldControl>
                <DateRangePicker
                  today={today}
                  value={milestoneRange}
                  onValueChange={setMilestoneRange}
                  includeEndDate={includeEndDate}
                  onIncludeEndDateChange={setIncludeEndDate}
                  presets={presets}
                />
              </FieldControl>
              <FieldDescription>
                Toggle &ldquo;Include end date&rdquo; inside the popover to
                switch between a single milestone date and a span.
              </FieldDescription>
            </Field>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="accent">
                Mode: {includeEndDate ? "Date range" : "Single milestone"}
              </Badge>
              <Badge variant="neutral">
                {milestoneRange?.from
                  ? formatIsoDate(milestoneRange.from)
                  : "Unset"}
                {includeEndDate && milestoneRange?.to
                  ? ` → ${formatIsoDate(milestoneRange.to)}`
                  : ""}
              </Badge>
            </div>
          </div>
        </DsShowcase>
      </DsSection>
    </div>
  );
}
