"use client";

import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";

import { useFieldControlProps } from "@/components/ui/field";
import { cn } from "@/lib/utils";

const textareaVariants = cva(
  [
    "flex w-full rounded border border-input bg-input text-input transition-[background-color,border-color,box-shadow]",
    "placeholder:text-input-placeholder",
    "hover:border-input-hover",
    "focus-visible:outline-none focus-visible:border-focus focus-visible:ring-2 focus-visible:ring-focus",
    "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
    "aria-[invalid=true]:border-danger-solid aria-[invalid=true]:focus-visible:border-danger-solid aria-[invalid=true]:focus-visible:ring-danger-solid",
  ],
  {
    variants: {
      size: {
        sm: "min-h-[68px] px-2.5 py-1.5 text-xs leading-relaxed",
        md: "min-h-[84px] px-3 py-2 text-sm leading-relaxed",
        lg: "min-h-[108px] px-3.5 py-2.5 text-base leading-relaxed",
      },
    },
    defaultVariants: {
      size: "md",
    },
  },
);

export interface TextareaProps
  extends React.ComponentProps<"textarea">,
    VariantProps<typeof textareaVariants> {
  invalid?: boolean;
  autoResize?: boolean;
}

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

function assignRef<T>(ref: React.Ref<T> | undefined, value: T | null) {
  if (typeof ref === "function") {
    ref(value);
  } else if (ref && typeof ref === "object") {
    ref.current = value;
  }
}

function Textarea({
  className,
  size,
  invalid,
  autoResize = false,
  id,
  disabled,
  required,
  value,
  defaultValue,
  onChange,
  ref,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
  ...props
}: TextareaProps) {
  const resolvedSize = size ?? "md";
  const internalRef = React.useRef<HTMLTextAreaElement | null>(null);

  const fieldControl = useFieldControlProps({
    id,
    invalid,
    disabled,
    required,
    "aria-invalid": ariaInvalid,
    "aria-describedby": ariaDescribedBy,
  });

  const resize = React.useCallback(() => {
    const el = internalRef.current;
    if (!el || !autoResize) return;
    el.style.height = "auto";
    if (el.scrollHeight > 0) {
      el.style.height = `${el.scrollHeight}px`;
    }
  }, [autoResize]);

  useIsomorphicLayoutEffect(() => {
    resize();
  }, [resize, value, defaultValue]);

  const setRefs = React.useCallback(
    (node: HTMLTextAreaElement | null) => {
      internalRef.current = node;
      assignRef(ref, node);
    },
    [ref],
  );

  const handleChange = React.useCallback(
    (event: React.ChangeEvent<HTMLTextAreaElement>) => {
      resize();
      onChange?.(event);
    },
    [onChange, resize],
  );

  return (
    <textarea
      ref={setRefs}
      data-slot="textarea"
      data-size={resolvedSize}
      data-auto-resize={autoResize ? "" : undefined}
      data-invalid={fieldControl.isInvalid ? "" : undefined}
      id={fieldControl.id}
      disabled={fieldControl.disabled}
      required={fieldControl.required}
      aria-invalid={fieldControl["aria-invalid"]}
      aria-describedby={fieldControl["aria-describedby"]}
      value={value}
      defaultValue={defaultValue}
      onChange={handleChange}
      className={cn(
        textareaVariants({ size: resolvedSize }),
        autoResize && "resize-none overflow-hidden",
        className,
      )}
      {...props}
    />
  );
}

export { Textarea, textareaVariants };
