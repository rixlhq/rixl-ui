import {CheckIcon, CopyIcon} from "lucide-react";
import {cn} from "../../lib/cn";

export function CopyIndicator({copied}: {copied: boolean}) {
  const motion = "size-4 transition-[scale,opacity] duration-(--rixl-motion-fast) ease-out motion-reduce:transition-none";
  const hidden = "scale-75 opacity-0";
  const visible = "scale-100 opacity-100";
  return (
    <span className="relative size-4 shrink-0" aria-hidden="true">
      <CopyIcon data-slot="copy-icon" className={cn(motion, "text-rixl-fg-muted", copied ? hidden : visible)} />
      <CheckIcon data-slot="check-icon" className={cn(motion, "absolute inset-0 text-rixl-success", copied ? visible : hidden)} />
    </span>
  );
}
