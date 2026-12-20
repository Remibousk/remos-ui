"use client";

import dynamic from "next/dynamic";
import { useState, type ComponentType } from "react";

import { ShowcaseContent } from "@/components/showcase/showcase-content";
import { ShowcaseSidebar } from "@/components/showcase/showcase-sidebar";
import type {
  ShowcasePageDef,
  ShowcasePageProps,
} from "@/components/showcase/showcase-pages";
import { TooltipProvider } from "@/components/ui/tooltip";

const PageLoading = () => (
  <div className="flex min-h-[160px] items-center justify-center text-sm text-secondary">
    Loading…
  </div>
);

const lazyPage = <K extends string>(
  loader: () => Promise<Record<K, ComponentType<never>>>,
  exportName: K,
): ComponentType<ShowcasePageProps> =>
  dynamic(
    () =>
      loader().then(
        (mod) => mod[exportName] as ComponentType<ShowcasePageProps>,
      ),
    {
      loading: PageLoading,
      ssr: false,
    },
  );

const IntroductionPage = lazyPage(
  () => import("@/components/showcase/pages/introduction"),
  "IntroductionPage",
);
const ColorsPage = lazyPage(
  () => import("@/components/showcase/pages/colors"),
  "ColorsPage",
);
const TypographyPage = lazyPage(
  () => import("@/components/showcase/pages/typography"),
  "TypographyPage",
);
const RadiusPage = lazyPage(
  () => import("@/components/showcase/pages/radius"),
  "RadiusPage",
);
const PresetsPage = lazyPage(
  () => import("@/components/showcase/pages/presets-page"),
  "PresetsPage",
);
const AlertPage = lazyPage(
  () => import("@/components/showcase/pages/alert-page"),
  "AlertPage",
);
const AppShellPage = lazyPage(
  () => import("@/components/showcase/pages/app-shell-page"),
  "AppShellPage",
);
const BadgeChipPage = lazyPage(
  () => import("@/components/showcase/pages/badge-chip-page"),
  "BadgeChipPage",
);
const BreadcrumbPage = lazyPage(
  () => import("@/components/showcase/pages/breadcrumb-page"),
  "BreadcrumbPage",
);
const ButtonPage = lazyPage(
  () => import("@/components/showcase/pages/button-page"),
  "ButtonPage",
);
const ButtonGroupPage = lazyPage(
  () => import("@/components/showcase/pages/button-group-page"),
  "ButtonGroupPage",
);
const CalendarDatePage = lazyPage(
  () => import("@/components/showcase/pages/calendar-date-page"),
  "CalendarDatePage",
);
const CheckboxPage = lazyPage(
  () => import("@/components/showcase/pages/checkbox-page"),
  "CheckboxPage",
);
const CollapsiblePage = lazyPage(
  () => import("@/components/showcase/pages/collapsible-page"),
  "CollapsiblePage",
);
const ColorSwatchPickerPage = lazyPage(
  () => import("@/components/showcase/pages/color-swatch-picker-page"),
  "ColorSwatchPickerPage",
);
const ComboboxPage = lazyPage(
  () => import("@/components/showcase/pages/combobox-page"),
  "ComboboxPage",
);
const DialogPage = lazyPage(
  () => import("@/components/showcase/pages/dialog-page"),
  "DialogPage",
);
const DropdownMenuPage = lazyPage(
  () => import("@/components/showcase/pages/dropdown-menu-page"),
  "DropdownMenuPage",
);
const EmptyStatePage = lazyPage(
  () => import("@/components/showcase/pages/empty-state-page"),
  "EmptyStatePage",
);
const FieldLabelPage = lazyPage(
  () => import("@/components/showcase/pages/field-label-page"),
  "FieldLabelPage",
);
const IconButtonPage = lazyPage(
  () => import("@/components/showcase/pages/icon-button-page"),
  "IconButtonPage",
);
const InputPage = lazyPage(
  () => import("@/components/showcase/pages/input-page"),
  "InputPage",
);
const PopoverPage = lazyPage(
  () => import("@/components/showcase/pages/popover-page"),
  "PopoverPage",
);
const SelectPage = lazyPage(
  () => import("@/components/showcase/pages/select-page"),
  "SelectPage",
);
const SelectorTilePage = lazyPage(
  () => import("@/components/showcase/pages/selector-tile-page"),
  "SelectorTilePage",
);
const SeparatorPage = lazyPage(
  () => import("@/components/showcase/pages/separator-page"),
  "SeparatorPage",
);
const SkeletonPage = lazyPage(
  () => import("@/components/showcase/pages/skeleton-page"),
  "SkeletonPage",
);
const SliderPage = lazyPage(
  () => import("@/components/showcase/pages/slider-page"),
  "SliderPage",
);
const SpinnerPage = lazyPage(
  () => import("@/components/showcase/pages/spinner-page"),
  "SpinnerPage",
);
const SwitchPage = lazyPage(
  () => import("@/components/showcase/pages/switch-page"),
  "SwitchPage",
);
const TabsPage = lazyPage(
  () => import("@/components/showcase/pages/tabs-page"),
  "TabsPage",
);
const TooltipPage = lazyPage(
  () => import("@/components/showcase/pages/tooltip-page"),
  "TooltipPage",
);

