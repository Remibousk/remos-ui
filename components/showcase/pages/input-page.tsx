"use client";

import { Mail, Lock } from "lucide-react";
import { useState } from "react";

import { DsSection } from "@/components/showcase/components/ds-section";
import { DsShowcase } from "@/components/showcase/components/ds-showcase";
import { Input } from "@/components/ui/input";
import { SearchInput } from "@/components/ui/search-input";
import { Textarea } from "@/components/ui/textarea";

export function InputPage() {
  const [query, setQuery] = useState("Milestone");
  const [notes, setNotes] = useState(
    "Auto-resizing textarea expands cleanly as you write multi-line titles or notes.",
  );

  return (
    <div className="space-y-10">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-primary">
          Input &amp; Textarea
        </h1>
        <p className="max-w-xl text-sm leading-relaxed text-secondary">
          Tokenized text entry primitives (<code className="type-xs">Input</code>,{" "}
          <code className="type-xs">Textarea</code>, and{" "}
          <code className="type-xs">SearchInput</code>) built on{" "}
          <code className="type-xs">--input-*</code>,{" "}
          <code className="type-xs">--border-focus</code>, and{" "}
          <code className="type-xs">--danger-solid</code> with auto-resize and
          accessible clear controls.
        </p>
      </div>

      <DsSection
        title="Input Sizes & States"
        description="Three height scales aligned with SelectTrigger, plus slots, invalid, and disabled states."
      >
        <DsShowcase title="Sizes">
          <div className="grid w-full max-w-md gap-3">
            <Input size="sm" placeholder="Small input (32px)" aria-label="Small input" />
            <Input size="md" placeholder="Medium input (36px, default)" aria-label="Medium input" />
            <Input size="lg" placeholder="Large input (40px)" aria-label="Large input" />
          </div>
        </DsShowcase>

        <DsShowcase title="Leading & Trailing Slots">
          <div className="grid w-full max-w-md gap-3">
            <Input
              type="email"
              placeholder="name@example.com"
              aria-label="Email address"
              leading={<Mail aria-hidden="true" className="size-4" />}
            />
            <Input
              type="password"
              placeholder="Enter password"
              aria-label="Password"
              leading={<Lock aria-hidden="true" className="size-4" />}
              trailing={<span className="type-2xs text-tertiary">⌘K</span>}
            />
          </div>
        </DsShowcase>

        <DsShowcase title="Validation & Disabled">
          <div className="grid w-full max-w-md gap-3">
            <Input
              invalid
              defaultValue="not-an-email"
              aria-label="Invalid input"
            />
            <Input
              disabled
              defaultValue="Disabled value"
              aria-label="Disabled input"
            />
          </div>
        </DsShowcase>
      </DsSection>

      <DsSection
        title="SearchInput"
        description="Built on Input with a leading search icon and accessible clear button when non-empty."
      >
        <DsShowcase title="Controlled & Uncontrolled">
          <div className="grid w-full max-w-md gap-3">
            <SearchInput
              value={query}
              onValueChange={setQuery}
              placeholder="Filter milestones…"
              aria-label="Controlled search"
            />
            <SearchInput
              size="sm"
              defaultValue="Timeline"
              placeholder="Quick search…"
              aria-label="Uncontrolled search"
            />
          </div>
        </DsShowcase>
      </DsSection>

      <DsSection
        title="Textarea"
        description="Multi-line text input with size presets, invalid styling, and optional autoResize."
      >
        <DsShowcase title="Standard & Auto-Resize">
          <div className="grid w-full max-w-md gap-3">
            <Textarea
              placeholder="Write a summary…"
              aria-label="Standard textarea"
            />
            <Textarea
              autoResize
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              aria-label="Auto-resizing textarea"
            />
            <Textarea
              invalid
              defaultValue="Missing required details."
              aria-label="Invalid textarea"
            />
          </div>
        </DsShowcase>
      </DsSection>

      <DsSection title="Props">
        <div className="overflow-x-auto rounded-window border border-subtle">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-subtle bg-gray-a2">
                <th className="px-4 py-2.5 font-medium text-primary">Prop</th>
                <th className="px-4 py-2.5 font-medium text-primary">Type</th>
                <th className="px-4 py-2.5 font-medium text-primary">Default</th>
              </tr>
            </thead>
            <tbody className="text-secondary">
              <tr className="border-b border-subtle/50">
                <td className="px-4 py-2 type-xs text-primary">size</td>
                <td className="px-4 py-2 type-xs">&quot;sm&quot; | &quot;md&quot; | &quot;lg&quot;</td>
                <td className="px-4 py-2 type-xs">&quot;md&quot;</td>
              </tr>
              <tr className="border-b border-subtle/50">
                <td className="px-4 py-2 type-xs text-primary">invalid</td>
                <td className="px-4 py-2 type-xs">boolean</td>
                <td className="px-4 py-2 type-xs">undefined (inherits Field; false standalone)</td>
              </tr>
              <tr className="border-b border-subtle/50">
                <td className="px-4 py-2 type-xs text-primary">leading / trailing (Input)</td>
                <td className="px-4 py-2 type-xs">ReactNode</td>
                <td className="px-4 py-2 type-xs">undefined</td>
              </tr>
              <tr className="border-b border-subtle/50">
                <td className="px-4 py-2 type-xs text-primary">wrapperClassName (Input)</td>
                <td className="px-4 py-2 type-xs">string</td>
                <td className="px-4 py-2 type-xs">undefined</td>
              </tr>
              <tr className="border-b border-subtle/50">
                <td className="px-4 py-2 type-xs text-primary">autoResize (Textarea)</td>
                <td className="px-4 py-2 type-xs">boolean</td>
                <td className="px-4 py-2 type-xs">false</td>
              </tr>
              <tr className="border-b border-subtle/50">
                <td className="px-4 py-2 type-xs text-primary">onValueChange (SearchInput)</td>
                <td className="px-4 py-2 type-xs">(value: string) =&gt; void</td>
                <td className="px-4 py-2 type-xs">undefined</td>
              </tr>
              <tr className="border-b border-subtle/50">
                <td className="px-4 py-2 type-xs text-primary">onClear (SearchInput)</td>
                <td className="px-4 py-2 type-xs">() =&gt; void</td>
                <td className="px-4 py-2 type-xs">undefined</td>
              </tr>
              <tr className="border-b border-subtle/50">
                <td className="px-4 py-2 type-xs text-primary">clearLabel (SearchInput)</td>
                <td className="px-4 py-2 type-xs">string</td>
                <td className="px-4 py-2 type-xs">&quot;Clear search&quot;</td>
              </tr>
              <tr className="border-b border-subtle/50">
                <td className="px-4 py-2 type-xs text-primary">showClearButton (SearchInput)</td>
                <td className="px-4 py-2 type-xs">boolean</td>
                <td className="px-4 py-2 type-xs">true</td>
              </tr>
              <tr>
                <td className="px-4 py-2 type-xs text-primary">type (SearchInput)</td>
                <td className="px-4 py-2 type-xs">&quot;search&quot; | &quot;text&quot;</td>
                <td className="px-4 py-2 type-xs">&quot;search&quot;</td>
              </tr>
            </tbody>
          </table>
        </div>
      </DsSection>
    </div>
  );
}
