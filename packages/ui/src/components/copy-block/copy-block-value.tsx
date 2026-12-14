import type {ReactNode} from "react";
import {useOverflowDetect} from "../../hooks/use-overflow-detect";
import {cn} from "../../lib/cn";

const MASK = "••••••••";

type CopyBlockValueProps = {
  titleId?: string;
  text?: string;
  /** Replaces `text`. */
  children?: ReactNode;
  /** Text size class of the default line. */
  textSize: string;
  /** Shows bullets instead of `text` and children, so custom children cannot leak a masked value. */
  masked: boolean;
};

/** The scrolling area of a `CopyBlock`: its value, custom children, or bullets while masked. */
export function CopyBlockValue({titleId, text, children, textSize, masked}: CopyBlockValueProps) {
  const {ref, isOverflowing: scrollable, canScrollStart, canScrollEnd} = useOverflowDetect(!masked);
  const custom = !masked && children != null;
  // A wheel or touch scroll needn't focus the row. Fade the value's own offscreen edges only.
  return (
    <div
      ref={ref}
      dir={custom ? undefined : "auto"}
      role={scrollable ? "group" : undefined}
      aria-labelledby={scrollable ? titleId : undefined}
      tabIndex={scrollable ? 0 : -1}
      className={cn(
        "min-w-0 flex-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        "focus-visible:mask-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rixl-focus-ring",
        canScrollStart && "[&:where(:dir(ltr))]:mask-l-from-[calc(100%-1rem)] [&:where(:dir(rtl))]:mask-r-from-[calc(100%-1rem)]",
        canScrollEnd && "[&:where(:dir(ltr))]:mask-r-from-[calc(100%-1rem)] [&:where(:dir(rtl))]:mask-l-from-[calc(100%-1rem)]"
      )}
    >
      {custom ? (
        children
      ) : (
        <p aria-hidden={masked} className={cn("whitespace-nowrap font-mono", textSize)}>
          {masked ? MASK : text}
        </p>
      )}
    </div>
  );
}

/** The visible name of a `CopyBlock`; renders nothing without one. */
export function CopyBlockTitle({id, children}: {id: string; children?: string}) {
  if (!children) return null;
  return (
    <span id={id} title={children} className="min-w-0 max-w-[min(6rem,30%)] shrink truncate text-xs font-medium opacity-80">
      {children}:
    </span>
  );
}
