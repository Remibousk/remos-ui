"use client";

import { ChevronRight } from "lucide-react";
import { useState } from "react";

import { DsSection } from "@/components/showcase/components/ds-section";
import { DsShowcase } from "@/components/showcase/components/ds-showcase";
import { Badge } from "@/components/ui/badge";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

const SAMPLE_ITEMS = [
  "Design two-tier scrim tokens",
  "Implement Dialog & ConfirmDialog",
  "Verify keyboard navigation and axe checks",
];

export function CollapsiblePage() {
  const [open, setOpen] = useState(true);

  return (
    <div className="space-y-10">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-primary">
          Collapsible
        </h1>
        <p className="max-w-xl text-sm leading-relaxed text-secondary">
          Accessible expand/collapse disclosure primitive built on{" "}
          <code className="type-xs">@radix-ui/react-collapsible</code> with
          motion-safe height transitions for list groups, subtask drawers, and
          completed lanes.
        </p>
      </div>

      <DsSection
        title="Controlled Disclosure"
        description="Compose any trigger row with CollapsibleTrigger and animate body height smoothly."
      >
        <DsShowcase title="Collapsible Section">
          <Collapsible
            open={open}
            onOpenChange={setOpen}
            className="w-full max-w-md rounded-window border border-subtle bg-window"
          >
            <CollapsibleTrigger asChild>
              <button
                type="button"
                className="flex w-full items-center justify-between gap-2 rounded-window px-4 py-3 text-left text-sm font-medium text-primary transition-colors hover:bg-gray-a2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
              >
                <span className="flex items-center gap-2">
                  <ChevronRight
                    aria-hidden="true"
                    className={`size-4 text-secondary transition-transform motion-reduce:transition-none ${
                      open ? "rotate-90" : ""
                    }`}
                  />
                  Completed subtasks
                </span>
                <Badge variant="neutral" size="sm">
                  {SAMPLE_ITEMS.length}
                </Badge>
              </button>
            </CollapsibleTrigger>

            <CollapsibleContent>
              <ul className="space-y-1.5 border-t border-subtle px-4 py-3 text-sm text-secondary">
                {SAMPLE_ITEMS.map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className="size-1.5 rounded-full bg-success-solid"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </CollapsibleContent>
          </Collapsible>
        </DsShowcase>
      </DsSection>
    </div>
  );
}
