"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Slot } from "@radix-ui/react-slot";
import { Menu, PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import * as React from "react";

import { IconButton, type IconButtonProps } from "@/components/ui/icon-button";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipProvider } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/* Contexts                                                           */
/* ------------------------------------------------------------------ */

export interface AppShellContextValue {
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  toggleCollapsed: () => void;
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
  toggleMobileOpen: () => void;
}

const AppShellContext = React.createContext<AppShellContextValue | null>(null);

interface SidebarPresentationContextValue {
  isCollapsed: boolean;
  inMobileDrawer: boolean;
}

const SidebarPresentationContext =
  React.createContext<SidebarPresentationContextValue | null>(null);

function useAppShell(): AppShellContextValue {
  const ctx = React.useContext(AppShellContext);
  if (!ctx) {
    throw new Error("useAppShell must be used within an <AppShell>.");
  }
  return ctx;
}

function useSidebarPresentation(): SidebarPresentationContextValue {
  const presentation = React.useContext(SidebarPresentationContext);
  const shell = React.useContext(AppShellContext);
  if (presentation) return presentation;
  return {
    isCollapsed: shell?.collapsed ?? false,
    inMobileDrawer: false,
  };
}

/* ------------------------------------------------------------------ */
/* AppShell                                                           */
/* ------------------------------------------------------------------ */

export interface AppShellProps extends React.ComponentProps<"div"> {
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  mobileOpen?: boolean;
  defaultMobileOpen?: boolean;
  onMobileOpenChange?: (open: boolean) => void;
}

function AppShell({
  className,
  collapsed: collapsedProp,
  defaultCollapsed = false,
  onCollapsedChange,
  mobileOpen: mobileOpenProp,
  defaultMobileOpen = false,
  onMobileOpenChange,
  children,
  ...props
}: AppShellProps) {
  const isCollapsedControlled = collapsedProp !== undefined;
  const [uncontrolledCollapsed, setUncontrolledCollapsed] =
    React.useState(defaultCollapsed);
  const collapsed = isCollapsedControlled
    ? Boolean(collapsedProp)
    : uncontrolledCollapsed;

  const isMobileControlled = mobileOpenProp !== undefined;
  const [uncontrolledMobileOpen, setUncontrolledMobileOpen] =
    React.useState(defaultMobileOpen);
  const mobileOpen = isMobileControlled
    ? Boolean(mobileOpenProp)
    : uncontrolledMobileOpen;

  const setCollapsed = React.useCallback(
    (next: boolean) => {
      if (!isCollapsedControlled) {
        setUncontrolledCollapsed(next);
      }
      onCollapsedChange?.(next);
    },
    [isCollapsedControlled, onCollapsedChange],
  );

  const toggleCollapsed = React.useCallback(() => {
    setCollapsed(!collapsed);
  }, [collapsed, setCollapsed]);

  const setMobileOpen = React.useCallback(
    (next: boolean) => {
      if (!isMobileControlled) {
        setUncontrolledMobileOpen(next);
      }
      onMobileOpenChange?.(next);
    },
    [isMobileControlled, onMobileOpenChange],
  );

  const toggleMobileOpen = React.useCallback(() => {
    setMobileOpen(!mobileOpen);
  }, [mobileOpen, setMobileOpen]);

  const contextValue = React.useMemo<AppShellContextValue>(
    () => ({
      collapsed,
      setCollapsed,
      toggleCollapsed,
      mobileOpen,
      setMobileOpen,
      toggleMobileOpen,
    }),
    [
      collapsed,
      mobileOpen,
      setCollapsed,
      setMobileOpen,
      toggleCollapsed,
      toggleMobileOpen,
    ],
  );

  return (
    <AppShellContext.Provider value={contextValue}>
      <TooltipProvider delayDuration={200}>
        <div
          data-slot="app-shell"
          data-collapsed={collapsed ? "" : undefined}
          data-mobile-open={mobileOpen ? "" : undefined}
          className={cn(
            "flex h-full min-h-0 w-full bg-desktop text-primary",
            className,
          )}
          {...props}
        >
          {children}
        </div>
      </TooltipProvider>
    </AppShellContext.Provider>
  );
}

/* ------------------------------------------------------------------ */
/* AppSidebar                                                         */
/* ------------------------------------------------------------------ */

