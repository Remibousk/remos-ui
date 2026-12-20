import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

describe("Tooltip", () => {
  it("opens on focus/hover in shorthand mode and renders with elevation-4", async () => {
    const user = userEvent.setup();
    render(
      <TooltipProvider delayDuration={0}>
        <Tooltip content="Zoom in (⌘+)">
          <button type="button">Zoom</button>
        </Tooltip>
      </TooltipProvider>,
    );

    await user.tab();
    const tooltip = await screen.findByRole("tooltip");
    expect(tooltip).toHaveTextContent("Zoom in (⌘+)");

    const content = document.querySelector("[data-slot='tooltip-content']");
    expect(content?.className).toContain("elevation-4");
  });

  it("supports composable API and ref forwarding on TooltipContent", async () => {
    const contentRef = createRef<HTMLDivElement>();
    render(
      <TooltipProvider delayDuration={0}>
        <Tooltip defaultOpen>
          <TooltipTrigger asChild>
            <button type="button">Help</button>
          </TooltipTrigger>
          <TooltipContent ref={contentRef}>Keyboard shortcuts</TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    );

    expect(await screen.findByRole("tooltip")).toHaveTextContent(
      "Keyboard shortcuts",
    );
    expect(contentRef.current).toBeInTheDocument();
  });

  it("has no accessibility violations when open", async () => {
    const { baseElement } = render(
      <TooltipProvider delayDuration={0}>
        <Tooltip defaultOpen content="Save changes">
          <button type="button">Save</button>
        </Tooltip>
      </TooltipProvider>,
    );

    await screen.findByRole("tooltip");
    expect(
      await axe(baseElement, {
        rules: {
          region: { enabled: false },
        },
      }),
    ).toHaveNoViolations();
  });
});
