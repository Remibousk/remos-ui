"use client";

import * as SwitchPrimitive from "@radix-ui/react-switch";
import * as React from "react";

import { cn } from "@/lib/utils";

export type SwitchProps = React.ComponentProps<typeof SwitchPrimitive.Root> & {
  size?: "sm" | "default";
};

function Switch({ className, size = "default", ...props }: SwitchProps) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      data-size={size}
      className={cn(
        "peer group/switch relative inline-flex shrink-0 cursor-pointer items-center rounded-full border border-transparent transition-colors",
        "before:absolute before:-inset-x-1 before:content-[''] data-[size=default]:before:-inset-y-1 data-[size=sm]:before:-inset-y-1.5",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-window)]",
        "disabled:pointer-events-none disabled:opacity-50",
        "data-[size=default]:h-5 data-[size=default]:w-9",
        "data-[size=sm]:h-4 data-[size=sm]:w-7",
        "data-[state=checked]:bg-accent-solid data-[state=unchecked]:bg-gray-a5 hover:data-[state=unchecked]:bg-gray-a6",
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className={cn(
          "pointer-events-none block rounded-full bg-control-thumb shadow-control-thumb ring-1 ring-inset ring-subtle transition-transform motion-reduce:transition-none",
          "group-data-[size=default]/switch:size-4 group-data-[size=sm]/switch:size-3",
          "data-[state=unchecked]:translate-x-[1px] data-[state=checked]:translate-x-[calc(100%+1px)]",
        )}
      />
    </SwitchPrimitive.Root>
  );
}

export { Switch };
