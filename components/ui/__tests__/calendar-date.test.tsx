import { createRef } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";

import {
  Calendar,
  formatIsoDate,
  parseDateString,
  type DateRange,
} from "@/components/ui/calendar";
import { DateInput } from "@/components/ui/date-input";
import {
  DateRangePicker,
  type DateRangePreset,
} from "@/components/ui/date-range-picker";
import { Field, FieldControl, FieldError, FieldLabel } from "@/components/ui/field";

const FIXED_TODAY = new Date(2026, 3, 14); // April 14, 2026

describe("Calendar", () => {
  it("supports single selection, month navigation, disabled dates, today indicator, and ref forwarding", async () => {
    const user = userEvent.setup();
    const ref = createRef<HTMLDivElement>();
    const onSelect = vi.fn();

    render(
      <Calendar
        ref={ref}
        mode="single"
        locale="en-US"
        today={FIXED_TODAY}
        defaultMonth={FIXED_TODAY}
        minDate={new Date(2026, 3, 10)}
        maxDate={new Date(2026, 3, 25)}
        isDateDisabled={(d) => d.getDate() === 15}
        onSelect={onSelect}
      />,
    );

    expect(ref.current).toBeInstanceOf(HTMLDivElement);
    expect(screen.getByText("April 2026")).toBeInTheDocument();

    const todayBtn = document.querySelector<HTMLButtonElement>(
      '[data-date="2026-04-14"]',
    )!;
    expect(todayBtn).toHaveAttribute("aria-current", "date");
    expect(todayBtn).toHaveAttribute("data-today", "");

    const beforeMin = document.querySelector<HTMLButtonElement>(
      '[data-date="2026-04-09"]',
    )!;
    expect(beforeMin).toHaveAttribute("aria-disabled", "true");

    const customDisabled = document.querySelector<HTMLButtonElement>(
      '[data-date="2026-04-15"]',
    )!;
    expect(customDisabled).toHaveAttribute("aria-disabled", "true");

    // Disabled days stay focusable for keyboard roving but can't be selected
    await user.click(customDisabled);
    expect(onSelect).not.toHaveBeenCalled();

    const day18 = document.querySelector<HTMLButtonElement>(
      '[data-date="2026-04-18"]',
    )!;
    await user.click(day18);
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(formatIsoDate(onSelect.mock.calls[0][0] as Date)).toBe("2026-04-18");
    expect(day18).toHaveAttribute("data-selected", "");

    await user.click(screen.getByRole("button", { name: "Next month" }));
    expect(screen.getByText("May 2026")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Previous month" }));
    expect(screen.getByText("April 2026")).toBeInTheDocument();
  });

  it("keeps the roving tab stop reachable when arrowing onto a disabled day", async () => {
    const user = userEvent.setup();
    render(
      <Calendar
        mode="single"
        locale="en-US"
        today={FIXED_TODAY}
        defaultMonth={FIXED_TODAY}
        isDateDisabled={(d) => d.getDate() === 15}
      />,
    );

    const today = document.querySelector<HTMLButtonElement>(
      '[data-date="2026-04-14"]',
    )!;
    today.focus();
    await user.keyboard("{ArrowRight}");

    const disabledDay = document.querySelector<HTMLButtonElement>(
      '[data-date="2026-04-15"]',
    )!;
    expect(disabledDay).toHaveFocus();
    expect(disabledDay).toHaveAttribute("tabindex", "0");

    await user.keyboard("{ArrowRight}");
    expect(
      document.querySelector('[data-date="2026-04-16"]'),
    ).toHaveFocus();
  });

  it("supports range selection including reverse clicks", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();

    render(
      <Calendar
        mode="range"
        locale="en-US"
        today={FIXED_TODAY}
        defaultMonth={FIXED_TODAY}
        onSelect={onSelect}
      />,
    );

    await user.click(
      document.querySelector<HTMLButtonElement>('[data-date="2026-04-20"]')!,
    );
    const firstCall = onSelect.mock.calls[0][0] as DateRange;
    expect(formatIsoDate(firstCall.from!)).toBe("2026-04-20");
    expect(firstCall.to).toBeUndefined();

    // Clicking earlier date normalizes to from..to
    await user.click(
      document.querySelector<HTMLButtonElement>('[data-date="2026-04-12"]')!,
    );
    const secondCall = onSelect.mock.calls[1][0] as DateRange;
    expect(formatIsoDate(secondCall.from!)).toBe("2026-04-12");
    expect(formatIsoDate(secondCall.to!)).toBe("2026-04-20");

    expect(
      document.querySelector('[data-date="2026-04-12"]'),
    ).toHaveAttribute("data-range-start", "");
    expect(
      document.querySelector('[data-date="2026-04-16"]'),
    ).toHaveAttribute("data-range-middle", "");
    expect(
      document.querySelector('[data-date="2026-04-20"]'),
    ).toHaveAttribute("data-range-end", "");
  });

  it("supports Arrow, Home, End, PageUp, and PageDown keyboard navigation", async () => {
    const user = userEvent.setup();

    render(
      <Calendar
        mode="single"
        locale="en-US"
        today={FIXED_TODAY}
        defaultMonth={FIXED_TODAY}
      />,
    );

    const startDay = document.querySelector<HTMLButtonElement>(
      '[data-date="2026-04-14"]',
    )!;
    startDay.focus();
    expect(document.activeElement).toBe(startDay);

    await user.keyboard("{ArrowRight}");
    expect(document.activeElement).toHaveAttribute("data-date", "2026-04-15");

    await user.keyboard("{ArrowDown}");
    expect(document.activeElement).toHaveAttribute("data-date", "2026-04-22");

    await user.keyboard("{ArrowLeft}");
    expect(document.activeElement).toHaveAttribute("data-date", "2026-04-21");

    await user.keyboard("{ArrowUp}");
    expect(document.activeElement).toHaveAttribute("data-date", "2026-04-14");

    await user.keyboard("{Home}");
    expect(document.activeElement).toHaveAttribute("data-date", "2026-04-12");

    await user.keyboard("{End}");
    expect(document.activeElement).toHaveAttribute("data-date", "2026-04-18");

    await user.keyboard("{PageDown}");
    expect(screen.getByText("May 2026")).toBeInTheDocument();
    expect(document.activeElement).toHaveAttribute("data-date", "2026-05-18");

    await user.keyboard("{PageUp}");
    expect(screen.getByText("April 2026")).toBeInTheDocument();
    expect(document.activeElement).toHaveAttribute("data-date", "2026-04-18");
  });

  it("has no axe accessibility violations", async () => {
    const { container } = render(
      <Calendar
        mode="range"
        locale="en-US"
        today={FIXED_TODAY}
        defaultMonth={FIXED_TODAY}
        defaultSelected={{
          from: new Date(2026, 3, 10),
          to: new Date(2026, 3, 18),
        }}
      />,
    );

    expect(
      await axe(container, { rules: { region: { enabled: false } } }),
    ).toHaveNoViolations();
  });
});

