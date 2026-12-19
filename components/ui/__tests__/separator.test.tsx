import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";

import { Separator } from "@/components/ui/separator";

describe("Separator", () => {
  it("renders horizontal decorative and vertical semantic separators with ref forwarding", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(
      <div>
        <Separator ref={ref} />
        <Separator orientation="vertical" decorative={false} />
      </div>,
    );

    const horizontal = container.querySelector(
      "[data-slot='separator'][data-orientation='horizontal']",
    );
    expect(ref.current).toBe(horizontal);
    expect(horizontal).toHaveAttribute("role", "none");
    expect(horizontal?.className).toContain("bg-[var(--border-subtle)]");

    const vertical = screen.getByRole("separator");
    expect(vertical).toHaveAttribute("aria-orientation", "vertical");
    expect(vertical).toHaveAttribute("data-orientation", "vertical");
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      <div>
        <p>Section A</p>
        <Separator />
        <p>Section B</p>
        <Separator orientation="vertical" decorative={false} />
      </div>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
