import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";

import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

describe("Checkbox", () => {
  it("toggles via click and Space key, forwards ref, and supports square/circle variants", async () => {
    const user = userEvent.setup();
    const ref = createRef<HTMLButtonElement>();

    render(
      <div>
        <Checkbox ref={ref} variant="square" aria-label="Accept terms" />
        <Checkbox variant="circle" size="sm" aria-label="Complete task" />
      </div>,
    );

    const square = screen.getByRole("checkbox", { name: "Accept terms" });
    expect(ref.current).toBe(square);
    expect(square).toHaveAttribute("data-state", "unchecked");

    await user.click(square);
    expect(square).toHaveAttribute("data-state", "checked");

    square.focus();
    await user.keyboard(" ");
    expect(square).toHaveAttribute("data-state", "unchecked");

    const circle = screen.getByRole("checkbox", { name: "Complete task" });
    expect(circle).toHaveAttribute("data-variant", "circle");
    expect(circle).toHaveAttribute("data-size", "sm");
    expect(circle.className).toContain("--success-solid");
    expect(circle.className).toContain("rounded-full");

    await user.click(circle);
    expect(circle).toHaveAttribute("data-state", "checked");
  });

  it("supports indeterminate and disabled states", async () => {
    const user = userEvent.setup();
    render(
      <div>
        <Checkbox checked="indeterminate" aria-label="Select all" />
        <Checkbox disabled aria-label="Locked option" />
      </div>,
    );

    const indeterminate = screen.getByRole("checkbox", { name: "Select all" });
    expect(indeterminate).toHaveAttribute("data-state", "indeterminate");
    expect(indeterminate).toHaveAttribute("aria-checked", "mixed");

    const locked = screen.getByRole("checkbox", { name: "Locked option" });
    expect(locked).toBeDisabled();
    await user.click(locked);
    expect(locked).toHaveAttribute("data-state", "unchecked");
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      <div>
        <div className="flex items-center gap-2">
          <Checkbox id="c1" defaultChecked />
          <Label htmlFor="c1">Square checked</Label>
        </div>
        <div className="flex items-center gap-2">
          <Checkbox id="c2" variant="circle" defaultChecked />
          <Label htmlFor="c2">Circle completed</Label>
        </div>
        <div className="flex items-center gap-2">
          <Checkbox id="c3" checked="indeterminate" />
          <Label htmlFor="c3">Mixed</Label>
        </div>
      </div>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
