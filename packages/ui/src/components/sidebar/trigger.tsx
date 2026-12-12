import * as React from "react";
import {cn} from "../../lib/cn";
import {PanelLeftIcon} from "lucide-react";

import {Button} from "../button";
import {useWarnMissingName} from "../../lib/warn-missing-name";
import {useSidebar} from "./context";

export const SidebarTrigger = React.forwardRef<HTMLButtonElement, SidebarTriggerProps>(function SidebarTrigger(
  {className, onClick, ...props},
  ref
) {
  const {toggleSidebar, open, openMobile, isMobile} = useSidebar();
  useWarnUnnamedSidebarButton("SidebarTrigger", props);

  return (
    <Button
      ref={ref}
      data-slot="sidebar-trigger"
      aria-expanded={isMobile ? openMobile : open}
      variant="ghost"
      shape="square"
      className={cn("size-8", className)}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) toggleSidebar();
      }}
      {...props}
    >
      <PanelLeftIcon className="rtl:-scale-x-100" />
    </Button>
  );
});
SidebarTrigger.displayName = "SidebarTrigger";

export const SidebarRail = React.forwardRef<HTMLButtonElement, SidebarRailProps>(function SidebarRail({className, ...props}, ref) {
  const {toggleSidebar} = useSidebar();
  useWarnUnnamedSidebarButton("SidebarRail", props);

  return (
    <button
      ref={ref}
      data-slot="sidebar-rail"
      tabIndex={-1}
      onClick={toggleSidebar}
      className={cn(
        "hover:after:bg-rixl-sidebar-border absolute inset-y-0 z-20 hidden w-4 cursor-ew-resize ltr:-translate-x-1/2 rtl:translate-x-1/2 transition-colors duration-(--rixl-motion-fast) ease-out group-data-[side=left]:-end-4 group-data-[side=right]:start-0 after:absolute after:inset-y-0 after:start-1/2 after:w-[2px] sm:flex",
        "group-data-[collapsible=offcanvas]:visible hover:group-data-[collapsible=offcanvas]:bg-rixl-sidebar group-data-[collapsible=offcanvas]:translate-x-0 group-data-[collapsible=offcanvas]:after:end-full",
        "[[data-side=left][data-collapsible=offcanvas]_&]:-end-2",
        "[[data-side=right][data-collapsible=offcanvas]_&]:-start-2",
        className
      )}
      {...props}
    />
  );
});
SidebarRail.displayName = "SidebarRail";

/** Both are icon-only or text-free buttons, so the app names them with `aria-label` or `aria-labelledby`. */
export type SidebarTriggerProps = React.ComponentProps<typeof Button>;
export type SidebarRailProps = React.ComponentProps<"button">;

function useWarnUnnamedSidebarButton(
  component: "SidebarTrigger" | "SidebarRail",
  props: {"aria-label"?: string; "aria-labelledby"?: string}
) {
  useWarnMissingName(!props["aria-label"] && !props["aria-labelledby"], {
    component,
    subject: component,
    fix: `Set aria-label: <${component} aria-label='Toggle sidebar' />, or aria-labelledby.`,
  });
}
