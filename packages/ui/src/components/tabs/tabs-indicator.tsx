import {useCallback, useContext, useState} from "react";
import {useDirection} from "@base-ui/react/direction-provider";
import {Tabs as TabsPrimitive} from "@base-ui/react/tabs";
import {cva} from "class-variance-authority";
import {cn} from "../../lib/cn";
import {TabsStyleContext} from "./context";

const indicatorVariants = cva(
  cn(
    "pointer-events-none absolute top-0 left-0 z-0",
    "translate-x-[var(--active-tab-left)] translate-y-[var(--active-tab-top)]",
    "h-[var(--active-tab-height)] w-[var(--active-tab-width)]",
    // On-screen movement, so ease-in-out; the slow token lets the eye follow the indicator across tabs.
    "transition-[translate,width,height] duration-(--rixl-motion-slow) ease-in-out motion-reduce:transition-none"
  ),
  {
    variants: {
      variant: {
        segmented:
          "rixl-glass backdrop-filter-none rounded-full border border-rixl-field [--rixl-control-border:var(--rixl-border-strong)]",
        underline: "border-rixl-primary border-b-2",
        ghost: "rixl-glass backdrop-filter-none rounded-full",
      },
    },
    defaultVariants: {variant: "segmented"},
  }
);

export function TabsIndicator() {
  const {variant} = useContext(TabsStyleContext);
  const direction = useDirection();
  const [measuredDirection, setMeasuredDirection] = useState(direction);
  // Base UI reads offsets during render, before dir reaches the DOM. Mirroring can leave every tab the same width.
  const measureAfterMirror = useCallback(
    (node: HTMLSpanElement | null) => {
      if (node) setMeasuredDirection(direction);
    },
    [direction]
  );
  return (
    <TabsPrimitive.Indicator
      key={measuredDirection}
      ref={measureAfterMirror}
      data-slot="tabs-indicator"
      renderBeforeHydration
      className={indicatorVariants({variant})}
    />
  );
}
