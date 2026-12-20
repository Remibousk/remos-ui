export type ShowcasePageSection = "foundations" | "components";

export type ShowcasePageMeta = {
  id: string;
  label: string;
  description?: string;
  section: ShowcasePageSection;
  href: string;
  slug: readonly string[];
};

export const SHOWCASE_SECTION_LABELS: Record<ShowcasePageSection, string> = {
  foundations: "Foundations",
  components: "Components",
};

export const SHOWCASE_SECTION_DESCRIPTIONS: Record<ShowcasePageSection, string> = {
  foundations:
    "Core design tokens: the colors, typography, radius, and named look presets that define the system.",
  components:
    "Reusable building blocks, from low-level primitives to composed productivity patterns.",
};

export const SHOWCASE_SECTION_ORDER: readonly ShowcasePageSection[] = [
  "foundations",
  "components",
];

type RawShowcasePage = {
  id: string;
  label: string;
  description?: string;
  section: ShowcasePageSection;
};

const RAW_SHOWCASE_PAGES: readonly RawShowcasePage[] = [
  {
    id: "introduction",
    label: "Introduction",
    description: "Overview, installation, and component catalog",
    section: "foundations",
  },
  {
    id: "colors",
    label: "Colors",
    description: "Semantic color tokens",
    section: "foundations",
  },
  {
    id: "typography",
    label: "Typography",
    description: "Type scale and styles",
    section: "foundations",
  },
  {
    id: "radius",
    label: "Radius",
    description: "Corner radius scale & presets",
    section: "foundations",
  },
  {
    id: "presets",
    label: "Presets",
    description: "Named looks across every theme",
    section: "foundations",
  },
  {
    id: "alert",
    label: "Alert",
    description: "Status cards & banners",
    section: "components",
  },
  {
    id: "app-shell",
    label: "App Shell",
    description: "Collapsible rail & inset canvas",
    section: "components",
  },
  {
    id: "badge-chip",
    label: "Badge & Chip",
    description: "Status pills & filter chips",
    section: "components",
  },
  {
    id: "breadcrumb",
    label: "Breadcrumb",
    description: "Path navigation",
    section: "components",
  },
  {
    id: "button",
    label: "Button",
    description: "Variants & sizes",
    section: "components",
  },
  {
    id: "button-group",
    label: "Button Group",
    description: "Segmented actions",
    section: "components",
  },
  {
    id: "calendar-date",
    label: "Calendar & Date Pickers",
    description: "Calendar, date input, and range picker",
    section: "components",
  },
  {
    id: "checkbox",
    label: "Checkbox",
    description: "Square & circle toggles",
    section: "components",
  },
  {
    id: "collapsible",
    label: "Collapsible",
    description: "Expandable disclosure regions",
    section: "components",
  },
  {
    id: "color-swatch-picker",
    label: "Color Swatch Picker",
    description: "Accessible palette & category picker",
    section: "components",
  },
  {
    id: "combobox",
    label: "Combobox",
    description: "Searchable single & multi-select",
    section: "components",
  },
  {
    id: "dialog",
    label: "Dialog",
    description: "Modal, alert, and confirm dialogs",
    section: "components",
  },
  {
    id: "dropdown-menu",
    label: "Dropdown Menu",
    description: "Radix-based menu",
    section: "components",
  },
  {
    id: "empty-state",
    label: "Empty State",
    description: "Zero-data placeholder pattern",
    section: "components",
  },
  {
    id: "field-label",
    label: "Field & Label",
    description: "Accessible form field wrapper",
    section: "components",
  },
  {
    id: "icon-button",
    label: "Icon Button",
    description: "Icon-only actions",
    section: "components",
  },
  {
    id: "input",
    label: "Input & Textarea",
    description: "Text, search, and multiline inputs",
    section: "components",
  },
  {
    id: "popover",
    label: "Popover",
    description: "Portal-rendered floating panels",
    section: "components",
  },
  {
    id: "select",
    label: "Select",
    description: "Radix option selector",
    section: "components",
  },
  {
    id: "selector-tile",
    label: "Selector Tile",
    description: "Visual option picker",
    section: "components",
  },
  {
    id: "separator",
    label: "Separator",
    description: "Horizontal & vertical dividers",
    section: "components",
  },
  {
    id: "skeleton",
    label: "Skeleton",
    description: "Loading placeholders",
    section: "components",
  },
  {
    id: "slider",
    label: "Slider",
    description: "Continuous range input",
    section: "components",
  },
  {
    id: "spinner",
    label: "Spinner",
    description: "Loading indicator",
    section: "components",
  },
  {
    id: "switch",
    label: "Switch",
    description: "Binary toggle control",
    section: "components",
  },
  {
    id: "tabs",
    label: "Tabs",
    description: "Underline & pill tab bars",
    section: "components",
  },
  {
    id: "tooltip",
    label: "Tooltip",
    description: "Inverse floating hints",
    section: "components",
  },
] as const;

export function getShowcaseHref(page: Pick<RawShowcasePage, "id" | "section">): string {
  if (page.id === "introduction") {
    return "/";
  }
  return `/${page.section}/${page.id}`;
}

export const SHOWCASE_PAGES: readonly ShowcasePageMeta[] = RAW_SHOWCASE_PAGES.map(
  (page) => {
    const slug = page.id === "introduction" ? [] : [page.section, page.id];
    return {
      ...page,
      href: getShowcaseHref(page),
      slug,
    };
  },
);

const PAGES_BY_HREF = new Map<string, ShowcasePageMeta>(
  SHOWCASE_PAGES.map((page) => [page.href, page]),
);

const PAGES_BY_ID = new Map<string, ShowcasePageMeta>(
  SHOWCASE_PAGES.map((page) => [page.id, page]),
);

export function getShowcasePageById(id: string): ShowcasePageMeta | null {
  return PAGES_BY_ID.get(id) ?? null;
}

/**
 * Resolves a Next.js optional catch-all `slug` (`app/[[...slug]]/page.tsx`)
 * to its canonical showcase page metadata, or `null` when unknown.
 */
export function resolveShowcasePageBySlug(
  slug?: readonly string[],
): ShowcasePageMeta | null {
  if (!slug || slug.length === 0) {
    return PAGES_BY_ID.get("introduction") ?? null;
  }
  if (slug.length !== 2) {
    return null;
  }
  const [section, id] = slug;
  if (id === "introduction") {
    return null;
  }
  return PAGES_BY_HREF.get(`/${section}/${id}`) ?? null;
}

/**
 * Resolves a URL pathname (e.g. `"/"`, `"/foundations/colors"`,
 * `"/components/button/"`) to its canonical showcase page metadata.
 */
export function resolveShowcasePageByPath(
  pathname: string,
): ShowcasePageMeta | null {
  const normalized =
    pathname.length > 1 && pathname.endsWith("/")
      ? pathname.slice(0, -1)
      : pathname;
  return PAGES_BY_HREF.get(normalized || "/") ?? null;
}

/**
 * Returns static route params for a specific showcase section
 * (`app/foundations/[slug]/page.tsx` or `app/components/[slug]/page.tsx`).
 */
export function getShowcaseSectionStaticParams(
  section: ShowcasePageSection,
): Array<{ slug: string }> {
  return SHOWCASE_PAGES.filter(
    (page) => page.section === section && page.id !== "introduction",
  ).map((page) => ({ slug: page.id }));
}

/**
 * Returns static route params across all showcase routes.
 */
export function getShowcaseStaticParams(): Array<{ slug: string[] }> {
  return SHOWCASE_PAGES.map((page) => ({ slug: [...page.slug] }));
}
