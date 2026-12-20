import { createRef, useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";

import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

function MenuHarness({
  contentRef,
}: {
  contentRef?: React.RefObject<HTMLDivElement | null>;
}) {
  const [checked, setChecked] = useState(false);
  const [sort, setSort] = useState("date");

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button type="button">Open actions</button>
      </DropdownMenuTrigger>
      <DropdownMenuContent ref={contentRef}>
        <DropdownMenuLabel>Actions</DropdownMenuLabel>
        <DropdownMenuItem>
          Duplicate
          <DropdownMenuShortcut>⌘D</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuCheckboxItem
          checked={checked}
          onCheckedChange={(value) => setChecked(Boolean(value))}
        >
          Show completed
        </DropdownMenuCheckboxItem>
        <DropdownMenuSeparator />
        <DropdownMenuRadioGroup value={sort} onValueChange={setSort}>
          <DropdownMenuRadioItem value="date">Date</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="name">Name</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive">Delete</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

describe("DropdownMenu", () => {
  it("opens menu, toggles CheckboxItem, selects RadioItem, renders Label/Shortcut/destructive, and forwards ref", async () => {
    const user = userEvent.setup();
    const contentRef = createRef<HTMLDivElement>();
    render(<MenuHarness contentRef={contentRef} />);

    await user.click(screen.getByRole("button", { name: "Open actions" }));
    expect(await screen.findByText("Actions")).toBeInTheDocument();
    expect(screen.getByText("⌘D")).toBeInTheDocument();
    expect(contentRef.current).toBeInTheDocument();

    const deleteItem = screen.getByRole("menuitem", { name: "Delete" });
    expect(deleteItem).toHaveAttribute("data-variant", "destructive");

    const checkbox = screen.getByRole("menuitemcheckbox", {
      name: "Show completed",
    });
    expect(checkbox).toHaveAttribute("aria-checked", "false");
    await user.click(checkbox);

    await user.click(screen.getByRole("button", { name: "Open actions" }));
    expect(
      await screen.findByRole("menuitemcheckbox", { name: "Show completed" }),
    ).toHaveAttribute("aria-checked", "true");

    await user.click(screen.getByRole("menuitemradio", { name: "Name" }));
    await user.click(screen.getByRole("button", { name: "Open actions" }));
    expect(
      await screen.findByRole("menuitemradio", { name: "Name" }),
    ).toHaveAttribute("aria-checked", "true");
  });

  it("has no accessibility violations when open", async () => {
    const user = userEvent.setup();
    const { baseElement } = render(<MenuHarness />);
    await user.click(screen.getByRole("button", { name: "Open actions" }));
    await screen.findByText("Actions");
    expect(
      await axe(baseElement, {
        rules: {
          // Radix portals menu popups directly under <body>, which triggers the
          // page-level landmark `region` rule in isolated component tests.
          region: { enabled: false },
          "aria-hidden-focus": { enabled: true },
        },
      }),
    ).toHaveNoViolations();
  });
});
