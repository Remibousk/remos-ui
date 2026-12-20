"use client";

import { ChevronRight, Palette } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import {
  SHOWCASE_SECTION_LABELS,
  SHOWCASE_SECTION_ORDER,
  type ShowcasePageMeta,
  type ShowcasePageSection,
} from "@/components/showcase/showcase-pages";
import {
  ThemeSwatchDot,
  ThemeSwitcherControls,
  useThemeSwitcherControls,
} from "@/components/theme/theme-switcher-controls";
import {
  AppSidebar,
  AppSidebarContent,
  AppSidebarGroup,
  AppSidebarHeader,
  AppSidebarItem,
  AppSidebarToggle,
  useAppShell,
} from "@/components/ui/app-shell";
import { IconButton } from "@/components/ui/icon-button";
import { Tooltip } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

type ShowcaseSidebarProps = {
  pages: readonly ShowcasePageMeta[];
  activePageId: string | null;
};

function getPageMonogram(label: string): string {
  const words = label
    .replaceAll("&", " ")
    .split(/\s+/)
    .filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  return label.slice(0, 2).toUpperCase();
}

export function ShowcaseSidebar({ pages, activePageId }: ShowcaseSidebarProps) {
  const [themeExpanded, setThemeExpanded] = useState(false);
  const { setMobileOpen } = useAppShell();

  const grouped = new Map<ShowcasePageSection, ShowcasePageMeta[]>();
  for (const section of SHOWCASE_SECTION_ORDER) {
    grouped.set(section, []);
  }
  for (const page of pages) {
    grouped.get(page.section)?.push(page);
  }

  return (
    <AppSidebar
      data-testid="showcase-sidebar"
      aria-label="RemOS UI navigation"
      mobileTitle="RemOS UI navigation"
      mobileDescription="Browse RemOS UI foundations, components, and theme settings"
      className="border-r border-subtle bg-desktop"
    >
      <AppSidebarHeader className="group/sidebar-header pr-12 md:pr-3">
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="rounded px-1.5 py-1 type-xs font-semibold text-accent transition-colors hover:bg-gray-a3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus group-data-[collapsed]/sidebar-header:hidden"
        >
          RemOS UI
        </Link>
        <AppSidebarToggle
          data-testid="showcase-sidebar-collapse-toggle"
          className="ml-auto hidden md:inline-flex group-data-[collapsed]/sidebar-header:ml-0"
        />
      </AppSidebarHeader>

      <ThemeAccordion
        expanded={themeExpanded}
        onExpandedChange={setThemeExpanded}
      />

      <AppSidebarContent
        aria-label="Documentation sections"
        className="os-scrollbar gap-5 px-2.5 py-3"
      >
        {SHOWCASE_SECTION_ORDER.map((section) => {
          const sectionPages = grouped.get(section) ?? [];
          if (sectionPages.length === 0) return null;

          return (
            <AppSidebarGroup
              key={section}
              label={SHOWCASE_SECTION_LABELS[section]}
            >
              {sectionPages.map((page) => {
                const isActive = activePageId === page.id;
                return (
                  <AppSidebarItem
                    key={page.id}
                    asChild
                    active={isActive}
                    label={page.label}
                    className="py-1.5 font-normal data-[active]:font-medium"
                  >
                    <Link href={page.href}>
                      <span className="min-w-0 flex-1 truncate group-data-[collapsed]/sidebar-item:hidden">
                        {page.label}
                      </span>
                      <span
                        aria-hidden="true"
                        className="hidden type-2xs font-semibold uppercase tracking-tight group-data-[collapsed]/sidebar-item:inline-flex"
                      >
                        {getPageMonogram(page.label)}
                      </span>
                    </Link>
                  </AppSidebarItem>
                );
              })}
            </AppSidebarGroup>
          );
        })}
      </AppSidebarContent>
    </AppSidebar>
  );
}

function ThemeAccordion({
  expanded,
  onExpandedChange,
}: {
  expanded: boolean;
  onExpandedChange: (next: boolean) => void;
}) {
  const { setCollapsed } = useAppShell();
  const { controls, summary } = useThemeSwitcherControls();

  return (
    <div className="shrink-0 px-2.5 pb-1">
      <div className="hidden justify-center [[data-slot=app-sidebar][data-collapsed]_&]:flex">
        <Tooltip side="right" content="Theme settings">
          <IconButton
            variant="ghost"
            size="sm"
            aria-label="Expand sidebar to open theme settings"
            onClick={() => {
              setCollapsed(false);
              onExpandedChange(true);
            }}
          >
            <Palette aria-hidden="true" />
          </IconButton>
        </Tooltip>
      </div>

      <div className="overflow-hidden rounded-window border border-subtle/80 bg-surface-hover/40 [[data-slot=app-sidebar][data-collapsed]_&]:hidden">
        <button
          type="button"
          onClick={() => onExpandedChange(!expanded)}
          aria-expanded={expanded}
          aria-label="Theme settings"
          data-testid="showcase-theme-accordion-toggle"
          className="flex w-full items-center gap-2 px-2.5 py-2 text-left outline-none transition-colors hover:bg-surface-hover/60 focus-visible:ring-2 focus-visible:ring-focus"
        >
          <div className="relative flex h-5 flex-1 items-center">
            <span
              aria-hidden={!expanded}
              className={cn(
                "absolute left-0 top-1/2 -translate-y-1/2 text-[12px] font-medium text-primary transition-opacity duration-150 motion-reduce:transition-none",
                expanded ? "opacity-100" : "pointer-events-none opacity-0",
              )}
            >
              Theme
            </span>
            <div
              aria-hidden={expanded}
              className={cn(
                "absolute left-0 top-1/2 flex -translate-y-1/2 items-center gap-2 transition-opacity duration-150 motion-reduce:transition-none",
                expanded ? "pointer-events-none opacity-0" : "opacity-100",
              )}
            >
              <ThemeSwatchDot swatch={summary.preset.swatch} />
              <ThemeSwatchDot swatch={summary.mode.swatch} />
              <ThemeSwatchDot swatch={summary.accent.swatch} />
              <ThemeSwatchDot swatch={summary.background.swatch} />
              <ThemeSwatchDot fontGlyph={summary.font.fontGlyph} />
              <ThemeSwatchDot borderRadius={summary.radius.borderRadius} />
            </div>
          </div>
          <span className="ml-auto flex text-secondary" aria-hidden="true">
            <ChevronRight
              className={cn(
                "size-4 transition-transform duration-200 motion-reduce:transition-none",
                expanded && "rotate-90",
              )}
            />
          </span>
        </button>

        <div
          className={cn(
            "grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none",
            expanded
              ? "grid-rows-[1fr] opacity-100"
              : "grid-rows-[0fr] opacity-0",
          )}
          inert={!expanded || undefined}
        >
          <div className="overflow-hidden">
            <ThemeSwitcherControls
              controls={controls}
              testIdPrefix="sidebar-theme"
              className="flex flex-col gap-1 px-1.5 pb-1.5"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
