"use client";

import {
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";

import {
  ACCENT_PRESET_IDS,
  applyThemeCssVars,
  DARK_NEUTRAL_PALETTE_IDS,
  DEFAULT_THEME_SETTINGS,
  FONT_PRESET_IDS,
  LIGHT_NEUTRAL_PALETTE_IDS,
  normalizeHexColor,
  RADIUS_PRESET_IDS,
  resolveThemeAppearance,
  THEME_MODES,
  type AccentPresetId,
  type DarkNeutralPaletteId,
  type FontPresetId,
  type LightNeutralPaletteId,
  type RadiusPresetId,
  type ThemeAccent,
  type ThemeAppearance,
  type ThemeMode,
  type ThemeSettings,
} from "@/lib/theme/theme-customization";
import {
  buildThemeVarsCachePayload,
  getThemeInitScript,
  THEME_STORAGE_KEY,
  THEME_VARS_CACHE_KEY,
} from "@/lib/theme/theme-script";

export { getThemeInitScript, THEME_STORAGE_KEY, THEME_VARS_CACHE_KEY };

/**
 * Standalone theme store for the design system.
 *
 * Uses a localStorage-backed external store with strict validation, a cached
 * CSS-var snapshot for FOUC-free pre-paint hydration, and cross-tab `storage`
 * event sync.
 */

let currentTheme: ThemeSettings = DEFAULT_THEME_SETTINGS;
const listeners = new Set<() => void>();
let isStorageListening = false;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isOneOf<T extends string>(
  list: readonly T[],
  value: unknown,
): value is T {
  return typeof value === "string" && (list as readonly string[]).includes(value);
}

function isThemeAccent(value: unknown): value is ThemeAccent {
  if (!isRecord(value)) return false;
  if (value.mode === "preset") {
    return isOneOf(ACCENT_PRESET_IDS, value.presetId);
  }
  if (value.mode === "custom") {
    return (
      typeof value.color === "string" && normalizeHexColor(value.color) !== null
    );
  }
  return false;
}

export function isThemeSettings(value: unknown): value is ThemeSettings {
  if (!isRecord(value)) return false;
  if (!isOneOf(THEME_MODES, value.mode)) return false;
  if (!isThemeAccent(value.accent)) return false;
  if (
    !isRecord(value.neutral) ||
    !isOneOf(DARK_NEUTRAL_PALETTE_IDS, value.neutral.darkPaletteId) ||
    !isOneOf(LIGHT_NEUTRAL_PALETTE_IDS, value.neutral.lightPaletteId)
  ) {
    return false;
  }
  if (!isRecord(value.font) || !isOneOf(FONT_PRESET_IDS, value.font.presetId)) {
    return false;
  }
  if (
    !isRecord(value.radius) ||
    !isOneOf(RADIUS_PRESET_IDS, value.radius.presetId)
  ) {
    return false;
  }
  return true;
}

export function sanitizeThemeSettings(
  value: unknown,
  fallback: ThemeSettings = DEFAULT_THEME_SETTINGS,
): ThemeSettings {
  if (!isRecord(value)) return fallback;

  const mode: ThemeMode = isOneOf(THEME_MODES, value.mode)
    ? value.mode
    : fallback.mode;

  let accent: ThemeAccent = fallback.accent;
  if (isRecord(value.accent)) {
    if (
      value.accent.mode === "preset" &&
      isOneOf(ACCENT_PRESET_IDS, value.accent.presetId)
    ) {
      accent = { mode: "preset", presetId: value.accent.presetId as AccentPresetId };
    } else if (
      value.accent.mode === "custom" &&
      typeof value.accent.color === "string"
    ) {
      const normalized = normalizeHexColor(value.accent.color);
      if (normalized) {
        accent = { mode: "custom", color: normalized };
      }
    }
  }

  const neutralRecord = isRecord(value.neutral) ? value.neutral : null;
  const darkPaletteId: DarkNeutralPaletteId =
    neutralRecord && isOneOf(DARK_NEUTRAL_PALETTE_IDS, neutralRecord.darkPaletteId)
      ? neutralRecord.darkPaletteId
      : fallback.neutral.darkPaletteId;
  const lightPaletteId: LightNeutralPaletteId =
    neutralRecord && isOneOf(LIGHT_NEUTRAL_PALETTE_IDS, neutralRecord.lightPaletteId)
      ? neutralRecord.lightPaletteId
      : fallback.neutral.lightPaletteId;

  const fontPresetId: FontPresetId =
    isRecord(value.font) && isOneOf(FONT_PRESET_IDS, value.font.presetId)
      ? value.font.presetId
      : fallback.font.presetId;

  const radiusPresetId: RadiusPresetId =
    isRecord(value.radius) && isOneOf(RADIUS_PRESET_IDS, value.radius.presetId)
      ? value.radius.presetId
      : fallback.radius.presetId;

  return {
    mode,
    accent,
    neutral: { darkPaletteId, lightPaletteId },
    font: { presetId: fontPresetId },
    radius: { presetId: radiusPresetId },
  };
}

const RECOGNIZED_THEME_KEYS = ["mode", "accent", "neutral", "font", "radius"] as const;

export function parseStoredTheme(raw: string | null): ThemeSettings | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) return null;
    const hasKnownKey = RECOGNIZED_THEME_KEYS.some((key) => key in parsed);
    if (!hasKnownKey) return null;
    return sanitizeThemeSettings(parsed, DEFAULT_THEME_SETTINGS);
  } catch {
    return null;
  }
}

