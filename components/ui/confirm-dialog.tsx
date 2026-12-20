"use client";

import { AlertCircle, AlertTriangle, Info } from "lucide-react";
import * as React from "react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button, type ButtonProps } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type ConfirmDialogTone = "danger" | "warning" | "info";

const TONE_CONFIG: Record<
  ConfirmDialogTone,
  {
    Icon: typeof AlertCircle;
    iconContainerClass: string;
    defaultConfirmVariant: NonNullable<ButtonProps["variant"]>;
  }
> = {
  danger: {
    Icon: AlertCircle,
    iconContainerClass:
      "border-danger-border bg-danger-bg text-danger-solid",
    defaultConfirmVariant: "destructive",
  },
  warning: {
    Icon: AlertTriangle,
    iconContainerClass:
      "border-warning-border bg-warning-bg text-warning-solid",
    defaultConfirmVariant: "default",
  },
  info: {
    Icon: Info,
    iconContainerClass: "border-blue-6 bg-blue-2 text-blue-10",
    defaultConfirmVariant: "default",
  },
};

export interface ConfirmDialogProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  tone?: ConfirmDialogTone;
  icon?: React.ReactNode | null;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm?: () => void | Promise<void>;
  onCancel?: () => void;
  loading?: boolean;
  confirmVariant?: ButtonProps["variant"];
  children?: React.ReactNode;
  className?: string;
  ref?: React.Ref<HTMLDivElement>;
}

function ConfirmDialog({
  open,
  defaultOpen,
  onOpenChange,
  trigger,
  title,
  description,
  tone = "danger",
  icon,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  onConfirm,
  onCancel,
  loading = false,
  confirmVariant,
  children,
  className,
  ref,
}: ConfirmDialogProps) {
  const toneConfig = TONE_CONFIG[tone];
  const ToneIcon = toneConfig.Icon;
  const resolvedConfirmVariant =
    confirmVariant ?? toneConfig.defaultConfirmVariant;

  const handleOpenChange = (nextOpen: boolean) => {
    if (loading && !nextOpen) {
      return;
    }
    onOpenChange?.(nextOpen);
  };

  const handleConfirm = () => {
    if (loading) {
      return;
    }
    void onConfirm?.();
  };

  const handleCancel = () => {
    if (loading) {
      return;
    }
    onCancel?.();
  };

  const hasDescription =
    description !== undefined && description !== null && description !== "";

  return (
    <AlertDialog
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={handleOpenChange}
    >
      {trigger ? <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger> : null}
      <AlertDialogContent
        ref={ref}
        data-slot="confirm-dialog"
        data-tone={tone}
        {...(hasDescription ? {} : { "aria-describedby": undefined })}
        onEscapeKeyDown={(event) => {
          if (loading) {
            event.preventDefault();
          }
        }}
        className={className}
      >
        <div className="flex items-start gap-3.5">
          {icon !== null ? (
            <div
              data-slot="confirm-dialog-icon"
              data-tone={tone}
              aria-hidden="true"
              className={cn(
                "flex size-10 shrink-0 items-center justify-center rounded-window border [&_svg]:size-5",
                toneConfig.iconContainerClass,
              )}
            >
              {icon !== undefined ? icon : <ToneIcon aria-hidden="true" />}
            </div>
          ) : null}

          <AlertDialogHeader className="min-w-0 flex-1">
            <AlertDialogTitle>{title}</AlertDialogTitle>
            {hasDescription ? (
              <AlertDialogDescription>{description}</AlertDialogDescription>
            ) : null}
          </AlertDialogHeader>
        </div>

        {children ? (
          <div
            data-slot="confirm-dialog-body"
            className="text-sm text-secondary"
          >
            {children}
          </div>
        ) : null}

        <AlertDialogFooter>
          <AlertDialogCancel asChild>
            <Button
              variant="secondary"
              size="sm"
              disabled={loading}
              onClick={handleCancel}
            >
              {cancelLabel}
            </Button>
          </AlertDialogCancel>
          <AlertDialogAction asChild>
            <Button
              variant={resolvedConfirmVariant}
              size="sm"
              loading={loading}
              disabled={loading}
              onClick={handleConfirm}
            >
              {confirmLabel}
            </Button>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export { ConfirmDialog };
