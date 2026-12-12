import {createContext} from "react";
import type {GlassRim} from "../../lib/glass";

export type TabsVariant = "segmented" | "underline" | "ghost";
export type TabsSize = "sm" | "base";

export const TabsStyleContext = createContext<{
  variant: TabsVariant;
  size: TabsSize;
  rim?: GlassRim;
}>({
  variant: "segmented",
  size: "base",
});
