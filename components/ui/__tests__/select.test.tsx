import { createRef, useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

function SelectHarness({
  triggerRef,
}: {
  triggerRef?: React.RefObject<HTMLButtonElement | null>;
}) {
  const [value, setValue] = useState("date");
  return (
    <Select value={value} onValueChange={setValue}>
      <SelectTrigger ref={triggerRef} aria-label="Sort order">
        <SelectValue placeholder="Sort by" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Sort</SelectLabel>
          <SelectItem value="date">Start date</SelectItem>
          <SelectItem value="title">Title</SelectItem>
        </SelectGroup>
        <SelectSeparator />
        <SelectItem value="locked" disabled>
          Locked
        </SelectItem>
      </SelectContent>
    </Select>
  );
}

describe("Select", () => {
  it("opens, selects an item, supports sizes/invalid, and forwards ref", async () => {
    const user = userEvent.setup();
    const triggerRef = createRef<HTMLButtonElement>();

    render(<SelectHarness triggerRef={triggerRef} />);

    const trigger = screen.getByRole("combobox", { name: "Sort order" });
    expect(triggerRef.current).toBe(trigger);
    expect(trigger).toHaveTextContent("Start date");

    await user.click(trigger);
    expect(await screen.findByText("Sort")).toBeInTheDocument();

    const titleOption = screen.getByRole("option", { name: "Title" });
    await user.click(titleOption);

    expect(trigger).toHaveTextContent("Title");
  });

  it("renders trigger sizes and invalid state", () => {
    render(
      <Select>
        <SelectTrigger size="sm" invalid aria-label="Category">
          <SelectValue placeholder="Choose" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="a">A</SelectItem>
        </SelectContent>
      </Select>,
    );

    const trigger = screen.getByRole("combobox", { name: "Category" });
    expect(trigger).toHaveAttribute("data-size", "sm");
    expect(trigger).toHaveAttribute("aria-invalid", "true");
  });

  it("has no accessibility violations when closed and open", async () => {
    const user = userEvent.setup();
    const { container, baseElement } = render(<SelectHarness />);

    expect(await axe(container)).toHaveNoViolations();

    await user.click(screen.getByRole("combobox", { name: "Sort order" }));
    await screen.findByRole("option", { name: "Title" });

    expect(
      await axe(baseElement, {
        rules: {
          region: { enabled: false },
        },
      }),
    ).toHaveNoViolations();
  });
});
