"use client";

import { ChevronRight } from "lucide-react";
import { useState } from "react";

import {
  SHOWCASE_SECTION_LABELS,
  SHOWCASE_SECTION_ORDER,
  type ShowcasePageDef,
  type ShowcasePageSection,
} from "@/components/showcase/showcase-pages";
import {
  ThemeSwatchDot,
  ThemeSwitcherControls,
  useThemeSwitcherControls,
} from "@/components/theme/theme-switcher-controls";
import { cn } from "@/lib/utils";

type ShowcaseSidebarProps = {
  pages: ShowcasePageDef[];
  activePageId: string;
  onNavigate: (pageId: string) => void;
};

export function ShowcaseSidebar({ pages, activePageId, onNavigate }: ShowcaseSidebarProps) {
  const grouped = new Map<ShowcasePageSection, ShowcasePageDef[]>();
  for (const section of SHOWCASE_SECTION_ORDER) {
    grouped.set(section, []);
  }
  for (const page of pages) {
    grouped.get(page.section)?.push(page);
  }

  return (
    <nav
      data-testid="showcase-sidebar"
      className="os-scrollbar flex w-52 shrink-0 flex-col gap-6 overflow-y-auto border-r border-subtle bg-surface/60 px-3 py-4 backdrop-blur-sm"
    >
      <div className="flex flex-col gap-3">
        <div className="px-2 type-xs text-accent">
          RemOS UI
        </div>
        <ThemeAccordion />
      </div>
      {SHOWCASE_SECTION_ORDER.map((section) => {
        const sectionPages = grouped.get(section) ?? [];
        if (sectionPages.length === 0) return null;

        return (
          <div key={section} className="space-y-1">
            <div className="px-2 type-2xs text-secondary">
              {SHOWCASE_SECTION_LABELS[section]}
            </div>
            {sectionPages.map((page) => (
              <button
                key={page.id}
                type="button"
                onClick={() => onNavigate(page.id)}
                className={cn(
                  "flex w-full items-center rounded px-2 py-1.5 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus",
                  activePageId === page.id
                    ? "bg-accent/15 font-medium text-accent"
                    : "text-secondary hover:bg-gray-a3 hover:text-primary",
                )}
              >
                {page.label}
              </button>
            ))}
          </div>
        );
      })}
    </nav>
  );
}

function ThemeAccordion() {
  const [expanded, setExpanded] = useState(false);
  const { controls, summary } = useThemeSwitcherControls();

  return (
    <div className="overflow-hidden rounded-window border border-subtle/60 bg-surface-hover/40">
      <button
        type="button"
        onClick={() => setExpanded((value) => !value)}
        aria-expanded={expanded}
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
        <span
          className="ml-auto flex text-secondary"
          aria-hidden
        >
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
          expanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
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
  );
}
