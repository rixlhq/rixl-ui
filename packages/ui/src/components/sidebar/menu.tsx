import * as React from "react";
import {mergeProps} from "@base-ui/react/merge-props";
import {useRender} from "@base-ui/react/use-render";
import {cva, type VariantProps} from "class-variance-authority";
import {cn} from "../../lib/cn";
import {actionCursor, focusRingSidebar, pressFeedback, touchPress} from "../../lib/classes";
import {glassControl} from "../../lib/glass";

import {Skeleton} from "../skeleton";
import {Tooltip, type TooltipProps} from "../tooltip";
import {SidebarSideContext, useSidebar} from "./context";

export const SidebarMenu = React.forwardRef<HTMLUListElement, SidebarMenuProps>(function SidebarMenu({className, ...props}, ref) {
  return <ul ref={ref} data-slot="sidebar-menu" className={cn("flex w-full min-w-0 flex-col gap-1", className)} {...props} />;
});
SidebarMenu.displayName = "SidebarMenu";

export const SidebarMenuItem = React.forwardRef<HTMLLIElement, SidebarMenuItemProps>(function SidebarMenuItem({className, ...props}, ref) {
  return (
    <li
      ref={ref}
      data-slot="sidebar-menu-item"
      className={cn(
        "group/menu-item relative",
        // Share the badge's intrinsic width with the full-width button, including when it has a leading icon.
        "has-[>[data-slot=sidebar-menu-badge]]:grid grid-cols-[minmax(0,1fr)_auto] gap-x-2",
        "has-[>[data-slot=sidebar-menu-button]>:nth-child(2)]:grid-cols-[auto_minmax(0,1fr)_auto]",
        "[&>[data-slot=sidebar-menu-sub]]:col-span-full",
        className
      )}
      {...props}
    />
  );
});
SidebarMenuItem.displayName = "SidebarMenuItem";

