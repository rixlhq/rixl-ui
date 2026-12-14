import type {PointerEvent} from "react";

/** Spread once on a page or section to light nearby glass edges. Requires glass-motion.css. */
export const interactiveRim = {
  "data-rim": "interactive",
  onPointerMoveCapture({currentTarget, clientX, clientY}: PointerEvent<HTMLElement>) {
    currentTarget.style.setProperty("--rixl-pointer", `${clientX}px ${clientY}px`);
  },
};
