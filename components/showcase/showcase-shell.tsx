"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";

import {
  SHOWCASE_PAGES,
  resolveShowcasePageByPath,
} from "@/components/showcase/showcase-pages";
import { ShowcaseSidebar } from "@/components/showcase/showcase-sidebar";
import {
  AppMain,
  AppShell,
  AppSidebarToggle,
} from "@/components/ui/app-shell";

export type ShowcaseShellProps = {
  children: ReactNode;
  /** Optional pathname override for deterministic unit testing. */
  pathname?: string;
};

export function ShowcaseShell({
  children,
  pathname: pathnameProp,
}: ShowcaseShellProps) {
  const routerPathname = usePathname();
  const pathname = pathnameProp ?? routerPathname ?? "/";
  const activePage = resolveShowcasePageByPath(pathname);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [pathname]);

  return (
    <AppShell
      data-testid="remos-ui-showcase"
      className="h-dvh overflow-hidden"
    >
      <ShowcaseSidebar
        pages={SHOWCASE_PAGES}
        activePageId={activePage?.id ?? null}
      />
      <AppMain className="rounded-none border-0 md:rounded-window md:border md:border-subtle">
        <header
          data-testid="showcase-mobile-header"
          className="sticky top-0 z-20 flex h-12 shrink-0 items-center gap-2 border-b border-subtle bg-surface/90 px-3 backdrop-blur-md md:hidden"
        >
          <AppSidebarToggle
            target="mobile"
            data-testid="showcase-mobile-menu-toggle"
          />
          <Link
            href="/"
            className="shrink-0 rounded px-1 py-0.5 type-xs font-semibold text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
          >
            RemOS UI
          </Link>
          {activePage && activePage.id !== "introduction" ? (
            <>
              <span aria-hidden="true" className="text-tertiary">
                /
              </span>
              <span className="min-w-0 truncate text-sm font-medium text-primary">
                {activePage.label}
              </span>
            </>
          ) : null}
        </header>

        <div
          ref={scrollRef}
          className="os-scrollbar min-h-0 flex-1 overflow-y-auto"
        >
          <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 md:px-8 md:py-8">
            {children}
          </div>
        </div>
      </AppMain>
    </AppShell>
  );
}
