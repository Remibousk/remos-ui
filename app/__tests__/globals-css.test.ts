import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import {
  BASE_COLOR_IDS,
  CATEGORY_COLOR_IDS,
  SCALE_STEPS,
} from "@/lib/theme/base-scales";
import {
  DEFAULT_THEME_SETTINGS,
  resolveThemeAppearance,
  resolveThemeCssVars,
} from "@/lib/theme/theme-customization";

const globalsCss = fs.readFileSync(
  path.resolve(process.cwd(), "app/globals.css"),
  "utf8",
);
const css = fs.readFileSync(
  path.resolve(process.cwd(), "styles/remos-ui.css"),
  "utf8",
);

const rootBlockMatch = css.match(/:root\s*\{([\s\S]*?)\n\}/);
const rootBlock = rootBlockMatch?.[1] ?? "";
const themeBlockMatch = css.match(/@theme inline\s*\{([\s\S]*?)\n\}/);
const themeBlock = themeBlockMatch?.[1] ?? "";
const layerBaseMatch = css.match(/@layer base\s*\{([\s\S]*?)\n\}/);
const layerBaseBlock = layerBaseMatch?.[1] ?? "";

describe("styles/remos-ui.css & app/globals.css hardening", () => {
  it("imports shared styles/remos-ui.css from app/globals.css without duplicating tokens", () => {
    expect(globalsCss).toContain('@import "tailwindcss";');
    expect(globalsCss).toContain('@import "../styles/remos-ui.css";');
    expect(globalsCss).not.toContain(":root {");
    expect(globalsCss).not.toContain("@theme inline");

    expect(css).not.toContain('@import "tailwindcss"');
    expect(css).not.toContain(".os-scrollbar");
  });
  it("declares @custom-variant dark supporting both .dark and data-theme-appearance", () => {
    expect(css).toMatch(
      /@custom-variant dark\s+\(&:where\(\.dark,\s*\.dark \*,\s*\[data-theme-appearance="dark"\],\s*\[data-theme-appearance="dark"\] \*\)\);/,
    );
  });

  it("wraps base resets inside @layer base", () => {
    expect(layerBaseBlock).toContain("box-sizing: border-box");
    expect(layerBaseBlock).toContain("body {");
    expect(layerBaseBlock).toContain("code,");
    expect(layerBaseBlock).toContain("button:not(:disabled)");
  });

  it("sets inverse text color on elevation-4", () => {
    expect(css).toMatch(
      /@utility elevation-4\s*\{[^}]*background:\s*var\(--bg-inverse\);[^}]*color:\s*var\(--text-inverse\);/,
    );
  });

  it("aligns :root defaults with DEFAULT_THEME_SETTINGS", () => {
    const appearance = resolveThemeAppearance(DEFAULT_THEME_SETTINGS);
    const defaults = resolveThemeCssVars(DEFAULT_THEME_SETTINGS, appearance);

    expect(rootBlock).toContain(`--gray-1: ${defaults["--gray-1"]};`);
    expect(rootBlock).toContain(`--accent-9: ${defaults["--accent-9"]};`);
    expect(rootBlock).toContain(
      `--radius: var(--radius-${DEFAULT_THEME_SETTINGS.radius.presetId});`,
    );
    expect(rootBlock).toContain(
      `--radius-window: var(--radius-window-${DEFAULT_THEME_SETTINGS.radius.presetId});`,
    );
  });

  it("defines status alpha scales and 7-hue category tokens in :root and @theme inline", () => {
    for (const id of BASE_COLOR_IDS) {
      for (const step of SCALE_STEPS) {
        expect(rootBlock).toContain(`--${id}-a${step}:`);
        expect(themeBlock).toContain(`--color-${id}-a${step}: var(--${id}-a${step});`);
      }
    }

    for (const hue of CATEGORY_COLOR_IDS) {
      expect(rootBlock).toContain(`--category-${hue}:`);
      expect(rootBlock).toContain(`--category-${hue}-20:`);
      expect(rootBlock).toContain(`--category-${hue}-60:`);
      expect(themeBlock).toContain(`--color-category-${hue}: var(--category-${hue});`);
      expect(themeBlock).toContain(
        `--color-category-${hue}-20: var(--category-${hue}-20);`,
      );
      expect(themeBlock).toContain(
        `--color-category-${hue}-60: var(--category-${hue}-60);`,
      );
    }
  });

  it("removes colliding --color-* registrations and obsolete sticky tokens", () => {
    const forbidden = [
      "--color-subtle:",
      "--color-default:",
      "--color-strong:",
      "--color-active:",
      "--color-focus:",
      "--color-primary:",
      "--color-secondary:",
      "--color-input:",
      "--color-sticky-",
    ];
    for (const token of forbidden) {
      expect(themeBlock).not.toContain(token);
    }

    expect(themeBlock).toContain("--border-color-subtle: var(--border-subtle);");
    expect(themeBlock).toContain("--border-color-default: var(--border-default);");
    expect(themeBlock).toContain("--border-color-input: var(--input-border);");
    expect(themeBlock).toContain("--text-color-primary: var(--text-primary);");
    expect(themeBlock).toContain("--background-color-primary: var(--primary);");
    expect(themeBlock).toContain("--ring-color-focus: var(--border-focus);");
  });
});
