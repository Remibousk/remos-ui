"use client";

import * as SliderPrimitive from "@radix-ui/react-slider";
import * as React from "react";

import { cn } from "@/lib/utils";

export type SliderProps = React.ComponentProps<typeof SliderPrimitive.Root> & {
  size?: "sm" | "default";
  thumbLabels?: string[];
};

function Slider({
  className,
  size = "default",
  thumbLabels,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  ...props
}: SliderProps) {
  const values = props.value ?? props.defaultValue ?? [props.min ?? 0];
  const thumbCount = Array.isArray(values) ? values.length : 1;

  return (
    <SliderPrimitive.Root
      data-slot="slider"
      data-size={size}
      className={cn(
        "relative flex touch-none select-none items-center",
        "data-[orientation=horizontal]:w-full",
        "data-[orientation=vertical]:h-full data-[orientation=vertical]:min-h-32 data-[orientation=vertical]:w-auto data-[orientation=vertical]:flex-col",
        "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
        className,
      )}
      {...props}
    >
      <SliderPrimitive.Track
        data-slot="slider-track"
        className={cn(
          "relative grow overflow-hidden rounded-full bg-gray-a4",
          size === "sm"
            ? "data-[orientation=horizontal]:h-[3px] data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-[3px]"
            : "data-[orientation=horizontal]:h-1 data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-1",
        )}
      >
        <SliderPrimitive.Range
          data-slot="slider-range"
          className="absolute rounded-full bg-accent-solid data-[orientation=horizontal]:h-full data-[orientation=vertical]:w-full"
        />
      </SliderPrimitive.Track>
      {Array.from({ length: thumbCount }).map((_, index) => {
        const thumbAriaLabel =
          thumbLabels?.[index] ??
          (ariaLabel
            ? thumbCount > 1
              ? `${ariaLabel} ${index + 1}`
              : ariaLabel
            : undefined);
        const thumbAriaLabelledBy = thumbAriaLabel ? undefined : ariaLabelledBy;

        return (
          <SliderPrimitive.Thumb
            key={index}
            data-slot="slider-thumb"
            aria-label={thumbAriaLabel}
            aria-labelledby={thumbAriaLabelledBy}
            className={cn(
              "block rounded-full border border-default bg-control-thumb shadow-control-thumb transition-colors",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-window)]",
              "hover:border-accent",
              size === "sm" ? "size-3" : "size-4",
            )}
          />
        );
      })}
    </SliderPrimitive.Root>
  );
}

export { Slider };
