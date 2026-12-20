import { createRef } from "react";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { CalendarDays, Inbox, Settings } from "lucide-react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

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

type MediaListener = (event: MediaQueryListEvent) => void;

/** Stubs `matchMedia` so tests control whether the viewport is desktop (≥ md). */
function stubViewport(initialDesktop: boolean) {
  let desktop = initialDesktop;
  const listeners = new Set<MediaListener>();
  const mql = {
    get matches() {
      return desktop;
    },
    media: "(min-width: 48rem)",
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: (_: string, cb: MediaListener) => listeners.add(cb),
    removeEventListener: (_: string, cb: MediaListener) => listeners.delete(cb),
    dispatchEvent: () => false,
  } as unknown as MediaQueryList;
  vi.spyOn(window, "matchMedia").mockImplementation(() => mql);
  return {
    setDesktop(next: boolean) {
      desktop = next;
      for (const cb of listeners) cb({ matches: next } as MediaQueryListEvent);
    },
  };
}

describe("AppShell & AppSidebar", () => {
  beforeEach(() => {
    // Default to a mobile viewport so the drawer can stay open.
    stubViewport(false);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("closes the mobile drawer when the viewport grows to desktop width", async () => {
    const viewport = stubViewport(false);
    const onMobileOpenChange = vi.fn();

    render(
      <AppShell defaultMobileOpen onMobileOpenChange={onMobileOpenChange}>
        <AppSidebar>
          <AppSidebarContent>
            <AppSidebarItem icon={<Inbox />}>Inbox</AppSidebarItem>
          </AppSidebarContent>
        </AppSidebar>
        <AppMain>
          <h1>Content</h1>
        </AppMain>
      </AppShell>,
    );

    expect(
      document.querySelector('[data-slot="app-sidebar-mobile-drawer"]'),
    ).toBeTruthy();

    act(() => viewport.setDesktop(true));

    await waitFor(() => {
      expect(
        document.querySelector('[data-slot="app-sidebar-mobile-drawer"]'),
      ).toBeNull();
    });
    expect(onMobileOpenChange).toHaveBeenLastCalledWith(false);
  });

  it("toggles desktop collapse state, sets aria-current on active item, opens mobile drawer, and forwards refs", async () => {
    const user = userEvent.setup();
    const shellRef = createRef<HTMLDivElement>();
    const sidebarRef = createRef<HTMLElement>();
    const mainRef = createRef<HTMLElement>();
    const onCollapsedChange = vi.fn();

    render(
      <AppShell ref={shellRef} onCollapsedChange={onCollapsedChange}>
        <AppSidebar ref={sidebarRef}>
          <AppSidebarHeader>
            <span>Workspace</span>
            <AppSidebarToggle />
          </AppSidebarHeader>
          <AppSidebarContent>
            <AppSidebarGroup label="Views">
              <AppSidebarItem active icon={<CalendarDays />}>
                Timeline
              </AppSidebarItem>
              <AppSidebarItem icon={<Inbox />}>Inbox</AppSidebarItem>
            </AppSidebarGroup>
          </AppSidebarContent>
          <AppSidebarFooter>
            <AppSidebarItem icon={<Settings />}>Settings</AppSidebarItem>
          </AppSidebarFooter>
        </AppSidebar>
        <AppMain ref={mainRef}>
          <AppSidebarToggle target="mobile" />
          <h1>Main Canvas</h1>
        </AppMain>
      </AppShell>,
    );

    expect(shellRef.current).toBeInstanceOf(HTMLDivElement);
    expect(sidebarRef.current).toBeInstanceOf(HTMLElement);
    expect(mainRef.current).toBeInstanceOf(HTMLElement);
    expect(mainRef.current?.className).toContain("bg-surface");
    expect(mainRef.current?.className).toContain("border-subtle");
    expect(mainRef.current?.className).toContain("rounded-window");

    const activeItem = screen.getByRole("button", { name: "Timeline" });
    expect(activeItem).toHaveAttribute("aria-current", "page");

    // Collapse desktop sidebar
    const collapseToggle = screen.getByRole("button", {
      name: "Collapse sidebar",
    });
    expect(collapseToggle).toHaveAttribute("aria-expanded", "true");
    await user.click(collapseToggle);

    expect(onCollapsedChange).toHaveBeenCalledWith(true);
    expect(sidebarRef.current).toHaveAttribute("data-collapsed", "");
    expect(
      screen.getByRole("button", { name: "Expand sidebar" }),
    ).toHaveAttribute("aria-expanded", "false");

    // Collapsed item preserves accessible name via aria-label
    const collapsedTimeline = screen.getByRole("button", { name: "Timeline" });
    expect(collapsedTimeline).toHaveAttribute("data-collapsed", "");

    // Open mobile drawer
    const mobileToggle = screen.getByRole("button", {
      name: "Open navigation",
    });
    await user.click(mobileToggle);

    const drawer = await waitFor(() => {
      const el = document.querySelector(
        '[data-slot="app-sidebar-mobile-drawer"]',
      );
      expect(el).toBeTruthy();
      return el!;
    });
    expect(drawer).toBeInTheDocument();

    // Close mobile drawer via close button
    await user.click(screen.getByRole("button", { name: "Close navigation" }));
    await waitFor(() => {
      expect(
        document.querySelector('[data-slot="app-sidebar-mobile-drawer"]'),
      ).not.toBeInTheDocument();
    });
  });

  it("has no axe accessibility violations in expanded, collapsed, and mobile drawer states", async () => {
    const expanded = render(
      <AppShell>
        <AppSidebar>
          <AppSidebarHeader>
            <span>RemOS</span>
            <AppSidebarToggle />
          </AppSidebarHeader>
          <AppSidebarContent>
            <AppSidebarGroup label="Main">
              <AppSidebarItem active icon={<CalendarDays />}>
                Timeline
              </AppSidebarItem>
            </AppSidebarGroup>
          </AppSidebarContent>
        </AppSidebar>
        <AppMain>
          <h1>Content</h1>
        </AppMain>
      </AppShell>,
    );

    expect(
      await axe(expanded.baseElement, { rules: { region: { enabled: false } } }),
    ).toHaveNoViolations();
    expanded.unmount();

    const collapsed = render(
      <AppShell defaultCollapsed>
        <AppSidebar>
          <AppSidebarContent>
            <AppSidebarItem active icon={<CalendarDays />}>
              Timeline
            </AppSidebarItem>
          </AppSidebarContent>
        </AppSidebar>
        <AppMain>
          <h1>Content</h1>
        </AppMain>
      </AppShell>,
    );

    expect(
      await axe(collapsed.baseElement, { rules: { region: { enabled: false } } }),
    ).toHaveNoViolations();
    collapsed.unmount();

    const mobile = render(
      <AppShell defaultMobileOpen>
        <AppSidebar>
          <AppSidebarContent>
            <AppSidebarItem active icon={<CalendarDays />}>
              Timeline
            </AppSidebarItem>
          </AppSidebarContent>
        </AppSidebar>
        <AppMain>
          <h1>Content</h1>
        </AppMain>
      </AppShell>,
    );

    await waitFor(() => {
      expect(
        document.querySelector('[data-slot="app-sidebar-mobile-drawer"]'),
      ).toBeTruthy();
    });
    expect(
      await axe(mobile.baseElement, { rules: { region: { enabled: false } } }),
    ).toHaveNoViolations();
  });
});
