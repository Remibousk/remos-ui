"use client";

import * as React from "react";

import { IconButton, type IconButtonProps } from "@/components/ui/icon-button";
import { cn } from "@/lib/utils";

export interface SelectorTileProps
  extends Omit<React.ComponentProps<"div">, "title" | "onSelect"> {
  title: string;
  subtitle?: string;
  active?: boolean;
  ariaCurrent?: React.AriaAttributes["aria-current"];
  onSelect?: () => void;
  selectAriaLabel?: string;
  action?: React.ReactNode;
}

function SelectorTile({
  title,
  subtitle,
  active = false,
  ariaCurrent,
  onSelect,
  selectAriaLabel,
  action,
  className,
  ...props
}: SelectorTileProps) {
  return (
    <div
      data-slot="selector-tile"
      data-active={active ? "" : undefined}
      className={cn(
        "flex items-center gap-1 rounded px-2 py-1 pr-1 text-sm text-primary transition-colors",
        active ? "bg-accent-a3" : "hover:bg-gray-a3",
        className,
      )}
      {...props}
    >
      <button
        type="button"
        aria-label={selectAriaLabel}
        aria-current={ariaCurrent}
        aria-pressed={ariaCurrent === undefined ? active : undefined}
        onClick={onSelect}
        className="min-w-0 flex-1 rounded-sm px-1 py-1 text-left transition-transform active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
      >
        <span className="block truncate font-medium">{title}</span>
        {subtitle ? (
          <span className="mt-0.5 block truncate text-xs text-secondary">
            {subtitle}
          </span>
        ) : null}
      </button>
      {action}
    </div>
  );
}

export type TileIconButtonProps = Omit<
  IconButtonProps,
  "children" | "variant" | "size" | "aria-label" | "aria-labelledby"
> & {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
};

function TileIconButton({
  icon: Icon,
  label,
  className,
  ...props
}: TileIconButtonProps) {
  return (
    <IconButton
      variant="ghost"
      size="md"
      aria-label={label}
      className={cn("text-secondary hover:text-primary", className)}
      {...props}
    >
      <Icon className="size-4" aria-hidden="true" />
    </IconButton>
  );
}

export { SelectorTile, TileIconButton };
