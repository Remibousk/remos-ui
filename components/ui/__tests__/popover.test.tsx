import { createRef } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";

import {
  Popover,
  PopoverAnchor,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

describe("Popover", () => {
  it("renders in a portal outside the trigger container, forwards ref, and closes via Escape and PopoverClose", async () => {
    const user = userEvent.setup();
    const contentRef = createRef<HTMLDivElement>();

    const { container } = render(
      <div data-testid="overflow-box" className="overflow-hidden">
        <Popover>
          <PopoverAnchor asChild>
            <span>Anchor</span>
          </PopoverAnchor>
          <PopoverTrigger asChild>
            <button type="button">Open popover</button>
          </PopoverTrigger>
          <PopoverContent ref={contentRef}>
            <p>Popover details</p>
            <PopoverClose asChild>
              <button type="button">Close panel</button>
            </PopoverClose>
          </PopoverContent>
        </Popover>
      </div>,
    );

    const trigger = screen.getByRole("button", { name: "Open popover" });
    await user.click(trigger);

    const content = await screen.findByText("Popover details");
    const slot = content.closest("[data-slot='popover-content']");
    expect(slot).toBeInTheDocument();
    expect(contentRef.current).toBe(slot);
    expect(slot?.className).toContain("elevation-2");
    expect(slot?.className).toContain("border-subtle");
    expect(container.contains(slot)).toBe(false);

    await user.click(screen.getByRole("button", { name: "Close panel" }));
    await waitFor(() => {
      expect(screen.queryByText("Popover details")).not.toBeInTheDocument();
    });

    await user.click(trigger);
    await screen.findByText("Popover details");
    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByText("Popover details")).not.toBeInTheDocument();
    });
  });

  it("has no accessibility violations when open", async () => {
    const { baseElement } = render(
      <Popover defaultOpen>
        <PopoverTrigger asChild>
          <button type="button">Filters</button>
        </PopoverTrigger>
        <PopoverContent aria-label="Filter options">
          <p>Filter content</p>
        </PopoverContent>
      </Popover>,
    );

    await screen.findByText("Filter content");
    expect(
      await axe(baseElement, {
        rules: {
          region: { enabled: false },
        },
      }),
    ).toHaveNoViolations();
  });
});
