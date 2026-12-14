import {useLayoutEffect, useRef, useState} from "react";

export function useOverflowDetect(enabled: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  const [isOverflowing, setOverflowing] = useState(false);
  const [canScrollStart, setCanScrollStart] = useState(false);
  const [canScrollEnd, setCanScrollEnd] = useState(false);

  useLayoutEffect(() => {
    if (!enabled || !ref.current) return;
    const el = ref.current;
    const check = () => {
      const distance = el.scrollWidth - el.clientWidth;
      const position = getComputedStyle(el).direction === "rtl" ? -el.scrollLeft : el.scrollLeft;
      // Ignore fractional rounding and rubber-band scrolling beyond either end.
      const overflows = distance > 1;
      setOverflowing(overflows);
      setCanScrollStart(overflows && position > 1);
      setCanScrollEnd(overflows && distance - position > 1);
    };

    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(check) : null;
    ro?.observe(el);
    const mo = typeof MutationObserver !== "undefined" ? new MutationObserver(check) : null;
    mo?.observe(el, {childList: true, characterData: true, subtree: true});
    el.addEventListener("scroll", check, {passive: true});
    check();

    return () => {
      ro?.disconnect();
      mo?.disconnect();
      el.removeEventListener("scroll", check);
    };
  }, [enabled]);

  return {
    ref,
    isOverflowing: enabled && isOverflowing,
    canScrollStart: enabled && canScrollStart,
    canScrollEnd: enabled && canScrollEnd,
  };
}
