import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";

import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

describe("Alert", () => {
  it("maps ARIA roles by variant, renders layouts, actions, dismiss, and forwards ref", async () => {
    const user = userEvent.setup();
    const ref = createRef<HTMLDivElement>();
    const onDismiss = vi.fn();

    render(
      <div>
        <Alert ref={ref} variant="info" onDismiss={onDismiss}>
          <AlertTitle>Info title</AlertTitle>
          <AlertDescription>Info body</AlertDescription>
        </Alert>
        <Alert variant="success">
          <AlertTitle>Saved</AlertTitle>
        </Alert>
        <Alert variant="warning" layout="banner">
          <AlertTitle>Warning banner</AlertTitle>
        </Alert>
        <Alert
          variant="danger"
          actions={<Button size="sm">Retry</Button>}
        >
          <AlertTitle>Failed</AlertTitle>
          <AlertDescription>Could not sync.</AlertDescription>
        </Alert>
      </div>,
    );

    const statusAlerts = screen.getAllByRole("status");
    expect(statusAlerts).toHaveLength(2);
    expect(ref.current).toBe(statusAlerts[0]);
    expect(statusAlerts[0]).toHaveAttribute("data-layout", "card");

    const urgentAlerts = screen.getAllByRole("alert");
    expect(urgentAlerts).toHaveLength(2);
    expect(urgentAlerts[0]).toHaveAttribute("data-layout", "banner");
    expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Dismiss alert" }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("supports custom icon and icon={null}", () => {
    const { container } = render(
      <div>
        <Alert variant="info" icon={<span data-testid="custom-icon">!</span>}>
          <AlertTitle>Custom</AlertTitle>
        </Alert>
        <Alert variant="info" icon={null}>
          <AlertTitle>No icon</AlertTitle>
        </Alert>
      </div>,
    );

    expect(screen.getByTestId("custom-icon")).toBeInTheDocument();
    expect(container.querySelectorAll("[data-slot='alert-icon-wrap']")).toHaveLength(1);
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      <div>
        <Alert variant="info">
          <AlertTitle>Heads up</AlertTitle>
          <AlertDescription>Sync is ready.</AlertDescription>
        </Alert>
        <Alert variant="danger" onDismiss={() => {}}>
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>Something failed.</AlertDescription>
        </Alert>
      </div>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