export interface AppSidebarProps extends React.ComponentProps<"aside"> {
  /** Accessible title for the responsive mobile drawer. */
  mobileTitle?: string;
  /** Accessible description for the responsive mobile drawer. */
  mobileDescription?: string;
  /** Accessible label for the mobile drawer close button. */
  mobileCloseLabel?: string;
  /** Custom className applied to the mobile drawer sheet. */
  mobileClassName?: string;
}

function AppSidebar({
  className,
  mobileTitle = "Navigation",
  mobileDescription = "Application navigation drawer",
  mobileCloseLabel = "Close navigation",
  mobileClassName,
  "aria-label": ariaLabel = "Sidebar navigation",
  children,
  ...props
}: AppSidebarProps) {
  const { collapsed, mobileOpen, setMobileOpen } = useAppShell();

  // The drawer is `md:hidden`; if the viewport grows past `md` while it is
  // open, close it so its focus trap and scroll lock don't outlive it.
  React.useEffect(() => {
    if (!mobileOpen || typeof window.matchMedia !== "function") return;
    const query = window.matchMedia("(min-width: 48rem)");
    const closeOnDesktop = () => {
      if (query.matches) setMobileOpen(false);
    };
    closeOnDesktop();
    query.addEventListener("change", closeOnDesktop);
    return () => query.removeEventListener("change", closeOnDesktop);
  }, [mobileOpen, setMobileOpen]);

  const desktopPresentation = React.useMemo<SidebarPresentationContextValue>(
    () => ({ isCollapsed: collapsed, inMobileDrawer: false }),
    [collapsed],
  );

  const mobilePresentation = React.useMemo<SidebarPresentationContextValue>(
    () => ({ isCollapsed: false, inMobileDrawer: true }),
    [],
  );

  return (
    <>
      <SidebarPresentationContext.Provider value={desktopPresentation}>
        <aside
          data-slot="app-sidebar"
          data-collapsed={collapsed ? "" : undefined}
          data-state={collapsed ? "collapsed" : "expanded"}
          aria-label={ariaLabel}
          className={cn(
            "hidden shrink-0 flex-col bg-desktop text-primary transition-[width] duration-200 ease-out motion-reduce:transition-none md:flex",
            collapsed ? "w-14" : "w-60",
            className,
          )}
          {...props}
        >
          {children}
        </aside>
      </SidebarPresentationContext.Provider>

      <DialogPrimitive.Root open={mobileOpen} onOpenChange={setMobileOpen}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay
            data-slot="app-sidebar-mobile-overlay"
            className="fixed inset-0 z-[200] bg-scrim backdrop-blur-[2px] data-[state=open]:animate-[remos-fade-in_150ms_ease-out] data-[state=closed]:animate-[remos-fade-out_120ms_ease-in] motion-reduce:animate-none md:hidden"
          />
          <DialogPrimitive.Content
            data-slot="app-sidebar-mobile-drawer"
            className={cn(
              "fixed inset-y-0 left-0 z-[201] flex w-72 max-w-[85vw] flex-col border-r border-subtle bg-panel text-primary shadow-window outline-none",
              "focus-visible:ring-2 focus-visible:ring-focus md:hidden",
              mobileClassName,
            )}
          >
            <DialogPrimitive.Title className="sr-only">
              {mobileTitle}
            </DialogPrimitive.Title>
            <DialogPrimitive.Description className="sr-only">
              {mobileDescription}
            </DialogPrimitive.Description>

            <DialogPrimitive.Close asChild>
              <IconButton
                data-slot="app-sidebar-mobile-close"
                variant="ghost"
                size="sm"
                aria-label={mobileCloseLabel}
                className="absolute right-3 top-3 z-10 text-secondary hover:text-primary"
              >
                <X aria-hidden="true" />
              </IconButton>
            </DialogPrimitive.Close>

            <SidebarPresentationContext.Provider value={mobilePresentation}>
              <div className="flex min-h-0 flex-1 flex-col">{children}</div>
            </SidebarPresentationContext.Provider>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* AppSidebarHeader / Content / Group / Item / Footer                 */
/* ------------------------------------------------------------------ */

export type AppSidebarHeaderProps = React.ComponentProps<"div">;

function AppSidebarHeader({ className, ...props }: AppSidebarHeaderProps) {
  const { isCollapsed } = useSidebarPresentation();
  return (
    <div
      data-slot="app-sidebar-header"
      data-collapsed={isCollapsed ? "" : undefined}
      className={cn(
        "flex shrink-0 items-center gap-2 px-3 py-3",
        isCollapsed && "justify-center px-2",
        className,
      )}
      {...props}
    />
  );
}

export type AppSidebarContentProps = React.ComponentProps<"nav">;

function AppSidebarContent({
  className,
  "aria-label": ariaLabel = "Primary",
  ...props
}: AppSidebarContentProps) {
  return (
    <nav
      data-slot="app-sidebar-content"
      aria-label={ariaLabel}
      className={cn(
        "flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-2 py-2",
        className,
      )}
      {...props}
    />
  );
}

export interface AppSidebarGroupProps extends React.ComponentProps<"div"> {
  label?: React.ReactNode;
}

function AppSidebarGroup({
  className,
  label,
  children,
  ...props
}: AppSidebarGroupProps) {
  const { isCollapsed } = useSidebarPresentation();
  const labelId = React.useId();

  return (
    <div
      data-slot="app-sidebar-group"
      role="group"
      aria-labelledby={label && !isCollapsed ? labelId : undefined}
      className={cn("flex flex-col gap-1", className)}
      {...props}
    >
      {label ? (
        isCollapsed ? (
          <Separator className="my-1" />
        ) : (
          <div
            id={labelId}
            data-slot="app-sidebar-group-label"
            className="px-2 pb-1 type-2xs font-medium uppercase tracking-wider text-tertiary"
          >
            {label}
          </div>
        )
      ) : null}
      {children}
    </div>
  );
}

export interface AppSidebarItemProps extends React.ComponentProps<"button"> {
  asChild?: boolean;
  active?: boolean;
  icon?: React.ReactNode;
  badge?: React.ReactNode;
  /** Accessible label & fallback tooltip text when the sidebar is collapsed. */
  label?: string;
  /** Override tooltip content displayed when the sidebar is collapsed. */
  tooltip?: React.ReactNode;
  /** Closes the mobile drawer automatically when clicked inside it (default true). */
  closeMobileOnClick?: boolean;
}

function AppSidebarItem({
  className,
  asChild = false,
  active = false,
  icon,
  badge,
  label,
  tooltip,
  closeMobileOnClick = true,
  type,
  onClick,
  children,
  "aria-current": ariaCurrent,
  "aria-label": ariaLabel,
  ...props
}: AppSidebarItemProps) {
  const { isCollapsed, inMobileDrawer } = useSidebarPresentation();
  const shell = React.useContext(AppShellContext);

  const inferredText =
    label ?? (typeof children === "string" ? children : undefined);
  const tooltipContent = tooltip ?? inferredText;
  const resolvedAriaLabel =
    ariaLabel ?? (isCollapsed ? inferredText : undefined);

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (inMobileDrawer && closeMobileOnClick) {
      shell?.setMobileOpen(false);
    }
  };

  const sharedClasses = cn(
    "group/sidebar-item flex w-full items-center gap-2.5 rounded px-2.5 py-2 text-left text-sm font-medium transition-colors",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus",
    "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
    active
      ? "bg-accent-a3 text-accent"
      : "text-secondary hover:bg-gray-a3 hover:text-primary",
    isCollapsed && "justify-center px-0",
    className,
  );

  const itemContent = (
    <>
      {icon !== undefined ? (
        <span
          data-slot="app-sidebar-item-icon"
          aria-hidden="true"
          className={cn(
            "inline-flex shrink-0 items-center justify-center [&_svg]:size-4",
            active
              ? "text-accent"
              : "text-tertiary group-hover/sidebar-item:text-primary",
          )}
        >
          {icon}
        </span>
      ) : null}
      {!isCollapsed ? (
        <>
          <span
            data-slot="app-sidebar-item-label"
            className="min-w-0 flex-1 truncate"
          >
            {children}
          </span>
          {badge !== undefined ? (
            <span
              data-slot="app-sidebar-item-badge"
              className="ml-auto shrink-0"
            >
              {badge}
            </span>
          ) : null}
        </>
      ) : null}
    </>
  );

  const element = asChild ? (
    <Slot
      data-slot="app-sidebar-item"
      data-active={active ? "" : undefined}
      data-collapsed={isCollapsed ? "" : undefined}
      aria-current={ariaCurrent ?? (active ? "page" : undefined)}
      aria-label={resolvedAriaLabel}
      onClick={handleClick as React.MouseEventHandler<HTMLElement>}
      className={sharedClasses}
      {...props}
    >
      {children}
    </Slot>
  ) : (
    <button
      data-slot="app-sidebar-item"
      data-active={active ? "" : undefined}
      data-collapsed={isCollapsed ? "" : undefined}
      type={type ?? "button"}
      aria-current={ariaCurrent ?? (active ? "page" : undefined)}
      aria-label={resolvedAriaLabel}
      onClick={handleClick}
      className={sharedClasses}
      {...props}
    >
      {itemContent}
    </button>
  );

  if (isCollapsed && tooltipContent !== undefined && tooltipContent !== null) {
    return (
      <Tooltip side="right" content={tooltipContent}>
        {element}
      </Tooltip>
    );
  }

  return element;
}

export type AppSidebarFooterProps = React.ComponentProps<"div">;

function AppSidebarFooter({ className, ...props }: AppSidebarFooterProps) {
  const { isCollapsed } = useSidebarPresentation();
  return (
    <div
      data-slot="app-sidebar-footer"
      data-collapsed={isCollapsed ? "" : undefined}
      className={cn(
        "mt-auto shrink-0 border-t border-subtle p-2",
        isCollapsed && "flex flex-col items-center",
        className,
      )}
      {...props}
    />
  );
}

/* ------------------------------------------------------------------ */
/* AppSidebarToggle                                                   */
/* ------------------------------------------------------------------ */

export interface AppSidebarToggleProps
  extends Omit<IconButtonProps, "aria-label" | "aria-labelledby"> {
  /** `"collapse"` toggles desktop rail width; `"mobile"` opens/closes the mobile drawer. */
  target?: "collapse" | "mobile";
  "aria-label"?: string;
}

function AppSidebarToggle({
  target = "collapse",
  variant = "ghost",
  size = "sm",
  onClick,
  children,
  "aria-label": ariaLabel,
  ...props
}: AppSidebarToggleProps) {
  const { collapsed, toggleCollapsed, mobileOpen, toggleMobileOpen } =
    useAppShell();

  const isMobile = target === "mobile";
  const resolvedLabel =
    ariaLabel ??
    (isMobile
      ? mobileOpen
        ? "Close navigation"
        : "Open navigation"
      : collapsed
        ? "Expand sidebar"
        : "Collapse sidebar");

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (isMobile) {
      toggleMobileOpen();
    } else {
      toggleCollapsed();
    }
    onClick?.(event);
  };

  const defaultIcon = isMobile ? (
    <Menu aria-hidden="true" />
  ) : collapsed ? (
    <PanelLeftOpen aria-hidden="true" />
  ) : (
    <PanelLeftClose aria-hidden="true" />
  );

  return (
    <IconButton
      data-slot="app-sidebar-toggle"
      data-target={target}
      variant={variant}
      size={size}
      aria-label={resolvedLabel}
      aria-expanded={isMobile ? mobileOpen : !collapsed}
      onClick={handleClick}
      {...props}
    >
      {children ?? defaultIcon}
    </IconButton>
  );
}

/* ------------------------------------------------------------------ */
/* AppMain                                                            */
/* ------------------------------------------------------------------ */

export interface AppMainProps extends React.ComponentProps<"main"> {
  /** Renders the main canvas as an inset rounded surface with border-subtle (default true). */
  inset?: boolean;
  /** Render as the child element via Radix Slot (useful for nested preview canvases). */
  asChild?: boolean;
}

function AppMain({
  className,
  inset = true,
  asChild = false,
  ...props
}: AppMainProps) {
  const Comp = asChild ? Slot : "main";
  return (
    <Comp
      data-slot="app-main"
      data-inset={inset ? "" : undefined}
      className={cn(
        "flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-surface text-primary",
        inset && "rounded-window border border-subtle md:m-2",
        className,
      )}
      {...props}
    />
  );
}

export {
  AppShell,
  AppSidebar,
  AppSidebarHeader,
  AppSidebarContent,
  AppSidebarGroup,
  AppSidebarItem,
  AppSidebarFooter,
  AppSidebarToggle,
  AppMain,
  useAppShell,
};
