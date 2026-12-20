import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

describe("Collapsible", () => {
  it("toggles visibility, updates aria-expanded, and forwards refs", async () => {
    const user = userEvent.setup();
    const rootRef = createRef<HTMLDivElement>();
    const triggerRef = createRef<HTMLButtonElement>();
    const contentRef = createRef<HTMLDivElement>();

    render(
      <Collapsible ref={rootRef} defaultOpen={false}>
        <CollapsibleTrigger ref={triggerRef} type="button">
          Toggle completed
        </CollapsibleTrigger>
        <CollapsibleContent ref={contentRef}>
          <div>Hidden task item</div>
        </CollapsibleContent>
      </Collapsible>,
    );

    expect(rootRef.current).toHaveAttribute("data-state", "closed");
    expect(triggerRef.current).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText("Hidden task item")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Toggle completed" }));

    expect(rootRef.current).toHaveAttribute("data-state", "open");
    expect(triggerRef.current).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Hidden task item")).toBeVisible();
    expect(contentRef.current).toBeInTheDocument();
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      <Collapsible defaultOpen>
        <CollapsibleTrigger type="button">Section details</CollapsibleTrigger>
        <CollapsibleContent>
          <p>Expanded details</p>
        </CollapsibleContent>
      </Collapsible>,
    );

    expect(await axe(container)).toHaveNoViolations();
  });
});
