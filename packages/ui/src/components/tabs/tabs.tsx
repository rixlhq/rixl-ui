import {forwardRef, useMemo} from "react";
import {Tabs as TabsPrimitive} from "@base-ui/react/tabs";
import type {GlassRim} from "../../lib/glass";
import {cn} from "../../lib/cn";

import {TabsStyleContext, type TabsSize, type TabsVariant} from "./context";

export type TabsProps = TabsPrimitive.Root.Props & {
  variant?: TabsVariant;
  size?: TabsSize;
  /** Optional motion on the segmented or ghost indicator. */
  rim?: GlassRim;
};

export const Tabs = forwardRef<HTMLDivElement, TabsProps>(function Tabs(
  {className, variant = "segmented", size = "base", rim, ...props},
  ref
) {
  const styleValue = useMemo(() => ({variant, size, rim: variant === "underline" ? undefined : rim}), [variant, size, rim]);
  return (
    <TabsStyleContext.Provider value={styleValue}>
      <TabsPrimitive.Root ref={ref} data-slot="tabs" className={cn("flex min-w-0 flex-col gap-3", className)} {...props} />
    </TabsStyleContext.Provider>
  );
});
Tabs.displayName = "Tabs";
