import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";

import { Slider, type SliderProps } from "@/components/ui/slider";

describe("Slider", () => {
  it("attaches aria-label to the Thumb (not Root), uses tokens, and forwards ref", async () => {
    const user = userEvent.setup();
    const ref = createRef<HTMLSpanElement>();
    const props: SliderProps = {
      "aria-label": "Volume",
      defaultValue: [40],
      min: 0,
      max: 100,
      step: 5,
    };

    render(<Slider ref={ref} {...props} />);
    const thumb = screen.getByRole("slider", { name: "Volume" });
    expect(ref.current).not.toHaveAttribute("aria-label");
    expect(thumb.className).toContain("bg-control-thumb");
    expect(thumb.className).not.toContain("bg-white");

    thumb.focus();
    await user.keyboard("{ArrowRight}");
    expect(thumb).toHaveAttribute("aria-valuenow", "45");
  });

  it("supports aria-labelledby and multi-thumb labels", () => {
    const { unmount } = render(
      <div>
        <span id="brightness-label">Brightness</span>
        <Slider aria-labelledby="brightness-label" defaultValue={[50]} />
      </div>,
    );
    expect(
      screen.getByRole("slider", { name: "Brightness" }),
    ).toBeInTheDocument();
    unmount();

    render(
      <Slider
        aria-label="Range"
        thumbLabels={["Minimum price", "Maximum price"]}
        defaultValue={[20, 80]}
      />,
    );
    expect(
      screen.getByRole("slider", { name: "Minimum price" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("slider", { name: "Maximum price" }),
    ).toBeInTheDocument();
  });

  it("supports vertical orientation", () => {
    render(
      <Slider
        aria-label="Vertical level"
        orientation="vertical"
        defaultValue={[30]}
      />,
    );
    const thumb = screen.getByRole("slider", { name: "Vertical level" });
    expect(thumb).toHaveAttribute("aria-orientation", "vertical");
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      <div>
        <Slider aria-label="Volume" defaultValue={[50]} />
        <Slider
          aria-label="Price"
          thumbLabels={["Min price", "Max price"]}
          defaultValue={[10, 90]}
        />
      </div>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
