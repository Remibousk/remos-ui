import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";

describe("Tabs", () => {
  it("switches tabs with clicks and arrow keys, skipping disabled tabs", async () => {
    const user = userEvent.setup();
    render(
      <Tabs defaultValue="first">
        <TabsList>
          <TabsTrigger value="first">First</TabsTrigger>
          <TabsTrigger value="disabled" disabled>
            Disabled
          </TabsTrigger>
          <TabsTrigger value="second">Second</TabsTrigger>
        </TabsList>
        <TabsContent value="first">First panel</TabsContent>
        <TabsContent value="disabled">Disabled panel</TabsContent>
        <TabsContent value="second">Second panel</TabsContent>
      </Tabs>,
    );

    const firstTab = screen.getByRole("tab", { name: "First" });
    const secondTab = screen.getByRole("tab", { name: "Second" });

    expect(firstTab).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText("First panel")).toBeVisible();

    firstTab.focus();
    await user.keyboard("{ArrowRight}");

    expect(secondTab).toHaveFocus();
    expect(secondTab).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText("Second panel")).toBeVisible();

    await user.click(firstTab);
    expect(firstTab).toHaveAttribute("aria-selected", "true");
  });

  it("propagates variant and size from Tabs and allows overrides on TabsList", () => {
    const rootRef = createRef<HTMLDivElement>();
    const listRef = createRef<HTMLDivElement>();
    const triggerRef = createRef<HTMLButtonElement>();
    const contentRef = createRef<HTMLDivElement>();

    render(
      <Tabs ref={rootRef} defaultValue="a" variant="pill" size="sm">
        <TabsList ref={listRef}>
          <TabsTrigger ref={triggerRef} value="a">
            Alpha
          </TabsTrigger>
          <TabsTrigger value="b">Beta</TabsTrigger>
        </TabsList>
        <TabsContent ref={contentRef} value="a">
          Alpha content
        </TabsContent>
      </Tabs>,
    );

    expect(rootRef.current).toHaveAttribute("data-variant", "pill");
    expect(listRef.current).toHaveAttribute("data-variant", "pill");
    expect(triggerRef.current).toHaveAttribute("data-variant", "pill");
    expect(triggerRef.current).toHaveAttribute("data-size", "sm");
    expect(contentRef.current).toBeInTheDocument();
  });

  it("allows TabsList to override variant independently", () => {
    render(
      <Tabs defaultValue="a">
        <TabsList variant="pill" size="sm">
          <TabsTrigger value="a">Pill tab</TabsTrigger>
        </TabsList>
        <TabsContent value="a">Content</TabsContent>
      </Tabs>,
    );

    const trigger = screen.getByRole("tab", { name: "Pill tab" });
    expect(trigger).toHaveAttribute("data-variant", "pill");
    expect(trigger).toHaveAttribute("data-size", "sm");
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      <Tabs defaultValue="overview">
        <TabsList aria-label="Milestone sections">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
        </TabsList>
        <TabsContent value="overview">Overview body</TabsContent>
        <TabsContent value="activity">Activity body</TabsContent>
      </Tabs>,
    );

    expect(await axe(container)).toHaveNoViolations();
  });
});
