import { act, render, screen } from "@testing-library/react";
import { StrictMode } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  DEFAULT_THEME_SETTINGS,
  getThemeLookPreset,
  LIGHT_NEUTRAL_PALETTES,
  DARK_NEUTRAL_PALETTES,
  type ThemeSettings,
} from "@/lib/theme/script";
import {
  buildThemeVarsCachePayload,
  getThemeInitScript,
  THEME_STORAGE_KEY,
  THEME_VARS_CACHE_KEY,
} from "@/lib/theme/theme-script";
import {
  parseStoredTheme,
  resolveDefaultTheme,
  type ThemeSettingsInput,
} from "@/lib/theme/theme-validation";

/**
 * LifeTimeline's default: System appearance, Morning Press (Paper + Coral) in
 * light and Forest in dark.
 */
const MORNING_PRESS_SYSTEM: ThemeSettingsInput = {
  ...getThemeLookPreset("morning-press").settings,
  mode: "system",
};

const DARK_SAMPLE_THEME: ThemeSettings = {
  mode: "dark",
  accent: { mode: "preset", presetId: "violet" },
  neutral: { darkPaletteId: "velvet", lightPaletteId: "canvas" },
  font: { presetId: "figtree" },
  radius: { presetId: "lg" },
};

const PAPER_50 = LIGHT_NEUTRAL_PALETTES.find((p) => p.id === "paper")!.scale[50];
const FOREST_50 = DARK_NEUTRAL_PALETTES.find((p) => p.id === "forest")!.scale[50];

type MediaListener = (event: MediaQueryListEvent) => void;

/** Mocks `prefers-color-scheme` and returns a function that flips it. */
function mockSystemAppearance(initial: "light" | "dark") {
  let dark = initial === "dark";
  const changeListeners = new Set<MediaListener>();
  vi.spyOn(window, "matchMedia").mockImplementation((query: string) => ({
    get matches() {
      return query.includes("dark") ? dark : !dark;
    },
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: (_type: string, listener: MediaListener) => {
      changeListeners.add(listener);
    },
    removeEventListener: (_type: string, listener: MediaListener) => {
      changeListeners.delete(listener);
    },
    dispatchEvent: () => false,
  }) as unknown as MediaQueryList);
  return (next: "light" | "dark") => {
    dark = next === "dark";
    for (const listener of changeListeners) {
      listener({ matches: dark } as MediaQueryListEvent);
    }
  };
}

/** Records every `class` and `data-theme-appearance` value `<html>` ever had. */
function watchRootAppearance() {
  const root = document.documentElement;
  const observer = new MutationObserver(() => {});
  observer.observe(root, {
    attributes: true,
    attributeOldValue: true,
    attributeFilter: ["class", "data-theme-appearance"],
  });
  return () => {
    const records = observer.takeRecords();
    observer.disconnect();
    const appearances = new Set<string>();
    let everDark = root.classList.contains("dark");
    for (const record of records) {
      if (record.attributeName === "class") {
        if ((record.oldValue ?? "").split(/\s+/).includes("dark")) everDark = true;
      } else if (record.oldValue) {
        appearances.add(record.oldValue);
      }
    }
    if (root.dataset.themeAppearance) appearances.add(root.dataset.themeAppearance);
    return { everDark, appearances: [...appearances] };
  };
}

/**
 * Loads a fresh copy of the theme store, like a full page load. React itself
 * is an external dependency, so it stays shared with Testing Library.
 */
async function loadFreshThemeModule() {
  vi.resetModules();
  return import("@/lib/theme/use-theme");
}

function resetRoot() {
  const root = document.documentElement;
  root.className = "";
  root.removeAttribute("style");
  root.removeAttribute("data-theme-mode");
  root.removeAttribute("data-theme-appearance");
}

beforeEach(() => {
  window.localStorage.clear();
  resetRoot();
});

