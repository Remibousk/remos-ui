import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";

import { Button } from "@/components/ui/button";

describe("Button", () => {
  it("defaults to type='button' and forwards refs", () => {
    const ref = createRef<HTMLButtonElement>();
    render(<Button ref={ref}>Save</Button>);
    const button = screen.getByRole("button", { name: "Save" });
    expect(button).toHaveAttribute("type", "button");
    expect(ref.current).toBe(button);
  });

  it("renders all variants with focus-visible rings (including ghost and unset)", () => {
    const variants = [
      "default",
      "secondary",
      "tertiary",
      "outline",
      "ghost",
      "destructive",
      "link",
      "launcher",
      "unset",
    ] as const;

    for (const variant of variants) {
      const { unmount } = render(<Button variant={variant}>{variant}</Button>);
      const button = screen.getByRole("button", { name: variant });
      expect(button.className).toContain("focus-visible:ring-2");
      expect(button.className).toContain("focus-visible:ring-focus");
      expect(button.className).not.toContain("button-primary-");
      expect(button.className).not.toContain("bg-subtle");
      unmount();
    }
  });

  it("renders all sizes", () => {
    const sizes = ["default", "sm", "lg", "icon", "unset"] as const;
    for (const size of sizes) {
      const { unmount } = render(
        <Button size={size} aria-label={size}>
          {size === "icon" ? "+" : size}
        </Button>,
      );
      expect(screen.getByRole("button", { name: size })).toBeInTheDocument();
      unmount();
    }
  });

  it("handles loading state with aria-busy, disabled, and decorative spinner", () => {
    render(<Button loading>Submitting</Button>);
    const button = screen.getByRole("button", { name: "Submitting" });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(button.querySelector("[data-slot='spinner']")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  it("omits type attribute when rendered via asChild", () => {
    render(
      <Button asChild>
        <a href="/docs">Docs</a>
      </Button>,
    );
    const link = screen.getByRole("link", { name: "Docs" });
    expect(link).not.toHaveAttribute("type");
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      <div>
        <Button>Default</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="destructive">Delete</Button>
        <Button variant="ghost">Ghost</Button>
        <Button loading>Loading</Button>
      </div>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
