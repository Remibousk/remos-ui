import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";

import {
  Field,
  FieldControl,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

describe("Label & Field", () => {
  it("renders standalone Label with required indicator, disabled state, and ref forwarding", () => {
    const ref = createRef<HTMLLabelElement>();
    render(
      <div>
        <Label ref={ref} htmlFor="email-field" required disabled>
          Email
        </Label>
        <input id="email-field" disabled />
      </div>,
    );

    const label = screen.getByText("Email").closest("label");
    expect(ref.current).toBe(label);
    expect(label).toHaveAttribute("for", "email-field");
    expect(label).toHaveAttribute("data-disabled", "");
    expect(label?.textContent).toContain("*");
  });

  it("wires id, htmlFor, aria-invalid, and aria-describedby automatically for Remos controls", () => {
    const fieldRef = createRef<HTMLDivElement>();
    render(
      <Field
        ref={fieldRef}
        label="Milestone title"
        hint="Visible in timeline and list views."
        error="Title is required."
        required
      >
        <Input />
      </Field>,
    );

    expect(fieldRef.current).toHaveAttribute("data-slot", "field");
    expect(fieldRef.current).toHaveAttribute("data-invalid", "");

    const input = screen.getByLabelText(/Milestone title/);
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toBeRequired();

    const describedBy = input.getAttribute("aria-describedby") ?? "";
    const hintEl = screen.getByText("Visible in timeline and list views.");
    const errorEl = screen.getByRole("alert");
    expect(errorEl).toHaveTextContent("Title is required.");
    expect(describedBy).toContain(hintEl.id);
    expect(describedBy).toContain(errorEl.id);
  });

  it("supports explicit FieldControl slot composition and render-prop children", () => {
    render(
      <div>
        <Field required error="Too short">
          <FieldLabel>Handle</FieldLabel>
          <FieldControl>
            <input type="text" />
          </FieldControl>
          <FieldDescription>Lowercase letters only.</FieldDescription>
          <FieldError />
        </Field>

        <Field label="Bio" hint="Short summary">
          {({ controlProps }) => <textarea {...controlProps} />}
        </Field>
      </div>,
    );

    const handleInput = screen.getByLabelText(/Handle/);
    expect(handleInput).toHaveAttribute("aria-invalid", "true");
    expect(handleInput.getAttribute("aria-describedby")).toBeTruthy();

    const bio = screen.getByLabelText("Bio");
    expect(bio.getAttribute("aria-describedby")).toBe(
      screen.getByText("Short summary").id,
    );
  });

  it("propagates disabled state to nested controls and label", () => {
    render(
      <Field label="Archived notes" disabled>
        <Textarea defaultValue="Locked" />
      </Field>,
    );

    expect(screen.getByLabelText("Archived notes")).toBeDisabled();
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      <form>
        <Field label="Title" hint="Keep it concise" required>
          <Input defaultValue="Launch v1" />
        </Field>
        <Field label="Description" error="Description is too short">
          <Textarea defaultValue="Hi" />
        </Field>
      </form>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
