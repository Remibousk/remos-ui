import { createRef } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";

import {
  ColorSwatchPicker,
  REMOS_CATEGORY_SWATCHES,
  type ColorSwatchOption,
} from "@/components/ui/color-swatch-picker";
import { Field, FieldControl, FieldLabel } from "@/components/ui/field";

describe("ColorSwatchPicker", () => {
  it("exports all 7 Remos category swatches", () => {
    expect(REMOS_CATEGORY_SWATCHES.map((s) => s.value)).toEqual([
      "purple",
      "blue",
      "green",
      "yellow",
      "orange",
      "red",
      "sky",
    ]);
  });

  it("supports selection, keyboard roving navigation, disabled options, and ref forwarding", async () => {
    const user = userEvent.setup();
    const ref = createRef<HTMLButtonElement>();
    const onValueChange = vi.fn();

    const customOptions: ColorSwatchOption[] = [
      { value: "purple", label: "Purple", swatchColor: "var(--category-purple)" },
      {
        value: "blue",
        label: "Blue",
        swatchColor: "var(--category-blue)",
        disabled: true,
      },
      { value: "green", label: "Green", swatchColor: "var(--category-green)" },
      { value: "sky", label: "Sky", swatchColor: "var(--category-sky)" },
    ];

    render(
      <Field>
        <FieldLabel>Event color</FieldLabel>
        <FieldControl>
          <ColorSwatchPicker
            ref={ref}
            options={customOptions}
            defaultValue="purple"
            onValueChange={onValueChange}
          />
        </FieldControl>
      </Field>,
    );

    const trigger = screen.getByLabelText("Event color");
    expect(ref.current).toBe(trigger);
    expect(trigger).toHaveTextContent("Purple");

    await user.click(trigger);

    const listbox = await screen.findByRole("listbox", {
      name: "Choose color",
    });
    expect(listbox).toBeInTheDocument();

    const purpleOpt = screen.getByRole("option", { name: "Purple" });
    expect(purpleOpt).toHaveAttribute("aria-selected", "true");
    await waitFor(() => {
      expect(document.activeElement).toBe(purpleOpt);
    });

    // ArrowRight skips disabled Blue and focuses Green
    await user.keyboard("{ArrowRight}");
    const greenOpt = screen.getByRole("option", { name: "Green" });
    expect(document.activeElement).toBe(greenOpt);

    // End jumps to Sky
    await user.keyboard("{End}");
    const skyOpt = screen.getByRole("option", { name: "Sky" });
    expect(document.activeElement).toBe(skyOpt);

    // Enter selects Sky and closes popover
    await user.keyboard("{Enter}");
    expect(onValueChange).toHaveBeenCalledWith("sky");
    expect(trigger).toHaveTextContent("Sky");
    await waitFor(() => {
      expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    });
  });

  it("renders compact swatch variant and has no axe violations", async () => {
    const { baseElement } = render(
      <ColorSwatchPicker
        variant="swatch"
        defaultValue="orange"
        open
      />,
    );

    await screen.findByRole("listbox");
    expect(
      await axe(baseElement, { rules: { region: { enabled: false } } }),
    ).toHaveNoViolations();
  });
});