export const sidebarMenuButtonVariants = cva(
  cn(
    "peer/menu-button flex w-full items-center gap-2 overflow-hidden rounded-full px-3 py-2 text-start text-sm outline-hidden",
    focusRingSidebar,
    actionCursor,
    "transition-[scale,background-color,color,box-shadow] duration-(--rixl-motion-fast) ease-out",
    "hover:bg-rixl-sidebar-accent hover:text-rixl-sidebar-accent-fg",
    pressFeedback,
    "active:bg-rixl-sidebar-accent active:text-rixl-sidebar-accent-fg",
    "disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50",
    "group-has-data-[slot=sidebar-menu-action]/menu-item:pe-8",
    "[&:has(~[data-slot=sidebar-menu-badge])]:grid grid-cols-subgrid col-span-full row-start-1",
    "data-active:font-semibold",
    "data-popup-open:hover:bg-rixl-sidebar-accent data-popup-open:hover:text-rixl-sidebar-accent-fg",
    "group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:p-2!",
    "[&>span:last-child]:truncate [&>svg]:size-4 [&>svg]:shrink-0"
  ),
  {
    variants: {
      variant: {
        default: "",
        outline: "bg-rixl-bg shadow-[0_0_0_1px_var(--rixl-sidebar-border)] hover:shadow-[0_0_0_1px_var(--rixl-sidebar-accent)]",
      },
      size: {
        default: "h-8 text-sm",
        sm: "h-7 text-xs",
        lg: "h-12 px-4 text-sm group-has-data-[slot=sidebar-menu-action]/menu-item:pe-11 group-data-[collapsible=icon]:p-0!",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export const SidebarMenuButton = React.forwardRef<HTMLButtonElement, SidebarMenuButtonProps>(function SidebarMenuButton(
  {render, isActive = false, variant = "default", size = "default", tooltip, className, ...props},
  ref
) {
  const {isMobile, state} = useSidebar();
  const side = React.useContext(SidebarSideContext);
  // Give bare text its own truncation box, including labels after a leading icon.
  const children = React.Children.map(props.children, (child) => (typeof child === "string" ? <span>{child}</span> : child));

  const button = useRender({
    defaultTagName: "button",
    ref,
    props: mergeProps<"button">(
      touchPress,
      {className: cn(sidebarMenuButtonVariants({variant, size}), isActive && glassControl, className)},
      {...props, children}
    ),
    render,
    state: {slot: "sidebar-menu-button", size, active: isActive},
  });

  if (!tooltip) {
    return button;
  }

  const {content, ...placement} = typeof tooltip === "string" ? {content: tooltip} : tooltip;

  return (
    <Tooltip
      content={content}
      side={side === "left" ? "inline-end" : "inline-start"}
      disabled={state !== "collapsed" || isMobile}
      render={button as React.ReactElement<Record<string, unknown>>}
      {...placement}
    />
  );
});
SidebarMenuButton.displayName = "SidebarMenuButton";

export const SidebarMenuAction = React.forwardRef<HTMLButtonElement, SidebarMenuActionProps>(function SidebarMenuAction(
  {className, showOnHover = false, render, ...props},
  ref
) {
  return useRender({
    defaultTagName: "button",
    ref,
    props: mergeProps<"button">(
      {
        className: cn(
          focusRingSidebar,
          actionCursor,
          "text-rixl-sidebar-fg hover:bg-rixl-sidebar-accent hover:text-rixl-sidebar-accent-fg peer-hover/menu-button:text-rixl-sidebar-accent-fg absolute top-1.5 end-1 flex aspect-square w-5 items-center justify-center rounded-md p-0 outline-hidden transition-transform [&>svg]:size-4 [&>svg]:shrink-0",
          // Increases the hit area of the button on mobile.
          "after:absolute after:-inset-2 md:after:hidden",
          "peer-data-[size=sm]/menu-button:top-1",
          "peer-data-[size=default]/menu-button:top-1.5",
          "peer-data-[size=lg]/menu-button:top-2 peer-data-[size=lg]/menu-button:end-1.5 peer-data-[size=lg]/menu-button:size-8 peer-data-[size=lg]/menu-button:after:-inset-1.5",
          "group-data-[collapsible=icon]:hidden",
          showOnHover &&
            "peer-data-active/menu-button:text-rixl-sidebar-accent-fg group-focus-within/menu-item:opacity-100 group-hover/menu-item:opacity-100 aria-expanded:opacity-100 md:opacity-0",
          className
        ),
      },
      props
    ),
    render,
    state: {slot: "sidebar-menu-action"},
  });
});
SidebarMenuAction.displayName = "SidebarMenuAction";

export const SidebarMenuBadge = React.forwardRef<HTMLDivElement, SidebarMenuBadgeProps>(function SidebarMenuBadge(
  {className, ...props},
  ref
) {
  return (
    <div
      ref={ref}
      data-slot="sidebar-menu-badge"
      className={cn(
        "text-rixl-sidebar-fg pointer-events-none relative col-start-[-2] row-start-1 me-2 flex h-5 min-w-5 items-center justify-center self-center rounded-md px-1 text-xs font-medium tabular-nums select-none",
        "peer-hover/menu-button:text-rixl-sidebar-accent-fg peer-data-active/menu-button:text-rixl-sidebar-accent-fg",
        "peer-data-[size=lg]/menu-button:me-3",
        "group-has-data-[slot=sidebar-menu-action]/menu-item:me-8 group-has-data-[slot=sidebar-menu-action]/menu-item:peer-data-[size=lg]/menu-button:me-11",
        "group-data-[collapsible=icon]:hidden",
        className
      )}
      {...props}
    />
  );
});
SidebarMenuBadge.displayName = "SidebarMenuBadge";

export const SidebarMenuSkeleton = React.forwardRef<HTMLDivElement, SidebarMenuSkeletonProps>(function SidebarMenuSkeleton(
  {className, showIcon = false, ...props},
  ref
) {
  return (
    <div ref={ref} data-slot="sidebar-menu-skeleton" className={cn("flex h-8 items-center gap-2 rounded-md px-2", className)} {...props}>
      {showIcon && <Skeleton className="size-4" />}
      <Skeleton className="h-4 w-[70%]" />
    </div>
  );
});
SidebarMenuSkeleton.displayName = "SidebarMenuSkeleton";

export type SidebarMenuProps = React.ComponentProps<"ul">;
export type SidebarMenuItemProps = React.ComponentProps<"li">;
export type SidebarMenuButtonProps = useRender.ComponentProps<"button"> & {
  isActive?: boolean;
  tooltip?: string | Pick<TooltipProps, "content" | "side" | "align">;
} & VariantProps<typeof sidebarMenuButtonVariants>;
export type SidebarMenuActionProps = useRender.ComponentProps<"button"> & {
  showOnHover?: boolean;
};
export type SidebarMenuBadgeProps = React.ComponentProps<"div">;
export type SidebarMenuSkeletonProps = React.ComponentProps<"div"> & {
  showIcon?: boolean;
};
