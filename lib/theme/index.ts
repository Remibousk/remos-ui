/**
 * Full Theme Engine entrypoint (`@remos/ui/theme`).
 *
 * Includes both the React client bindings (`ThemeProvider`, `useTheme`,
 * `useSettings`, `useResolvedThemeAppearance`, `setTheme`) and all pure
 * theme presets, palettes, scale generators, validation helpers, and types.
 */

export * from "./script";
export {
  setTheme,
  ThemeProvider,
  useResolvedThemeAppearance,
  useSettings,
  useTheme,
  type ThemeProviderProps,
  type UseThemeResult,
} from "./use-theme";