describe("parseDateString", () => {
  it("parses ISO, US slash, and named month formats while rejecting impossible dates", () => {
    expect(formatIsoDate(parseDateString("2026-06-15")!)).toBe("2026-06-15");
    expect(formatIsoDate(parseDateString("06/15/2026")!)).toBe("2026-06-15");
    expect(formatIsoDate(parseDateString("Jun 15, 2026")!)).toBe("2026-06-15");
    expect(formatIsoDate(parseDateString("15 June 2026")!)).toBe("2026-06-15");
    expect(parseDateString("2026-02-31")).toBeNull();
    expect(parseDateString("not-a-date")).toBeNull();
  });
});

describe("DateInput", () => {
  it("parses typed dates, selects via calendar popover, clears, integrates with Field, and forwards ref", async () => {
    const user = userEvent.setup();
    const ref = createRef<HTMLInputElement>();
    const onValueChange = vi.fn();

    render(
      <Field invalid error="Choose a future date">
        <FieldLabel>Launch date</FieldLabel>
        <FieldControl>
          <DateInput
            ref={ref}
            today={FIXED_TODAY}
            locale="en-US"
            onValueChange={onValueChange}
          />
        </FieldControl>
        <FieldError />
      </Field>,
    );

    const input = screen.getByLabelText("Launch date");
    expect(ref.current).toBe(input);
    expect(input).toHaveAttribute("aria-invalid", "true");

    await user.type(input, "06/15/2026{Enter}");
    expect(input).toHaveValue("2026-06-15");
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(formatIsoDate(onValueChange.mock.calls[0][0] as Date)).toBe(
      "2026-06-15",
    );

    // Clear button resets value
    await user.click(screen.getByRole("button", { name: "Clear date" }));
    expect(input).toHaveValue("");
    expect(onValueChange).toHaveBeenLastCalledWith(undefined);

    // Open popover and pick a day
    await user.click(screen.getByRole("button", { name: "Open calendar" }));
    const dayBtn = await waitFor(() => {
      const btn = document.querySelector<HTMLButtonElement>(
        '[data-date="2026-06-20"]',
      );
      expect(btn).toBeTruthy();
      return btn!;
    });
    // Opening moves focus straight into the grid's roving tab stop
    await waitFor(() => {
      expect(document.activeElement).toHaveAttribute(
        "data-slot",
        "calendar-day",
      );
    });
    await user.click(dayBtn);

    expect(input).toHaveValue("2026-06-20");
    await waitFor(() => {
      expect(screen.queryByRole("grid")).not.toBeInTheDocument();
    });
  });

  it("syncs the input text when a controlled value changes externally", () => {
    const { rerender } = render(
      <DateInput
        aria-label="Due date"
        today={FIXED_TODAY}
        value={new Date(2026, 0, 5)}
        onValueChange={() => {}}
      />,
    );

    const input = screen.getByRole("textbox", { name: "Due date" });
    expect(input).toHaveValue("2026-01-05");

    rerender(
      <DateInput
        aria-label="Due date"
        today={FIXED_TODAY}
        value={new Date(2026, 8, 30)}
        onValueChange={() => {}}
      />,
    );
    expect(input).toHaveValue("2026-09-30");

    rerender(
      <DateInput
        aria-label="Due date"
        today={FIXED_TODAY}
        value={null}
        onValueChange={() => {}}
      />,
    );
    expect(input).toHaveValue("");
  });

  it("has no axe violations when open", async () => {
    const { baseElement } = render(
      <Field>
        <FieldLabel>Milestone date</FieldLabel>
        <FieldControl>
          <DateInput
            today={FIXED_TODAY}
            defaultValue={FIXED_TODAY}
            open
          />
        </FieldControl>
      </Field>,
    );

    await screen.findByRole("grid");
    expect(
      await axe(baseElement, { rules: { region: { enabled: false } } }),
    ).toHaveNoViolations();
  });
});

