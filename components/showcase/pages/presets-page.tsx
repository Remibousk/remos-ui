"use client";

import { DsSection } from "@/components/showcase/components/ds-section";
import { setTheme, useSettings } from "@/lib/theme/use-theme";
import {
  getFontPreset,
  getNeutralPalette,
  getNeutralSurfaces,
  getRadiusPreset,
  type NeutralSurfaces,
  type RadiusPreset,
} from "@/lib/theme/theme-customization";
import {
  THEME_LOOK_PRESETS,
  getThemeLookPresetSwatch,
  matchThemeLookPreset,
  type ThemeLookPreset,
} from "@/lib/theme/theme-presets";
import { cn } from "@/lib/utils";

const SYSTEM_PRESETS = THEME_LOOK_PRESETS.filter(
  (preset) => preset.appearance === "system",
);
const LIGHT_PRESETS = THEME_LOOK_PRESETS.filter(
  (preset) => preset.appearance === "light",
);
const DARK_PRESETS = THEME_LOOK_PRESETS.filter(
  (preset) => preset.appearance === "dark",
);

export function PresetsPage() {
  const { theme } = useSettings();
  const active = matchThemeLookPreset(theme);

  return (
    <div className="space-y-10">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-primary">
          Presets
        </h1>
        <p className="max-w-xl text-sm leading-relaxed text-secondary">
          Named looks that apply mode, accent, background, font, and radius
          together. Pick one here or from the theme panel. Tweaking any
          dimension after that leaves the current mix as Custom.
        </p>
      </div>

      <DsSection
        title="System"
        description="Paired day and night looks that follow your OS appearance. Morning Press / Forest is the default RemOS look."
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {SYSTEM_PRESETS.map((preset) => (
            <PresetCard
              key={preset.id}
              preset={preset}
              active={active?.id === preset.id}
              onSelect={() => setTheme(preset.settings)}
            />
          ))}
        </div>
      </DsSection>

      <DsSection title="Light" description="Day looks, one for each light palette.">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {LIGHT_PRESETS.map((preset) => (
            <PresetCard
              key={preset.id}
              preset={preset}
              active={active?.id === preset.id}
              onSelect={() => setTheme(preset.settings)}
            />
          ))}
        </div>
      </DsSection>

      <DsSection
        title="Dark"
        description="Night looks. Velvet Folio is the remibousk.com rebuild."
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {DARK_PRESETS.map((preset) => (
            <PresetCard
              key={preset.id}
              preset={preset}
              active={active?.id === preset.id}
              onSelect={() => setTheme(preset.settings)}
            />
          ))}
        </div>
      </DsSection>
    </div>
  );
}

function PresetPreviewWindow({
  surfaces,
  accent,
  radius,
  compact = false,
}: {
  surfaces: NeutralSurfaces;
  accent: string;
  radius: RadiusPreset;
  compact?: boolean;
}) {
  return (
    <div
      className="relative h-20 overflow-hidden"
      style={{ background: surfaces.desktop }}
    >
      <div
        className={cn(
          "absolute top-4 h-14 border",
          compact ? "inset-x-2.5" : "inset-x-4",
        )}
        style={{
          background: surfaces.window,
          borderColor: surfaces.windowBorderStrong,
          borderRadius: radius.window,
        }}
      >
        <div
          className={cn(
            "absolute left-3 top-2.5 h-1.5 rounded-full",
            compact ? "w-8" : "w-10",
          )}
          style={{ background: surfaces.windowForeground, opacity: 0.85 }}
        />
        <div
          className={cn(
            "absolute left-3 top-5 h-1 rounded-full",
            compact ? "w-12" : "w-16",
          )}
          style={{ background: surfaces.windowMuted, opacity: 0.7 }}
        />
        <div
          className="absolute bottom-2.5 right-2.5 size-4"
          style={{
            background: accent,
            borderRadius: radius.component,
          }}
        />
      </div>
    </div>
  );
}

function PresetCard({
  preset,
  active,
  onSelect,
}: {
  preset: ThemeLookPreset;
  active: boolean;
  onSelect: () => void;
}) {
  const accent = getThemeLookPresetSwatch(preset);
  const font = getFontPreset(preset.settings.font.presetId);
  const radius = getRadiusPreset(preset.settings.radius.presetId);

  const lightPalette = getNeutralPalette(preset.settings.neutral, "light");
  const darkPalette = getNeutralPalette(preset.settings.neutral, "dark");
  const singlePalette =
    preset.appearance === "system"
      ? null
      : getNeutralPalette(preset.settings.neutral, preset.appearance);

  const paletteMeta =
    singlePalette === null
      ? `${lightPalette.label} / ${darkPalette.label}`
      : singlePalette.label;

  return (
    <button
      type="button"
      aria-pressed={active}
      data-testid={`preset-card-${preset.id}`}
      onClick={onSelect}
      className={cn(
        "flex flex-col overflow-hidden rounded-window border text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus",
        active
          ? "border-accent bg-accent/5"
          : "border-subtle bg-surface/60 hover:border-accent/60 hover:bg-gray-a3",
      )}
    >
      {singlePalette === null ? (
        <div className="grid grid-cols-2 divide-x divide-subtle/60">
          <PresetPreviewWindow
            surfaces={getNeutralSurfaces(lightPalette)}
            accent={accent}
            radius={radius}
            compact
          />
          <PresetPreviewWindow
            surfaces={getNeutralSurfaces(darkPalette)}
            accent={accent}
            radius={radius}
            compact
          />
        </div>
      ) : (
        <PresetPreviewWindow
          surfaces={getNeutralSurfaces(singlePalette)}
          accent={accent}
          radius={radius}
        />
      )}
      <span className="flex flex-col gap-1.5 px-4 py-3">
        <span className="flex items-baseline gap-2">
          <span
            className="text-sm font-medium text-primary"
            style={{ fontFamily: `${font.cssVar}, ${font.fallback}` }}
          >
            {preset.name}
          </span>
          {active ? (
            <span className="type-2xs text-accent">Active</span>
          ) : null}
        </span>
        <span className="text-xs leading-relaxed text-secondary">
          {preset.description}
        </span>
        <span className="type-2xs text-tertiary">
          {paletteMeta} · {font.label} · {radius.label}
        </span>
      </span>
    </button>
  );
}