const PAGES: ShowcasePageDef[] = [
  { id: "introduction", label: "Introduction", section: "foundations", component: IntroductionPage },
  { id: "colors", label: "Colors", description: "Semantic color tokens", section: "foundations", component: ColorsPage },
  { id: "typography", label: "Typography", description: "Type scale and styles", section: "foundations", component: TypographyPage },
  { id: "radius", label: "Radius", description: "Corner radius scale & presets", section: "foundations", component: RadiusPage },
  { id: "presets", label: "Presets", description: "Named looks across every theme", section: "foundations", component: PresetsPage },
  { id: "alert", label: "Alert", description: "Status cards & banners", section: "components", component: AlertPage },
  { id: "app-shell", label: "App Shell", description: "Collapsible rail & inset canvas", section: "components", component: AppShellPage },
  { id: "badge-chip", label: "Badge & Chip", description: "Status pills & filter chips", section: "components", component: BadgeChipPage },
  { id: "breadcrumb", label: "Breadcrumb", description: "Path navigation", section: "components", component: BreadcrumbPage },
  { id: "button", label: "Button", description: "Variants & sizes", section: "components", component: ButtonPage },
  { id: "button-group", label: "Button Group", description: "Segmented actions", section: "components", component: ButtonGroupPage },
  { id: "calendar-date", label: "Calendar & Date Pickers", description: "Calendar, date input, and range picker", section: "components", component: CalendarDatePage },
  { id: "checkbox", label: "Checkbox", description: "Square & circle toggles", section: "components", component: CheckboxPage },
  { id: "collapsible", label: "Collapsible", description: "Expandable disclosure regions", section: "components", component: CollapsiblePage },
  { id: "color-swatch-picker", label: "Color Swatch Picker", description: "Accessible palette & category picker", section: "components", component: ColorSwatchPickerPage },
  { id: "combobox", label: "Combobox", description: "Searchable single & multi-select", section: "components", component: ComboboxPage },
  { id: "dialog", label: "Dialog", description: "Modal, alert, and confirm dialogs", section: "components", component: DialogPage },
  { id: "dropdown-menu", label: "Dropdown Menu", description: "Radix-based menu", section: "components", component: DropdownMenuPage },
  { id: "empty-state", label: "Empty State", description: "Zero-data placeholder pattern", section: "components", component: EmptyStatePage },
  { id: "field-label", label: "Field & Label", description: "Accessible form field wrapper", section: "components", component: FieldLabelPage },
  { id: "icon-button", label: "Icon Button", description: "Icon-only actions", section: "components", component: IconButtonPage },
  { id: "input", label: "Input & Textarea", description: "Text, search, and multiline inputs", section: "components", component: InputPage },
  { id: "popover", label: "Popover", description: "Portal-rendered floating panels", section: "components", component: PopoverPage },
  { id: "select", label: "Select", description: "Radix option selector", section: "components", component: SelectPage },
  { id: "selector-tile", label: "Selector Tile", description: "Visual option picker", section: "components", component: SelectorTilePage },
  { id: "separator", label: "Separator", description: "Horizontal & vertical dividers", section: "components", component: SeparatorPage },
  { id: "skeleton", label: "Skeleton", description: "Loading placeholders", section: "components", component: SkeletonPage },
  { id: "slider", label: "Slider", description: "Continuous range input", section: "components", component: SliderPage },
  { id: "spinner", label: "Spinner", description: "Loading indicator", section: "components", component: SpinnerPage },
  { id: "switch", label: "Switch", description: "Binary toggle control", section: "components", component: SwitchPage },
  { id: "tabs", label: "Tabs", description: "Underline & pill tab bars", section: "components", component: TabsPage },
  { id: "tooltip", label: "Tooltip", description: "Inverse floating hints", section: "components", component: TooltipPage },
];

export function ShowcaseApp() {
  const [activePageId, setActivePageId] = useState("introduction");

  return (
    <TooltipProvider>
      <section
        data-testid="remos-ui-showcase"
        className="flex h-dvh min-h-0 bg-surface text-primary"
      >
        <ShowcaseSidebar
          pages={PAGES}
          activePageId={activePageId}
          onNavigate={setActivePageId}
        />
        <ShowcaseContent
          pages={PAGES}
          activePageId={activePageId}
          onNavigate={setActivePageId}
        />
      </section>
    </TooltipProvider>
  );
}