describe("DateRangePicker", () => {
  const presets: DateRangePreset[] = [
    {
      id: "sprint",
      label: "Sprint window",
      range: { from: new Date(2026, 3, 14), to: new Date(2026, 3, 28) },
    },
  ];

  it("toggles Include end date switch, selects range across tabs, applies presets, and forwards ref", async () => {
    const user = userEvent.setup();
    const ref = createRef<HTMLButtonElement>();
    const onValueChange = vi.fn();

    render(
      <DateRangePicker
        ref={ref}
        today={FIXED_TODAY}
        locale="en-US"
        presets={presets}
        onValueChange={onValueChange}
      />,
    );

    const trigger = screen.getByRole("button", { name: "Select date" });
    expect(ref.current).toBe(trigger);

    await user.click(trigger);

    // Initially single-date mode (no End tab)
    expect(screen.getByRole("tab", { name: "Date" })).toBeInTheDocument();
    expect(screen.queryByRole("tab", { name: "End" })).not.toBeInTheDocument();

    // Pick single milestone date
    await user.click(
      document.querySelector<HTMLButtonElement>('[data-date="2026-04-14"]')!,
    );
    expect(
      formatIsoDate((onValueChange.mock.calls[0][0] as DateRange).from!),
    ).toBe("2026-04-14");

    // Enable "Include end date" switch
    const toggle = screen.getByRole("switch", { name: "Include end date" });
    await user.click(toggle);

    // End tab is now visible and focused
    expect(screen.getByRole("tab", { name: "Start" })).toBeInTheDocument();
    const endTab = screen.getByRole("tab", { name: "End" });
    expect(endTab).toHaveAttribute("data-state", "active");

    // Pick end date
    await user.click(
      document.querySelector<HTMLButtonElement>('[data-date="2026-04-21"]')!,
    );
    const lastRange = onValueChange.mock.calls.at(-1)?.[0] as DateRange;
    expect(formatIsoDate(lastRange.from!)).toBe("2026-04-14");
    expect(formatIsoDate(lastRange.to!)).toBe("2026-04-21");

    // Apply Quick preset
    await user.click(screen.getByRole("tab", { name: "Quick" }));
    await user.click(screen.getByRole("button", { name: /Sprint window/i }));
    const presetRange = onValueChange.mock.calls.at(-1)?.[0] as DateRange;
    expect(formatIsoDate(presetRange.from!)).toBe("2026-04-14");
    expect(formatIsoDate(presetRange.to!)).toBe("2026-04-28");

    // Turning off Include end date drops `to`
    await user.click(toggle);
    const singleAgain = onValueChange.mock.calls.at(-1)?.[0] as DateRange;
    expect(formatIsoDate(singleAgain.from!)).toBe("2026-04-14");
    expect(singleAgain.to).toBeUndefined();
  });

  it("has no axe violations when open", async () => {
    const { baseElement } = render(
      <Field>
        <FieldLabel>Project dates</FieldLabel>
        <FieldControl>
          <DateRangePicker
            today={FIXED_TODAY}
            defaultValue={{
              from: new Date(2026, 3, 10),
              to: new Date(2026, 3, 18),
            }}
            presets={presets}
            open
          />
        </FieldControl>
      </Field>,
    );

    await screen.findByRole("grid");
    expect(
      await axe(baseElement, { rules: { region: { enabled: false } } }),
    ).toHaveNoViolations();
  });
});
