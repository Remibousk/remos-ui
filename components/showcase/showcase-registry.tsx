import type { ReactNode } from "react";

import { AlertPage } from "@/components/showcase/pages/alert-page";
import { AppShellPage } from "@/components/showcase/pages/app-shell-page";
import { BadgeChipPage } from "@/components/showcase/pages/badge-chip-page";
import { BreadcrumbPage } from "@/components/showcase/pages/breadcrumb-page";
import { ButtonGroupPage } from "@/components/showcase/pages/button-group-page";
import { ButtonPage } from "@/components/showcase/pages/button-page";
import { CalendarDatePage } from "@/components/showcase/pages/calendar-date-page";
import { CheckboxPage } from "@/components/showcase/pages/checkbox-page";
import { CollapsiblePage } from "@/components/showcase/pages/collapsible-page";
import { ColorSwatchPickerPage } from "@/components/showcase/pages/color-swatch-picker-page";
import { ColorsPage } from "@/components/showcase/pages/colors";
import { ComboboxPage } from "@/components/showcase/pages/combobox-page";
import { DialogPage } from "@/components/showcase/pages/dialog-page";
import { DropdownMenuPage } from "@/components/showcase/pages/dropdown-menu-page";
import { EmptyStatePage } from "@/components/showcase/pages/empty-state-page";
import { FieldLabelPage } from "@/components/showcase/pages/field-label-page";
import { IconButtonPage } from "@/components/showcase/pages/icon-button-page";
import { InputPage } from "@/components/showcase/pages/input-page";
import { IntroductionPage } from "@/components/showcase/pages/introduction";
import { PopoverPage } from "@/components/showcase/pages/popover-page";
import { PresetsPage } from "@/components/showcase/pages/presets-page";
import { RadiusPage } from "@/components/showcase/pages/radius";
import { SelectPage } from "@/components/showcase/pages/select-page";
import { SelectorTilePage } from "@/components/showcase/pages/selector-tile-page";
import { SeparatorPage } from "@/components/showcase/pages/separator-page";
import { SkeletonPage } from "@/components/showcase/pages/skeleton-page";
import { SliderPage } from "@/components/showcase/pages/slider-page";
import { SpinnerPage } from "@/components/showcase/pages/spinner-page";
import { SwitchPage } from "@/components/showcase/pages/switch-page";
import { TabsPage } from "@/components/showcase/pages/tabs-page";
import { TooltipPage } from "@/components/showcase/pages/tooltip-page";
import { TypographyPage } from "@/components/showcase/pages/typography";

export function renderShowcasePage(id: string): ReactNode | null {
  switch (id) {
    case "introduction":
      return <IntroductionPage />;
    case "colors":
      return <ColorsPage />;
    case "typography":
      return <TypographyPage />;
    case "radius":
      return <RadiusPage />;
    case "presets":
      return <PresetsPage />;
    case "alert":
      return <AlertPage />;
    case "app-shell":
      return <AppShellPage />;
    case "badge-chip":
      return <BadgeChipPage />;
    case "breadcrumb":
      return <BreadcrumbPage />;
    case "button":
      return <ButtonPage />;
    case "button-group":
      return <ButtonGroupPage />;
    case "calendar-date":
      return <CalendarDatePage />;
    case "checkbox":
      return <CheckboxPage />;
    case "collapsible":
      return <CollapsiblePage />;
    case "color-swatch-picker":
      return <ColorSwatchPickerPage />;
    case "combobox":
      return <ComboboxPage />;
    case "dialog":
      return <DialogPage />;
    case "dropdown-menu":
      return <DropdownMenuPage />;
    case "empty-state":
      return <EmptyStatePage />;
    case "field-label":
      return <FieldLabelPage />;
    case "icon-button":
      return <IconButtonPage />;
    case "input":
      return <InputPage />;
    case "popover":
      return <PopoverPage />;
    case "select":
      return <SelectPage />;
    case "selector-tile":
      return <SelectorTilePage />;
    case "separator":
      return <SeparatorPage />;
    case "skeleton":
      return <SkeletonPage />;
    case "slider":
      return <SliderPage />;
    case "spinner":
      return <SpinnerPage />;
    case "switch":
      return <SwitchPage />;
    case "tabs":
      return <TabsPage />;
    case "tooltip":
      return <TooltipPage />;
    default:
      return null;
  }
}
