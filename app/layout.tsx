import type { Metadata } from "next";
import {
  EB_Garamond,
  Figtree,
  Inter,
  Ubuntu_Sans_Mono,
} from "next/font/google";
import type { ReactNode } from "react";

import "@/app/globals.css";

import { gtWalsheim } from "@remoui/gt-walsheim";
import { ShowcaseShell } from "@/components/showcase/showcase-shell";
import { ThemeProvider } from "@/lib/theme/use-theme";
import { getThemeInitScript, getThemeLookPreset } from "@/lib/theme/script";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const ebGaramond = EB_Garamond({
  subsets: ["latin"],
  variable: "--font-eb-garamond",
  display: "swap",
});
const ubuntuSansMono = Ubuntu_Sans_Mono({
  subsets: ["latin"],
  variable: "--font-ubuntu-sans-mono",
  display: "swap",
});
const figtree = Figtree({
  subsets: ["latin"],
  variable: "--font-figtree",
  display: "swap",
});

// `@remoui/gt-walsheim` resolves to next/font/local when the files exist, or to a
// stub with an empty `variable` when they do not (see next.config.ts).
const fontVariableClassName = [
  inter.variable,
  ebGaramond.variable,
  ubuntuSansMono.variable,
  figtree.variable,
  ...(gtWalsheim.variable ? [gtWalsheim.variable] : []),
].join(" ");

export const metadata: Metadata = {
  title: "RemOS UI — Design System",
  description:
    "A portable two-tier design token system, runtime theme engine, and Tailwind v4 + Radix component primitives.",
};

// App-level default theme: follow the OS with the Morning Press / Forest paired
// preset (Paper + Coral in light, Forest + Coral in dark). Users who never touch
// the theme controls keep following this default; nothing is written to storage
// until they change something.
const SHOWCASE_DEFAULT_THEME = getThemeLookPreset("morning-press-forest").settings;

export default function RootLayout({ children }: { children: ReactNode }) {
  // The blocking pre-paint script in <head> resolves the stored theme (or the
  // default above, via prefers-color-scheme) and sets `.dark`,
  // data-theme-* and the theme's CSS vars on <html> before first paint.
  // ThemeProvider's store starts from the same resolution, so it never
  // repaints a different mode. suppressHydrationWarning covers the attributes
  // the script adds to <html>.
  const themeInitScript = getThemeInitScript({
    defaultTheme: SHOWCASE_DEFAULT_THEME,
  });

  return (
    // Font variable classes (--font-inter, …) live on <html> so they share an
    // element with --font-sans (set by the pre-paint script and by
    // applyThemeCssVars at runtime). CSS custom-property substitution resolves
    // at the declaring element, so --font-sans's inner var(--font-X) only
    // resolves when --font-X is defined on the same element.
    // --font-gt-walsheim is only present when the local files exist.
    <html lang="en" className={fontVariableClassName} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <ThemeProvider defaultTheme={SHOWCASE_DEFAULT_THEME}>
          <ShowcaseShell>{children}</ShowcaseShell>
        </ThemeProvider>
      </body>
    </html>
  );
}
