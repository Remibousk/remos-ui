import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const notFoundMock = vi.fn(() => {
  throw new Error("NEXT_NOT_FOUND");
});

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  notFound: () => notFoundMock(),
}));

import ComponentRoutePage, {
  generateMetadata as generateComponentMetadata,
  generateStaticParams as generateComponentStaticParams,
} from "@/app/components/[slug]/page";
import FoundationRoutePage, {
  generateMetadata as generateFoundationMetadata,
  generateStaticParams as generateFoundationStaticParams,
} from "@/app/foundations/[slug]/page";
import { AppShellPage } from "@/components/showcase/pages/app-shell-page";
import { ButtonPage } from "@/components/showcase/pages/button-page";
import { FieldLabelPage } from "@/components/showcase/pages/field-label-page";
import { IntroductionPage } from "@/components/showcase/pages/introduction";
import {
  SHOWCASE_PAGES,
  getShowcasePageById,
  getShowcaseSectionStaticParams,
  getShowcaseStaticParams,
  resolveShowcasePageByPath,
  resolveShowcasePageBySlug,
} from "@/components/showcase/showcase-pages";
import { renderShowcasePage } from "@/components/showcase/showcase-registry";
import { ShowcaseShell } from "@/components/showcase/showcase-shell";
import { ThemeProvider } from "@/lib/theme/use-theme";

function stubMatchMedia(desktop: boolean) {
  vi.spyOn(window, "matchMedia").mockImplementation(
    (query: string) =>
      ({
        matches: query.includes("min-width") ? desktop : false,
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
      }) as unknown as MediaQueryList,
  );
}

describe("Showcase routing & registry", () => {
  beforeEach(() => {
    notFoundMock.mockClear();
  });

  it("resolves root, foundation, and component slugs to canonical pages and rejects unknown slugs", () => {
    expect(resolveShowcasePageBySlug(undefined)?.id).toBe("introduction");
    expect(resolveShowcasePageBySlug([])?.id).toBe("introduction");
    expect(resolveShowcasePageBySlug(["foundations", "colors"])?.href).toBe(
      "/foundations/colors",
    );
    expect(resolveShowcasePageBySlug(["components", "button"])?.href).toBe(
      "/components/button",
    );

    expect(resolveShowcasePageBySlug(["foundations", "introduction"])).toBeNull();
    expect(resolveShowcasePageBySlug(["components", "does-not-exist"])).toBeNull();
    expect(resolveShowcasePageBySlug(["unknown"])).toBeNull();
    expect(resolveShowcasePageBySlug(["components", "button", "extra"])).toBeNull();

    expect(resolveShowcasePageByPath("/")?.id).toBe("introduction");
    expect(resolveShowcasePageByPath("/components/button/")?.id).toBe("button");
    expect(resolveShowcasePageByPath("/foundations/presets")?.id).toBe("presets");
    expect(resolveShowcasePageByPath("/nope")).toBeNull();
  });

  it("registers a static param and renderable page for every showcase page", () => {
    const staticParams = getShowcaseStaticParams();
    expect(staticParams).toHaveLength(SHOWCASE_PAGES.length);
    expect(generateFoundationStaticParams()).toEqual(
      getShowcaseSectionStaticParams("foundations"),
    );
    expect(generateComponentStaticParams()).toEqual(
      getShowcaseSectionStaticParams("components"),
    );

    for (const page of SHOWCASE_PAGES) {
      expect(getShowcasePageById(page.id)).toEqual(page);
      expect(resolveShowcasePageBySlug(page.slug)).toEqual(page);
      expect(resolveShowcasePageByPath(page.href)).toEqual(page);
      expect(renderShowcasePage(page.id)).not.toBeNull();
    }
    expect(renderShowcasePage("nonexistent")).toBeNull();
  });

  it("generates route metadata and calls notFound() for unknown slugs", async () => {
    const colorsMeta = await generateFoundationMetadata({
      params: Promise.resolve({ slug: "colors" }),
    });
    expect(colorsMeta.title).toBe("Colors — RemOS UI");

    const buttonMeta = await generateComponentMetadata({
      params: Promise.resolve({ slug: "button" }),
    });
    expect(buttonMeta.title).toBe("Button — RemOS UI");

    await expect(
      FoundationRoutePage({
        params: Promise.resolve({ slug: "introduction" }),
      }),
    ).rejects.toThrow("NEXT_NOT_FOUND");

    await expect(
      ComponentRoutePage({
        params: Promise.resolve({ slug: "nonexistent" }),
      }),
    ).rejects.toThrow("NEXT_NOT_FOUND");
    expect(notFoundMock).toHaveBeenCalledTimes(2);
  });
});

