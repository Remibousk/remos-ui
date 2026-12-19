import { createRef } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

describe("Dialog", () => {
  it("opens from trigger, renders tokenized scrim overlay, manages focus, and closes via Escape", async () => {
    const user = userEvent.setup();
    const contentRef = createRef<HTMLDivElement>();

    render(
      <Dialog>
        <DialogTrigger asChild>
          <button type="button">Open dialog</button>
        </DialogTrigger>
        <DialogContent ref={contentRef} size="lg">
          <DialogHeader>
            <DialogTitle>Edit milestone</DialogTitle>
            <DialogDescription>Update the milestone details below.</DialogDescription>
          </DialogHeader>
          <DialogBody>
            <input aria-label="Milestone title" defaultValue="Launch v1" />
          </DialogBody>
          <DialogFooter>
            <DialogClose asChild>
              <button type="button">Done</button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>,
    );

    const trigger = screen.getByRole("button", { name: "Open dialog" });
    await user.click(trigger);

    const dialog = await screen.findByRole("dialog", { name: "Edit milestone" });
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveAttribute("data-size", "lg");
    expect(contentRef.current).toBe(dialog);

    const overlay = document.querySelector("[data-slot='dialog-overlay']");
    expect(overlay?.className).toContain("bg-scrim");

    expect(dialog.contains(document.activeElement)).toBe(true);

    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
    expect(trigger).toHaveFocus();
  });

  it("supports fullscreen-responsive size, close button toggle, and close button click", async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <Dialog defaultOpen>
        <DialogContent size="fullscreen-responsive" closeLabel="Dismiss editor">
          <DialogHeader>
            <DialogTitle>Full screen editor</DialogTitle>
            <DialogDescription>Responsive layout test.</DialogDescription>
          </DialogHeader>
          <DialogBody>Body content</DialogBody>
        </DialogContent>
      </Dialog>,
    );

    const dialog = await screen.findByRole("dialog");
    expect(dialog).toHaveAttribute("data-size", "fullscreen-responsive");
    expect(dialog.className).toContain("h-dvh");
    expect(dialog.className).toContain("sm:max-w-4xl");

    const closeBtn = screen.getByRole("button", { name: "Dismiss editor" });
    await user.click(closeBtn);
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    rerender(
      <Dialog open>
        <DialogContent showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>No close button</DialogTitle>
            <DialogDescription>Hidden close button.</DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>,
    );

    expect(
      screen.queryByRole("button", { name: /close/i }),
    ).not.toBeInTheDocument();
  });

  it("has no accessibility violations when open", async () => {
    const { baseElement } = render(
      <Dialog defaultOpen>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Accessible dialog</DialogTitle>
            <DialogDescription>Dialog accessibility check.</DialogDescription>
          </DialogHeader>
          <DialogBody>Some content</DialogBody>
        </DialogContent>
      </Dialog>,
    );

    await screen.findByRole("dialog");
    expect(
      await axe(baseElement, {
        rules: {
          region: { enabled: false },
        },
      }),
    ).toHaveNoViolations();
  });
});

describe("AlertDialog", () => {
  it("opens, forwards ref, and closes on cancel/action", async () => {
    const user = userEvent.setup();
    const contentRef = createRef<HTMLDivElement>();
    const onAction = vi.fn();

    render(
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <button type="button">Reset</button>
        </AlertDialogTrigger>
        <AlertDialogContent ref={contentRef}>
          <AlertDialogHeader>
            <AlertDialogTitle>Reset preferences?</AlertDialogTitle>
            <AlertDialogDescription>
              This resets all saved workspace preferences.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={onAction}>
              Reset now
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>,
    );

    await user.click(screen.getByRole("button", { name: "Reset" }));
    const alertDialog = await screen.findByRole("alertdialog", {
      name: "Reset preferences?",
    });
    expect(contentRef.current).toBe(alertDialog);

    await user.click(screen.getByRole("button", { name: "Reset now" }));
    expect(onAction).toHaveBeenCalledTimes(1);
    await waitFor(() => {
      expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    });
  });

  it("has no accessibility violations when open", async () => {
    const { baseElement } = render(
      <AlertDialog defaultOpen>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm reset</AlertDialogTitle>
            <AlertDialogDescription>Are you sure?</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction>Continue</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>,
    );

    await screen.findByRole("alertdialog");
    expect(
      await axe(baseElement, {
        rules: {
          region: { enabled: false },
        },
      }),
    ).toHaveNoViolations();
  });
});

