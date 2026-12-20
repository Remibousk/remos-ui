"use client";

import { useState } from "react";

import { DsSection } from "@/components/showcase/components/ds-section";
import { DsShowcase } from "@/components/showcase/components/ds-showcase";
import { Field, FieldControl, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

export function FieldLabelPage() {
  const [title, setTitle] = useState("");
  const titleError = title.trim().length === 0 ? "Milestone title is required." : undefined;

  return (
    <div className="space-y-10">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-primary">
          Field &amp; Label
        </h1>
        <p className="max-w-xl text-sm leading-relaxed text-secondary">
          Accessible form-field orchestration wiring{" "}
          <code className="type-xs">htmlFor</code>,{" "}
          <code className="type-xs">aria-invalid</code>, and{" "}
          <code className="type-xs">aria-describedby</code> automatically across
          Remos controls and arbitrary native inputs via{" "}
          <code className="type-xs">FieldControl</code>.
        </p>
      </div>

      <DsSection
        title="Composed Fields"
        description="Automatic context binding with Input, Select, and Textarea."
      >
        <DsShowcase title="Interactive Validation & Hints">
          <div className="grid w-full max-w-md gap-5">
            <Field
              label="Milestone title"
              hint="Shown on your timeline canvas and list view."
              error={titleError}
              required
            >
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Ship v2.0"
              />
            </Field>

            <Field
              label="Category"
              hint="Color-codes the milestone across views."
            >
              <Select defaultValue="work">
                <SelectTrigger>
                  <SelectValue placeholder="Choose a category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="work">Work</SelectItem>
                  <SelectItem value="personal">Personal</SelectItem>
                  <SelectItem value="health">Health</SelectItem>
                </SelectContent>
              </Select>
            </Field>

            <Field label="Notes" disabled hint="Editing is locked for archived items.">
              <Textarea defaultValue="Archived milestone notes." />
            </Field>
          </div>
        </DsShowcase>

        <DsShowcase
          title="Explicit Composition with FieldControl"
          description="Use FieldLabel, FieldControl, FieldDescription, and FieldError to wire custom or native controls."
        >
          <div className="w-full max-w-md">
            <Field required error="Handle must be at least 3 characters.">
              <FieldLabel>Workspace handle</FieldLabel>
              <FieldControl>
                <input
                  type="text"
                  defaultValue="ab"
                  className="h-9 w-full rounded border border-input bg-input px-3 text-sm text-input focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus aria-[invalid=true]:border-danger-solid"
                />
              </FieldControl>
              <FieldDescription>Lowercase letters and hyphens only.</FieldDescription>
              <FieldError />
            </Field>
          </div>
        </DsShowcase>

        <DsShowcase title="Standalone Label">
          <div className="flex flex-wrap items-center gap-6">
            <Label htmlFor="demo-label-req" required>
              Required label
            </Label>
            <Label htmlFor="demo-label-dis" disabled>
              Disabled label
            </Label>
          </div>
        </DsShowcase>
      </DsSection>
    </div>
  );
}
