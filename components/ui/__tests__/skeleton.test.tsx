import { createRef } from "react";
import { render } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";

import { Skeleton, SkeletonText } from "@/components/ui/skeleton";

describe("Skeleton", () => {
  it("renders rect, circle, text variants with aria-hidden, reduced-motion, and ref forwarding", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(
      <div>
        <Skeleton ref={ref} variant="rect" className="h-10 w-32" />
        <Skeleton variant="circle" className="size-10" />
        <Skeleton variant="text" lines={3} />
        <SkeletonText lines={4} gap="md" />
      </div>,
    );

    expect(ref.current).toHaveAttribute("data-slot", "skeleton");
    expect(ref.current).toHaveAttribute("data-variant", "rect");
    expect(ref.current).toHaveAttribute("aria-hidden", "true");
    expect(ref.current?.className).toContain("motion-reduce:animate-none");

    const circle = container.querySelector("[data-variant='circle']");
    expect(circle?.className).toContain("rounded-full");

    const group = container.querySelector("[data-slot='skeleton-group']");
    expect(group?.querySelectorAll("[data-slot='skeleton']")).toHaveLength(3);

    const textBlock = container.querySelector("[data-slot='skeleton-text']");
    expect(textBlock?.querySelectorAll("[data-slot='skeleton']")).toHaveLength(4);
    expect(textBlock).toHaveAttribute("aria-hidden", "true");
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      <div role="status" aria-busy="true" aria-label="Loading profile">
        <Skeleton variant="circle" className="size-12" />
        <SkeletonText lines={3} />
      </div>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
