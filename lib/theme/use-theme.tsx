"use client";

import {
  useEffect,
  useLayoutEffect,
  useSyncExternalStore,
  type ReactNode,
} from "react";

import {
  applyThemeCssVars,
  DEFAULT_THEME_SETTINGS,
  resolveThemeAppearance,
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
import {
  isThemeSettings,
  parseStoredTheme,
  resolveDefaultTheme,
  sanitizeThemeSettings,
  type ThemeSettingsInput,
} from "@/lib/theme/theme-validation";

export {
  getThemeInitScript,
  isThemeSettings,
  parseStoredTheme,
  resolveDefaultTheme,
  sanitizeThemeSettings,
  THEME_STORAGE_KEY,
  THEME_VARS_CACHE_KEY,
};

/**
 * Standalone theme store for the design system.
 *
 * A localStorage-backed external store with strict validation, a cached
 * CSS-var snapshot for FOUC-free pre-paint hydration, and cross-tab `storage`
 * event sync.
 *
 * The store's client snapshot is `storedTheme ?? defaultTheme`, read lazily
 * from localStorage on first access. It resolves exactly like the blocking
 * `getThemeInitScript()` does, so the provider never repaints `<html>` with a
 * different mode than the one the script already applied. The default theme
 * is held in memory only and is never written to storage; only `setTheme()`
 * persists.
 */

const SYSTEM_DARK_QUERY = "(prefers-color-scheme: dark)";

let defaultTheme: ThemeSettings = DEFAULT_THEME_SETTINGS;
let defaultThemeKey = JSON.stringify(DEFAULT_THEME_SETTINGS);
/** `undefined` until storage is first read; `null` when nothing valid is stored. */
let storedTheme: ThemeSettings | null | undefined;
const listeners = new Set<() => void>();
let isStorageListening = false;

function readStoredTheme(): { raw: string; theme: ThemeSettings } | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    const theme = parseStoredTheme(raw, defaultTheme);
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

/**
 * Sets the in-memory default theme. Never
 * touches storage. Called by `ThemeProvider` during render so its children
 * read the app default on their very first render.
 */
function configureDefaultTheme(input: ThemeSettingsInput | undefined) {
  const resolved = resolveDefaultTheme(input);
  const key = JSON.stringify(resolved);
  if (key === defaultThemeKey) return;
  defaultTheme = resolved;
  defaultThemeKey = key;
  // Re-read so stored partial themes are filled from the new default.
  storedTheme = undefined;
}

function handleStorageEvent(event: StorageEvent) {
  if (event.key !== null && event.key !== THEME_STORAGE_KEY) return;
  if (event.newValue === null) {
    storedTheme = null;
    notifyListeners();
    return;
  }
  const parsed = parseStoredTheme(event.newValue, defaultTheme);
  if (parsed) {
    storedTheme = parsed;
    notifyListeners();
  }
}

export function setTheme(next: ThemeSettings) {
  const safe = sanitizeThemeSettings(next, defaultTheme);
  storedTheme = safe;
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
  if (storedTheme === undefined) {
    storedTheme = readStoredTheme()?.theme ?? null;
  }
  return storedTheme ?? defaultTheme;
}

/**
 * Used for SSR and the hydration pass, so client markup matches the server's.
 * React re-renders with `getSnapshot()` right after hydrating.
 */
function getServerSnapshot(): ThemeSettings {
  return defaultTheme;
}

function subscribeToSystemAppearance(onChange: () => void) {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => {};
  }
  const mediaQuery = window.matchMedia(SYSTEM_DARK_QUERY);
  mediaQuery.addEventListener("change", onChange);
  return () => mediaQuery.removeEventListener("change", onChange);
}

/** Same resolution as the pre-paint script: no `matchMedia` means light. */
function getSystemAppearanceSnapshot(): ThemeAppearance {
  return typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia(SYSTEM_DARK_QUERY).matches
    ? "dark"
    : "light";
}

function getServerSystemAppearanceSnapshot(): ThemeAppearance {
  return "light";
}

export function useSettings(): { theme: ThemeSettings } {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return { theme };
}

