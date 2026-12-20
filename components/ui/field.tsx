"use client";

import { Slot } from "@radix-ui/react-slot";
import * as React from "react";

import { Label, type LabelProps } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export interface FieldContextValue {
  id: string;
  descriptionId: string;
  errorId: string;
  describedBy: string | undefined;
  invalid: boolean;
  disabled: boolean;
  required: boolean;
  error?: React.ReactNode;
  registerDescription: () => () => void;
  registerError: () => () => void;
}

export interface FieldControlAriaProps {
  id?: string;
  "aria-invalid"?: boolean | "true" | "false" | "grammar" | "spelling";
  "aria-describedby"?: string;
  disabled?: boolean;
  required?: boolean;
}

export interface FieldRenderProps {
  id: string;
  descriptionId: string;
  errorId: string;
  describedBy: string | undefined;
  invalid: boolean;
  disabled: boolean;
  required: boolean;
  controlProps: {
    id: string;
    "aria-invalid": true | undefined;
    "aria-describedby": string | undefined;
    disabled: boolean | undefined;
    required: boolean | undefined;
  };
}

const FieldContext = React.createContext<FieldContextValue | null>(null);

function useFieldContext(): FieldContextValue | null {
  return React.useContext(FieldContext);
}

function mergeDescribedBy(
  fieldDescribedBy: string | undefined,
  ownDescribedBy: string | undefined,
): string | undefined {
  const parts = [fieldDescribedBy, ownDescribedBy].filter(
    (part): part is string => Boolean(part && part.trim().length > 0),
  );
  if (parts.length === 0) return undefined;
  return Array.from(new Set(parts.join(" ").split(/\s+/))).join(" ");
}

function useFieldControlProps(
  overrides: FieldControlAriaProps & { invalid?: boolean } = {},
) {
  const field = useFieldContext();
  const isInvalid = Boolean(
    overrides.invalid ||
      overrides["aria-invalid"] === true ||
      overrides["aria-invalid"] === "true" ||
      field?.invalid,
  );

  return {
    id: overrides.id ?? field?.id,
    "aria-invalid":
      overrides["aria-invalid"] !== undefined
        ? overrides["aria-invalid"]
        : isInvalid
          ? (true as const)
          : undefined,
    "aria-describedby": mergeDescribedBy(
      field?.describedBy,
      overrides["aria-describedby"],
    ),
    disabled: overrides.disabled ?? (field?.disabled || undefined),
    required: overrides.required ?? (field?.required || undefined),
    isInvalid,
  };
}

export interface FieldProps
  extends Omit<React.ComponentProps<"div">, "children"> {
  id?: string;
  label?: React.ReactNode;
  hint?: React.ReactNode;
  description?: React.ReactNode;
  error?: React.ReactNode;
  required?: boolean;
  disabled?: boolean;
  invalid?: boolean;
  children?: React.ReactNode | ((field: FieldRenderProps) => React.ReactNode);
}

