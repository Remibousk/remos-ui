import Link from "next/link";

import { DsSection } from "@/components/showcase/components/ds-section";
import {
  SHOWCASE_PAGES,
  SHOWCASE_SECTION_DESCRIPTIONS,
  SHOWCASE_SECTION_LABELS,
  SHOWCASE_SECTION_ORDER,
  type ShowcasePageMeta,
  type ShowcasePageSection,
} from "@/components/showcase/showcase-pages";
import { Badge } from "@/components/ui/badge";

const COMPONENT_PAGE_COUNT = SHOWCASE_PAGES.filter(
  (page) => page.section === "components",
).length;

const FOUNDATION_PAGE_COUNT = SHOWCASE_PAGES.filter(
  (page) => page.section === "foundations" && page.id !== "introduction",
).length;

const ENTRYPOINTS = [
  {
    subpath: "@remos/ui",
    boundary: '"use client"',
    contents:
      "All 35 UI primitives & composites, ThemeSwitcherControls, useThemeSwitcherControls, and cn()",
  },
  {
    subpath: "@remos/ui/theme",
    boundary: '"use client"',
    contents:
      "ThemeProvider, useTheme, useSettings, useResolvedThemeAppearance, setTheme, presets, and palettes",
  },
  {
    subpath: "@remos/ui/theme/script",
    boundary: "Server-safe",
    contents:
      "getThemeInitScript, getThemeLookPreset, resolveDefaultTheme, resolveThemeCssVars, and pure scale helpers",
  },
  {
    subpath: "@remos/ui/styles.css",
    boundary: "CSS",
    contents:
      "Two-tier OKLCH tokens, @custom-variant dark, @theme inline, elevation-* / type-* utilities, and @layer base",
  },
] as const;

export function IntroductionPage({
  pages = SHOWCASE_PAGES,
}: {
  pages?: readonly ShowcasePageMeta[];
}) {
  const entries = pages.filter((page) => page.id !== "introduction");
  const grouped = new Map<ShowcasePageSection, ShowcasePageMeta[]>();
  for (const section of SHOWCASE_SECTION_ORDER) {
    grouped.set(section, []);
  }
  for (const page of entries) {
    grouped.get(page.section)?.push(page);
  }

  return (
    <div className="space-y-10">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="accent">@remos/ui</Badge>
          <Badge variant="neutral">{FOUNDATION_PAGE_COUNT} foundations</Badge>
          <Badge variant="neutral">
            35 primitives · {COMPONENT_PAGE_COUNT} component guides
          </Badge>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-primary">
          RemOS UI
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-secondary">
          A portable design system: a two-tier OKLCH token layer, a FOUC-free
          runtime theme engine, and 35 accessible Tailwind CSS v4 + Radix UI
          primitives and productivity composites. Browse the foundations or open
          any component guide below — switch presets or theme axes from the
          sidebar and watch every token adapt live.
        </p>
      </div>

      <DsSection
        title="Quick start"
        description="Install @remos/ui, import the stylesheet with Tailwind v4 @source scanning, wire the pre-paint theme script in your root layout, and import primitives."
      >
        <div className="space-y-4">
          <CodeSnippet
            label="1. Stylesheet — app/globals.css"
            code={`@import "tailwindcss";
@import "@remos/ui/styles.css";
@source "../node_modules/@remos/ui/dist";`}
          />

          <CodeSnippet
            label="2. FOUC-free Theme Setup — app/layout.tsx"
            code={`import "./globals.css";
import { ThemeProvider } from "@remos/ui/theme";
import { getThemeInitScript, getThemeLookPreset } from "@remos/ui/theme/script";

const defaultTheme = getThemeLookPreset("morning-press-forest").settings;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: getThemeInitScript({ defaultTheme }),
          }}
        />
      </head>
      <body>
        <ThemeProvider defaultTheme={defaultTheme}>{children}</ThemeProvider>
      </body>
    </html>
  );
}`}
          />

          <CodeSnippet
            label="3. Primitives & Theme Controls"
            code={`"use client";

import { Button, ThemeSwitcherControls, useThemeSwitcherControls } from "@remos/ui";
import { useTheme } from "@remos/ui/theme";

export function ThemeBar() {
  const { theme, resolvedAppearance, setTheme } = useTheme();
  const { controls } = useThemeSwitcherControls();

  return (
    <div className="flex items-center gap-3">
      <Button
        variant="secondary"
        onClick={() =>
          setTheme({
            ...theme,
            mode: resolvedAppearance === "dark" ? "light" : "dark",
          })
        }
      >
        Toggle {resolvedAppearance === "dark" ? "Light" : "Dark"}
      </Button>
      <ThemeSwitcherControls controls={controls} testIdPrefix="theme" />
    </div>
  );
}`}
          />

          <div className="overflow-x-auto rounded-window border border-subtle">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-subtle bg-gray-a2">
                  <th className="px-4 py-2.5 font-medium text-primary">
                    Entrypoint
                  </th>
                  <th className="px-4 py-2.5 font-medium text-primary">
                    Boundary
                  </th>
                  <th className="px-4 py-2.5 font-medium text-primary">
                    Exports
                  </th>
                </tr>
              </thead>
              <tbody className="text-secondary">
                {ENTRYPOINTS.map((entry, index) => (
                  <tr
                    key={entry.subpath}
                    className={
                      index < ENTRYPOINTS.length - 1
                        ? "border-b border-subtle/50"
                        : undefined
                    }
                  >
                    <td className="whitespace-nowrap px-4 py-2.5 type-xs text-primary">
                      <code>{entry.subpath}</code>
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5 type-xs">
                      {entry.boundary}
                    </td>
                    <td className="px-4 py-2.5 text-xs">{entry.contents}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </DsSection>

      {SHOWCASE_SECTION_ORDER.map((section) => {
        const sectionPages = grouped.get(section) ?? [];
        if (sectionPages.length === 0) return null;

        return (
          <DsSection
            key={section}
            title={SHOWCASE_SECTION_LABELS[section]}
            description={SHOWCASE_SECTION_DESCRIPTIONS[section]}
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {sectionPages.map((page) => (
                <PageCard
                  key={page.id}
                  href={page.href}
                  label={page.label}
                  detail={page.description}
                />
              ))}
            </div>
          </DsSection>
        );
      })}
    </div>
  );
}

function CodeSnippet({ label, code }: { label: string; code: string }) {
  return (
    <div className="overflow-hidden rounded-window border border-subtle bg-gray-a2">
      <div className="border-b border-subtle/70 px-4 py-2 type-xs font-medium text-secondary">
        {label}
      </div>
      <pre className="overflow-x-auto p-4 type-xs leading-relaxed text-primary">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function PageCard({
  href,
  label,
  detail,
}: {
  href: string;
  label: string;
  detail?: string;
}) {
  return (
    <Link
      href={href}
      className="group flex flex-col items-start rounded-window border border-subtle bg-gray-a2 px-4 py-3 text-left transition-colors hover:border-accent/60 hover:bg-gray-a3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
    >
      <span className="text-sm font-medium text-primary group-hover:text-accent">
        {label}
      </span>
      {detail ? (
        <>
          {" "}
          <span className="mt-0.5 text-xs text-secondary">{detail}</span>
        </>
      ) : null}
    </Link>
  );
}
