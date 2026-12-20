import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * Theme radius, type, and elevation utilities from `@theme` / globals must be
 * registered so `cn()` collapses conflicting classes properly.
 * - `rounded-window*` extends Tailwind's built-in `rounded-*` group.
 * - `text-2xs` is registered as `font-size` so `tailwind-merge` does not
 *   misclassify it as a `text-color` (which would drop `text-primary`).
 * - `type-*` conflicts with `font-size`, `leading`, and `font-weight` in that
 *   direction (`cn("text-base font-bold", "type-sm")` → `"type-sm"`), while
 *   `cn("type-sm", "font-medium")` keeps both so weight can be overridden.
 */
const twMerge = extendTailwindMerge<"type-style" | "elevation">({
  extend: {
    classGroups: {
      rounded: [
        "rounded-window",
        "rounded-window-none",
        "rounded-window-sm",
        "rounded-window-md",
        "rounded-window-lg",
        "rounded-window-full",
      ],
      "rounded-t": ["rounded-t-window"],
      "rounded-b": ["rounded-b-window"],
      "rounded-l": ["rounded-l-window"],
      "rounded-r": ["rounded-r-window"],
      "rounded-s": ["rounded-s-window"],
      "rounded-e": ["rounded-e-window"],
      "rounded-tl": ["rounded-tl-window"],
      "rounded-tr": ["rounded-tr-window"],
      "rounded-bl": ["rounded-bl-window"],
      "rounded-br": ["rounded-br-window"],
      "rounded-ss": ["rounded-ss-window"],
      "rounded-se": ["rounded-se-window"],
      "rounded-es": ["rounded-es-window"],
      "rounded-ee": ["rounded-ee-window"],
      "font-size": ["text-2xs"],
      "type-style": [{ type: ["3xl", "2xl", "xl", "lg", "base", "sm", "xs", "2xs"] }],
      elevation: [{ elevation: ["0", "1", "2", "3", "4"] }],
    },
    conflictingClassGroups: {
      "type-style": ["font-size", "leading", "font-weight"],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
