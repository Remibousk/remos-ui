"use client";

import {
  CalendarDays,
  CheckCircle2,
  FolderKanban,
  GanttChart,
  Inbox,
  ListTodo,
  Settings,
} from "lucide-react";
import { useState } from "react";

import { DsSection } from "@/components/showcase/components/ds-section";
import { DsShowcase } from "@/components/showcase/components/ds-showcase";
import {
  AppMain,
  AppShell,
  AppSidebar,
  AppSidebarContent,
  AppSidebarFooter,
  AppSidebarGroup,
  AppSidebarHeader,
  AppSidebarItem,
  AppSidebarToggle,
} from "@/components/ui/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const NAV_ITEMS = [
  { id: "timeline", label: "Timeline", icon: GanttChart, badge: "12" },
  { id: "list", label: "List", icon: ListTodo, badge: "4" },
  { id: "calendar", label: "Calendar", icon: CalendarDays },
  { id: "completed", label: "Completed", icon: CheckCircle2 },
] as const;

export function AppShellPage() {
  const [activeNav, setActiveNav] = useState<string>("timeline");
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="space-y-10">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-primary">
          App Shell &amp; Sidebar
        </h1>
        <p className="max-w-xl text-sm leading-relaxed text-secondary">
          Decoupled productivity workspace layout primitives with a collapsible
          desktop icon rail, automatic collapsed-state{" "}
          <code className="type-xs">Tooltip</code> hints, responsive mobile
          drawer overlay, and an inset{" "}
          <code className="type-xs">bg-surface</code> main canvas.
        </p>
      </div>

      <DsSection
        title="Collapsible Workspace Shell"
        description="Toggle the sidebar rail to preview compact icon mode with hover tooltips, or test the responsive mobile drawer toggle."
      >
        <DsShowcase title="Interactive AppShell">
          <div className="w-full space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setCollapsed((c) => !c)}
              >
                {collapsed ? "Expand sidebar" : "Collapse sidebar"}
              </Button>
              <Badge variant="neutral">
                State: {collapsed ? "Collapsed rail" : "Expanded"}
              </Badge>
            </div>

            <div className="h-[380px] overflow-hidden rounded-window border border-subtle">
              <AppShell
                collapsed={collapsed}
                onCollapsedChange={setCollapsed}
              >
                <AppSidebar aria-label="Preview workspace sidebar">
                  <AppSidebarHeader className="justify-between">
                    {!collapsed ? (
                      <span className="inline-flex items-center gap-2 truncate type-sm font-semibold text-primary">
                        <FolderKanban
                          aria-hidden="true"
                          className="size-4 text-accent"
                        />
                        LifeTimeline
                      </span>
                    ) : null}
                    <AppSidebarToggle />
                  </AppSidebarHeader>

                  <AppSidebarContent aria-label="Preview workspace views">
                    <AppSidebarGroup label="Views">
                      {NAV_ITEMS.map((item) => {
                        const Icon = item.icon;
                        return (
                          <AppSidebarItem
                            key={item.id}
                            active={activeNav === item.id}
                            icon={<Icon />}
                            badge={
                              "badge" in item && item.badge ? (
                                <Badge variant="neutral" size="sm">
                                  {item.badge}
                                </Badge>
                              ) : undefined
                            }
                            onClick={() => setActiveNav(item.id)}
                          >
                            {item.label}
                          </AppSidebarItem>
                        );
                      })}
                    </AppSidebarGroup>

                    <AppSidebarGroup label="Workspace">
                      <AppSidebarItem
                        active={activeNav === "inbox"}
                        icon={<Inbox />}
                        onClick={() => setActiveNav("inbox")}
                      >
                        Inbox
                      </AppSidebarItem>
                    </AppSidebarGroup>
                  </AppSidebarContent>

                  <AppSidebarFooter>
                    <AppSidebarItem
                      active={activeNav === "settings"}
                      icon={<Settings />}
                      onClick={() => setActiveNav("settings")}
                    >
                      Settings
                    </AppSidebarItem>
                  </AppSidebarFooter>
                </AppSidebar>

                <AppMain asChild>
                  <section aria-label="Preview workspace canvas">
                    <header className="flex items-center justify-between gap-2 border-b border-subtle px-4 py-3">
                      <div className="flex items-center gap-2">
                        <AppSidebarToggle
                          target="mobile"
                          className="md:hidden"
                        />
                        <span className="type-sm font-semibold capitalize text-primary">
                          {activeNav}
                        </span>
                      </div>
                      <Badge variant="accent">Inset Canvas</Badge>
                    </header>
                    <div className="flex-1 p-5 space-y-2">
                      <p className="type-sm font-medium text-primary">
                        Active view: <span className="capitalize">{activeNav}</span>
                      </p>
                      <p className="max-w-md type-xs leading-relaxed text-secondary">
                        When collapsed, each navigation item preserves its
                        accessible label and displays a right-aligned Tooltip on
                        hover or keyboard focus.
                      </p>
                    </div>
                  </section>
                </AppMain>
              </AppShell>
            </div>
          </div>
        </DsShowcase>
      </DsSection>
    </div>
  );
}