describe("ConfirmDialog", () => {
  it("maps danger, warning, and info tones to matching icon tints and button intents", () => {
    const { rerender } = render(
      <ConfirmDialog
        open
        tone="danger"
        title="Delete item"
        description="Cannot be undone."
        confirmLabel="Delete"
      />,
    );

    let iconWrap = document.querySelector("[data-slot='confirm-dialog-icon']");
    let confirmBtn = screen.getByRole("button", { name: "Delete" });
    expect(iconWrap?.className).toContain("bg-danger-bg");
    expect(iconWrap?.className).toContain("text-danger-solid");
    expect(confirmBtn.className).toContain("bg-danger-solid");

    rerender(
      <ConfirmDialog
        open
        tone="warning"
        title="Discard edits"
        description="Unsaved edits will be lost."
        confirmLabel="Discard"
      />,
    );

    iconWrap = document.querySelector("[data-slot='confirm-dialog-icon']");
    confirmBtn = screen.getByRole("button", { name: "Discard" });
    expect(iconWrap?.className).toContain("bg-warning-bg");
    expect(iconWrap?.className).toContain("text-warning-solid");
    expect(iconWrap?.className).not.toContain("danger");
    expect(confirmBtn.className).toContain("bg-btn-primary");
    expect(confirmBtn.className).not.toContain("bg-btn-ghost");

    rerender(
      <ConfirmDialog
        open
        tone="info"
        title="Enable sync"
        confirmLabel="Enable"
      />,
    );

    iconWrap = document.querySelector("[data-slot='confirm-dialog-icon']");
    confirmBtn = screen.getByRole("button", { name: "Enable" });
    expect(iconWrap?.className).toContain("bg-blue-2");
    expect(iconWrap?.className).toContain("text-blue-10");
    expect(confirmBtn.className).toContain("bg-btn-primary");
  });

  it("supports confirmVariant override, callbacks, ref forwarding, and loading state", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    const onOpenChange = vi.fn();
    const contentRef = createRef<HTMLDivElement>();

    const { rerender } = render(
      <ConfirmDialog
        ref={contentRef}
        open
        onOpenChange={onOpenChange}
        tone="warning"
        confirmVariant="destructive"
        title="Force overwrite"
        description="Overwrite remote branch."
        confirmLabel="Overwrite"
        cancelLabel="Back"
        onConfirm={onConfirm}
        onCancel={onCancel}
      />,
    );

    expect(contentRef.current).toBe(screen.getByRole("alertdialog"));
    const overwriteBtn = screen.getByRole("button", { name: "Overwrite" });
    expect(overwriteBtn.className).toContain("bg-danger-solid");

    await user.click(screen.getByRole("button", { name: "Back" }));
    expect(onCancel).toHaveBeenCalledTimes(1);

    await user.click(overwriteBtn);
    expect(onConfirm).toHaveBeenCalledTimes(1);

    rerender(
      <ConfirmDialog
        open
        onOpenChange={onOpenChange}
        loading
        title="Deleting..."
        description="Please wait."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        onConfirm={onConfirm}
      />,
    );

    const loadingConfirm = screen.getByRole("button", { name: "Delete" });
    const loadingCancel = screen.getByRole("button", { name: "Cancel" });
    expect(loadingConfirm).toBeDisabled();
    expect(loadingConfirm).toHaveAttribute("aria-busy", "true");
    expect(loadingCancel).toBeDisabled();
    expect(loadingConfirm.querySelector("[data-slot='spinner']")).toBeInTheDocument();

    onOpenChange.mockClear();
    await user.keyboard("{Escape}");
    expect(onOpenChange).not.toHaveBeenCalledWith(false);
  });

  it("has no accessibility violations", async () => {
    const { baseElement } = render(
      <ConfirmDialog
        open
        tone="danger"
        title="Delete project"
        description="All files will be removed permanently."
        confirmLabel="Delete"
      />,
    );

    await screen.findByRole("alertdialog");
    expect(
      await axe(baseElement, {
        rules: {
          region: { enabled: false },
        },
      }),
    ).toHaveNoViolations();
  });
});
