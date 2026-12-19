import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";

import { Badge } from "@/components/ui/badge";
import { Chip } from "@/components/ui/chip";
import { CATEGORY_COLOR_IDS } from "@/lib/theme/base-scales";

describe("Badge & Chip", () => {
  it("renders Badge variants, sizes, category tones, dot, and forwards ref", () => {
    const ref = createRef<HTMLSpanElement>();
    render(
      <div>
        <Badge ref={ref} variant="success" size="sm" dot>
          Active
        </Badge>
        {CATEGORY_COLOR_IDS.map((hue) => (
          <Badge key={hue} category={hue} dot>
            {hue}
          </Badge>
        ))}
      </div>,
    );

    expect(ref.current).toBe(screen.getByText("Active"));
    expect(ref.current).toHaveAttribute("data-variant", "success");
    expect(ref.current).toHaveAttribute("data-size", "sm");
    expect(ref.current?.querySelector("[data-slot='badge-dot']")).toBeInTheDocument();

    const purple = screen.getByText("purple");
    expect(purple).toHaveAttribute("data-category", "purple");
    expect(purple.className).toContain("bg-category-purple-20");
  });

  it("toggles Chip aria-pressed in uncontrolled mode and forwards ref", async () => {
    const user = userEvent.setup();
    const ref = createRef<HTMLButtonElement>();
    const onSelectedChange = vi.fn();

    render(
      <Chip
        ref={ref}
        defaultSelected={false}
        onSelectedChange={onSelectedChange}
        swatch="purple"
      >
        Work
      </Chip>,
    );

    const button = screen.getByRole("button", { name: "Work" });
    expect(ref.current).toBe(button);
    expect(button).toHaveAttribute("aria-pressed", "false");
    expect(button.querySelector("[data-slot='chip-swatch']")).toBeInTheDocument();

    await user.click(button);
    expect(button).toHaveAttribute("aria-pressed", "true");
    expect(onSelectedChange).toHaveBeenCalledWith(true);

    button.focus();
    await user.keyboard(" ");
    expect(button).toHaveAttribute("aria-pressed", "false");
    expect(onSelectedChange).toHaveBeenCalledWith(false);
  });

  it("renders dismissible Chip with sibling buttons (no nested button HTML)", async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();
    const onSelectedChange = vi.fn();

    const { container } = render(
      <Chip
        selected
        onSelectedChange={onSelectedChange}
        onRemove={onRemove}
        swatch="blue"
      >
        Q1 Goals
      </Chip>,
    );

    expect(container.querySelector("button button")).toBeNull();

    const mainBtn = screen.getByRole("button", { name: "Q1 Goals" });
    const removeBtn = screen.getByRole("button", { name: "Remove Q1 Goals" });

    expect(mainBtn).toHaveAttribute("aria-pressed", "true");
    await user.click(mainBtn);
    expect(onSelectedChange).toHaveBeenCalledWith(false);

    await user.click(removeBtn);
    expect(onRemove).toHaveBeenCalledTimes(1);
  });

  it("respects disabled state on Chip", async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();
    render(
      <Chip disabled defaultSelected onRemove={onRemove}>
        Archived
      </Chip>,
    );

    const mainBtn = screen.getByRole("button", { name: "Archived" });
    const removeBtn = screen.getByRole("button", { name: "Remove Archived" });
    expect(mainBtn).toBeDisabled();
    expect(removeBtn).toBeDisabled();
    await user.click(removeBtn);
    expect(onRemove).not.toHaveBeenCalled();
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      <div>
        <Badge variant="info">Info</Badge>
        <Badge variant="danger" dot>
          Error
        </Badge>
        <Badge category="green">Health</Badge>
        <Chip defaultSelected swatch="purple">
          Work
        </Chip>
        <Chip selected onRemove={() => {}} swatch="sky">
          Travel
        </Chip>
      </div>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