function Field({
  id: idProp,
  label,
  hint,
  description,
  error,
  required = false,
  disabled = false,
  invalid: invalidProp,
  className,
  children,
  ...props
}: FieldProps) {
  const generatedId = React.useId();
  const id = idProp ?? generatedId;
  const descriptionId = `${id}-description`;
  const errorId = `${id}-error`;

  const resolvedDescription = description ?? hint;
  const [slotDescriptionCount, setSlotDescriptionCount] = React.useState(0);
  const [slotErrorCount, setSlotErrorCount] = React.useState(0);

  const registerDescription = React.useCallback(() => {
    setSlotDescriptionCount((c) => c + 1);
    return () => setSlotDescriptionCount((c) => Math.max(0, c - 1));
  }, []);

  const registerError = React.useCallback(() => {
    setSlotErrorCount((c) => c + 1);
    return () => setSlotErrorCount((c) => Math.max(0, c - 1));
  }, []);

  const hasDescription =
    Boolean(resolvedDescription) || slotDescriptionCount > 0;
  const hasError = Boolean(error) || slotErrorCount > 0;
  const invalid = Boolean(invalidProp ?? hasError);

  const describedBy = React.useMemo(() => {
    const ids: string[] = [];
    if (hasDescription) ids.push(descriptionId);
    if (hasError) ids.push(errorId);
    return ids.length > 0 ? ids.join(" ") : undefined;
  }, [descriptionId, errorId, hasDescription, hasError]);

  const contextValue = React.useMemo<FieldContextValue>(
    () => ({
      id,
      descriptionId,
      errorId,
      describedBy,
      invalid,
      disabled,
      required,
      error,
      registerDescription,
      registerError,
    }),
    [
      id,
      descriptionId,
      errorId,
      describedBy,
      invalid,
      disabled,
      required,
      error,
      registerDescription,
      registerError,
    ],
  );

  const renderProps: FieldRenderProps = {
    id,
    descriptionId,
    errorId,
    describedBy,
    invalid,
    disabled,
    required,
    controlProps: {
      id,
      "aria-invalid": invalid ? true : undefined,
      "aria-describedby": describedBy,
      disabled: disabled || undefined,
      required: required || undefined,
    },
  };

  return (
    <FieldContext.Provider value={contextValue}>
      <div
        data-slot="field"
        data-invalid={invalid ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
        className={cn("flex w-full flex-col gap-1.5", className)}
        {...props}
      >
        {label !== undefined && label !== null ? (
          <Label htmlFor={id} required={required} disabled={disabled}>
            {label}
          </Label>
        ) : null}
        {typeof children === "function" ? children(renderProps) : children}
        {resolvedDescription !== undefined && resolvedDescription !== null ? (
          <p
            data-slot="field-description"
            id={descriptionId}
            className="type-xs text-secondary"
          >
            {resolvedDescription}
          </p>
        ) : null}
        {error !== undefined && error !== null && error !== false ? (
          <p
            data-slot="field-error"
            id={errorId}
            role="alert"
            className="type-xs text-danger-text"
          >
            {error}
          </p>
        ) : null}
      </div>
    </FieldContext.Provider>
  );
}

export type FieldLabelProps = LabelProps;

function FieldLabel({
  htmlFor,
  required,
  disabled,
  ...props
}: FieldLabelProps) {
  const field = useFieldContext();
  return (
    <Label
      data-slot="field-label"
      htmlFor={htmlFor ?? field?.id}
      required={required ?? field?.required}
      disabled={disabled ?? field?.disabled}
      {...props}
    />
  );
}

export type FieldControlProps = React.ComponentProps<typeof Slot> & {
  disabled?: boolean;
  required?: boolean;
};

function FieldControl({
  id,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
  disabled,
  required,
  ...props
}: FieldControlProps) {
  const control = useFieldControlProps({
    id,
    "aria-invalid": ariaInvalid,
    "aria-describedby": ariaDescribedBy,
    disabled,
    required,
  });

  return (
    <Slot
      data-slot="field-control"
      id={control.id}
      aria-invalid={control["aria-invalid"]}
      aria-describedby={control["aria-describedby"]}
      aria-required={control.required || undefined}
      {...(control.disabled ? { disabled: true } : {})}
      {...(control.required ? { required: true } : {})}
      {...props}
    />
  );
}

export type FieldDescriptionProps = React.ComponentProps<"p">;

function FieldDescription({
  id,
  className,
  ...props
}: FieldDescriptionProps) {
  const field = useFieldContext();
  const registerDescription = field?.registerDescription;

  React.useEffect(() => {
    if (!registerDescription) return;
    return registerDescription();
  }, [registerDescription]);

  return (
    <p
      data-slot="field-description"
      id={id ?? field?.descriptionId}
      className={cn("type-xs text-secondary", className)}
      {...props}
    />
  );
}

export type FieldErrorProps = React.ComponentProps<"p">;

function FieldError({
  id,
  className,
  children,
  ...props
}: FieldErrorProps) {
  const field = useFieldContext();
  const registerError = field?.registerError;
  const content = children ?? field?.error;
  const hasContent = content !== undefined && content !== null && content !== false;

  React.useEffect(() => {
    if (!registerError || !hasContent) return;
    return registerError();
  }, [registerError, hasContent]);

  if (!hasContent) return null;

  return (
    <p
      data-slot="field-error"
      id={id ?? field?.errorId}
      role="alert"
      className={cn("type-xs text-danger-text", className)}
      {...props}
    >
      {content}
    </p>
  );
}

export {
  Field,
  FieldLabel,
  FieldControl,
  FieldDescription,
  FieldError,
  useFieldContext,
  useFieldControlProps,
};
