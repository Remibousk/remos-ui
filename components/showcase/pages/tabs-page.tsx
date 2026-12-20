"use client";

import { Calendar, Layers, ListChecks } from "lucide-react";

import { DsSection } from "@/components/showcase/components/ds-section";
import { DsShowcase } from "@/components/showcase/components/ds-showcase";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";

export function TabsPage() {
  return (
    <div className="space-y-10">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-primary">Tabs</h1>
        <p className="max-w-xl text-sm leading-relaxed text-secondary">
          Keyboard-navigable tab bars built on{" "}
          <code className="type-xs">@radix-ui/react-tabs</code> supporting{" "}
          <code className="type-xs">underline</code> and{" "}
          <code className="type-xs">pill</code> variants across{" "}
          <code className="type-xs">sm</code> and{" "}
          <code className="type-xs">md</code> sizes propagated cleanly through
          context.
        </p>
      </div>

      <DsSection
        title="Underline Variant"
        description="Default navigation style for modals, sync workflows, and view headers."
      >
        <DsShowcase title="Medium (Default)">
          <Tabs defaultValue="overview" className="w-full">
            <TabsList className="max-w-full overflow-x-auto">
              <TabsTrigger value="overview">
                <Layers aria-hidden="true" className="size-3.5" />
                Overview
              </TabsTrigger>
              <TabsTrigger value="schedule">
                <Calendar aria-hidden="true" className="size-3.5" />
                Schedule
              </TabsTrigger>
              <TabsTrigger value="tasks">
                <ListChecks aria-hidden="true" className="size-3.5" />
                Subtasks
              </TabsTrigger>
              <TabsTrigger value="disabled" disabled>
                Archived
              </TabsTrigger>
            </TabsList>
            <TabsContent value="overview">
              <div className="rounded-window border border-subtle bg-gray-a2 p-4 text-sm text-secondary">
                Overview panel showing summary metadata, owners, and milestone
                progress.
              </div>
            </TabsContent>
            <TabsContent value="schedule">
              <div className="rounded-window border border-subtle bg-gray-a2 p-4 text-sm text-secondary">
                Schedule panel for start date, end date, and calendar sync
                rules.
              </div>
            </TabsContent>
            <TabsContent value="tasks">
              <div className="rounded-window border border-subtle bg-gray-a2 p-4 text-sm text-secondary">
                Subtasks checklist with completion status and dependencies.
              </div>
            </TabsContent>
          </Tabs>
        </DsShowcase>

        <DsShowcase title="Small Underline">
          <Tabs defaultValue="exact" variant="underline" size="sm" className="w-full">
            <TabsList>
              <TabsTrigger value="exact">Exact date</TabsTrigger>
              <TabsTrigger value="range">Date range</TabsTrigger>
              <TabsTrigger value="quarter">Quarter</TabsTrigger>
            </TabsList>
            <TabsContent value="exact">
              <p className="type-xs text-secondary">
                Select a single day on the calendar.
              </p>
            </TabsContent>
            <TabsContent value="range">
              <p className="type-xs text-secondary">
                Select start and end dates for multi-day milestones.
              </p>
            </TabsContent>
            <TabsContent value="quarter">
              <p className="type-xs text-secondary">
                Assign a milestone to a broad quarter window.
              </p>
            </TabsContent>
          </Tabs>
        </DsShowcase>
      </DsSection>

      <DsSection
        title="Pill Variant"
        description="Compact segmented container suited to dense toolbars and inspector panels."
      >
        <DsShowcase title="Pill Tabs (md & sm)">
          <div className="flex w-full flex-col gap-6">
            <Tabs defaultValue="all" variant="pill" size="md">
              <TabsList className="w-fit">
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="active">Active</TabsTrigger>
                <TabsTrigger value="completed">Completed</TabsTrigger>
              </TabsList>
              <TabsContent value="all">
                <p className="type-sm text-secondary">Showing all 18 milestones.</p>
              </TabsContent>
              <TabsContent value="active">
                <p className="type-sm text-secondary">Showing 11 active milestones.</p>
              </TabsContent>
              <TabsContent value="completed">
                <p className="type-sm text-secondary">Showing 7 completed milestones.</p>
              </TabsContent>
            </Tabs>

            <Tabs defaultValue="month" variant="pill" size="sm">
              <TabsList className="w-fit">
                <TabsTrigger value="month">Month</TabsTrigger>
                <TabsTrigger value="week">Week</TabsTrigger>
                <TabsTrigger value="day">Day</TabsTrigger>
              </TabsList>
              <TabsContent value="month">
                <p className="type-xs text-secondary">Monthly calendar overview.</p>
              </TabsContent>
              <TabsContent value="week">
                <p className="type-xs text-secondary">Weekly time-blocked view.</p>
              </TabsContent>
              <TabsContent value="day">
                <p className="type-xs text-secondary">Focused single-day agenda.</p>
              </TabsContent>
            </Tabs>
          </div>
        </DsShowcase>
      </DsSection>
    </div>
  );
}
