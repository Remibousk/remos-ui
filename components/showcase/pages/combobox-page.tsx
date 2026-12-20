"use client";

import { Flag, Layers, Milestone, Sparkles, Tag } from "lucide-react";
import { useState } from "react";

import { DsSection } from "@/components/showcase/components/ds-section";
import { DsShowcase } from "@/components/showcase/components/ds-showcase";
import { Badge } from "@/components/ui/badge";
import { Combobox, type ComboboxOption } from "@/components/ui/combobox";
import {
  Field,
  FieldControl,
  FieldDescription,
  FieldLabel,
} from "@/components/ui/field";

const MILESTONE_OPTIONS: readonly ComboboxOption[] = [
  {
    value: "design-tokens",
    label: "Harden CSS tokens",
    description: "Phase 1A · Foundation",
    swatch: "purple",
    badge: (
      <Badge variant="success" size="sm">
        Done
      </Badge>
    ),
  },
  {
    value: "tier-1",
    label: "Tier 1 form primitives",
    description: "Phase 2A · Inputs, Field, Select",
    swatch: "blue",
    badge: (
      <Badge variant="success" size="sm">
        Done
      </Badge>
    ),
  },
  {
    value: "tier-2",
    label: "Tier 2 overlays & tabs",
    description: "Phase 2B · Dialog, Popover, Tabs",
    swatch: "sky",
    badge: (
      <Badge variant="success" size="sm">
        Done
      </Badge>
    ),
  },
  {
    value: "tier-3",
    label: "Tier 3 productivity composites",
    description: "Phase 4A · Calendar, Combobox, AppShell",
    swatch: "orange",
    badge: (
      <Badge variant="accent" size="sm">
        Active
      </Badge>
    ),
  },
  {
    value: "archived-spec",
    label: "Legacy theme bridge (archived)",
    description: "Deprecated — unavailable for new links",
    swatch: "red",
    disabled: true,
  },
];

const LABEL_OPTIONS: readonly ComboboxOption[] = [
  {
    value: "roadmap",
    label: "Roadmap",
    icon: <Milestone />,
    swatch: "purple",
  },
  {
    value: "design-system",
    label: "Design System",
    icon: <Layers />,
    swatch: "blue",
  },
  {
    value: "accessibility",
    label: "Accessibility",
    icon: <Sparkles />,
    swatch: "green",
  },
  {
    value: "priority",
    label: "High Priority",
    icon: <Flag />,
    swatch: "red",
  },
  {
    value: "release",
    label: "Release Notes",
    icon: <Tag />,
    swatch: "yellow",
  },
];

export function ComboboxPage() {
  const [selectedParent, setSelectedParent] = useState<string | undefined>(
    "tier-3",
  );
  const [selectedDeps, setSelectedDeps] = useState<string[]>([
    "design-system",
    "accessibility",
  ]);

  return (
    <div className="space-y-10">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-primary">
          Combobox
        </h1>
        <p className="max-w-xl text-sm leading-relaxed text-secondary">
          Searchable single-select and multi-select option picker composed from{" "}
          <code className="type-xs">Popover</code>,{" "}
          <code className="type-xs">SearchInput</code>, and removable{" "}
          <code className="type-xs">Chip</code> tags with full keyboard
          navigation and ARIA listbox semantics.
        </p>
      </div>

      <DsSection
        title="Single-Select Combobox"
        description="Supports search filtering, color swatches, descriptions, badges, disabled options, and optional clear action."
      >
        <DsShowcase title="Milestone Linker">
          <div className="max-w-md space-y-3">
            <Field>
              <FieldLabel>Parent milestone</FieldLabel>
              <FieldControl>
                <Combobox
                  options={MILESTONE_OPTIONS}
                  value={selectedParent}
                  onValueChange={setSelectedParent}
                  clearable
                  placeholder="Link a milestone…"
                  searchPlaceholder="Search milestones…"
                  emptyMessage="No milestones match your query."
                />
              </FieldControl>
              <FieldDescription>
                Use Arrow keys, Home/End, Enter, and Escape to navigate without
                leaving the keyboard.
              </FieldDescription>
            </Field>
            <Badge variant="neutral">
              Selected: {selectedParent ?? "None"}
            </Badge>
          </div>
        </DsShowcase>
      </DsSection>

      <DsSection
        title="Multi-Select Combobox"
        description="Selected items render as removable Chip tags outside the trigger button, keeping keyboard and screen-reader semantics clean."
      >
        <DsShowcase title="Dependency & Tag Picker">
          <div className="max-w-lg space-y-3">
            <Field>
              <FieldLabel>Labels</FieldLabel>
              <FieldControl>
                <Combobox
                  multiple
                  clearable
                  options={LABEL_OPTIONS}
                  value={selectedDeps}
                  onValueChange={setSelectedDeps}
                  placeholder="Assign labels…"
                  searchPlaceholder="Filter labels…"
                />
              </FieldControl>
            </Field>
            <Badge variant="neutral">
              Count: {selectedDeps.length} selected
            </Badge>
          </div>
        </DsShowcase>
      </DsSection>
    </div>
  );
}
