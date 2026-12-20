# @remos/ui (RemOS UI)

A portable design system extracted from [RemOS](https://remibousk.com): a two-tier
OKLCH design-token layer, a runtime theme engine, and accessible Tailwind CSS v4 +
Radix UI primitives. It ships as a publishable **`@remos/ui` library package**
alongside a live Next.js 16 showcase/playground.

Built with Next.js 16 (App Router), React 19, TypeScript, and Tailwind CSS v4.

## Install & Consume (Next.js 16 + Tailwind CSS v4)

### 1. Install the package

Install from your registry or link a local checkout during development:

```bash
# Local sibling repo development
npm install file:../remos-ui

# Or from npm / private registry once published
npm install @remos/ui
```

`@remos/ui` declares `react` (`^19.0.0`), `react-dom` (`^19.0.0`), `lucide-react`,
and `tailwindcss` (`^4.0.0`) as **peer dependencies** so your app never bundles
duplicate copies.

> **Local dev note:** When linking via `file:../remos-ui`, run `npm run build:lib`
> inside `remos-ui` (or let `prepack` run during packing) whenever you update
> library exports so `dist/` stays fresh.

### 2. Import the stylesheet and register `@source`

In your app's `app/globals.css`, import Tailwind first, then `@remos/ui/styles.css`,
and point Tailwind v4's `@source` directive at the built library so every utility
class used by `@remos/ui` primitives is scanned:

```css
@import "tailwindcss";
@import "@remos/ui/styles.css";
@source "../node_modules/@remos/ui/dist";
```

`@remos/ui/styles.css` ships the two-tier CSS custom properties, `@custom-variant dark`,
`@theme inline` mappings, `elevation-*` / `type-*` utilities, and `@layer base`
defaults — without duplicating `@import "tailwindcss"` or showcase-only rules.

### 3. Wire `getThemeInitScript` and `ThemeProvider` in `app/layout.tsx`

Import server-safe helpers from **`@remos/ui/theme/script`** (no `"use client"`)
and wrap your app with **`ThemeProvider`** from **`@remos/ui/theme`** (client
module). Define your app's default theme once and pass it to both:

```tsx
// app/layout.tsx (Server Component)
import type { ReactNode } from "react";
import "./globals.css";

import { ThemeProvider } from "@remos/ui/theme";
import {
  getThemeInitScript,
  getThemeLookPreset,
  type ThemeSettingsInput,
} from "@remos/ui/theme/script";

// Follow the OS: Morning Press (Paper + Coral) in light, Forest in dark.
const defaultTheme: ThemeSettingsInput = {
  ...getThemeLookPreset("morning-press").settings,
  mode: "system",
  neutral: { lightPaletteId: "paper", darkPaletteId: "forest" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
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
}
```

How the default theme behaves:

- **`defaultTheme` is optional** and can be a full or partial `ThemeSettings`
  (`ThemeSettingsInput`). Missing or invalid fields fall back to
  `DEFAULT_THEME_SETTINGS` (Light, Paper / Forest, Coral, Inter, Medium).
  Without it, both the script and the provider use `DEFAULT_THEME_SETTINGS`.
- **System appearance** resolves through `prefers-color-scheme`. The light look
  uses `neutral.lightPaletteId` and the dark look uses `neutral.darkPaletteId`;
  accent, font and radius are shared.
- **It applies only while nothing valid is stored**, and it is never written to
  storage. Storage changes only when the user calls `setTheme` (for example via
  `ThemeSwitcherControls`). Users who never change the theme pick up a new
  default on their next visit.
- **Pass the same value to both.** The blocking script sets `.dark`,
  `data-theme-mode`, `data-theme-appearance`, `color-scheme` and the theme's CSS
  vars on `<html>` before first paint. `ThemeProvider`'s store starts from the
  same resolution (stored theme, else `defaultTheme`, with System resolved
  through `matchMedia`), so it never repaints a different mode.
- **Hydration-safe.** During SSR and the hydration pass, `useTheme()` /
  `useSettings()` return `defaultTheme` (and `"light"` for a System
  `resolvedAppearance`), so markup always matches the server. React re-renders
  with the real client values right after hydrating. Keep
  `suppressHydrationWarning` on `<html>`: the script adds attributes to it.

### 4. Use primitives and theme hooks

```tsx
"use client";

import { Button, ThemeSwitcherControls, useThemeSwitcherControls } from "@remos/ui";
import { useTheme } from "@remos/ui/theme";

export function ThemeToolbar() {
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
}
```

## Package entrypoints

| Entrypoint | RSC Boundary | Contents |
|---|---|---|
| `@remos/ui` | `"use client"` | All 9 UI primitives + prop/variant types, `ThemeSwitcherControls`, `useThemeSwitcherControls`, `cn` |
| `@remos/ui/theme` | `"use client"` | `ThemeProvider` (with optional `defaultTheme`), `useTheme`, `useSettings`, `useResolvedThemeAppearance`, `setTheme`, plus all presets, palettes, scale generators, and validation helpers |
| `@remos/ui/theme/script` | Server-safe (no `"use client"`) | `getThemeInitScript` (with optional `defaultTheme`), `resolveDefaultTheme`, `ThemeSettingsInput`, `buildThemeVarsCachePayload`, `THEME_STORAGE_KEY`, `THEME_VARS_CACHE_KEY`, `DEFAULT_THEME_SETTINGS`, `THEME_PRESETS`, `resolveThemeCssVars`, `resolveThemeAppearance`, category & OKLCH helpers, validation helpers |
| `@remos/ui/styles.css` | CSS | Two-tier tokens, `@custom-variant dark`, `@theme inline`, elevation/type utilities, and `@layer base` |

## Repository layout

```
styles/
  remos-ui.css             Single source of truth for design-system CSS (shipped as dist/styles.css)
app/
  globals.css              Showcase stylesheet importing tailwindcss + ../styles/remos-ui.css
  layout.tsx               Loads fonts, runs the pre-paint script, wraps ThemeProvider with the default theme
  page.tsx                 Renders the docs showcase
lib/
  entry-ui.ts              Top-level @remos/ui barrel (primitives + ThemeSwitcherControls + cn)
  utils.ts                 cn() — clsx + tailwind-merge (window-radius, type-*, elevation-* aware)
  theme/
    index.ts               Client @remos/ui/theme barrel
    script.ts              Server-safe @remos/ui/theme/script barrel
    base-scales.ts         OKLCH 12-step scale generator + 7-hue category colors (pure)
    theme-customization.ts Accent/neutral/font/radius presets + applyThemeCssVars
    theme-presets.ts       Named look presets (mode + accent + palette + font + radius)
    theme-validation.ts    Pure theme validation & localStorage sanitization helpers
    css-color.ts           CSS color -> hex parsing
    theme-script.ts        Blocking pre-paint FOUC-free script helper
    use-theme.tsx          localStorage-backed ThemeProvider / useTheme / useSettings / setTheme
components/
  ui/
    index.ts               Barrel exporting all UI primitives and prop/variant types
    *.tsx                  9 hardened primitives (Button, IconButton, ButtonGroup, DropdownMenu, Switch, Slider, Breadcrumb, SelectorTile, Spinner)
  theme/                   ThemeSwitcherControls (preset/mode/accent/background/font/radius)
  showcase/                The docs site (sidebar + per-component pages)
```

## The token system

Colors, radius, and type are defined as a **two-tier** system in
[`styles/remos-ui.css`](styles/remos-ui.css) (imported by
[`app/globals.css`](app/globals.css) and shipped as `@remos/ui/styles.css`):

- **Tier 1 — base scales.** `gray`, `accent`, `blue`, `green`, `amber`, `red`,
  each with 12 solid steps (`--gray-1` … `--gray-12`) and 12 alpha steps
  (`--gray-a1` … `--gray-a12`), plus the 7-hue theme-adaptive category palette
  (`--category-purple`, `--category-blue`, `--category-green`, `--category-yellow`,
  `--category-orange`, `--category-red`, `--category-sky` with `-20` and `-60`
  alpha steps). The `gray` and `accent` scales are regenerated at runtime from
  the active theme.
- **Tier 2 — semantic tokens.** Roles that reference Tier-1 steps and stay stable
  across light/dark: `--bg-surface`, `--text-primary`, `--border-subtle`,
  `--accent-solid`, `--danger-text`, and so on. Light/dark lives entirely in
  Tier 1 — the semantic layer never changes.

Tailwind v4 exposes these as utilities via the `@theme inline` block, so you write
`bg-surface`, `text-primary`, `border-subtle`, `rounded-window`, `elevation-2`,
`type-lg`, etc., instead of raw hex. Prefer tokenized classes over literal colors.

```tsx
<div className="elevation-2 rounded-window p-4">
  <h2 className="type-lg text-primary">Tokenized</h2>
  <p className="type-sm text-secondary">Everything tracks the active theme.</p>
</div>
```

## The theme engine

Theme is five independent dimensions: **mode** (dark/light/system), **accent**
(10 presets or a custom hex), **background** (7 dark + 6 light neutral palettes),
**font** (4 Google Fonts plus optional local GT Walsheim Pro), and **radius**
(5 presets). **Look presets** apply a complete combination of those dimensions
in one click. Changing any of them regenerates the relevant CSS variables at
runtime and re-skins the whole UI in place — no reload.

### Adding an accent, palette, or look preset

Edit the arrays in
[`lib/theme/theme-customization.ts`](lib/theme/theme-customization.ts):
`ACCENT_PRESETS`, `DARK_NEUTRAL_PALETTES`, `LIGHT_NEUTRAL_PALETTES`,
`FONT_PRESETS`, `RADIUS_PRESETS`. A new accent needs only a seed hex — the OKLCH
generator derives the full 12-step scale for both light and dark.

Named looks live in
[`lib/theme/theme-presets.ts`](lib/theme/theme-presets.ts). Each one is a full
`ThemeSettings` snapshot. The Framer rebuild of remibousk.com is **Velvet Folio**
(Velvet neutrals, Heather accent, GT Walsheim Pro).

GT Walsheim Pro is optional and local — drop the `.woff2` files into
`fonts/gt-walsheim/` (gitignored; not shipped). Without them, Velvet Folio and
the `gt-walsheim` font preset fall back to Inter; everything else about the look
still applies.

## The primitives

Nine token-driven, accessible primitives under
[`components/ui/`](components/ui) (exported from [`components/ui/index.ts`](components/ui/index.ts)):
`Button`, `ButtonGroup`, `Breadcrumb`, `DropdownMenu`, `IconButton`,
`SelectorTile`, `Slider`, `Spinner`, `Switch`.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the showcase docs site at `http://localhost:3000` |
| `npm run build` | Production build of the Next.js showcase site |
| `npm run build:lib` | Build publishable `@remos/ui` bundles, `.d.ts` files, and `dist/styles.css` with `tsup` |
| `npm run prepack` | Runs `build:lib` automatically before `npm pack` / `npm publish` |
| `npm run start` | Serve the production showcase build |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Run Vitest unit, accessibility, and package smoke tests |

## License

MIT — see [LICENSE](LICENSE).
