"use client";

import { Bold, Italic, Plus, ZoomIn, ZoomOut } from "lucide-react";

import { DsSection } from "@/components/showcase/components/ds-section";
import { DsShowcase } from "@/components/showcase/components/ds-showcase";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import {
  Tooltip,
  TooltipArrow,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export function TooltipPage() {
  return (
    <div className="space-y-10">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-primary">Tooltip</h1>
        <p className="max-w-xl text-sm leading-relaxed text-secondary">
          Radix Tooltip styled with{" "}
          <code className="type-xs">elevation-4</code> (inverse surface +{" "}
          <code className="type-xs">--text-inverse</code>) and motion-safe
          transitions. Supports both shorthand{" "}
          <code className="type-xs">content</code> and full composable triggers.
        </p>
      </div>

      <DsSection
        title="Shorthand API"
        description="Pass content directly to Tooltip to replace native title attributes cleanly."
      >
        <DsShowcase title="Toolbar Icon Buttons">
          <div className="flex items-center gap-2">
            <Tooltip content="Zoom out (⌘-)">
              <IconButton aria-label="Zoom out">
                <ZoomOut />
              </IconButton>
            </Tooltip>
            <Tooltip content="Zoom in (⌘+)">
              <IconButton aria-label="Zoom in">
                <ZoomIn />
              </IconButton>
            </Tooltip>
            <Tooltip content="Bold (⌘B)" side="bottom">
              <IconButton variant="ghost" aria-label="Bold">
                <Bold />
              </IconButton>
            </Tooltip>
            <Tooltip content="Italic (⌘I)" side="bottom">
              <IconButton variant="ghost" aria-label="Italic">
                <Italic />
              </IconButton>
            </Tooltip>
          </div>
        </DsShowcase>
      </DsSection>

      <DsSection
        title="Composable API & Placement"
        description="Compose TooltipTrigger, TooltipContent, and optional TooltipArrow for custom placement."
      >
        <DsShowcase>
          {(["top", "right", "bottom", "left"] as const).map((side) => (
            <Tooltip key={side}>
              <TooltipTrigger asChild>
                <Button variant="secondary" size="sm">
                  {side}
                </Button>
              </TooltipTrigger>
              <TooltipContent side={side}>
                Aligned to {side}
                <TooltipArrow />
              </TooltipContent>
            </Tooltip>
          ))}
          <Tooltip content="Add milestone" side="right">
            <IconButton variant="solid" aria-label="Add milestone">
              <Plus />
            </IconButton>
          </Tooltip>
        </DsShowcase>
      </DsSection>
    </div>
  );
}
