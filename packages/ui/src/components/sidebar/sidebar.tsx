import * as React from "react";
import {Dialog as DialogPrimitive} from "@base-ui/react/dialog";
import {cn} from "../../lib/cn";

import {useWarnMissingName} from "../../lib/warn-missing-name";
import {Dialog} from "../dialog/dialog-root";
import {DialogOverlay} from "../dialog/dialog-overlay";
import {DialogPortal} from "../dialog/dialog-portal";
import {SidebarSideContext, useSidebar} from "./context";

const SIDEBAR_WIDTH_MOBILE = "18rem";

const MOBILE_PANEL_CLASSES = cn(
  "bg-rixl-sidebar text-rixl-sidebar-fg fixed inset-y-0 z-50 flex h-dvh w-(--sidebar-width) flex-col overflow-x-hidden overflow-y-auto overscroll-contain wrap-anywhere [&>*]:min-w-0 [&>*]:shrink-0",
  "shadow-lg transition-transform duration-(--rixl-motion-slow) data-ending-style:duration-(--rixl-motion-base) ease-(--rixl-ease-drawer) motion-reduce:transition-none"
);

// `left` and `right` mean the inline start and end, as on the desktop panel, so the sheet pins to
// and slides toward the edge that reading direction puts it on. Tailwind has no logical translate.
const MOBILE_PANEL_SIDE_CLASSES = {
  left: "start-0 border-e ltr:data-starting-style:-translate-x-full ltr:data-ending-style:-translate-x-full rtl:data-starting-style:translate-x-full rtl:data-ending-style:translate-x-full",
  right:
    "end-0 border-s ltr:data-starting-style:translate-x-full ltr:data-ending-style:translate-x-full rtl:data-starting-style:-translate-x-full rtl:data-ending-style:-translate-x-full",
} as const;

export type SidebarProps = React.ComponentProps<"div"> & {
  /** The inline edge the sidebar sits on: `left` is the start (the left in LTR, the right in RTL) and `right` the end. Default `left`. */
  side?: "left" | "right";
  variant?: "sidebar" | "floating" | "inset";
  collapsible?: "offcanvas" | "icon" | "none";
};

// The sidebar renders as a static div, a desktop container or a mobile panel; `panelRef` reaches
// whichever element that is. It is not named `ref` because these internal parts are plain functions.
type PanelRef = {panelRef: React.Ref<HTMLDivElement>};
type PanelProps = Omit<SidebarProps, "side" | "ref"> & PanelRef & {side: "left" | "right"};
type MobilePanelProps = Pick<PanelProps, "side" | "children" | "panelRef" | "aria-label" | "aria-labelledby">;

function StaticSidebar({className, children, panelRef, ...props}: Omit<React.ComponentProps<"div">, "ref"> & PanelRef) {
  return (
    <div
      ref={panelRef}
      data-slot="sidebar"
      className={cn("bg-rixl-sidebar text-rixl-sidebar-fg flex h-full w-(--sidebar-width) flex-col", className)}
      {...props}
    >
      {children}
    </div>
  );
}

// className styles the desktop container; the mobile panel keeps its own classes, as before the split.
function MobileSidebar({side, children, panelRef, "aria-label": ariaLabel, "aria-labelledby": ariaLabelledBy}: MobilePanelProps) {
  const {openMobile, setOpenMobile} = useSidebar();
  useWarnMissingName(!ariaLabel && !ariaLabelledBy, {
    component: "Sidebar",
    subject: "The mobile sidebar sheet",
    fix: "Set aria-label on <Sidebar aria-label='Main navigation' />, or aria-labelledby.",
  });

  return (
    <Dialog open={openMobile} onOpenChange={setOpenMobile}>
      <DialogPortal>
        <DialogOverlay />
        <DialogPrimitive.Popup
          ref={panelRef}
          data-slot="sidebar"
          data-mobile="true"
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
          className={cn(MOBILE_PANEL_CLASSES, MOBILE_PANEL_SIDE_CLASSES[side])}
          style={
            {
              "--sidebar-width": SIDEBAR_WIDTH_MOBILE,
            } as React.CSSProperties
          }
        >
          <div className="flex h-full w-full flex-col">{children}</div>
        </DialogPrimitive.Popup>
      </DialogPortal>
    </Dialog>
  );
}

function DesktopSidebar({side, variant = "sidebar", collapsible = "offcanvas", className, children, panelRef, ...props}: PanelProps) {
  const {state} = useSidebar();
  const isInset = variant === "floating" || variant === "inset";

  return (
    <div
      className="group peer text-rixl-sidebar-fg hidden md:block"
      data-state={state}
      data-collapsible={state === "collapsed" ? collapsible : ""}
      data-variant={variant}
      data-side={side}
      data-slot="sidebar"
    >
      <div
        data-slot="sidebar-gap"
        className={cn(
          "relative w-(--sidebar-width) bg-transparent transition-[width] duration-(--rixl-motion-sidebar) ease-(--rixl-ease-drawer) motion-reduce:transition-none",
          "group-data-[collapsible=offcanvas]:w-0",
          isInset
            ? "group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4)))]"
            : "group-data-[collapsible=icon]:w-(--sidebar-width-icon)"
        )}
      />
      <div
        ref={panelRef}
        data-slot="sidebar-container"
        className={cn(
          "fixed inset-y-0 z-10 hidden h-svh w-(--sidebar-width) duration-(--rixl-motion-sidebar) ease-(--rixl-ease-drawer) motion-reduce:transition-none md:flex",
          // Visibility switches at the end of the slide so hidden links leave the tab order.
          "group-data-[collapsible=offcanvas]:invisible",
          collapsible === "icon" ? "transition-[width]" : "transition-[translate,visibility]",
          side === "left"
            ? "start-0 group-data-[collapsible=offcanvas]:-translate-x-full rtl:group-data-[collapsible=offcanvas]:translate-x-full"
            : "end-0 group-data-[collapsible=offcanvas]:translate-x-full rtl:group-data-[collapsible=offcanvas]:-translate-x-full",
          isInset
            ? "p-2 group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4))+2px)]"
            : "group-data-[collapsible=icon]:w-(--sidebar-width-icon) group-data-[side=left]:border-e group-data-[side=right]:border-s border-rixl-sidebar-border",
          className
        )}
        {...props}
      >
        <div
          data-slot="sidebar-inner"
          className="bg-rixl-sidebar group-data-[variant=floating]:border-rixl-sidebar-border flex h-full w-full flex-col group-data-[variant=floating]:rounded-lg group-data-[variant=floating]:border group-data-[variant=floating]:shadow-sm"
        >
          {children}
        </div>
      </div>
    </div>
  );
}

function SidebarPanel({side = "left", collapsible = "offcanvas", variant, ...props}: Omit<SidebarProps, "ref"> & PanelRef) {
  const {isMobile} = useSidebar();
  if (collapsible === "none") return <StaticSidebar {...props} />;
  if (isMobile) return <MobileSidebar side={side} {...props} />;
  return <DesktopSidebar side={side} variant={variant} collapsible={collapsible} {...props} />;
}

export const Sidebar = React.forwardRef<HTMLDivElement, SidebarProps>(function Sidebar(props, ref) {
  return (
    <SidebarSideContext.Provider value={props.side ?? "left"}>
      <SidebarPanel panelRef={ref} {...props} />
    </SidebarSideContext.Provider>
  );
});
Sidebar.displayName = "Sidebar";
