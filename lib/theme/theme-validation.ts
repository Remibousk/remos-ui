import {
  ACCENT_PRESET_IDS,
  DARK_NEUTRAL_PALETTE_IDS,
  DEFAULT_THEME_SETTINGS,
  FONT_PRESET_IDS,
  LIGHT_NEUTRAL_PALETTE_IDS,
  normalizeHexColor,
  RADIUS_PRESET_IDS,
  THEME_MODES,
  type AccentPresetId,
  type DarkNeutralPaletteId,
  type FontPresetId,
  type LightNeutralPaletteId,
  type RadiusPresetId,
  type ThemeAccent,
  type ThemeMode,
  type ThemeNeutral,
  type ThemeSettings,
} from "./theme-customization";

/**
 * A full or partial `ThemeSettings`, used for an app-level default theme.
 * Missing (or invalid) fields fall back to `DEFAULT_THEME_SETTINGS`, and
 * `neutral` can set just one side, e.g. `{ neutral: { darkPaletteId: "forest" } }`.
 *
 * In System appearance, the light look uses `neutral.lightPaletteId` and the
 * dark look uses `neutral.darkPaletteId`; accent, font and radius are shared.
 */
export type ThemeSettingsInput = Partial<Omit<ThemeSettings, "neutral">> & {
  neutral?: Partial<ThemeNeutral>;
};

const RECOGNIZED_THEME_KEYS = ["mode", "accent", "neutral", "font", "radius"] as const;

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

/**
 * Resolves an app-level default theme (full or partial) into complete,
 * validated `ThemeSettings`. Invalid or missing fields fall back to
 * `DEFAULT_THEME_SETTINGS`. Pass the same value to `getThemeInitScript({
 * defaultTheme })` and `<ThemeProvider defaultTheme>` so the pre-paint script
 * and the React store agree.
 */
export function resolveDefaultTheme(
  defaultTheme?: ThemeSettingsInput | null,
): ThemeSettings {
  if (!defaultTheme) return DEFAULT_THEME_SETTINGS;
  return sanitizeThemeSettings(defaultTheme, DEFAULT_THEME_SETTINGS);
}

/**
 * Parses a persisted theme. Fields missing from (or invalid in) the stored
 * object are filled from `fallback`, which should be the app's resolved
 * default theme.
 */
export function parseStoredTheme(
  raw: string | null,
  fallback: ThemeSettings = DEFAULT_THEME_SETTINGS,
): ThemeSettings | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) return null;
    const hasKnownKey = RECOGNIZED_THEME_KEYS.some((key) => key in parsed);
    if (!hasKnownKey) return null;
    return sanitizeThemeSettings(parsed, fallback);
  } catch {
    return null;
  }
}
