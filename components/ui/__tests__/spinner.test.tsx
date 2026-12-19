import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";

import { Spinner } from "@/components/ui/spinner";

describe("Spinner", () => {
  it("supports xs/sm/md/lg sizes, reduced-motion, and ref forwarding", () => {
    const ref = createRef<SVGSVGElement>();
    const { rerender } = render(<Spinner ref={ref} size="xs" />);

    const spinner = screen.getByRole("status", { name: "Loading" });
    expect(ref.current).toBe(spinner);
    expect(spinner).toHaveClass("size-3", "motion-reduce:animate-none");

    rerender(<Spinner size="sm" aria-label="Syncing" />);
    expect(screen.getByRole("status", { name: "Syncing" })).toHaveClass(
      "size-3.5",
    );

    rerender(<Spinner size="md" />);
    expect(screen.getByRole("status", { name: "Loading" })).toHaveClass("size-4");

    rerender(<Spinner size="lg" />);
    expect(screen.getByRole("status", { name: "Loading" })).toHaveClass("size-6");
  });

  it("omits default role='status' and aria-label when decorative (aria-hidden='true')", () => {
    const { container } = render(<Spinner aria-hidden="true" />);
    const svg = container.querySelector("[data-slot='spinner']");
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg).not.toHaveAttribute("role");
    expect(svg).not.toHaveAttribute("aria-label");
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      <div>
        <Spinner />
        <span>
          <Spinner aria-hidden="true" size="sm" /> Saving…
        </span>
      </div>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
