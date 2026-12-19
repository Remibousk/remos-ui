"use client";

import { CalendarOff, Inbox, SearchX } from "lucide-react";

import { DsSection } from "@/components/showcase/components/ds-section";
import { DsShowcase } from "@/components/showcase/components/ds-showcase";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

export function EmptyStatePage() {
  return (
    <div className="space-y-10">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-primary">
          Empty State
        </h1>
        <p className="max-w-xl text-sm leading-relaxed text-secondary">
          Composable zero-data placeholder pattern with optional icon, title,
          description, and primary/secondary actions in{" "}
          <code className="type-xs">sm</code>,{" "}
          <code className="type-xs">md</code>, and{" "}
          <code className="type-xs">lg</code> scales.
        </p>
      </div>

      <DsSection
        title="Sizes"
        description="Use sm for sidebars and filter lists, md for panels, and lg for full-view empty screens."
      >
        <DsShowcase title="Small (Sidebar / List)">
          <div className="w-full max-w-xs rounded-window border border-subtle bg-window">
            <EmptyState
              size="sm"
              icon={<SearchX />}
              title="No matching filters"
              description="Try clearing your search query or adjusting status tags."
              action={
                <Button variant="secondary" size="sm">
                  Clear filters
                </Button>
              }
            />
          </div>
        </DsShowcase>

        <DsShowcase title="Medium (Default Panel)">
          <div className="w-full rounded-window border border-subtle bg-window">
            <EmptyState
              size="md"
              icon={<Inbox />}
              title="No milestones yet"
              description="Create your first milestone to map upcoming launches, trips, and goals across your timeline."
              action={
                <>
                  <Button size="sm">New milestone</Button>
                  <Button variant="secondary" size="sm">
                    Import calendar
                  </Button>
                </>
              }
            />
          </div>
        </DsShowcase>

        <DsShowcase title="Large (Full View)">
          <div className="w-full rounded-window border border-subtle bg-window">
            <EmptyState
              size="lg"
              icon={<CalendarOff />}
              title="Nothing scheduled this month"
              description="Events from connected calendars and milestones with assigned dates will appear here automatically."
            >
              <Button size="sm">Schedule event</Button>
            </EmptyState>
          </div>
        </DsShowcase>
      </DsSection>
    </div>
  );
}
