import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { Star } from "lucide-react";
import { describe, expect, it } from "vitest";

import { IconButton } from "@/components/ui/icon-button";

describe("IconButton", () => {
  it("supports aria-label and forwards ref", () => {
    const ref = createRef<HTMLButtonElement>();
    render(
      <IconButton ref={ref} aria-label="Favorite">
        <Star aria-hidden="true" />
      </IconButton>,
    );
    const btn = screen.getByRole("button", { name: "Favorite" });
    expect(btn).toHaveAttribute("type", "button");
    expect(ref.current).toBe(btn);
  });

  it("supports aria-labelledby", () => {
    render(
      <div>
        <span id="star-label">Bookmark item</span>
        <IconButton aria-labelledby="star-label">
          <Star aria-hidden="true" />
        </IconButton>
      </div>,
    );
    expect(
      screen.getByRole("button", { name: "Bookmark item" }),
    ).toBeInTheDocument();
  });

  it("sets aria-pressed when active or pressed is passed", () => {
    const { rerender } = render(
      <IconButton aria-label="Pin" active>
        <Star aria-hidden="true" />
      </IconButton>,
    );
    expect(screen.getByRole("button", { name: "Pin" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    rerender(
      <IconButton aria-label="Pin" pressed={false}>
        <Star aria-hidden="true" />
      </IconButton>,
    );
    expect(screen.getByRole("button", { name: "Pin" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
  });

  it("supports asChild", () => {
    render(
      <IconButton asChild aria-label="Go to favorites">
        <a href="/favorites">
          <Star aria-hidden="true" />
        </a>
      </IconButton>,
    );
    const link = screen.getByRole("link", { name: "Go to favorites" });
    expect(link).not.toHaveAttribute("type");
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      <div>
        <IconButton aria-label="Default">
          <Star aria-hidden="true" />
        </IconButton>
        <IconButton aria-label="Pressed" variant="ghost" pressed>
          <Star aria-hidden="true" />
        </IconButton>
        <IconButton aria-label="Solid" variant="solid">
          <Star aria-hidden="true" />
        </IconButton>
      </div>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
