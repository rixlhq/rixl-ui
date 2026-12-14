import {useRef, type MouseEvent, type PointerEvent} from "react";
import type {BaseUIEvent} from "@base-ui/react/types";

type Drag = {
  pointerId: number;
  startX: number;
  startY: number;
  checked: boolean;
  thumb: HTMLElement;
  travel: number;
  dragging: boolean;
};

const locked = "[data-disabled], [data-readonly]";
const dragThreshold = 3;

function startDrag({currentTarget, pointerId, clientX, clientY}: PointerEvent<HTMLElement>): Drag | null {
  const thumb = currentTarget.querySelector<HTMLElement>('[data-slot="switch-thumb"]');
  if (!thumb) return null;
  // The checked transform moves one thumb width toward the inline end.
  const direction = getComputedStyle(currentTarget).direction === "rtl" ? -1 : 1;
  currentTarget.setPointerCapture(pointerId);
  return {
    pointerId,
    startX: clientX,
    startY: clientY,
    checked: currentTarget.hasAttribute("data-checked"),
    thumb,
    travel: direction * thumb.getBoundingClientRect().width,
    dragging: false,
  };
}

function position(drag: Drag, x: number) {
  const fraction = Number(drag.checked) + (x - drag.startX) / drag.travel;
  return Math.max(0, Math.min(1, fraction));
}

function moveThumb(drag: Drag, event: PointerEvent<HTMLElement>) {
  if (!drag.dragging) {
    const dx = Math.abs(event.clientX - drag.startX);
    const dy = Math.abs(event.clientY - drag.startY);
    if (Math.max(dx, dy) <= dragThreshold) return;
    if (dy > dx) return "cancel";
    drag.dragging = true;
    event.currentTarget.setAttribute("data-dragging", "");
  }
  const fraction = position(drag, event.clientX);
  drag.thumb.style.translate = `${fraction * Math.sign(drag.travel) * 100}%`;
}

export function useSwitchDrag() {
  const active = useRef<Drag | null>(null);
  const suppressClick = useRef(false);

  function finish(event: PointerEvent<HTMLElement>) {
    const drag = active.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    active.current = null;
    suppressClick.current = drag.dragging || event.type !== "pointerup";
    if (!drag.dragging) return;
    const track = event.currentTarget;
    track.removeAttribute("data-dragging");
    drag.thumb.style.removeProperty("translate");
    if (event.type !== "pointerup" || track.matches(locked)) return;
    // A touch drag may never generate a click. Activate Base UI once so it owns
    // form submission, controlled values and cancellation through onCheckedChange.
    const checked = position(drag, event.clientX) >= 0.5;
    if (checked !== track.hasAttribute("data-checked")) track.click();
  }

  return {
    onPointerDown(event: PointerEvent<HTMLElement>) {
      if (!event.isPrimary || event.button !== 0 || active.current) return;
      suppressClick.current = false;
      if (!event.defaultPrevented && !event.currentTarget.matches(locked)) active.current = startDrag(event);
    },
    onPointerMove(event: PointerEvent<HTMLElement>) {
      const drag = active.current;
      if (!drag || drag.pointerId !== event.pointerId) return;
      if (moveThumb(drag, event) === "cancel") finish(event);
    },
    onPointerUp: finish,
    onPointerCancel: finish,
    onLostPointerCapture: finish,
    onClickCapture(event: BaseUIEvent<MouseEvent<HTMLElement>>) {
      // Suppress the browser's follow-up click, never keyboard or programmatic activation.
      if (!suppressClick.current || event.detail === 0) return;
      suppressClick.current = false;
      event.preventBaseUIHandler();
      event.preventDefault();
      event.stopPropagation();
    },
  };
}
