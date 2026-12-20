"use client";

import { useState } from "react";

import { DsSection } from "@/components/showcase/components/ds-section";
import { DsShowcase } from "@/components/showcase/components/ds-showcase";
import { Badge } from "@/components/ui/badge";
import {
  ColorSwatchPicker,
  REMOS_CATEGORY_SWATCHES,
  type ColorSwatchOption,
} from "@/components/ui/color-swatch-picker";
import {
  Field,
  FieldControl,
  FieldDescription,
  FieldLabel,
} from "@/components/ui/field";

const STATUS_SWATCHES: readonly ColorSwatchOption[] = [
  {
    value: "accent",
    label: "Accent",
    swatchColor: "var(--accent-solid)",
    previewClassName: "bg-accent-solid",
  },
  {
    value: "success",
    label: "Success",
    swatchColor: "var(--success-solid)",
    previewClassName: "bg-success-solid",
  },
  {
    value: "warning",
    label: "Warning",
    swatchColor: "var(--warning-solid)",
    previewClassName: "bg-warning-solid",
  },
  {
    value: "danger",
    label: "Danger",
    swatchColor: "var(--danger-solid)",
    previewClassName: "bg-danger-solid",
  },
];

export function ColorSwatchPickerPage() {
  const [categoryColor, setCategoryColor] = useState("purple");
  const [compactColor, setCompactColor] = useState("sky");
  const [statusColor, setStatusColor] = useState("success");

  return (
    <div className="space-y-10">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-primary">
          Color Swatch Picker
        </h1>
        <p className="max-w-xl text-sm leading-relaxed text-secondary">
          Accessible palette picker built on{" "}
          <code className="type-xs">Popover</code> and a roving-focus{" "}
          <code className="type-xs">listbox</code>. Ships with{" "}
          <code className="type-xs">REMOS_CATEGORY_SWATCHES</code> for
          theme-adaptive 7-hue category colors and accepts any custom swatch
          array.
        </p>
      </div>

      <DsSection
        title="Category Palette"
        description="Uses Remos UI's 7 theme-adaptive category tokens with keyboard arrow navigation and tokenized high-contrast selection indicators."
      >
        <DsShowcase title="Field & Compact Swatch Variants">
          <div className="flex flex-wrap items-end gap-6">
            <div className="w-60">
              <Field>
                <FieldLabel>Event color</FieldLabel>
                <FieldControl>
                  <ColorSwatchPicker
                    options={REMOS_CATEGORY_SWATCHES}
                    value={categoryColor}
                    onValueChange={setCategoryColor}
                  />
                </FieldControl>
                <FieldDescription>
                  Selected token:{" "}
                  <code className="type-xs">--category-{categoryColor}</code>
                </FieldDescription>
              </Field>
            </div>

            <div className="space-y-1.5">
              <span className="block type-xs font-medium text-secondary">
                Compact trigger
              </span>
              <div className="flex items-center gap-3">
                <ColorSwatchPicker
                  variant="swatch"
                  value={compactColor}
                  onValueChange={setCompactColor}
                />
                <Badge variant="neutral" className="capitalize">
                  {compactColor}
                </Badge>
              </div>
            </div>
          </div>
        </DsShowcase>
      </DsSection>

      <DsSection
        title="Custom Palettes"
        description="Pass any array of ColorSwatchOption entries to adapt the picker to statuses, labels, or brand palettes."
      >
        <DsShowcase title="Semantic Status Palette">
          <div className="flex flex-wrap items-center gap-4">
            <div className="w-full max-w-56">
              <ColorSwatchPicker
                options={STATUS_SWATCHES}
                value={statusColor}
                onValueChange={setStatusColor}
                listboxLabel="Choose status color"
              />
            </div>
            <Badge variant="neutral" className="capitalize">
              {statusColor}
            </Badge>
          </div>
        </DsShowcase>
      </DsSection>
    </div>
  );
}