afterEach(() => {
  vi.restoreAllMocks();
  window.localStorage.clear();
  resetRoot();
});

describe("resolveDefaultTheme", () => {
  it("returns the built-in default when no default is given", () => {
    expect(resolveDefaultTheme()).toBe(DEFAULT_THEME_SETTINGS);
    expect(resolveDefaultTheme(null)).toBe(DEFAULT_THEME_SETTINGS);
  });

  it("fills a partial default from the built-in default, per axis", () => {
    expect(
      resolveDefaultTheme({ mode: "system", neutral: { darkPaletteId: "slate" } }),
    ).toEqual({
      ...DEFAULT_THEME_SETTINGS,
      mode: "system",
      neutral: { darkPaletteId: "slate", lightPaletteId: "paper" },
    });
  });

  it("drops invalid fields instead of throwing", () => {
    expect(
      resolveDefaultTheme({
        mode: "sepia" as never,
        accent: { mode: "custom", color: "nope" },
      }),
    ).toEqual(DEFAULT_THEME_SETTINGS);
  });

  it("fills partial stored themes from the app default", () => {
    const appDefault = resolveDefaultTheme(MORNING_PRESS_SYSTEM);
    expect(parseStoredTheme(JSON.stringify({ mode: "dark" }), appDefault)).toEqual({
      ...appDefault,
      mode: "dark",
    });
  });
});

describe("getThemeInitScript({ defaultTheme })", () => {
  it("applies a System default as light on a light OS, with the light look's vars", () => {
    mockSystemAppearance("light");
    new Function(getThemeInitScript({ defaultTheme: MORNING_PRESS_SYSTEM }))();

    const root = document.documentElement;
    expect(root.dataset.themeMode).toBe("system");
    expect(root.dataset.themeAppearance).toBe("light");
    expect(root.classList.contains("dark")).toBe(false);
    expect(root.style.colorScheme).toBe("light");
    expect(root.style.getPropertyValue("--neutral-50")).toBe(PAPER_50);
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
  });

  it("applies a System default as dark on a dark OS, with the dark look's vars", () => {
    mockSystemAppearance("dark");
    new Function(getThemeInitScript({ defaultTheme: MORNING_PRESS_SYSTEM }))();

    const root = document.documentElement;
    expect(root.dataset.themeAppearance).toBe("dark");
    expect(root.classList.contains("dark")).toBe(true);
    expect(root.style.getPropertyValue("--neutral-50")).toBe(FOREST_50);
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
  });

  it("lets a stored theme win over the default", () => {
    mockSystemAppearance("light");
    const raw = JSON.stringify(DARK_SAMPLE_THEME);
    window.localStorage.setItem(THEME_STORAGE_KEY, raw);
    window.localStorage.setItem(
      THEME_VARS_CACHE_KEY,
      buildThemeVarsCachePayload(raw, DARK_SAMPLE_THEME),
    );
    new Function(getThemeInitScript({ defaultTheme: MORNING_PRESS_SYSTEM }))();

    expect(document.documentElement.dataset.themeMode).toBe("dark");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(document.documentElement.style.getPropertyValue("--radius")).toBe("10px");
  });

  it("falls back to the default when the stored value is invalid", () => {
    mockSystemAppearance("dark");
    window.localStorage.setItem(THEME_STORAGE_KEY, "{broken");
    new Function(getThemeInitScript({ defaultTheme: MORNING_PRESS_SYSTEM }))();
    expect(document.documentElement.dataset.themeMode).toBe("system");
    expect(document.documentElement.dataset.themeAppearance).toBe("dark");
  });
});

