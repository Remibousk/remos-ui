import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { PresetsPage } from "@/components/showcase/pages/presets-page";
import {
  ThemeSwitcherControls,
  useThemeSwitcherControls,
} from "@/components/theme/theme-switcher-controls";
import {
  getThemeLookPreset,
  matchThemeLookPreset,
  resolveDefaultTheme,
  THEME_LOOK_PRESET_IDS,
  THEME_LOOK_PRESETS,
  type ThemeLookPresetId,
  type ThemeSettings,
} from "@/lib/theme/script";
import { setTheme, ThemeProvider, useTheme } from "@/lib/theme/use-theme";

const ORIGINAL_SINGLE_MODE_PRESET_IDS: readonly ThemeLookPresetId[] = [
  "velvet-folio",
  "carbon-hour",
  "cold-front",
  "north-atlantic",
  "ember-grove",
  "smoked-oak",
  "dusk-watch",
  "morning-press",
  "white-cube",
  "first-blush",
  "high-noon",
  "sea-glass",
  "studio-sage",
];

const PAIRED_SYSTEM_PRESET_IDS: readonly ThemeLookPresetId[] = [
  "morning-press-forest",
  "white-cube-carbon-hour",
  "sea-glass-dusk-watch",
  "high-noon-smoked-oak",
  "velvet-folio-canvas",
  "studio-sage-forest",
];

function SwitcherHarness() {
  const { controls } = useThemeSwitcherControls();
  const { theme } = useTheme();
  return (
    <div>
      <span data-testid="theme-state">
        {`${theme.mode}:${theme.neutral.lightPaletteId}:${theme.neutral.darkPaletteId}:${theme.accent.mode === "preset" ? theme.accent.presetId : theme.accent.color}:${theme.font.presetId}:${theme.radius.presetId}`}
      </span>
      <ThemeSwitcherControls controls={controls} testIdPrefix="theme" />
    </div>
  );
}

beforeEach(() => {
  window.localStorage.clear();
  document.documentElement.className = "";
  document.documentElement.removeAttribute("style");
  document.documentElement.removeAttribute("data-theme-mode");
  document.documentElement.removeAttribute("data-theme-appearance");
  setTheme(getThemeLookPreset("morning-press-forest").settings);
  window.localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
  window.localStorage.clear();
});

describe("paired light/dark System presets", () => {
  it("preserves all 13 existing light/dark preset IDs and adds paired System presets", () => {
    for (const id of ORIGINAL_SINGLE_MODE_PRESET_IDS) {
      expect(THEME_LOOK_PRESET_IDS).toContain(id);
      const preset = getThemeLookPreset(id);
      expect(preset.id).toBe(id);
      expect(preset.appearance === "light" || preset.appearance === "dark").toBe(
        true,
      );
      expect(preset.settings.mode).toBe(preset.appearance);
    }

    for (const id of PAIRED_SYSTEM_PRESET_IDS) {
      expect(THEME_LOOK_PRESET_IDS).toContain(id);
      const preset = getThemeLookPreset(id);
      expect(preset.id).toBe(id);
      expect(preset.appearance).toBe("system");
      expect(preset.settings.mode).toBe("system");
    }
  });

  it("defines morning-press-forest matching the System Paper/Forest Coral default", () => {
    const preset = getThemeLookPreset("morning-press-forest");
    expect(preset.name).toBe("Morning Press / Forest");
    expect(preset.appearance).toBe("system");
    expect(preset.settings).toEqual({
      mode: "system",
      accent: { mode: "preset", presetId: "coral" },
      neutral: { lightPaletteId: "paper", darkPaletteId: "forest" },
      font: { presetId: "inter" },
      radius: { presetId: "md" },
    });

    expect(matchThemeLookPreset(resolveDefaultTheme({ mode: "system" }))).toEqual(
      preset,
    );
  });

  it("matches every preset uniquely via matchThemeLookPreset and returns null when customized", () => {
    for (const preset of THEME_LOOK_PRESETS) {
      expect(matchThemeLookPreset(preset.settings)?.id).toBe(preset.id);
    }

    const base = getThemeLookPreset("morning-press-forest").settings;
    const customizedVariants: ThemeSettings[] = [
      { ...base, accent: { mode: "preset", presetId: "violet" } },
      { ...base, accent: { mode: "custom", color: "#ff8a6b" } },
      { ...base, neutral: { ...base.neutral, lightPaletteId: "canvas" } },
      { ...base, neutral: { ...base.neutral, darkPaletteId: "velvet" } },
      { ...base, font: { presetId: "figtree" } },
      { ...base, radius: { presetId: "lg" } },
    ];

    for (const customized of customizedVariants) {
      expect(matchThemeLookPreset(customized)).toBeNull();
    }
  });
});

