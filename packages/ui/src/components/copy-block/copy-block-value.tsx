import type {ReactNode} from "react";
import {cn} from "../../lib/cn";

const MASK = "••••••••";

type CopyBlockValueProps = {
  text?: string;
  /** Replaces `text`. */
  children?: ReactNode;
  /** Text size class of the default line. */
  textSize: string;
  /** Shows bullets instead of `text` and children, so custom children cannot leak a masked value. */
  masked: boolean;
};

/** The scrolling area of a `CopyBlock`: its value, custom children, or bullets while masked. */
export function CopyBlockValue({text, children, textSize, masked}: CopyBlockValueProps) {
  const line = "whitespace-nowrap font-mono text-rixl-fg-muted";
  return (
    <div className="min-w-0 flex-1 overflow-x-auto [scrollbar-color:var(--rixl-border-strong)_transparent] [scrollbar-width:thin] [&::-webkit-scrollbar]:h-1 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-rixl-border-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rixl-focus-ring">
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
    <span id={id} className="min-w-0 max-w-24 shrink truncate text-xs font-medium text-rixl-fg-muted">
      {children}:
    </span>
  );
}
