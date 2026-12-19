import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  BASE_COLOR_IDS,
  BASE_SCALES,
  CATEGORY_COLOR_IDS,
  CATEGORY_COLORS,
  getContrastRatio,
  getRelativeLuminance,
  SCALE_STEPS,
} from "@/lib/theme/base-scales";
import {
  ACCENT_PRESETS,
  applyThemeCssVars,
  DEFAULT_THEME_SETTINGS,
  getAccessibleAccentForeground,
  getNeutralPalettes,
  getNeutralSurfaces,
  resolveDynamicThemeVars,
  resolveThemeCssVars,
  type ThemeSettings,
} from "@/lib/theme/theme-customization";
import {
  buildThemeVarsCachePayload,
  getThemeInitScript,
  THEME_STORAGE_KEY,
  THEME_VARS_CACHE_KEY,
} from "@/lib/theme/theme-script";
import {
  isThemeSettings,
  parseStoredTheme,
  sanitizeThemeSettings,
  setTheme,
  ThemeProvider,
  useSettings,
  useTheme,
} from "@/lib/theme/use-theme";

const DARK_SAMPLE_THEME: ThemeSettings = {
  mode: "dark",
  accent: { mode: "preset", presetId: "violet" },
  neutral: { darkPaletteId: "velvet", lightPaletteId: "canvas" },
  font: { presetId: "figtree" },
  radius: { presetId: "lg" },
};

function ThemeProbe() {
  const { theme } = useSettings();
  return (
    <div data-testid="probe">
      {`${theme.mode}:${theme.accent.mode === "preset" ? theme.accent.presetId : theme.accent.color}:${theme.neutral.darkPaletteId}:${theme.neutral.lightPaletteId}:${theme.font.presetId}:${theme.radius.presetId}`}
    </div>
  );
}

