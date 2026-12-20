import {
  resolveThemeCssVars,
  type ThemeAppearance,
  type ThemeCssVars,
  type ThemeSettings,
} from "./theme-customization";
import { resolveDefaultTheme, type ThemeSettingsInput } from "./theme-validation";

export const THEME_STORAGE_KEY = "remos-ui.theme.v1";
export const THEME_VARS_CACHE_KEY = "remos-ui.theme-vars.v1";

export type ThemeInitScriptOptions = {
  storageKey?: string;
  cacheStorageKey?: string;
  /**
   * App-level default theme (full or partial `ThemeSettings`), used when
   * nothing valid is stored. Pass the same value to `<ThemeProvider
   * defaultTheme>`. It is never written to storage by the script.
   */
  defaultTheme?: ThemeSettingsInput;
};

type CachedThemeVarsPayload = {
  raw: string;
  vars: Partial<Record<ThemeAppearance, ThemeCssVars>>;
};

function escapeJsonForInlineScript(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

/**
 * Serializes the computed CSS variables for a persisted theme so the blocking
 * pre-paint script can apply them before first paint without bundling the
 * OKLCH generator into `<head>`.
 */
export function buildThemeVarsCachePayload(
  rawThemeJson: string,
  theme: ThemeSettings,
): string {
  const vars: Partial<Record<ThemeAppearance, ThemeCssVars>> =
    theme.mode === "system"
      ? {
          light: resolveThemeCssVars(theme, "light"),
          dark: resolveThemeCssVars(theme, "dark"),
        }
      : {
          [theme.mode]: resolveThemeCssVars(theme, theme.mode),
        };
  const payload: CachedThemeVarsPayload = { raw: rawThemeJson, vars };
  return JSON.stringify(payload);
}

/**
 * Returns a blocking inline `<script>` body that restores the user's persisted
 * appearance (`.dark` class, `data-theme-mode`, `data-theme-appearance`,
 * `color-scheme`) and CSS custom properties before first paint. When nothing
 * valid is stored, it applies `defaultTheme` (System mode resolves through
 * `prefers-color-scheme`). If the stored theme's CSS-var cache is missing, the
 * mode is still correct and the default look's vars are applied until
 * `ThemeProvider` mounts.
 *
 * Designed to be embedded in a Next.js App Router `<head>`:
 * ```tsx
 * <script dangerouslySetInnerHTML={{ __html: getThemeInitScript({ defaultTheme }) }} />
 * ```
 */
export function getThemeInitScript(
  options: ThemeInitScriptOptions = {},
): string {
  const storageKey = options.storageKey ?? THEME_STORAGE_KEY;
  const cacheStorageKey = options.cacheStorageKey ?? THEME_VARS_CACHE_KEY;
  const defaultTheme = resolveDefaultTheme(options.defaultTheme);
  const fallbackVars: Record<ThemeAppearance, ThemeCssVars> = {
    light: resolveThemeCssVars(defaultTheme, "light"),
    dark: resolveThemeCssVars(defaultTheme, "dark"),
  };

  const config = escapeJsonForInlineScript({
    storageKey,
    cacheStorageKey,
    defaultMode: defaultTheme.mode,
    fallbackVars,
  });

  return `(function(){try{var c=${config};var el=document.documentElement;var raw=null;try{raw=window.localStorage.getItem(c.storageKey);}catch(e){}var mode=c.defaultMode;if(raw){try{var parsed=JSON.parse(raw);if(parsed&&typeof parsed==='object'&&!Array.isArray(parsed)&&(parsed.mode==='dark'||parsed.mode==='light'||parsed.mode==='system')){mode=parsed.mode;}}catch(e){}}var appearance=mode==='light'||mode==='dark'?mode:(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');el.dataset.themeMode=mode;el.dataset.themeAppearance=appearance;el.style.colorScheme=appearance;el.classList.toggle('dark',appearance==='dark');var applied=false;if(raw){try{var cacheRaw=window.localStorage.getItem(c.cacheStorageKey);if(cacheRaw){var cache=JSON.parse(cacheRaw);var cachedVars=cache&&cache.raw===raw&&cache.vars&&cache.vars[appearance];if(cachedVars&&typeof cachedVars==='object'){var ck=Object.keys(cachedVars);for(var i=0;i<ck.length;i++){el.style.setProperty(ck[i],cachedVars[ck[i]]);}applied=true;}}}catch(e){}}if(!applied){var fv=c.fallbackVars[appearance];if(fv){var fk=Object.keys(fv);for(var j=0;j<fk.length;j++){el.style.setProperty(fk[j],fv[fk[j]]);}}}}catch(e){}})();`;
}
