/**
 * Top-level `@remos/ui` library entrypoint.
 *
 * Exports all UI primitives, theme switcher controls, and the `cn()` class
 * merger utility. Future Phase 2 primitives only need to be exported from
 * `components/ui/index.ts`.
 */

export * from "../components/ui";
export * from "../components/theme/theme-switcher-controls";
export { cn } from "./utils";
