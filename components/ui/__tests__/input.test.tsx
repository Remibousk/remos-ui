import { createRef, useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";

import { Input } from "@/components/ui/input";
import { SearchInput } from "@/components/ui/search-input";
import { Textarea } from "@/components/ui/textarea";

describe("Input, Textarea, and SearchInput", () => {
  it("renders Input sizes, invalid state, leading/trailing slots, and forwards ref", () => {
    const ref = createRef<HTMLInputElement>();
    render(
      <Input
        ref={ref}
        size="lg"
        invalid
        aria-label="Email"
        leading={<span data-testid="lead">@</span>}
        trailing={<span data-testid="trail">⌘K</span>}
      />,
    );

    const input = screen.getByRole("textbox", { name: "Email" });
    expect(ref.current).toBe(input);
    expect(input).toHaveAttribute("data-size", "lg");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAttribute("data-invalid", "");
    expect(screen.getByTestId("lead")).toBeInTheDocument();
    expect(screen.getByTestId("trail")).toBeInTheDocument();
  });

  it("renders Textarea sizes, invalid state, forwards ref, and auto-resizes", async () => {
    const user = userEvent.setup();
    const ref = createRef<HTMLTextAreaElement>();
    render(
      <Textarea
        ref={ref}
        size="sm"
        autoResize
        aria-label="Notes"
        defaultValue="Line 1"
      />,
    );

    const textarea = screen.getByRole("textbox", { name: "Notes" });
    expect(ref.current).toBe(textarea);
    expect(textarea).toHaveAttribute("data-size", "sm");
    expect(textarea).toHaveAttribute("data-auto-resize", "");
    expect(textarea.className).toContain("resize-none");

    Object.defineProperty(textarea, "scrollHeight", {
      configurable: true,
      value: 140,
    });
    await user.type(textarea, "\nLine 2");
    expect(textarea.style.height).toBe("140px");
  });

  it("supports uncontrolled SearchInput typing and clear button with focus return", async () => {
    const user = userEvent.setup();
    const onClear = vi.fn();
    const ref = createRef<HTMLInputElement>();

    render(
      <SearchInput
        ref={ref}
        aria-label="Search milestones"
        onClear={onClear}
      />,
    );

    const input = screen.getByRole("searchbox", { name: "Search milestones" });
    expect(ref.current).toBe(input);
    expect(screen.queryByRole("button", { name: "Clear search" })).not.toBeInTheDocument();

    await user.type(input, "roadmap");
    expect(input).toHaveValue("roadmap");

    const clearBtn = screen.getByRole("button", { name: "Clear search" });
    await user.click(clearBtn);

    expect(input).toHaveValue("");
    expect(onClear).toHaveBeenCalledTimes(1);
    expect(input).toHaveFocus();
    expect(screen.queryByRole("button", { name: "Clear search" })).not.toBeInTheDocument();
  });

  it("supports controlled SearchInput with custom clearLabel", async () => {
    const user = userEvent.setup();
    const onClear = vi.fn();

    function ControlledSearch() {
      const [q, setQ] = useState("launch");
      return (
        <SearchInput
          aria-label="Filter items"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onClear={onClear}
          clearLabel="Reset filter"
        />
      );
    }

    render(<ControlledSearch />);
    const input = screen.getByRole("searchbox", { name: "Filter items" });
    expect(input).toHaveValue("launch");

    await user.click(screen.getByRole("button", { name: "Reset filter" }));
    expect(input).toHaveValue("");
    expect(onClear).toHaveBeenCalledTimes(1);
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      <div>
        <Input aria-label="Name" placeholder="Your name" />
        <Input aria-label="Invalid email" invalid defaultValue="bad" />
        <Textarea aria-label="Bio" placeholder="Tell us about yourself" />
        <SearchInput aria-label="Search" defaultValue="query" />
      </div>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
