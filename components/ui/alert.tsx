"use client";

import { cva, type VariantProps } from "class-variance-authority";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
} from "lucide-react";
import * as React from "react";

import { cn } from "@/lib/utils";

const alertVariants = cva(
  "relative flex w-full items-start gap-3 text-sm transition-colors",
  {
    variants: {
      variant: {
        info: "border-blue-6 bg-blue-2 text-blue-11 [&_svg[data-slot=alert-icon]]:text-blue-10",
        success:
          "border-success-border bg-success-bg text-success-text [&_svg[data-slot=alert-icon]]:text-success-solid",
        warning:
          "border-warning-border bg-warning-bg text-warning-text [&_svg[data-slot=alert-icon]]:text-warning-solid",
        danger:
          "border-danger-border bg-danger-bg text-danger-text [&_svg[data-slot=alert-icon]]:text-danger-solid",
      },
      layout: {
        card: "rounded-window border p-4",
        banner: "rounded-none border-x-0 border-y px-4 py-3",
      },
    },
    defaultVariants: {
      variant: "info",
      layout: "card",
    },
  },
);

const DEFAULT_ALERT_ICONS = {
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  danger: AlertCircle,
} as const;

export interface AlertProps
  extends React.ComponentProps<"div">,
    VariantProps<typeof alertVariants> {
  icon?: React.ReactNode | null;
  actions?: React.ReactNode;
  onDismiss?: () => void;
  dismissLabel?: string;
}

function Alert({
  className,
  variant = "info",
  layout = "card",
  icon,
  actions,
  onDismiss,
  dismissLabel = "Dismiss alert",
  role,
  children,
  ...props
}: AlertProps) {
  const resolvedVariant = variant ?? "info";
  const resolvedLayout = layout ?? "card";
  const DefaultIcon = DEFAULT_ALERT_ICONS[resolvedVariant];
  const resolvedRole =
    role ??
    (resolvedVariant === "danger" || resolvedVariant === "warning"
      ? "alert"
      : "status");

  return (
    <div
      data-slot="alert"
      data-variant={resolvedVariant}
      data-layout={resolvedLayout}
      role={resolvedRole}
      className={cn(
        alertVariants({ variant: resolvedVariant, layout: resolvedLayout }),
        className,
      )}
      {...props}
    >
      {icon !== null ? (
        <span
          data-slot="alert-icon-wrap"
          aria-hidden="true"
          className="mt-0.5 flex shrink-0 items-center"
        >
          {icon !== undefined ? (
            icon
          ) : (
            <DefaultIcon
              data-slot="alert-icon"
              aria-hidden="true"
              className="size-4 shrink-0"
            />
          )}
        </span>
      ) : null}

      <div data-slot="alert-body" className="min-w-0 flex-1 space-y-1">
        {children}
        {actions !== undefined && actions !== null ? (
          <AlertActions>{actions}</AlertActions>
        ) : null}
      </div>

      {onDismiss ? (
        <button
          data-slot="alert-dismiss"
          type="button"
          aria-label={dismissLabel}
          onClick={onDismiss}
          className={cn(
            "-mr-1 -mt-0.5 inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded text-current/75 transition-colors",
            "hover:bg-gray-a3 hover:text-current",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus",
          )}
        >
          <X aria-hidden="true" className="size-3.5" />
        </button>
      ) : null}
    </div>
  );
}

export type AlertTitleProps = React.ComponentProps<"div">;

function AlertTitle({ className, ...props }: AlertTitleProps) {
  return (
    <div
      data-slot="alert-title"
      className={cn("font-medium leading-snug text-current", className)}
      {...props}
    />
  );
}

export type AlertDescriptionProps = React.ComponentProps<"div">;

function AlertDescription({ className, ...props }: AlertDescriptionProps) {
  return (
    <div
      data-slot="alert-description"
      className={cn("text-sm leading-relaxed text-current/90", className)}
      {...props}
    />
  );
}

export type AlertActionsProps = React.ComponentProps<"div">;

function AlertActions({ className, ...props }: AlertActionsProps) {
  return (
    <div
      data-slot="alert-actions"
      className={cn("flex flex-wrap items-center gap-2 pt-1.5", className)}
      {...props}
    />
  );
}

export { Alert, AlertTitle, AlertDescription, AlertActions, alertVariants };
