"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { cva, type VariantProps } from "class-variance-authority";
import { X } from "lucide-react";
import * as React from "react";

import { IconButton } from "@/components/ui/icon-button";
import { cn } from "@/lib/utils";

const dialogOverlayMotionClasses =
  "data-[state=open]:animate-[remos-fade-in_150ms_ease-out] data-[state=closed]:animate-[remos-fade-out_120ms_ease-in] motion-reduce:animate-none";

const dialogContentMotionClasses =
  "data-[state=open]:animate-[remos-dialog-in_160ms_cubic-bezier(0.16,1,0.3,1)] data-[state=closed]:animate-[remos-dialog-out_120ms_ease-in] motion-reduce:animate-none";

const dialogContentVariants = cva(
  [
    "fixed z-[201] flex flex-col overflow-hidden elevation-3 border border-subtle text-primary shadow-window",
    "focus:outline-none focus-visible:ring-2 focus-visible:ring-focus",
    dialogContentMotionClasses,
  ],
  {
    variants: {
      size: {
        sm: "left-1/2 top-1/2 max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-window",
        md: "left-1/2 top-1/2 max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-window",
        lg: "left-1/2 top-1/2 max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-2xl -translate-x-1/2 -translate-y-1/2 rounded-window",
        "fullscreen-responsive":
          "inset-0 h-dvh w-dvw max-w-none translate-x-0 translate-y-0 rounded-none border-0 sm:inset-auto sm:left-1/2 sm:top-1/2 sm:h-auto sm:max-h-[90dvh] sm:w-[calc(100vw-3rem)] sm:max-w-4xl sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-window sm:border sm:border-subtle",
      },
    },
    defaultVariants: {
      size: "md",
    },
  },
);

const Dialog = DialogPrimitive.Root;

const DialogTrigger = DialogPrimitive.Trigger;

const DialogPortal = DialogPrimitive.Portal;

const DialogClose = DialogPrimitive.Close;

export type DialogProps = React.ComponentProps<typeof DialogPrimitive.Root>;

export type DialogTriggerProps = React.ComponentProps<
  typeof DialogPrimitive.Trigger
>;

export type DialogPortalProps = React.ComponentProps<
  typeof DialogPrimitive.Portal
>;

export type DialogCloseProps = React.ComponentProps<
  typeof DialogPrimitive.Close
>;

export type DialogOverlayProps = React.ComponentProps<
  typeof DialogPrimitive.Overlay
>;

export type DialogContentProps = React.ComponentProps<
  typeof DialogPrimitive.Content
> &
  VariantProps<typeof dialogContentVariants> & {
    showCloseButton?: boolean;
    closeLabel?: string;
    overlayClassName?: string;
  };

export type DialogHeaderProps = React.ComponentProps<"div">;

export type DialogTitleProps = React.ComponentProps<
  typeof DialogPrimitive.Title
>;

export type DialogDescriptionProps = React.ComponentProps<
  typeof DialogPrimitive.Description
>;

export type DialogBodyProps = React.ComponentProps<"div">;

export type DialogFooterProps = React.ComponentProps<"div">;

function DialogOverlay({ className, ...props }: DialogOverlayProps) {
  return (
    <DialogPrimitive.Overlay
      data-slot="dialog-overlay"
      className={cn(
        "fixed inset-0 z-[200] bg-scrim backdrop-blur-[2px]",
        dialogOverlayMotionClasses,
        className,
      )}
      {...props}
    />
  );
}

function DialogContent({
  className,
  children,
  size = "md",
  showCloseButton = true,
  closeLabel = "Close dialog",
  overlayClassName,
  ...props
}: DialogContentProps) {
  const resolvedSize = size ?? "md";

  return (
    <DialogPortal>
      <DialogOverlay className={overlayClassName} />
      <DialogPrimitive.Content
        data-slot="dialog-content"
        data-size={resolvedSize}
        className={cn(
          dialogContentVariants({ size: resolvedSize }),
          className,
        )}
        {...props}
      >
        {children}
        {showCloseButton ? (
          <DialogPrimitive.Close asChild>
            <IconButton
              data-slot="dialog-close-button"
              variant="ghost"
              size="sm"
              aria-label={closeLabel}
              className="absolute right-4 top-4 text-secondary hover:text-primary"
            >
              <X aria-hidden="true" />
            </IconButton>
          </DialogPrimitive.Close>
        ) : null}
      </DialogPrimitive.Content>
    </DialogPortal>
  );
}

function DialogHeader({ className, ...props }: DialogHeaderProps) {
  return (
    <div
      data-slot="dialog-header"
      className={cn(
        "flex shrink-0 flex-col gap-1.5 px-6 pb-3 pt-6 pr-12",
        className,
      )}
      {...props}
    />
  );
}

function DialogTitle({ className, ...props }: DialogTitleProps) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn(
        "type-lg font-semibold tracking-tight text-primary",
        className,
      )}
      {...props}
    />
  );
}

function DialogDescription({ className, ...props }: DialogDescriptionProps) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn("type-sm leading-relaxed text-secondary", className)}
      {...props}
    />
  );
}

function DialogBody({ className, ...props }: DialogBodyProps) {
  return (
    <div
      data-slot="dialog-body"
      className={cn("min-h-0 flex-1 overflow-y-auto px-6 py-3", className)}
      {...props}
    />
  );
}

function DialogFooter({ className, ...props }: DialogFooterProps) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "flex shrink-0 flex-col-reverse gap-2 border-t border-subtle px-6 py-4 sm:flex-row sm:justify-end",
        className,
      )}
      {...props}
    />
  );
}

export {
  Dialog,
  DialogTrigger,
  DialogPortal,
  DialogClose,
  DialogOverlay,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogBody,
  DialogFooter,
  dialogContentVariants,
};
