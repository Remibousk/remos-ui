"use client";

import { Filter, Sparkles } from "lucide-react";
import { useState } from "react";

import { DsSection } from "@/components/showcase/components/ds-section";
import { DsShowcase } from "@/components/showcase/components/ds-showcase";
import { Badge } from "@/components/ui/badge";
import { Chip } from "@/components/ui/chip";
import { CATEGORY_COLOR_IDS } from "@/lib/theme/base-scales";

const INITIAL_FILTERS = [
  { id: "work", label: "Work", swatch: "purple" as const },
  { id: "health", label: "Health", swatch: "green" as const },
  { id: "travel", label: "Travel", swatch: "sky" as const },
  { id: "urgent", label: "Urgent", swatch: "red" as const },
];

export function BadgeChipPage() {
  const [selectedIds, setSelectedIds] = useState<string[]>(["work", "travel"]);
  const [removable, setRemovable] = useState([
    { id: "q1", label: "Q1 Goals", swatch: "blue" as const },
    { id: "design", label: "Design System", swatch: "orange" as const },
    { id: "launch", label: "Launch", swatch: "yellow" as const },
  ]);

  const toggleFilter = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  return (
    <div className="space-y-10">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-primary">
          Badge &amp; Chip
        </h1>
        <p className="max-w-xl text-sm leading-relaxed text-secondary">
          Static status &amp; category <code className="type-xs">Badge</code>{" "}
          pills paired with interactive toggleable and dismissible{" "}
          <code className="type-xs">Chip</code> controls.
        </p>
      </div>

      <DsSection
        title="Badge"
        description="Static indicators built on Tier-1 alpha scales and the 7-hue category palette."
      >
        <DsShowcase title="Status Variants">
          <Badge variant="neutral">Neutral</Badge>
          <Badge variant="accent">Accent</Badge>
          <Badge variant="info" dot>
            Info
          </Badge>
          <Badge variant="success" dot>
            Completed
          </Badge>
          <Badge variant="warning" dot>
            At Risk
          </Badge>
          <Badge variant="danger" dot>
            Overdue
          </Badge>
          <Badge variant="outline">Outline</Badge>
        </DsShowcase>

        <DsShowcase title="Category Tones & Sizes">
          <div className="flex flex-wrap items-center gap-2">
            {CATEGORY_COLOR_IDS.map((hue) => (
              <Badge key={hue} category={hue} dot>
                {hue}
              </Badge>
            ))}
          </div>
          <div className="flex w-full flex-wrap items-center gap-2 pt-2">
            <Badge size="sm" variant="accent">
              Small 12
            </Badge>
            <Badge size="md" variant="accent">
              Medium 48
            </Badge>
          </div>
        </DsShowcase>
      </DsSection>

      <DsSection
        title="Chip"
        description="Interactive filter and property chips with aria-pressed toggle semantics and valid sibling remove buttons."
      >
        <DsShowcase title="Toggleable Filter Chips">
          {INITIAL_FILTERS.map((item) => (
            <Chip
              key={item.id}
              swatch={item.swatch}
              selected={selectedIds.includes(item.id)}
              onSelectedChange={() => toggleFilter(item.id)}
            >
              {item.label}
            </Chip>
          ))}
          <Chip leading={<Filter />} defaultSelected>
            Active only
          </Chip>
          <Chip leading={<Sparkles />} disabled>
            Disabled
          </Chip>
        </DsShowcase>

        <DsShowcase title="Dismissible Property Chips">
          {removable.length > 0 ? (
            removable.map((item) => (
              <Chip
                key={item.id}
                swatch={item.swatch}
                selected
                onRemove={() =>
                  setRemovable((prev) => prev.filter((x) => x.id !== item.id))
                }
              >
                {item.label}
              </Chip>
            ))
          ) : (
            <Chip
              size="sm"
              onClick={() =>
                setRemovable([
                  { id: "q1", label: "Q1 Goals", swatch: "blue" },
                  { id: "design", label: "Design System", swatch: "orange" },
                  { id: "launch", label: "Launch", swatch: "yellow" },
                ])
              }
            >
              Reset chips
            </Chip>
          )}
        </DsShowcase>
      </DsSection>
    </div>
  );
}
