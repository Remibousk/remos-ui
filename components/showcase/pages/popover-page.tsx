"use client";

import { SlidersHorizontal, X } from "lucide-react";
import { useState } from "react";

import { DsSection } from "@/components/showcase/components/ds-section";
import { DsShowcase } from "@/components/showcase/components/ds-showcase";
import { Button } from "@/components/ui/button";
import { Field, FieldControl, FieldLabel } from "@/components/ui/field";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";

export function PopoverPage() {
  const [showCompleted, setShowCompleted] = useState(true);
  const [compactRows, setCompactRows] = useState(false);

  return (
    <div className="space-y-10">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-primary">
          Popover
        </h1>
        <p className="max-w-xl text-sm leading-relaxed text-secondary">
          Portal-rendered, collision-aware floating panels built on{" "}
          <code className="type-xs">@radix-ui/react-popover</code> with{" "}
          <code className="type-xs">elevation-2</code> and{" "}
          <code className="type-xs">border-subtle</code> so rich controls never
          clip inside scrollable sidebars or modals.
        </p>
      </div>

      <DsSection
        title="Interactive Popover"
        description="Ideal for filter drawers, inline property pickers, and compact settings panels."
      >
        <DsShowcase title="View Options Popover">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="secondary" size="sm">
                <SlidersHorizontal aria-hidden="true" className="size-3.5" />
                Display options
              </Button>
            </PopoverTrigger>
            <PopoverContent align="start" className="w-80 space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="type-sm font-semibold text-primary">
                    Timeline display
                  </p>
                  <p className="type-xs text-secondary">
                    Adjust how milestones render in the current view.
                  </p>
                </div>
                <PopoverClose asChild>
                  <IconButton
                    variant="ghost"
                    size="sm"
                    aria-label="Close popover"
                  >
                    <X aria-hidden="true" />
                  </IconButton>
                </PopoverClose>
              </div>

              <div className="space-y-3">
                <label className="flex items-center justify-between gap-3 text-sm text-primary">
                  <span>Show completed items</span>
                  <Switch
                    checked={showCompleted}
                    onCheckedChange={setShowCompleted}
                    aria-label="Show completed items"
                  />
                </label>
                <label className="flex items-center justify-between gap-3 text-sm text-primary">
                  <span>Compact lane density</span>
                  <Switch
                    checked={compactRows}
                    onCheckedChange={setCompactRows}
                    aria-label="Compact lane density"
                  />
                </label>
              </div>
            </PopoverContent>
          </Popover>
        </DsShowcase>

        <DsShowcase title="Placement & Form Controls">
          <div className="flex flex-wrap items-center gap-3">
            {(["top", "right", "bottom", "left"] as const).map((side) => (
              <Popover key={side}>
                <PopoverTrigger asChild>
                  <Button variant="outline" size="sm">
                    Side: {side}
                  </Button>
                </PopoverTrigger>
                <PopoverContent side={side} className="w-64 space-y-3">
                  <Field>
                    <FieldLabel>Quick rename</FieldLabel>
                    <FieldControl>
                      <Input size="sm" defaultValue="Q3 Roadmap" />
                    </FieldControl>
                  </Field>
                  <div className="flex justify-end gap-2">
                    <PopoverClose asChild>
                      <Button variant="ghost" size="sm">
                        Done
                      </Button>
                    </PopoverClose>
                  </div>
                </PopoverContent>
              </Popover>
            ))}
          </div>
        </DsShowcase>
      </DsSection>
    </div>
  );
}
