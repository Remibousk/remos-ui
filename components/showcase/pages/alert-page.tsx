"use client";

import { Sparkles } from "lucide-react";
import { useState } from "react";

import { DsSection } from "@/components/showcase/components/ds-section";
import { DsShowcase } from "@/components/showcase/components/ds-showcase";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

export function AlertPage() {
  const [dismissed, setDismissed] = useState(false);

  return (
    <div className="space-y-10">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-primary">Alert</h1>
        <p className="max-w-xl text-sm leading-relaxed text-secondary">
          Status feedback cards and full-width banners using semantic{" "}
          <code className="type-xs">blue</code>,{" "}
          <code className="type-xs">--success-*</code>,{" "}
          <code className="type-xs">--warning-*</code>, and{" "}
          <code className="type-xs">--danger-*</code> tokens with automatic{" "}
          <code className="type-xs">role=&quot;status&quot;</code> and{" "}
          <code className="type-xs">role=&quot;alert&quot;</code> semantics.
        </p>
      </div>

      <DsSection
        title="Card Layout"
        description="Inline status cards with default icons, custom actions, and dismiss controls."
      >
        <DsShowcase title="Status Variants">
          <div className="flex w-full flex-col gap-3">
            <Alert variant="info">
              <AlertTitle>Calendar sync ready</AlertTitle>
              <AlertDescription>
                Connect your Google Calendar to mirror upcoming milestones automatically.
              </AlertDescription>
            </Alert>

            <Alert variant="success">
              <AlertTitle>Changes saved</AlertTitle>
              <AlertDescription>
                Your timeline theme and milestone updates have been synced.
              </AlertDescription>
            </Alert>

            <Alert
              variant="warning"
              actions={
                <>
                  <Button size="sm" variant="secondary">
                    Review conflicts
                  </Button>
                  <Button size="sm" variant="ghost">
                    Ignore
                  </Button>
                </>
              }
            >
              <AlertTitle>2 overlapping milestones</AlertTitle>
              <AlertDescription>
                Some scheduled items share the same date range and may overlap in compact view.
              </AlertDescription>
            </Alert>

            <Alert variant="danger">
              <AlertTitle>Sync failed</AlertTitle>
              <AlertDescription>
                Your OAuth token expired. Re-authenticate to resume background syncing.
              </AlertDescription>
            </Alert>
          </div>
        </DsShowcase>

        <DsShowcase title="Custom Icon & Dismissible">
          <div className="w-full">
            {dismissed ? (
              <Button size="sm" variant="secondary" onClick={() => setDismissed(false)}>
                Restore alert
              </Button>
            ) : (
              <Alert
                variant="info"
                icon={<Sparkles aria-hidden="true" className="size-4" />}
                onDismiss={() => setDismissed(true)}
              >
                <AlertTitle>New preset available</AlertTitle>
                <AlertDescription>
                  Try the updated look presets from the theme accordion in the sidebar.
                </AlertDescription>
              </Alert>
            )}
          </div>
        </DsShowcase>
      </DsSection>

      <DsSection
        title="Banner Layout"
        description="Edge-to-edge top/section banners with layout='banner'."
      >
        <DsShowcase>
          <div className="-mx-6 w-[calc(100%+3rem)] space-y-3">
            <Alert variant="warning" layout="banner">
              <AlertTitle>Offline mode</AlertTitle>
              <AlertDescription>
                Edits are stored locally and will sync when your connection returns.
              </AlertDescription>
            </Alert>
          </div>
        </DsShowcase>
      </DsSection>
    </div>
  );
}