describe("ThemeProvider defaultTheme", () => {
  it("starts the store at the resolved System appearance on a light OS, with no dark frame", async () => {
    mockSystemAppearance("light");
    const { ThemeProvider, useTheme } = await loadFreshThemeModule();
    new Function(getThemeInitScript({ defaultTheme: MORNING_PRESS_SYSTEM }))();
    const stopWatching = watchRootAppearance();

    const renders: string[] = [];
    function Probe() {
      const { theme, resolvedAppearance } = useTheme();
      renders.push(`${theme.mode}:${resolvedAppearance}:${theme.neutral.lightPaletteId}`);
      return null;
    }

    render(
      <ThemeProvider defaultTheme={MORNING_PRESS_SYSTEM}>
        <Probe />
      </ThemeProvider>,
    );

    expect(renders[0]).toBe("system:light:paper");
    expect(new Set(renders)).toEqual(new Set(["system:light:paper"]));
    const { everDark, appearances } = stopWatching();
    expect(everDark).toBe(false);
    expect(appearances).toEqual(["light"]);
    expect(document.documentElement.style.getPropertyValue("--neutral-50")).toBe(PAPER_50);
  });

  it("starts the store at dark on a dark OS and follows OS changes", async () => {
    const setSystem = mockSystemAppearance("dark");
    const { ThemeProvider, useTheme } = await loadFreshThemeModule();

    const renders: string[] = [];
    function Probe() {
      const { theme, resolvedAppearance } = useTheme();
      renders.push(`${theme.mode}:${resolvedAppearance}`);
      return <span data-testid="probe">{`${theme.mode}:${resolvedAppearance}`}</span>;
    }

    render(
      <ThemeProvider defaultTheme={MORNING_PRESS_SYSTEM}>
        <Probe />
      </ThemeProvider>,
    );

    expect(renders[0]).toBe("system:dark");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(document.documentElement.style.getPropertyValue("--neutral-50")).toBe(FOREST_50);

    act(() => setSystem("light"));
    expect(screen.getByTestId("probe").textContent).toBe("system:light");
    expect(document.documentElement.classList.contains("dark")).toBe(false);
    expect(document.documentElement.style.getPropertyValue("--neutral-50")).toBe(PAPER_50);
  });

  it("never writes the default to storage until the user changes something", async () => {
    mockSystemAppearance("light");
    const setItem = vi.spyOn(Storage.prototype, "setItem");
    const { ThemeProvider, useTheme } = await loadFreshThemeModule();

    function Probe() {
      const { theme, setTheme } = useTheme();
      return (
        <button type="button" onClick={() => setTheme({ ...theme, mode: "dark" })}>
          {theme.mode}
        </button>
      );
    }

    const { rerender } = render(
      <StrictMode>
        <ThemeProvider defaultTheme={MORNING_PRESS_SYSTEM}>
          <Probe />
        </ThemeProvider>
      </StrictMode>,
    );
    rerender(
      <StrictMode>
        <ThemeProvider defaultTheme={{ ...MORNING_PRESS_SYSTEM }}>
          <Probe />
        </ThemeProvider>
      </StrictMode>,
    );

    expect(screen.getByRole("button").textContent).toBe("system");
    expect(setItem).not.toHaveBeenCalled();
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
    expect(window.localStorage.getItem(THEME_VARS_CACHE_KEY)).toBeNull();

    act(() => screen.getByRole("button").click());

    const stored = JSON.parse(window.localStorage.getItem(THEME_STORAGE_KEY)!);
    expect(stored).toEqual({ ...resolveDefaultTheme(MORNING_PRESS_SYSTEM), mode: "dark" });
    expect(window.localStorage.getItem(THEME_VARS_CACHE_KEY)).not.toBeNull();
  });

  it("uses the stored theme over the default", async () => {
    mockSystemAppearance("light");
    window.localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(DARK_SAMPLE_THEME));
    const { ThemeProvider, useTheme } = await loadFreshThemeModule();

    const renders: string[] = [];
    function Probe() {
      const { theme, resolvedAppearance } = useTheme();
      renders.push(`${theme.mode}:${resolvedAppearance}:${theme.neutral.darkPaletteId}`);
      return null;
    }

    render(
      <ThemeProvider defaultTheme={MORNING_PRESS_SYSTEM}>
        <Probe />
      </ThemeProvider>,
    );

    expect(renders[0]).toBe("dark:dark:velvet");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
  });

  it("falls back to the app default (not the built-in one) when storage is cleared in another tab", async () => {
    mockSystemAppearance("dark");
    window.localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(DARK_SAMPLE_THEME));
    const { ThemeProvider, useSettings } = await loadFreshThemeModule();

    function Probe() {
      const { theme } = useSettings();
      return <span data-testid="probe">{`${theme.mode}:${theme.neutral.darkPaletteId}`}</span>;
    }

    render(
      <ThemeProvider defaultTheme={MORNING_PRESS_SYSTEM}>
        <Probe />
      </ThemeProvider>,
    );
    expect(screen.getByTestId("probe").textContent).toBe("dark:velvet");

    act(() => {
      window.localStorage.clear();
      window.dispatchEvent(new StorageEvent("storage", { key: null, newValue: null }));
    });
    expect(screen.getByTestId("probe").textContent).toBe("system:forest");
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
  });
});