beforeEach(() => {
  window.localStorage.clear();
  document.documentElement.className = "";
  document.documentElement.removeAttribute("style");
  document.documentElement.removeAttribute("data-theme-mode");
  document.documentElement.removeAttribute("data-theme-appearance");
  setTheme(DEFAULT_THEME_SETTINGS);
  window.localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("WCAG 2.1 luminance and contrast helpers", () => {
  it("computes expected relative luminance values", () => {
    expect(getRelativeLuminance("#000000")).toBeCloseTo(0, 6);
    expect(getRelativeLuminance("#ffffff")).toBeCloseTo(1, 6);
    expect(getRelativeLuminance("#777777")).toBeGreaterThan(0.18);
    expect(getRelativeLuminance("#777777")).toBeLessThan(0.2);
  });

  it("computes expected contrast ratios", () => {
    expect(getContrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 5);
    expect(getContrastRatio("#3b82f6", "#3b82f6")).toBeCloseTo(1, 5);
    expect(getContrastRatio("#ffffff", "#000000")).toBeCloseTo(21, 5);
  });

  it("picks the higher-contrast foreground against generated --accent-9 across all presets", () => {
    for (const appearance of ["light", "dark"] as const) {
      for (const preset of ACCENT_PRESETS) {
        const theme: ThemeSettings = {
          ...DEFAULT_THEME_SETTINGS,
          mode: appearance,
          accent: { mode: "preset", presetId: preset.id },
        };
        const vars = resolveDynamicThemeVars(theme, appearance);
        const accent9 = vars["--accent-9"];
        const chosenFg = vars["--accent-foreground"];

        expect(chosenFg).toBe(getAccessibleAccentForeground(accent9));
        const chosenContrast = getContrastRatio(accent9, chosenFg);
        const darkContrast = getContrastRatio(accent9, "#111a28");
        const lightContrast = getContrastRatio(accent9, "#f8fbff");
        expect(chosenContrast).toBe(Math.max(darkContrast, lightContrast));
        expect(chosenContrast).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
});

describe("base scales and category colors", () => {
  it("defines 12 solid and 12 alpha steps for all status colors in light and dark", () => {
    for (const id of BASE_COLOR_IDS) {
      for (const appearance of ["light", "dark"] as const) {
        expect(BASE_SCALES[id][appearance].solid).toHaveLength(12);
        expect(BASE_SCALES[id][appearance].alpha).toHaveLength(12);
      }
    }
  });

  it("defines solid, 20%, and 60% alpha values for all 7 category hues in light and dark", () => {
    expect(CATEGORY_COLOR_IDS).toEqual([
      "purple",
      "blue",
      "green",
      "yellow",
      "orange",
      "red",
      "sky",
    ]);
    for (const hue of CATEGORY_COLOR_IDS) {
      for (const appearance of ["light", "dark"] as const) {
        const step = CATEGORY_COLORS[hue][appearance];
        expect(step.solid).toMatch(/^#[0-9a-f]{6}$/i);
        expect(step.alpha20).toMatch(/, 0\.2\)$/);
        expect(step.alpha60).toMatch(/, 0\.6\)$/);
      }
    }
  });
});

describe("getNeutralSurfaces consistency", () => {
  it("matches resolveDynamicThemeVars gray steps for every light and dark palette", () => {
    for (const appearance of ["light", "dark"] as const) {
      for (const palette of getNeutralPalettes(appearance)) {
        const theme: ThemeSettings = {
          ...DEFAULT_THEME_SETTINGS,
          mode: appearance,
          neutral:
            appearance === "dark"
              ? { ...DEFAULT_THEME_SETTINGS.neutral, darkPaletteId: palette.id as ThemeSettings["neutral"]["darkPaletteId"] }
              : { ...DEFAULT_THEME_SETTINGS.neutral, lightPaletteId: palette.id as ThemeSettings["neutral"]["lightPaletteId"] },
        };
        const vars = resolveDynamicThemeVars(theme, appearance);
        const surfaces = getNeutralSurfaces(palette);

        expect(surfaces.background).toBe(vars["--gray-1"]);
        expect(surfaces.foreground).toBe(vars["--gray-12"]);
        expect(surfaces.windowMuted).toBe(vars["--gray-11"]);
        expect(surfaces.windowBorder).toBe(vars["--gray-a4"]);
        expect(surfaces.windowBorderStrong).toBe(vars["--gray-a6"]);
      }
    }
  });
});

describe("applyThemeCssVars", () => {
  it("toggles .dark class, datasets, colorScheme, status alpha, category, and danger-foreground vars", () => {
    const el = document.documentElement;

    applyThemeCssVars(el, DARK_SAMPLE_THEME, "light");
    expect(el.classList.contains("dark")).toBe(true);
    expect(el.dataset.themeMode).toBe("dark");
    expect(el.dataset.themeAppearance).toBe("dark");
    expect(el.style.colorScheme).toBe("dark");
    expect(el.style.getPropertyValue("--blue-a4")).toBe(BASE_SCALES.blue.dark.alpha[3]);
    expect(el.style.getPropertyValue("--category-purple")).toBe(CATEGORY_COLORS.purple.dark.solid);
    expect(el.style.getPropertyValue("--category-sky-60")).toBe(CATEGORY_COLORS.sky.dark.alpha60);
    expect(el.style.getPropertyValue("--danger-foreground")).toBe(
      getAccessibleAccentForeground(BASE_SCALES.red.dark.solid[8]),
    );

    applyThemeCssVars(el, DEFAULT_THEME_SETTINGS, "dark");
    expect(el.classList.contains("dark")).toBe(false);
    expect(el.dataset.themeMode).toBe("light");
    expect(el.dataset.themeAppearance).toBe("light");
    expect(el.style.colorScheme).toBe("light");
    expect(el.style.getPropertyValue("--blue-a4")).toBe(BASE_SCALES.blue.light.alpha[3]);
    expect(el.style.getPropertyValue("--category-purple")).toBe(CATEGORY_COLORS.purple.light.solid);
    expect(el.style.getPropertyValue("--danger-foreground")).toBe(
      getAccessibleAccentForeground(BASE_SCALES.red.light.solid[8]),
    );
  });

  it("emits only dynamic/appearance-varying vars from resolveThemeCssVars (no duplicated semantic tokens)", () => {
    const vars = resolveThemeCssVars(DEFAULT_THEME_SETTINGS, "light");
    expect(vars["--bg-desktop"]).toBeUndefined();
    expect(vars["--btn-primary-bg"]).toBeUndefined();
    expect(vars["--border-subtle"]).toBeUndefined();
    for (const step of SCALE_STEPS) {
      expect(vars[`--gray-${step}`]).toBeDefined();
      expect(vars[`--gray-a${step}`]).toBeDefined();
      expect(vars[`--accent-${step}`]).toBeDefined();
      expect(vars[`--accent-a${step}`]).toBeDefined();
      expect(vars[`--blue-a${step}`]).toBeDefined();
    }
  });
});

describe("getThemeInitScript", () => {
  it("escapes < characters to prevent closing script tags", () => {
    const script = getThemeInitScript({
      storageKey: "bad</script>key",
    });
    expect(script).not.toContain("</script>");
    expect(script).toContain("\\u003c/script>");
  });

  it("applies default theme cleanly when localStorage is empty", () => {
    const script = getThemeInitScript();
    new Function(script)();
    expect(document.documentElement.dataset.themeMode).toBe("light");
    expect(document.documentElement.dataset.themeAppearance).toBe("light");
    expect(document.documentElement.classList.contains("dark")).toBe(false);
  });

  it("restores a cached dark theme and CSS vars before paint", () => {
    const raw = JSON.stringify(DARK_SAMPLE_THEME);
    window.localStorage.setItem(THEME_STORAGE_KEY, raw);
    window.localStorage.setItem(
      THEME_VARS_CACHE_KEY,
      buildThemeVarsCachePayload(raw, DARK_SAMPLE_THEME),
    );

    new Function(getThemeInitScript())();
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(document.documentElement.dataset.themeMode).toBe("dark");
    expect(document.documentElement.dataset.themeAppearance).toBe("dark");
    expect(document.documentElement.style.getPropertyValue("--radius")).toBe("10px");
    expect(document.documentElement.style.getPropertyValue("--category-purple")).toBe(
      CATEGORY_COLORS.purple.dark.solid,
    );
  });

  it("resolves mode: system using matchMedia", () => {
    const systemTheme: ThemeSettings = { ...DEFAULT_THEME_SETTINGS, mode: "system" };
    window.localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(systemTheme));
    vi.spyOn(window, "matchMedia").mockImplementation((query) => ({
      matches: true,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }));

    new Function(getThemeInitScript())();
    expect(document.documentElement.dataset.themeMode).toBe("system");
    expect(document.documentElement.dataset.themeAppearance).toBe("dark");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
  });

  it("does not throw on corrupt or null localStorage payloads", () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, "{not-valid-json");
    expect(() => new Function(getThemeInitScript())()).not.toThrow();
    expect(document.documentElement.dataset.themeAppearance).toBe("light");

    window.localStorage.setItem(THEME_STORAGE_KEY, "null");
    expect(() => new Function(getThemeInitScript())()).not.toThrow();
  });
});

describe("localStorage validation and sanitization", () => {
  it("rejects null, arrays, and null nested fields in isThemeSettings", () => {
    expect(isThemeSettings(null)).toBe(false);
    expect(isThemeSettings([])).toBe(false);
    expect(
      isThemeSettings({
        mode: "dark",
        accent: null,
        neutral: null,
        font: null,
        radius: null,
      }),
    ).toBe(false);
    expect(
      isThemeSettings({
        ...DEFAULT_THEME_SETTINGS,
        accent: { mode: "custom", color: "not-a-hex" },
      }),
    ).toBe(false);
    expect(isThemeSettings(DEFAULT_THEME_SETTINGS)).toBe(true);
    expect(
      isThemeSettings({
        ...DEFAULT_THEME_SETTINGS,
        accent: { mode: "custom", color: "#abc" },
      }),
    ).toBe(true);
  });

  it("sanitizes partially corrupt objects per-axis and normalizes 3-digit hex", () => {
    const sanitized = sanitizeThemeSettings({
      mode: "dark",
      accent: { mode: "custom", color: "#F0A" },
      neutral: { darkPaletteId: "nonexistent", lightPaletteId: "canvas" },
      font: null,
      radius: { presetId: "sm" },
    });
    expect(sanitized).toEqual({
      mode: "dark",
      accent: { mode: "custom", color: "#ff00aa" },
      neutral: {
        darkPaletteId: DEFAULT_THEME_SETTINGS.neutral.darkPaletteId,
        lightPaletteId: "canvas",
      },
      font: DEFAULT_THEME_SETTINGS.font,
      radius: { presetId: "sm" },
    });
  });

  it("returns null for malformed JSON or unrecognized objects in parseStoredTheme", () => {
    expect(parseStoredTheme(null)).toBeNull();
    expect(parseStoredTheme("")).toBeNull();
    expect(parseStoredTheme("{bad")).toBeNull();
    expect(parseStoredTheme("null")).toBeNull();
    expect(parseStoredTheme("[]")).toBeNull();
    expect(parseStoredTheme(JSON.stringify({ unrelated: true }))).toBeNull();
  });
});

describe("ThemeProvider hydration and cross-tab sync", () => {
  it("hydrates valid persisted theme and survives corrupt localStorage", () => {
    window.localStorage.setItem(
      THEME_STORAGE_KEY,
      JSON.stringify({
        mode: "dark",
        accent: null,
        neutral: null,
        font: null,
        radius: null,
      }),
    );

    render(
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>,
    );

    expect(screen.getByTestId("probe").textContent).toBe(
      "dark:coral:forest:paper:inter:md",
    );
    expect(document.documentElement.classList.contains("dark")).toBe(true);
  });

  it("syncs theme changes and clears across tabs via StorageEvent", () => {
    render(
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>,
    );

    act(() => {
      window.dispatchEvent(
        new StorageEvent("storage", {
          key: THEME_STORAGE_KEY,
          newValue: JSON.stringify(DARK_SAMPLE_THEME),
        }),
      );
    });
    expect(screen.getByTestId("probe").textContent).toBe(
      "dark:violet:velvet:canvas:figtree:lg",
    );
    expect(document.documentElement.classList.contains("dark")).toBe(true);

    act(() => {
      window.dispatchEvent(
        new StorageEvent("storage", {
          key: THEME_STORAGE_KEY,
          newValue: null,
        }),
      );
    });
    expect(screen.getByTestId("probe").textContent).toBe(
      "light:coral:forest:paper:inter:md",
    );
    expect(document.documentElement.classList.contains("dark")).toBe(false);
  });

  it("exposes theme, resolvedAppearance, and setTheme via useTheme()", () => {
    function UseThemeProbe() {
      const { theme, resolvedAppearance, setTheme: updateTheme } = useTheme();
      return (
        <div>
          <span data-testid="use-theme-state">
            {`${theme.mode}:${resolvedAppearance}`}
          </span>
          <button
            type="button"
            onClick={() => updateTheme(DARK_SAMPLE_THEME)}
          >
            Switch
          </button>
        </div>
      );
    }

    render(
      <ThemeProvider>
        <UseThemeProbe />
      </ThemeProvider>,
    );

    expect(screen.getByTestId("use-theme-state").textContent).toBe("light:light");
    act(() => {
      screen.getByRole("button", { name: "Switch" }).click();
    });
    expect(screen.getByTestId("use-theme-state").textContent).toBe("dark:dark");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
  });
});