function useSystemAppearance(): ThemeAppearance {
  return useSyncExternalStore(
    subscribeToSystemAppearance,
    getSystemAppearanceSnapshot,
    getServerSystemAppearanceSnapshot,
  );
}

/**
 * Resolves `mode` to a concrete appearance. In System mode this reads
 * `prefers-color-scheme` synchronously on the first client render (and on
 * every OS change), so it never starts at a hardcoded value. During SSR and
 * the hydration pass it returns `"light"`.
 */
export function useResolvedThemeAppearance(mode: ThemeMode): ThemeAppearance {
  const systemAppearance = useSystemAppearance();
  return resolveThemeAppearance(mode, systemAppearance);
}

export type UseThemeResult = {
  theme: ThemeSettings;
  resolvedAppearance: ThemeAppearance;
  setTheme: (next: ThemeSettings) => void;
};

export function useTheme(): UseThemeResult {
  const { theme } = useSettings();
  const resolvedAppearance = useResolvedThemeAppearance(theme.mode);
  return { theme, resolvedAppearance, setTheme };
}

export type ThemeProviderProps = {
  children: ReactNode;
  /**
   * App-level default theme (full or partial `ThemeSettings`), used while
   * nothing valid is stored. It is never written to storage; storage changes
   * only when the user calls `setTheme`. Pass the same value to
   * `getThemeInitScript({ defaultTheme })`.
   */
  defaultTheme?: ThemeSettingsInput;
};

export function ThemeProvider({ children, defaultTheme }: ThemeProviderProps) {
  // Configure synchronously so children's first render (and the hydration
  // pass's server snapshot) already use the app default. This is idempotent
  // and only mutates module state when the resolved default actually changes.
  configureDefaultTheme(defaultTheme);
  return (
    <>
      <ThemeDefaultNotifier defaultKey={defaultThemeKey} />
      <ThemeHydrator />
      <ThemeRootSync />
      {children}
    </>
  );
}

/**
 * Tells subscribers rendered outside this provider that the default changed.
 * Subscribers whose snapshot is unchanged don't re-render.
 */
function ThemeDefaultNotifier({ defaultKey }: { defaultKey: string }) {
  useEffect(() => {
    notifyListeners();
  }, [defaultKey]);
  return null;
}

/**
 * Resyncs the store with storage on mount (covers same-tab writes made outside
 * `setTheme`; on a fresh page load the lazy first read already matches) and
 * keeps the persisted theme and its CSS-var cache aligned so the next page
 * load takes the pre-paint fast path. Writes nothing when no theme is stored:
 * the default theme is never persisted.
 */
function ThemeHydrator() {
  useEffect(() => {
    const stored = readStoredTheme();
    const next = stored?.theme ?? null;
    if (JSON.stringify(next) !== JSON.stringify(storedTheme ?? null)) {
      storedTheme = next;
      notifyListeners();
    }
    if (!stored) return;
    const normalizedRaw = JSON.stringify(stored.theme);
    if (stored.raw !== normalizedRaw) {
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, normalizedRaw);
      } catch {
        // Ignore quota / privacy-mode failures.
      }
      writeThemeCache(normalizedRaw, stored.theme);
      return;
    }
    try {
      const existingCache = window.localStorage.getItem(THEME_VARS_CACHE_KEY);
      const parsedCache = existingCache ? JSON.parse(existingCache) : null;
      if (!parsedCache || parsedCache.raw !== stored.raw) {
        writeThemeCache(stored.raw, stored.theme);
      }
    } catch {
      writeThemeCache(stored.raw, stored.theme);
    }
  }, []);
  return null;
}

/**
 * Mirrors the store onto `<html>`. It applies the live client snapshot rather
 * than the rendered values: during the hydration pass those are the server
 * snapshot, and applying them would repaint the wrong mode over what the
 * pre-paint script set. The live snapshot resolves exactly like the script.
 */
function ThemeRootSync() {
  const { theme } = useSettings();
  const systemAppearance = useSystemAppearance();

  useLayoutEffect(() => {
    applyThemeCssVars(
      document.documentElement,
      getSnapshot(),
      getSystemAppearanceSnapshot(),
    );
  }, [theme, systemAppearance]);

  return null;
}