describe("ThemeSwitcherControls with paired System presets", () => {
  it("displays Morning Press / Forest instead of Custom with a paired swatch for the System default", () => {
    render(
      <ThemeProvider
        defaultTheme={getThemeLookPreset("morning-press-forest").settings}
      >
        <SwitcherHarness />
      </ThemeProvider>,
    );

    const presetTrigger = screen.getByTestId("theme-preset");
    expect(presetTrigger).toHaveTextContent("Morning Press / Forest");
    expect(presetTrigger).not.toHaveTextContent("Custom");
    expect(
      presetTrigger.querySelector('[data-swatch-kind="paired"]'),
    ).not.toBeNull();
    expect(screen.getByTestId("theme-mode")).toHaveTextContent("System");
  });

  it("groups Preset options under System, Light, and Dark and switches mode to system when selecting a paired preset", async () => {
    const user = userEvent.setup();
    setTheme(getThemeLookPreset("velvet-folio").settings);

    render(
      <ThemeProvider
        defaultTheme={getThemeLookPreset("morning-press-forest").settings}
      >
        <SwitcherHarness />
      </ThemeProvider>,
    );

    expect(screen.getByTestId("theme-preset")).toHaveTextContent("Velvet Folio");
    expect(screen.getByTestId("theme-mode")).toHaveTextContent("Dark");

    await user.click(screen.getByTestId("theme-preset"));

    const menu = await screen.findByRole("menu");
    expect(within(menu).getByText("System")).toBeInTheDocument();
    expect(within(menu).getByText("Light")).toBeInTheDocument();
    expect(within(menu).getByText("Dark")).toBeInTheDocument();

    const pairedItem = within(menu).getByRole("menuitem", {
      name: "White Cube / Carbon Hour",
    });
    expect(
      pairedItem.querySelector('[data-swatch-kind="paired"]'),
    ).not.toBeNull();
    await user.click(pairedItem);

    expect(screen.getByTestId("theme-preset")).toHaveTextContent(
      "White Cube / Carbon Hour",
    );
    expect(screen.getByTestId("theme-mode")).toHaveTextContent("System");
    expect(screen.getByTestId("theme-state")).toHaveTextContent(
      "system:canvas:graphite:sky:inter:sm",
    );

    // Tweaking an individual axis leaves the mix as Custom.
    await user.click(screen.getByTestId("theme-accent"));
    await user.click(await screen.findByRole("menuitem", { name: "Violet" }));
    expect(screen.getByTestId("theme-preset")).toHaveTextContent("Custom");
  });

  it("has zero jest-axe violations when closed and when Preset dropdown is open", async () => {
    const user = userEvent.setup();
    const { baseElement } = render(
      <ThemeProvider
        defaultTheme={getThemeLookPreset("morning-press-forest").settings}
      >
        <SwitcherHarness />
      </ThemeProvider>,
    );

    expect(
      await axe(baseElement, {
        rules: { region: { enabled: false } },
      }),
    ).toHaveNoViolations();

    await user.click(screen.getByTestId("theme-preset"));
    await screen.findByRole("menu");

    expect(
      await axe(baseElement, {
        rules: {
          region: { enabled: false },
          "aria-hidden-focus": { enabled: true },
        },
      }),
    ).toHaveNoViolations();
  });
});

describe("PresetsPage", () => {
  it("showcases System, Light, and Dark presets, marks the active System preset, and passes jest-axe", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <ThemeProvider
        defaultTheme={getThemeLookPreset("morning-press-forest").settings}
      >
        <PresetsPage />
      </ThemeProvider>,
    );

    expect(screen.getByRole("heading", { name: "System" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Light" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Dark" })).toBeInTheDocument();

    const defaultCard = screen.getByTestId("preset-card-morning-press-forest");
    expect(defaultCard).toHaveAttribute("aria-pressed", "true");
    expect(within(defaultCard).getByText("Active")).toBeInTheDocument();
    expect(
      within(defaultCard).getByText("Paper / Forest · Inter · Medium"),
    ).toBeInTheDocument();

    const smokedOakPair = screen.getByTestId("preset-card-high-noon-smoked-oak");
    await user.click(smokedOakPair);
    expect(smokedOakPair).toHaveAttribute("aria-pressed", "true");
    expect(defaultCard).toHaveAttribute("aria-pressed", "false");

    expect(
      await axe(container, {
        rules: { region: { enabled: false } },
      }),
    ).toHaveNoViolations();
  });
});
