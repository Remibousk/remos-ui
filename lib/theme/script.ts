/**
 * Server-safe theme entrypoint (`@remos/ui/theme/script`).
 *
 * Intentionally has NO `"use client"` directive and zero React imports so
 * Next.js App Router Server Components (such as `app/layout.tsx`) can call
 * `getThemeInitScript()`, `resolveThemeCssVars()`, and read presets/constants
 * at request or build time.
 */

export {
  BASE_COLOR_IDS,
  BASE_SCALES,
  BASE_SEED_HEX,
  CATEGORY_COLOR_IDS,
  CATEGORY_COLORS,
  deriveAlphaScale,
  generateChromaticScale,
  generateChromaticScaleSet,
  generateSolidScale,
  getContrastRatio,
  getRelativeLuminance,
  hexToOklch,
  hexToRgb,
  oklchToHex,
  rgbToHex,
  SCALE_STEPS,
  type BaseColorId,
  type CategoryColorId,
  type CategoryColorSet,
  type CategoryColorStep,
  type ChromaticScale,
  type ChromaticScaleSet,
  type Scale12,
  type ScaleStep,
  type SolidScaleOptions,
} from "./base-scales";
export { cssColorToHex } from "./css-color";
export * from "./theme-customization";
export * from "./theme-presets";
export * from "./theme-script";
export * from "./theme-validation";
