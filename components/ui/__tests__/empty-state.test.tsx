import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { Inbox } from "lucide-react";
import { describe, expect, it } from "vitest";

import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

describe("EmptyState", () => {
  it("renders icon, title, description, action, and children slots with ref forwarding", () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <EmptyState
        ref={ref}
        size="lg"
        icon={<Inbox data-testid="empty-icon" />}
        title="No milestones yet"
        description="Add a milestone to begin planning."
        action={<Button size="sm">Create milestone</Button>}
      >
        <Button variant="secondary" size="sm">
          Import
        </Button>
      </EmptyState>,
    );

    expect(ref.current).toHaveAttribute("data-size", "lg");
    expect(screen.getByTestId("empty-icon")).toBeInTheDocument();
    expect(screen.getByText("No milestones yet")).toBeInTheDocument();
    expect(
      screen.getByText("Add a milestone to begin planning."),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Create milestone" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Import" })).toBeInTheDocument();
  });

  it("omits optional icon, description, and action containers when not provided", () => {
    const { container } = render(<EmptyState size="sm" title="Nothing here" />);

    expect(container.querySelector("[data-slot='empty-state']")).toHaveAttribute(
      "data-size",
      "sm",
    );
    expect(
      container.querySelector("[data-slot='empty-state-icon']"),
    ).not.toBeInTheDocument();
    expect(
      container.querySelector("[data-slot='empty-state-description']"),
    ).not.toBeInTheDocument();
    expect(
      container.querySelector("[data-slot='empty-state-actions']"),
    ).not.toBeInTheDocument();
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      <EmptyState
        icon={<Inbox />}
        title="Empty inbox"
        description="You are all caught up."
        action={<Button size="sm">Refresh</Button>}
      />,
    );

    expect(await axe(container)).toHaveNoViolations();
  });
});
