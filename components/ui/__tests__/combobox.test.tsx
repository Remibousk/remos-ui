import { createRef } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";

import { Combobox, type ComboboxOption } from "@/components/ui/combobox";
import { Field, FieldControl, FieldLabel } from "@/components/ui/field";

const OPTIONS: ComboboxOption[] = [
  { value: "alpha", label: "Alpha Milestone", swatch: "purple" },
  {
    value: "beta",
    label: "Beta Release",
    description: "Q2 milestone",
    swatch: "blue",
  },
  { value: "gamma", label: "Gamma Locked", swatch: "red", disabled: true },
  { value: "delta", label: "Delta Launch", swatch: "green" },
];

describe("Combobox", () => {
  it("supports single-select search, keyboard nav, disabled skipping, custom empty state, clear, Escape dismiss, and ref forwarding", async () => {
    const user = userEvent.setup();
    const ref = createRef<HTMLButtonElement>();
    const onValueChange = vi.fn();

    render(
      <Field>
        <FieldLabel>Milestone</FieldLabel>
        <FieldControl>
          <Combobox
            ref={ref}
            options={OPTIONS}
            clearable
            emptyMessage="Nothing matched"
            onValueChange={onValueChange}
          />
        </FieldControl>
      </Field>,
    );

    const trigger = screen.getByRole("combobox", { name: "Milestone" });
    expect(ref.current).toBe(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "false");

    await user.click(trigger);

    const search = await screen.findByPlaceholderText("Search options…");
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    await waitFor(() => {
      expect(document.activeElement).toBe(search);
    });

    // ArrowDown moves to Beta (index 1); next ArrowDown skips disabled Gamma to Delta
    await user.keyboard("{ArrowDown}{ArrowDown}{Enter}");
    expect(onValueChange).toHaveBeenCalledWith("delta");
    expect(trigger).toHaveTextContent("Delta Launch");

    await waitFor(() => {
      expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    });

    // Clear selection
    await user.click(screen.getByRole("button", { name: "Clear selection" }));
    expect(onValueChange).toHaveBeenLastCalledWith(undefined);

    // Search filtering + empty state + Escape dismiss
    await user.click(trigger);
    const reopenedSearch = await screen.findByPlaceholderText("Search options…");
    await user.type(reopenedSearch, "zzzz");
    expect(screen.getByText("Nothing matched")).toBeInTheDocument();

    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByPlaceholderText("Search options…")).not.toBeInTheDocument();
    });
  });

  it("supports multi-select toggling and removable Chip tags", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <Combobox
        multiple
        options={OPTIONS}
        defaultValue={["alpha"]}
        onValueChange={onValueChange}
        aria-label="Dependencies"
      />,
    );

    expect(screen.getByText("Alpha Milestone")).toBeInTheDocument();

    const trigger = screen.getByRole("combobox", { name: "Dependencies" });
    await user.click(trigger);

    await user.click(await screen.findByRole("option", { name: /Beta Release/ }));
    expect(onValueChange).toHaveBeenLastCalledWith(["alpha", "beta"]);

    // Popover stays open in multi-select; dismiss with Escape
    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    });

    // Remove Alpha via its Chip remove button
    await user.click(
      screen.getByRole("button", { name: "Remove Alpha Milestone" }),
    );
    expect(onValueChange).toHaveBeenLastCalledWith(["beta"]);
    expect(screen.queryByText("Alpha Milestone")).not.toBeInTheDocument();
  });

  it("dismisses on click outside and re-highlights the first match while filtering", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <div>
        <button type="button">Outside</button>
        <Combobox
          options={OPTIONS}
          onValueChange={onValueChange}
          aria-label="Milestone"
        />
      </div>,
    );

    const trigger = screen.getByRole("combobox", { name: "Milestone" });
    await user.click(trigger);
    const search = await screen.findByPlaceholderText("Search options…");

    // Filtering to "delta" highlights the only remaining match automatically
    await user.type(search, "delta");
    const options = screen.getAllByRole("option");
    expect(options).toHaveLength(1);
    expect(options[0]).toHaveAttribute("data-highlighted");
    expect(search).toHaveAttribute("aria-activedescendant", options[0].id);
    expect(trigger).toHaveAttribute("aria-controls");

    // Click outside closes without selecting
    await user.click(screen.getByRole("button", { name: "Outside" }));
    await waitFor(() => {
      expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("supports controlled multi-select values", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    const { rerender } = render(
      <Combobox
        multiple
        options={OPTIONS}
        value={["beta"]}
        onValueChange={onValueChange}
        aria-label="Dependencies"
      />,
    );

    expect(
      screen.getByRole("button", { name: "Remove Beta Release" }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("combobox", { name: "Dependencies" }));
    await user.click(await screen.findByRole("option", { name: /Delta Launch/ }));
    expect(onValueChange).toHaveBeenLastCalledWith(["beta", "delta"]);
    // Controlled: no change until the parent updates `value`
    expect(
      screen.queryByRole("button", { name: "Remove Delta Launch" }),
    ).not.toBeInTheDocument();

    rerender(
      <Combobox
        multiple
        options={OPTIONS}
        value={["beta", "delta"]}
        onValueChange={onValueChange}
        aria-label="Dependencies"
      />,
    );
    expect(
      screen.getByRole("button", { name: "Remove Delta Launch" }),
    ).toBeInTheDocument();
  });

  it("has no axe violations in single and multi-select open states", async () => {
    const { baseElement, unmount } = render(
      <Field>
        <FieldLabel>Single select</FieldLabel>
        <FieldControl>
          <Combobox options={OPTIONS} defaultValue="alpha" open />
        </FieldControl>
      </Field>,
    );

    await screen.findByRole("listbox");
    expect(
      await axe(baseElement, { rules: { region: { enabled: false } } }),
    ).toHaveNoViolations();
    unmount();

    const multi = render(
      <Field>
        <FieldLabel>Multi select</FieldLabel>
        <FieldControl>
          <Combobox
            multiple
            options={OPTIONS}
            defaultValue={["alpha", "delta"]}
            open
          />
        </FieldControl>
      </Field>,
    );

    await screen.findByRole("listbox");
    expect(
      await axe(multi.baseElement, { rules: { region: { enabled: false } } }),
    ).toHaveNoViolations();
  });
});
