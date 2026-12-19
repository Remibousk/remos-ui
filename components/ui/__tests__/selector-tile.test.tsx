import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { MoreVertical } from "lucide-react";
import { describe, expect, it } from "vitest";

import { SelectorTile, TileIconButton } from "@/components/ui/selector-tile";

describe("SelectorTile", () => {
  it("supports optional subtitle, aria-pressed/aria-current, focus-visible ring, and ref forwarding", () => {
    const tileRef = createRef<HTMLDivElement>();
    const actionRef = createRef<HTMLButtonElement>();

    const { rerender } = render(
      <SelectorTile
        ref={tileRef}
        title="Notes"
        active
        action={
          <TileIconButton
            ref={actionRef}
            icon={MoreVertical}
            label="More options"
          />
        }
      />,
    );

    expect(tileRef.current).toHaveAttribute("data-slot", "selector-tile");
    expect(tileRef.current).toHaveAttribute("data-active", "");

    const selectBtn = screen.getByRole("button", { name: "Notes" });
    expect(selectBtn).toHaveAttribute("aria-pressed", "true");
    expect(selectBtn.className).toContain("focus-visible:ring-focus");

    const actionBtn = screen.getByRole("button", { name: "More options" });
    expect(actionRef.current).toBe(actionBtn);
    expect(actionBtn).toHaveAttribute("data-slot", "icon-button");

    rerender(
      <SelectorTile
        title="Inbox"
        subtitle="inbox.md"
        ariaCurrent="page"
        active
      />,
    );
    const navBtn = screen.getByRole("button", { name: /Inbox/ });
    expect(navBtn).toHaveAttribute("aria-current", "page");
    expect(navBtn).not.toHaveAttribute("aria-pressed");
    expect(screen.getByText("inbox.md")).toBeInTheDocument();
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      <div>
        <SelectorTile
          title="Meeting Notes"
          subtitle="meeting-notes.md"
          active
          action={<TileIconButton icon={MoreVertical} label="Options" />}
        />
        <SelectorTile title="Archive" ariaCurrent="page" />
      </div>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