describe("ThemeProvider SSR + hydration", () => {
  async function ssrThenHydrate(os: "light" | "dark", stored?: ThemeSettings) {
    const { ThemeProvider, useTheme } = await loadFreshThemeModule();

    function Probe() {
      const { theme, resolvedAppearance } = useTheme();
      return <span data-testid="probe">{`${theme.mode}:${resolvedAppearance}`}</span>;
    }
    const tree = (
      <ThemeProvider defaultTheme={MORNING_PRESS_SYSTEM}>
        <Probe />
      </ThemeProvider>
    );

    // The server has no storage and no matchMedia.
    const html = renderToString(tree);

    mockSystemAppearance(os);
    if (stored) {
      window.localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(stored));
    }
    const container = document.createElement("div");
    container.innerHTML = html;
    document.body.appendChild(container);
    new Function(getThemeInitScript({ defaultTheme: MORNING_PRESS_SYSTEM }))();

    const consoleError = vi.spyOn(console, "error");
    const recoverableErrors: unknown[] = [];
    const stopWatching = watchRootAppearance();
    let root: ReturnType<typeof hydrateRoot> | undefined;
    await act(async () => {
      root = hydrateRoot(container, tree, {
        onRecoverableError: (error) => recoverableErrors.push(error),
      });
    });
    const watched = stopWatching();
    const probeText = container.querySelector("[data-testid=probe]")?.textContent;
    act(() => root?.unmount());
    container.remove();
    return { html, consoleError, recoverableErrors, watched, probeText };
  }

  it("hydrates without mismatch warnings and never paints dark on a light OS", async () => {
    const result = await ssrThenHydrate("light");
    expect(result.html).toContain("system:light");
    expect(result.recoverableErrors).toEqual([]);
    expect(result.consoleError).not.toHaveBeenCalled();
    expect(result.watched.everDark).toBe(false);
    expect(result.watched.appearances).toEqual(["light"]);
    expect(result.probeText).toBe("system:light");
  });

  it("hydrates without mismatch warnings and never paints light on a dark OS", async () => {
    const result = await ssrThenHydrate("dark");
    expect(result.recoverableErrors).toEqual([]);
    expect(result.consoleError).not.toHaveBeenCalled();
    expect(result.watched.appearances).toEqual(["dark"]);
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(result.probeText).toBe("system:dark");
  });

  it("hydrates a stored theme without mismatch warnings or a default-mode frame", async () => {
    const result = await ssrThenHydrate("light", DARK_SAMPLE_THEME);
    expect(result.recoverableErrors).toEqual([]);
    expect(result.consoleError).not.toHaveBeenCalled();
    expect(result.watched.appearances).toEqual(["dark"]);
    expect(result.probeText).toBe("dark:dark");
  });
});
