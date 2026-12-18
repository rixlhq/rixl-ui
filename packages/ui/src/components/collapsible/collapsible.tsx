import {forwardRef} from "react";
import {Collapsible as CollapsiblePrimitive} from "@base-ui/react/collapsible";
import {inlineSurface} from "../../lib/classes";
import {cn} from "../../lib/cn";

export type CollapsibleProps = CollapsiblePrimitive.Root.Props & {
  /** Wrap the trigger and panel in a single glass row. */
  glass?: boolean;
};
export const Collapsible = forwardRef<HTMLDivElement, CollapsibleProps>(function Collapsible({glass, className, ...props}, ref) {
  const surface = glass && cn(inlineSurface, "p-1");
  return (
    <CollapsiblePrimitive.Root
      ref={ref}
      data-slot="collapsible"
      className={typeof className === "function" ? (state) => cn(surface, className(state)) : cn(surface, className)}
      {...props}
    />
  );
});
Collapsible.displayName = "Collapsible";

export {CollapsibleTrigger, type CollapsibleTriggerProps} from "./collapsible-trigger";
export {CollapsiblePanel, type CollapsiblePanelProps} from "./collapsible-panel";
export {CollapsibleDefaultTrigger, type CollapsibleDefaultTriggerProps} from "./collapsible-default-trigger";
export {CollapsibleDefaultPanel, type CollapsibleDefaultPanelProps} from "./collapsible-default-panel";
