"use client";

import { useState } from "react";

import { DsSection } from "@/components/showcase/components/ds-section";
import { DsShowcase } from "@/components/showcase/components/ds-showcase";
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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ConfirmDialog,
  type ConfirmDialogTone,
} from "@/components/ui/confirm-dialog";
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
import { Field, FieldControl, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export function DialogPage() {
  const [confirmTone, setConfirmTone] = useState<ConfirmDialogTone | null>(null);
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [lastOutcome, setLastOutcome] = useState<string>("No confirmation yet");

  const handleConfirm = () => {
    setConfirmLoading(true);
    setTimeout(() => {
      setConfirmLoading(false);
      setLastOutcome(`Confirmed (${confirmTone ?? "danger"}) action`);
      setConfirmTone(null);
    }, 600);
  };

  return (
    <div className="space-y-10">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-primary">
          Dialog &amp; Confirm Dialog
        </h1>
        <p className="max-w-xl text-sm leading-relaxed text-secondary">
          Accessible modal dialogs built on{" "}
          <code className="type-xs">@radix-ui/react-dialog</code> and{" "}
          <code className="type-xs">@radix-ui/react-alert-dialog</code> with a
          tokenized <code className="type-xs">bg-scrim</code> backdrop, body
          scroll-lock, focus trapping, Escape layering, and a tone-aware{" "}
          <code className="type-xs">ConfirmDialog</code> recipe.
        </p>
      </div>

      <DsSection
        title="Dialog Sizes"
        description="Choose sm, md, lg, or fullscreen-responsive for rich editors that expand to full viewport on compact screens."
      >
        <DsShowcase title="Interactive Sizes">
          <div className="flex flex-wrap items-center gap-3">
            {(["sm", "md", "lg", "fullscreen-responsive"] as const).map(
              (size) => (
                <Dialog key={size}>
                  <DialogTrigger asChild>
                    <Button variant="secondary" size="sm">
                      Open {size}
                    </Button>
                  </DialogTrigger>
                  <DialogContent size={size}>
                    <DialogHeader>
                      <DialogTitle>
                        {size === "fullscreen-responsive"
                          ? "Milestone Detail"
                          : `Dialog (${size})`}
                      </DialogTitle>
                      <DialogDescription>
                        {size === "fullscreen-responsive"
                          ? "Fills the viewport cleanly on mobile screens and centers as a spacious sheet on desktop."
                          : "Edit fields below with automatic focus trap, scroll lock, and Escape dismissal."}
                      </DialogDescription>
                    </DialogHeader>
                    <DialogBody className="space-y-4">
                      <Field>
                        <FieldLabel>Title</FieldLabel>
                        <FieldControl>
                          <Input defaultValue="Launch Remos UI v1" />
                        </FieldControl>
                      </Field>
                      <Field>
                        <FieldLabel>Notes</FieldLabel>
                        <FieldControl>
                          <Textarea
                            rows={size === "fullscreen-responsive" ? 6 : 3}
                            defaultValue="Verify light and dark themes, keyboard navigation, and mobile viewport scroll behavior."
                          />
                        </FieldControl>
                      </Field>
                    </DialogBody>
                    <DialogFooter>
                      <DialogClose asChild>
                        <Button variant="secondary" size="sm">
                          Cancel
                        </Button>
                      </DialogClose>
                      <DialogClose asChild>
                        <Button size="sm">Save changes</Button>
                      </DialogClose>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              ),
            )}
          </div>
        </DsShowcase>
      </DsSection>

      <DsSection
        title="ConfirmDialog Recipe"
        description="Tone-aware confirmation dialogs matching icon tint and primary/destructive button intent to danger, warning, or info."
      >
        <DsShowcase title="Tones & Async Loading">
          <div className="flex flex-col items-start gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <Button
                variant="destructive"
                size="sm"
                onClick={() => setConfirmTone("danger")}
              >
                Danger confirm
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setConfirmTone("warning")}
              >
                Warning confirm
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setConfirmTone("info")}
              >
                Info confirm
              </Button>
            </div>
            <Badge variant="neutral">{lastOutcome}</Badge>

            <ConfirmDialog
              open={confirmTone !== null}
              onOpenChange={(open) => {
                if (!open) setConfirmTone(null);
              }}
              tone={confirmTone ?? "danger"}
              title={
                confirmTone === "warning"
                  ? "Unsaved timeline changes"
                  : confirmTone === "info"
                    ? "Sync with Google Calendar?"
                    : "Delete milestone permanently?"
              }
              description={
                confirmTone === "warning"
                  ? "Switching branches now will discard 3 local edits that have not been pushed."
                  : confirmTone === "info"
                    ? "Upcoming milestones will be mirrored to your primary calendar automatically."
                    : "This action cannot be undone. All linked subtasks and notes will be removed."
              }
              confirmLabel={
                confirmTone === "warning"
                  ? "Discard changes"
                  : confirmTone === "info"
                    ? "Enable sync"
                    : "Delete milestone"
              }
              loading={confirmLoading}
              onConfirm={handleConfirm}
              onCancel={() => setLastOutcome("Cancelled")}
            />
          </div>
        </DsShowcase>
      </DsSection>

      <DsSection
        title="AlertDialog Primitive"
        description="Lower-level Radix AlertDialog building blocks when you need full structural control."
      >
        <DsShowcase title="Custom AlertDialog">
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" size="sm">
                Reset workspace theme
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Reset all theme overrides?</AlertDialogTitle>
                <AlertDialogDescription>
                  Your custom accent color, neutral palette, font, and radius
                  settings will revert to defaults.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Keep theme</AlertDialogCancel>
                <AlertDialogAction variant="destructive">
                  Reset theme
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </DsShowcase>
      </DsSection>
    </div>
  );
}
