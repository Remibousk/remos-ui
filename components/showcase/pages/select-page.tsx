"use client";

import { useState } from "react";

import { DsSection } from "@/components/showcase/components/ds-section";
import { DsShowcase } from "@/components/showcase/components/ds-showcase";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function SelectPage() {
  const [sortBy, setSortBy] = useState("date");

  return (
    <div className="space-y-10">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-primary">Select</h1>
        <p className="max-w-xl text-sm leading-relaxed text-secondary">
          Accessible Radix Select with portal rendering, scroll indicators,
          keyboard typeahead, and trigger heights matched to{" "}
          <code className="type-xs">Input</code>.
        </p>
      </div>

      <DsSection
        title="Grouped Options"
        description="Supports groups, labels, separators, and disabled items."
      >
        <DsShowcase title="Interactive Select">
          <div className="flex w-full max-w-xs flex-col gap-2">
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger aria-label="Sort milestones">
                <SelectValue placeholder="Sort by…" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Chronological</SelectLabel>
                  <SelectItem value="date">Start date</SelectItem>
                  <SelectItem value="due">Due date</SelectItem>
                  <SelectItem value="updated">Recently updated</SelectItem>
                </SelectGroup>
                <SelectSeparator />
                <SelectGroup>
                  <SelectLabel>Attributes</SelectLabel>
                  <SelectItem value="title">Title (A–Z)</SelectItem>
                  <SelectItem value="priority">Priority</SelectItem>
                  <SelectItem value="archived" disabled>
                    Archived (coming soon)
                  </SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
            <p className="type-xs text-secondary">
              Selected: <code className="text-primary">{sortBy}</code>
            </p>
          </div>
        </DsShowcase>
      </DsSection>

      <DsSection title="Sizes & States">
        <DsShowcase>
          <div className="grid w-full max-w-xs gap-3">
            <Select defaultValue="sm">
              <SelectTrigger size="sm" aria-label="Small select">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="sm">Small trigger (32px)</SelectItem>
                <SelectItem value="alt">Alternate option</SelectItem>
              </SelectContent>
            </Select>

            <Select defaultValue="md">
              <SelectTrigger size="md" aria-label="Medium select">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="md">Medium trigger (36px)</SelectItem>
                <SelectItem value="alt">Alternate option</SelectItem>
              </SelectContent>
            </Select>

            <Select defaultValue="lg">
              <SelectTrigger size="lg" aria-label="Large select">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="lg">Large trigger (40px)</SelectItem>
                <SelectItem value="alt">Alternate option</SelectItem>
              </SelectContent>
            </Select>

            <Select>
              <SelectTrigger invalid aria-label="Invalid select">
                <SelectValue placeholder="Invalid state…" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="a">Option A</SelectItem>
              </SelectContent>
            </Select>

            <Select disabled defaultValue="locked">
              <SelectTrigger aria-label="Disabled select">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="locked">Disabled trigger</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </DsShowcase>
      </DsSection>
    </div>
  );
}
