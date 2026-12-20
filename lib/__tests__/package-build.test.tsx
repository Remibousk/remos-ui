import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { act, render, screen } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";

const rootDir = process.cwd();
const distDir = path.resolve(rootDir, "dist");

const expectedFiles = [
  "index.mjs",
  "index.d.ts",
  "theme.mjs",
  "theme.d.ts",
  "theme-script.mjs",
  "theme-script.d.ts",
  "styles.css",
] as const;

describe("@remos/ui package build smoke tests", () => {
  beforeAll(() => {
    const missingAny = expectedFiles.some(
      (file) => !fs.existsSync(path.join(distDir, file)),
    );
    if (missingAny) {
      execFileSync("npm", ["run", "build:lib"], {
        cwd: rootDir,
        stdio: "inherit",
      });
    }
  }, 60_000);

  it("emits all declared package.json export targets", () => {
    const pkg = JSON.parse(
      fs.readFileSync(path.resolve(rootDir, "package.json"), "utf8"),
    ) as {
      name: string;
      private: boolean;
      files: string[];
      exports: Record<string, string | { types: string; import: string }>;
    };

    expect(pkg.name).toBe("@remos/ui");
    expect(pkg.private).toBe(false);
    expect(pkg.files).toEqual(expect.arrayContaining(["dist", "README.md"]));
    expect(
      (pkg as unknown as { scripts?: Record<string, string> }).scripts?.prepare,
    ).toContain("build:lib");

    for (const file of expectedFiles) {
      expect(fs.existsSync(path.join(distDir, file))).toBe(true);
    }

    for (const target of Object.values(pkg.exports)) {
      if (typeof target === "string") {
        expect(fs.existsSync(path.resolve(rootDir, target))).toBe(true);
      } else {
        expect(fs.existsSync(path.resolve(rootDir, target.types))).toBe(true);
        expect(fs.existsSync(path.resolve(rootDir, target.import))).toBe(true);
      }
    }
  });

  it('places "use client" at the top of client bundles and omits it from theme-script', () => {
    const indexJs = fs.readFileSync(path.join(distDir, "index.mjs"), "utf8");
    const themeJs = fs.readFileSync(path.join(distDir, "theme.mjs"), "utf8");
    const scriptJs = fs.readFileSync(
      path.join(distDir, "theme-script.mjs"),
      "utf8",
    );

    expect(indexJs.trimStart().startsWith('"use client";')).toBe(true);
    expect(themeJs.trimStart().startsWith('"use client";')).toBe(true);

    expect(scriptJs).not.toContain('"use client"');
    expect(scriptJs).not.toContain("'use client'");
    expect(scriptJs).not.toMatch(/from\s+["']react["']/);
  });

  it("exports all primitives, ThemeSwitcherControls, and cn from dist/index.mjs and dist/index.d.ts", async () => {
    const ui = await import(pathToFileURL(path.join(distDir, "index.mjs")).href);
    const indexDts = fs.readFileSync(path.join(distDir, "index.d.ts"), "utf8");

    const expectedUiExports = [
      // Alert
      "Alert",
      "AlertTitle",
      "AlertDescription",
      "AlertActions",
      "alertVariants",
      // AlertDialog
      "AlertDialog",
      "AlertDialogTrigger",
      "AlertDialogPortal",
      "AlertDialogOverlay",
      "AlertDialogContent",
      "AlertDialogHeader",
      "AlertDialogTitle",
      "AlertDialogDescription",
      "AlertDialogFooter",
      "AlertDialogAction",
      "AlertDialogCancel",
      // AppShell & Sidebar
      "AppShell",
      "AppSidebar",
      "AppSidebarHeader",
      "AppSidebarContent",
      "AppSidebarGroup",
      "AppSidebarItem",
      "AppSidebarFooter",
      "AppSidebarToggle",
      "AppMain",
      "useAppShell",
      // Badge & Chip
      "Badge",
      "badgeVariants",
      "Chip",
      "chipVariants",
      // Breadcrumb
      "Breadcrumb",
      "BreadcrumbList",
      "BreadcrumbItem",
      "BreadcrumbLink",
      "BreadcrumbPage",
      "BreadcrumbSeparator",
      "BreadcrumbEllipsis",
      // Button
      "Button",
      "buttonVariants",
      // ButtonGroup
      "ButtonGroup",
      "buttonGroupVariants",
      "buttonGroupItemVariants",
      // Calendar, DateInput & DateRangePicker
      "Calendar",
      "DateInput",
      "DateRangePicker",
      "dateRangeTriggerVariants",
      "focusCalendarTabStop",
      "formatIsoDate",
      "parseDateString",
      // Checkbox
      "Checkbox",
      "checkboxVariants",
      // Collapsible
      "Collapsible",
      "CollapsibleTrigger",
      "CollapsibleContent",
      // ColorSwatchPicker
      "ColorSwatchPicker",
      "colorSwatchTriggerVariants",
      "REMOS_CATEGORY_SWATCHES",
      // Combobox
      "Combobox",
      "comboboxContainerVariants",
      // ConfirmDialog
      "ConfirmDialog",
      // Dialog
      "Dialog",
      "DialogTrigger",
      "DialogPortal",
      "DialogClose",
      "DialogOverlay",
      "DialogContent",
      "DialogHeader",
      "DialogTitle",
      "DialogDescription",
      "DialogBody",
      "DialogFooter",
      "dialogContentVariants",
      // DropdownMenu
      "DropdownMenu",
      "DropdownMenuTrigger",
      "DropdownMenuContent",
      "DropdownMenuItem",
      "DropdownMenuCheckboxItem",
      "DropdownMenuRadioItem",
      "DropdownMenuLabel",
      "DropdownMenuShortcut",
      "DropdownMenuSeparator",
      "DropdownMenuGroup",
      "DropdownMenuPortal",
      "DropdownMenuSub",
      "DropdownMenuSubContent",
      "DropdownMenuSubTrigger",
      "DropdownMenuRadioGroup",
      // EmptyState
      "EmptyState",
      "emptyStateVariants",
      // Field & Label
      "Field",
      "FieldLabel",
      "FieldControl",
      "FieldDescription",
      "FieldError",
      "useFieldContext",
      "useFieldControlProps",
      "Label",
      // IconButton
      "IconButton",
      "iconButtonVariants",
      // Input, Textarea & SearchInput
      "Input",
      "inputVariants",
      "Textarea",
      "textareaVariants",
      "SearchInput",
      // Popover
      "Popover",
      "PopoverTrigger",
      "PopoverAnchor",
      "PopoverPortal",
      "PopoverContent",
      "PopoverClose",
      // Select
      "Select",
      "SelectGroup",
      "SelectValue",
      "SelectTrigger",
      "SelectContent",
      "SelectLabel",
      "SelectItem",
      "SelectSeparator",
      "SelectScrollUpButton",
      "SelectScrollDownButton",
      "selectTriggerVariants",
      // SelectorTile
      "SelectorTile",
      "TileIconButton",
      // Separator
      "Separator",
      // Skeleton
      "Skeleton",
      "SkeletonText",
      "skeletonVariants",
      // Slider
      "Slider",
      // Spinner
      "Spinner",
      "spinnerVariants",
      // Switch
      "Switch",
      // Tabs
      "Tabs",
      "TabsList",
      "TabsTrigger",
      "TabsContent",
      "tabsListVariants",
      "tabsTriggerVariants",
      // Tooltip
      "TooltipProvider",
      "Tooltip",
      "TooltipTrigger",
      "TooltipContent",
      "TooltipArrow",
      // Theme switcher controls & utility
      "ThemeSwitcherControls",
      "ThemeSwitcherDropdownItem",
      "ThemeSwatchDot",
      "useThemeSwitcherControls",
      "cn",
    ];

    for (const symbol of expectedUiExports) {
      expect(ui[symbol], `Missing export ${symbol} from dist/index.mjs`).toBeDefined();
      expect(indexDts, `Missing declaration ${symbol} in dist/index.d.ts`).toContain(symbol);
    }

    const expectedTypeDeclarations = [
      "InputProps",
      "TextareaProps",
      "SearchInputProps",
      "LabelProps",
      "FieldProps",
      "CheckboxProps",
      "SelectTriggerProps",
      "BadgeProps",
      "ChipProps",
      "AlertProps",
      "SeparatorProps",
      "TooltipProps",
      "SkeletonProps",
      "SkeletonTextProps",
      "DialogProps",
      "DialogContentProps",
      "AlertDialogProps",
      "AlertDialogContentProps",
      "ConfirmDialogProps",
      "ConfirmDialogTone",
      "PopoverProps",
      "PopoverContentProps",
      "TabsProps",
      "TabsListProps",
      "TabsTriggerProps",
      "CollapsibleProps",
      "CollapsibleContentProps",
      "EmptyStateProps",
      "EmptyStateSize",
      "CalendarProps",
      "CalendarSingleProps",
      "CalendarRangeProps",
      "DateRange",
      "DateInputProps",
      "DateRangePickerProps",
      "DateRangePreset",
      "ColorSwatchOption",
      "ColorSwatchPickerProps",
      "ComboboxOption",
      "ComboboxProps",
      "ComboboxSingleProps",
      "ComboboxMultipleProps",
      "AppShellProps",
      "AppShellContextValue",
      "AppSidebarProps",
      "AppSidebarItemProps",
      "AppSidebarToggleProps",
      "AppMainProps",
    ];

    for (const typeName of expectedTypeDeclarations) {
      expect(indexDts, `Missing type ${typeName} in dist/index.d.ts`).toContain(typeName);
    }

    expect(ui.cn("px-2", "px-4", "rounded-window", "rounded-window-lg")).toBe(
      "px-4 rounded-window-lg",
    );
  });

  it("exports the full theme engine from dist/theme.mjs and server-safe helpers from dist/theme-script.mjs", async () => {
    const themeMod = await import(
      pathToFileURL(path.join(distDir, "theme.mjs")).href
    );
    const scriptMod = await import(
      pathToFileURL(path.join(distDir, "theme-script.mjs")).href
    );

    const sharedThemeExports = [
      "getThemeInitScript",
      "buildThemeVarsCachePayload",
      "THEME_STORAGE_KEY",
      "THEME_VARS_CACHE_KEY",
      "DEFAULT_THEME_SETTINGS",
      "THEME_PRESETS",
      "THEME_LOOK_PRESETS",
      "THEME_LOOK_PRESET_IDS",
      "getThemeLookPreset",
      "matchThemeLookPreset",
      "themesMatchPreset",
      "getThemeLookPresetSwatch",
      "DARK_NEUTRAL_PALETTES",
      "LIGHT_NEUTRAL_PALETTES",
      "ACCENT_PRESETS",
      "FONT_PRESETS",
      "RADIUS_PRESETS",
      "CATEGORY_COLOR_IDS",
      "CATEGORY_COLORS",
      "isThemeSettings",
      "sanitizeThemeSettings",
      "parseStoredTheme",
      "resolveDefaultTheme",
      "resolveThemeAppearance",
      "resolveThemeCssVars",
      "resolveDynamicThemeVars",
      "applyThemeCssVars",
    ];

    for (const symbol of sharedThemeExports) {
      expect(
        themeMod[symbol],
        `Missing export ${symbol} from dist/theme.mjs`,
      ).toBeDefined();
      expect(
        scriptMod[symbol],
        `Missing export ${symbol} from dist/theme-script.mjs`,
      ).toBeDefined();
    }

    const clientOnlyExports = [
      "ThemeProvider",
      "useTheme",
      "useSettings",
      "useResolvedThemeAppearance",
      "setTheme",
    ];
    for (const symbol of clientOnlyExports) {
      expect(
        themeMod[symbol],
        `Missing client export ${symbol} from dist/theme.mjs`,
      ).toBeDefined();
      expect(scriptMod[symbol]).toBeUndefined();
    }

    const inlineScript = scriptMod.getThemeInitScript();
    expect(typeof inlineScript).toBe("string");
    expect(inlineScript).toContain(scriptMod.THEME_STORAGE_KEY);

    const withDefault = scriptMod.getThemeInitScript({
      defaultTheme: scriptMod.getThemeLookPreset("morning-press-forest").settings,
    });
    expect(withDefault).toContain('"defaultMode":"system"');

    const pairedPreset = scriptMod.getThemeLookPreset("morning-press-forest");
    expect(pairedPreset.appearance).toBe("system");
    expect(pairedPreset.settings).toEqual({
      mode: "system",
      accent: { mode: "preset", presetId: "coral" },
      neutral: { lightPaletteId: "paper", darkPaletteId: "forest" },
      font: { presetId: "inter" },
      radius: { presetId: "md" },
    });
    expect(scriptMod.matchThemeLookPreset(pairedPreset.settings)?.id).toBe(
      "morning-press-forest",
    );

    const themeDts = fs.readFileSync(path.join(distDir, "theme.d.ts"), "utf8");
    const scriptDts = fs.readFileSync(
      path.join(distDir, "theme-script.d.ts"),
      "utf8",
    );
    expect(scriptDts).toContain("ThemeSettingsInput");
    expect(scriptDts).toContain("resolveDefaultTheme");
    expect(scriptDts).toMatch(/defaultTheme\?: ThemeSettingsInput/);
    expect(themeDts).toContain("ThemeProviderProps");
    expect(themeDts).toContain("ThemeSettingsInput");
  });

  it("shares a single theme store between dist/index.mjs and dist/theme.mjs", async () => {
    const ui = await import(pathToFileURL(path.join(distDir, "index.mjs")).href);
    const themeMod = await import(
      pathToFileURL(path.join(distDir, "theme.mjs")).href
    );

    const { ThemeProvider, useTheme, setTheme, DEFAULT_THEME_SETTINGS } =
      themeMod;
    const { useThemeSwitcherControls } = ui;

    setTheme(DEFAULT_THEME_SETTINGS);

    function SharedStoreProbe() {
      const { theme } = useTheme();
      const { summary } = useThemeSwitcherControls();
      return (
        <div data-testid="shared-store-probe">
          {`${theme.mode}:${summary.mode.selectedLabel}`}
        </div>
      );
    }

    render(
      <ThemeProvider>
        <SharedStoreProbe />
      </ThemeProvider>,
    );

    expect(screen.getByTestId("shared-store-probe").textContent).toBe(
      "light:Light",
    );

    act(() => {
      setTheme({ ...DEFAULT_THEME_SETTINGS, mode: "dark" });
    });

    expect(screen.getByTestId("shared-store-probe").textContent).toBe(
      "dark:Dark",
    );

    act(() => {
      setTheme(DEFAULT_THEME_SETTINGS);
    });
  });

  it("applies ThemeProvider defaultTheme from dist/theme.mjs without writing it to storage", async () => {
    const themeMod = await import(
      pathToFileURL(path.join(distDir, "theme.mjs")).href
    );
    const { ThemeProvider, useTheme, THEME_STORAGE_KEY } = themeMod;

    window.localStorage.clear();
    const setItem = vi.spyOn(Storage.prototype, "setItem");

    function DefaultProbe() {
      const { theme } = useTheme();
      return (
        <div data-testid="default-probe">
          {`${theme.mode}:${theme.neutral.lightPaletteId}:${theme.neutral.darkPaletteId}`}
        </div>
      );
    }

    render(
      <ThemeProvider defaultTheme={{ mode: "system", neutral: { darkPaletteId: "slate" } }}>
        <DefaultProbe />
      </ThemeProvider>,
    );

    expect(screen.getByTestId("default-probe").textContent).toBe(
      "system:paper:slate",
    );
    expect(setItem).not.toHaveBeenCalled();
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
    setItem.mockRestore();
  });

  it("ships dist/styles.css with core tokens and @custom-variant dark without showcase-only leftovers", () => {
    const distCss = fs.readFileSync(path.join(distDir, "styles.css"), "utf8");
    const sourceCss = fs.readFileSync(
      path.resolve(rootDir, "styles/remos-ui.css"),
      "utf8",
    );

    expect(distCss).toBe(sourceCss);
    expect(distCss).toContain("@custom-variant dark");
    expect(distCss).toContain(":root {");
    expect(distCss).toContain("@theme inline {");
    expect(distCss).toContain("@layer base {");
    expect(distCss).toContain("--gray-1:");
    expect(distCss).toContain("--accent-9:");
    expect(distCss).toContain("--bg-surface:");
    expect(distCss).toContain("--bg-scrim:");
    expect(distCss).toContain("--background-color-scrim:");
    expect(distCss).toContain("--category-purple:");
    expect(distCss).toContain("@utility elevation-4");

    expect(distCss).not.toContain('@import "tailwindcss"');
    expect(distCss).not.toContain(".os-scrollbar");
    expect(distCss).not.toMatch(/overlayscrollbars/i);
  });
});
