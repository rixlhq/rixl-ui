import {forwardRef} from "react";
import {CollapsiblePanel, type CollapsiblePanelProps} from "./collapsible-panel";

export type CollapsibleDefaultPanelProps = CollapsiblePanelProps;
export const CollapsibleDefaultPanel = forwardRef<HTMLDivElement, CollapsibleDefaultPanelProps>(function CollapsibleDefaultPanel(
  {children, ...props},
  ref
) {
  return (
    <CollapsiblePanel ref={ref} data-slot="collapsible-default-panel" {...props}>
      <div className="px-3 pb-2">{children}</div>
    </CollapsiblePanel>
  );
});
CollapsibleDefaultPanel.displayName = "CollapsibleDefaultPanel";