function readStoredTheme(): { raw: string; theme: ThemeSettings } | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    const theme = parseStoredTheme(raw);
    if (!raw || !theme) return null;
    return { raw, theme };
  } catch {
    return null;
  }
}

function writeThemeCache(rawThemeJson: string, theme: ThemeSettings) {
  if (typeof window === "undefined") return;
  try {
    const payload = buildThemeVarsCachePayload(rawThemeJson, theme);
    window.localStorage.setItem(THEME_VARS_CACHE_KEY, payload);
  } catch {
    // Ignore quota / privacy-mode failures.
  }
}

function notifyListeners() {
  for (const listener of listeners) listener();
}

function handleStorageEvent(event: StorageEvent) {
  if (event.key !== null && event.key !== THEME_STORAGE_KEY) return;
  if (event.newValue === null) {
    currentTheme = DEFAULT_THEME_SETTINGS;
    notifyListeners();
    return;
  }
  const parsed = parseStoredTheme(event.newValue);
  if (parsed) {
    currentTheme = parsed;
    notifyListeners();
  }
}

export function setTheme(next: ThemeSettings) {
  const safe = sanitizeThemeSettings(next, DEFAULT_THEME_SETTINGS);
  currentTheme = safe;
  if (typeof window !== "undefined") {
    try {
      const raw = JSON.stringify(safe);
      window.localStorage.setItem(THEME_STORAGE_KEY, raw);
      writeThemeCache(raw, safe);
    } catch {
      // Ignore quota / privacy-mode failures — the in-memory value still holds.
    }
  }
  notifyListeners();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (typeof window !== "undefined" && !isStorageListening) {
    window.addEventListener("storage", handleStorageEvent);
    isStorageListening = true;
  }
  return () => {
    listeners.delete(listener);
    if (
      typeof window !== "undefined" &&
      isStorageListening &&
      listeners.size === 0
    ) {
      window.removeEventListener("storage", handleStorageEvent);
      isStorageListening = false;
    }
  };
}

function getSnapshot(): ThemeSettings {
  return currentTheme;
}

function getServerSnapshot(): ThemeSettings {
  return DEFAULT_THEME_SETTINGS;
}

export function useSettings(): { theme: ThemeSettings } {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return { theme };
}

export function useResolvedThemeAppearance(mode: ThemeMode): ThemeAppearance {
  const [systemAppearance, setSystemAppearance] =
    useState<ThemeAppearance>("dark");

  useEffect(() => {
    if (mode !== "system") return;
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const update = (matches: boolean) =>
      setSystemAppearance(matches ? "dark" : "light");

    update(mediaQuery.matches);
    const handleChange = (event: MediaQueryListEvent) => update(event.matches);
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, [mode]);

  return resolveThemeAppearance(mode, systemAppearance);
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  return (
    <>
      <ThemeHydrator />
      <ThemeRootSync />
      {children}
    </>
  );
}

/**
 * Syncs React store state with any persisted theme after hydration (the
 * blocking pre-paint script in `app/layout.tsx` already applied DOM classes
 * and cached CSS variables before first paint).
 */
function ThemeHydrator() {
  useEffect(() => {
    const stored = readStoredTheme();
    if (!stored) return;
    const normalizedRaw = JSON.stringify(stored.theme);
    currentTheme = stored.theme;
    // Keep the raw stored string and cache aligned so the next page load hits the fast path.
    if (stored.raw !== normalizedRaw) {
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, normalizedRaw);
      } catch {
        // Ignore quota / privacy-mode failures.
      }
      writeThemeCache(normalizedRaw, stored.theme);
    } else {
      try {
        const existingCache = window.localStorage.getItem(THEME_VARS_CACHE_KEY);
        const parsedCache = existingCache ? JSON.parse(existingCache) : null;
        if (!parsedCache || parsedCache.raw !== stored.raw) {
          writeThemeCache(stored.raw, stored.theme);
        }
      } catch {
        writeThemeCache(stored.raw, stored.theme);
      }
    }
    notifyListeners();
  }, []);
  return null;
}

function ThemeRootSync() {
  const { theme } = useSettings();
  const appearance = useResolvedThemeAppearance(theme.mode);

  useEffect(() => {
    applyThemeCssVars(document.documentElement, theme, appearance);
  }, [appearance, theme]);

  return null;
}
