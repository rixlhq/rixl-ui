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
  const {ref, isOverflowing} = useOverflowDetect(!masked);
  const scrollable = !masked && isOverflowing;
  const line = "whitespace-nowrap font-mono text-rixl-fg-muted";
  return (
    <div
      ref={ref}
      dir={masked || children != null ? undefined : "auto"}
      role={scrollable ? "group" : undefined}
      aria-labelledby={scrollable ? titleId : undefined}
      tabIndex={scrollable ? 0 : -1}
      className="min-w-0 flex-1 overflow-x-auto [scrollbar-color:var(--rixl-border-strong)_transparent] [scrollbar-width:thin] [&::-webkit-scrollbar]:h-1 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-rixl-border-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rixl-focus-ring"
    >
      {masked ? (
        <p aria-hidden="true" className={cn(line, textSize)}>
          {MASK}
        </p>
      ) : (
        (children ?? <p className={cn(line, textSize)}>{text}</p>)
      )}
    </div>
  );
}

/** The visible name of a `CopyBlock`; renders nothing without one. */
export function CopyBlockTitle({id, children}: {id: string; children?: string}) {
  if (!children) return null;
  return (
    <span id={id} title={children} className="min-w-0 max-w-[min(6rem,30%)] shrink truncate text-xs font-medium text-rixl-fg-muted">
      {children}:
    </span>
  );
}
