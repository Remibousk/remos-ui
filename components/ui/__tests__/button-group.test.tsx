import { createRef, useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";

import { ButtonGroup } from "@/components/ui/button-group";

function ControlledGroup({
  includeDisabled = false,
}: {
  includeDisabled?: boolean;
}) {
  const [value, setValue] = useState("month");
  return (
    <ButtonGroup
      ariaLabel="Calendar view"
      value={value}
      onChange={setValue}
      options={[
        { value: "month", label: "Month" },
        { value: "week", label: "Week", disabled: includeDisabled },
        { value: "day", label: "Day" },
      ]}
    />
  );
}

describe("ButtonGroup", () => {
  it("forwards ref and uses clean Tier-2 tokens with focus-visible rings", () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <ButtonGroup
        ref={ref}
        ariaLabel="Mode"
        value="a"
        onChange={() => {}}
        options={[
          { value: "a", label: "A" },
          { value: "b", label: "B" },
        ]}
      />,
    );
    expect(ref.current).toBe(screen.getByRole("group", { name: "Mode" }));
    const active = screen.getByRole("button", { name: "A" });
    expect(active).toHaveAttribute("aria-pressed", "true");
    expect(active.className).toContain("focus-visible:ring-focus");
    expect(active.className).not.toContain("bg-default");
    expect(active.className).not.toContain("window-border-strong");
  });

  it("supports roving tabIndex and arrow/Home/End keyboard navigation skipping disabled items", async () => {
    const user = userEvent.setup();
    render(<ControlledGroup includeDisabled />);

    const month = screen.getByRole("button", { name: "Month" });
    const week = screen.getByRole("button", { name: "Week" });
    const day = screen.getByRole("button", { name: "Day" });

    expect(month).toHaveAttribute("tabindex", "0");
    expect(week).toHaveAttribute("tabindex", "-1");
    expect(day).toHaveAttribute("tabindex", "-1");

    month.focus();
    await user.keyboard("{ArrowRight}");
    expect(day).toHaveFocus();
    expect(day).toHaveAttribute("aria-pressed", "true");

    await user.keyboard("{ArrowDown}");
    expect(month).toHaveFocus();
    expect(month).toHaveAttribute("aria-pressed", "true");

    await user.keyboard("{ArrowLeft}");
    expect(day).toHaveFocus();
    expect(day).toHaveAttribute("aria-pressed", "true");

    await user.keyboard("{Home}");
    expect(month).toHaveFocus();
    expect(month).toHaveAttribute("aria-pressed", "true");

    await user.keyboard("{End}");
    expect(day).toHaveFocus();
    expect(day).toHaveAttribute("aria-pressed", "true");

    await user.keyboard("{ArrowUp}");
    expect(month).toHaveFocus();
    expect(month).toHaveAttribute("aria-pressed", "true");
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<ControlledGroup includeDisabled />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