describe("ShowcaseShell navigation, mobile drawer & accessibility", () => {
  beforeEach(() => {
    stubMatchMedia(false);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders real links in sidebar and Introduction page with aria-current on the active route", () => {
    render(
      <ThemeProvider>
        <ShowcaseShell pathname="/components/button">
          <ButtonPage />
        </ShowcaseShell>
      </ThemeProvider>,
    );

    const sidebar = screen.getByTestId("showcase-sidebar");
    const buttonLink = within(sidebar).getByRole("link", { name: "Button" });
    expect(buttonLink).toHaveAttribute("href", "/components/button");
    expect(buttonLink).toHaveAttribute("aria-current", "page");

    const colorsLink = within(sidebar).getByRole("link", { name: "Colors" });
    expect(colorsLink).toHaveAttribute("href", "/foundations/colors");
    expect(colorsLink).not.toHaveAttribute("aria-current");

    const introLink = within(sidebar).getByRole("link", { name: "Introduction" });
    expect(introLink).toHaveAttribute("href", "/");

    const mobileHeader = screen.getByTestId("showcase-mobile-header");
    expect(within(mobileHeader).getByText("Button")).toBeInTheDocument();
  });

  it("renders Introduction page cards as real links and includes @remos/ui consumption snippets", () => {
    render(
      <ThemeProvider>
        <ShowcaseShell pathname="/">
          <IntroductionPage />
        </ShowcaseShell>
      </ThemeProvider>,
    );

    const main = screen.getByRole("main");
    const nonIntroPages = SHOWCASE_PAGES.filter(
      (page) => page.id !== "introduction",
    );
    const cardLinks = within(main)
      .getAllByRole("link")
      .filter((link) => link.getAttribute("href") !== "/");
    expect(cardLinks).toHaveLength(nonIntroPages.length);

    const buttonCard = within(main).getByRole("link", { name: /Button\s+Variants & sizes/i });
    expect(buttonCard).toHaveAttribute("href", "/components/button");

    const colorsCard = within(main).getByRole("link", { name: /Colors/i });
    expect(colorsCard).toHaveAttribute("href", "/foundations/colors");

    expect(within(main).getAllByText(/@remos\/ui\/styles\.css/).length).toBeGreaterThan(0);
    expect(within(main).getAllByText(/@remos\/ui\/theme\/script/).length).toBeGreaterThan(0);
    expect(within(main).getAllByText(/@remos\/ui\/theme(?!\/)/).length).toBeGreaterThan(0);
  });

  it("opens the responsive mobile drawer via AppSidebarToggle and closes it when a route is selected", async () => {
    const user = userEvent.setup();

    render(
      <ThemeProvider>
        <ShowcaseShell pathname="/components/button">
          <ButtonPage />
        </ShowcaseShell>
      </ThemeProvider>,
    );

    const toggle = screen.getByTestId("showcase-mobile-menu-toggle");
    expect(toggle).toHaveAttribute("aria-expanded", "false");

    await user.click(toggle);

    const drawer = await waitFor(() => {
      const el = document.querySelector<HTMLElement>(
        '[data-slot="app-sidebar-mobile-drawer"]',
      );
      expect(el).toBeTruthy();
      return el!;
    });

    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(
      within(drawer).getByTestId("showcase-theme-accordion-toggle"),
    ).toBeInTheDocument();

    const activeDrawerLink = within(drawer).getByRole("link", { name: "Button" });
    expect(activeDrawerLink).toHaveAttribute("aria-current", "page");

    const colorsDrawerLink = within(drawer).getByRole("link", { name: "Colors" });
    expect(colorsDrawerLink).toHaveAttribute("href", "/foundations/colors");

    // Prevent jsdom navigation warning while exercising the real click handler.
    colorsDrawerLink.addEventListener("click", (event) => event.preventDefault());
    await user.click(colorsDrawerLink);

    await waitFor(() => {
      expect(
        document.querySelector('[data-slot="app-sidebar-mobile-drawer"]'),
      ).not.toBeInTheDocument();
    });
  });

  it("supports collapsing and expanding the desktop sidebar rail", async () => {
    stubMatchMedia(true);
    const user = userEvent.setup();

    render(
      <ThemeProvider>
        <ShowcaseShell pathname="/">
          <IntroductionPage />
        </ShowcaseShell>
      </ThemeProvider>,
    );

    const sidebar = screen.getByTestId("showcase-sidebar");
    const collapseToggle = screen.getByTestId("showcase-sidebar-collapse-toggle");

    expect(sidebar).not.toHaveAttribute("data-collapsed");
    await user.click(collapseToggle);
    expect(sidebar).toHaveAttribute("data-collapsed", "");

    await user.click(collapseToggle);
    expect(sidebar).not.toHaveAttribute("data-collapsed");
  });

  it("has zero jest-axe violations on the showcase shell (desktop, subpages, and mobile drawer)", async () => {
    const intro = render(
      <ThemeProvider>
        <ShowcaseShell pathname="/">
          <IntroductionPage />
        </ShowcaseShell>
      </ThemeProvider>,
    );
    expect(await axe(intro.baseElement)).toHaveNoViolations();
    intro.unmount();

    const fieldAndAppShell = render(
      <ThemeProvider>
        <ShowcaseShell pathname="/components/field-label">
          <FieldLabelPage />
        </ShowcaseShell>
      </ThemeProvider>,
    );
    expect(await axe(fieldAndAppShell.baseElement)).toHaveNoViolations();
    fieldAndAppShell.unmount();

    const appShellDoc = render(
      <ThemeProvider>
        <ShowcaseShell pathname="/components/app-shell">
          <AppShellPage />
        </ShowcaseShell>
      </ThemeProvider>,
    );
    expect(await axe(appShellDoc.baseElement)).toHaveNoViolations();
    appShellDoc.unmount();

    const user = userEvent.setup();
    const mobile = render(
      <ThemeProvider>
        <ShowcaseShell pathname="/components/button">
          <ButtonPage />
        </ShowcaseShell>
      </ThemeProvider>,
    );
    await user.click(screen.getByTestId("showcase-mobile-menu-toggle"));
    await waitFor(() => {
      expect(
        document.querySelector('[data-slot="app-sidebar-mobile-drawer"]'),
      ).toBeTruthy();
    });
    expect(await axe(mobile.baseElement)).toHaveNoViolations();
    mobile.unmount();
  }, 20_000);
});
