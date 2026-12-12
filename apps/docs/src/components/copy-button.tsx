import {useEffect, useRef, useState} from "react";
import {Button} from "@rixl/ui/button";

const FEEDBACK_DURATION = 1500;

export function CopyButton({text, label = "Copy code", compact = false}: {text: string; label?: string; compact?: boolean}) {
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("copied");
    } catch {
      setStatus("error");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus("idle"), FEEDBACK_DURATION);
  };

  let message = label;
  if (status === "copied") message = "Copied";
  if (status === "error") message = "Copy failed";

  return (
    <Button variant="ghost" size="sm" className={compact ? "max-sm:w-16 max-sm:px-1" : undefined} onClick={handleCopy}>
      {compact && (
        <span className="sm:hidden" aria-hidden="true">
          {{idle: "Copy", copied: "Copied", error: "Failed"}[status]}
        </span>
      )}
      <span className={compact ? "grid max-sm:sr-only" : "grid"}>
        <span className="invisible col-start-1 row-start-1" aria-hidden="true">
          {label}
        </span>
        <span className="col-start-1 row-start-1" aria-live="polite">
          {message}
        </span>
      </span>
    </Button>
  );
}
