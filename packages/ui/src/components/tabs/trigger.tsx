import {forwardRef, useContext} from "react";
import {Tabs as TabsPrimitive} from "@base-ui/react/tabs";
import {cva} from "class-variance-authority";
import {cn} from "../../lib/cn";
import {actionCursor, focusRingBorderless, withTouchPress} from "../../lib/classes";

import {getScrollBehavior} from "./get-scroll-behavior";
import {TabsStyleContext} from "./context";

const triggerVariants = cva(
  cn(
    "relative z-10 inline-flex shrink-0 items-center justify-center gap-1.5 font-medium whitespace-nowrap",
    "outline-none select-none touch-manipulation disabled:pointer-events-none disabled:opacity-50",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
    focusRingBorderless,
    // Hover changes text intensity only (no background wash or scale), so the
    // travelling indicator pill is the only surface that moves across the bar.
    "text-rixl-fg-muted hover:text-rixl-fg data-active:text-rixl-fg",
    // Base UI measures this box on selection. Scaling it during a press leaves the pill off center after release.
    actionCursor,
    "active:opacity-75 transition-[color,opacity] duration-(--rixl-motion-fast) ease-out"
  ),
  {
    variants: {
      variant: {
        segmented: "rounded-full focus-visible:ring-inset",
        underline: "rounded-sm",
        ghost: "rounded-full",
      },
      // A floor, not a fixed height: a trigger may stack an icon, a label and a
      // description, and a hard height would let that content spill out of the
      // box the indicator is measured from.
      size: {sm: "min-h-7 px-2.5 py-1 text-sm", base: "min-h-8 px-3 py-1.5 text-sm"},
    },
    defaultVariants: {variant: "segmented", size: "base"},
  }
);

export type TabsTriggerProps = TabsPrimitive.Tab.Props;

export const TabsTrigger = forwardRef<HTMLButtonElement, TabsTriggerProps>(function TabsTrigger({className, onClick, ...props}, ref) {
  const {variant, size} = useContext(TabsStyleContext);
  return (
    <TabsPrimitive.Tab
      ref={ref}
      data-slot="tabs-trigger"
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        event.currentTarget.scrollIntoView?.({
          behavior: getScrollBehavior(event.detail === 0),
          block: "nearest",
          inline: "nearest",
        });
      }}
      className={cn(triggerVariants({variant, size}), className)}
      {...withTouchPress(props)}
    />
  );
});
TabsTrigger.displayName = "TabsTrigger";
