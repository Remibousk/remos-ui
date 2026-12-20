import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";

import { Switch, type SwitchProps } from "@/components/ui/switch";

describe("Switch", () => {
  it("toggles via click and keyboard, exports SwitchProps, and forwards ref", async () => {
    const user = userEvent.setup();
    const ref = createRef<HTMLButtonElement>();
    const props: SwitchProps = { size: "sm", "aria-label": "Notifications" };

    render(<Switch ref={ref} {...props} />);
    const toggle = screen.getByRole("switch", { name: "Notifications" });
    expect(ref.current).toBe(toggle);
    expect(toggle).toHaveAttribute("aria-checked", "false");
    expect(toggle).toHaveAttribute("data-size", "sm");

    const thumb = toggle.querySelector("[data-slot='switch-thumb']");
    expect(thumb?.className).toContain("bg-control-thumb");
    expect(thumb?.className).not.toContain("bg-white");

    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-checked", "true");

    toggle.focus();
    await user.keyboard(" ");
    expect(toggle).toHaveAttribute("aria-checked", "false");
  });

  it("respects disabled state", async () => {
    const user = userEvent.setup();
    render(<Switch disabled aria-label="Locked" />);
    const toggle = screen.getByRole("switch", { name: "Locked" });
    expect(toggle).toBeDisabled();
    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-checked", "false");
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      <div>
        <Switch aria-label="Default switch" defaultChecked />
        <Switch size="sm" aria-label="Small switch" />
      </div>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
