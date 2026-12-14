const motionQuery =
  "(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference) and (not (prefers-reduced-transparency:reduce)) and (forced-colors:none)";
const surfaces = ".rixl-glass:not(.bg-transparent),.rixl-rim,.rixl-clear";
const excluded = "[data-opaque],[data-opaque] *,[aria-invalid=true],:has([aria-invalid=true]),.rixl-field:not(.border-rixl-field)";

// Match the aspect-relative coordinates of Glow's CSS hover regions.
function pointerAngle(box: DOMRect, pointer: PointerEvent) {
  const x = pointer.clientX - box.left - box.width / 2;
  const y = pointer.clientY - box.top - box.height / 2;
  if (Math.hypot(x, y) < 3) return;
  return 180 + (Math.atan2(x / box.width, -y / box.height) * 180) / Math.PI;
}

function trackPointer(root: HTMLElement, move: (event: PointerEvent) => void, clear: () => void, layout = clear) {
  const enabled = matchMedia(motionQuery);
  const controller = new AbortController();
  const options = {signal: controller.signal};
  root.addEventListener(
    "pointermove",
    (event) => {
      if (enabled.matches) move(event);
    },
    {...options, capture: true}
  );
  root.addEventListener("pointerleave", clear, options);
  root.addEventListener("pointercancel", clear, options);
  root.addEventListener("pointerdown", layout, options);
  window.addEventListener("blur", clear, options);
  window.addEventListener("scroll", layout, {...options, capture: true});
  window.addEventListener("resize", layout, options);
  enabled.addEventListener("change", clear, options);
  return () => {
    controller.abort();
    clear();
  };
}

const lightRadius = 112;

// Measure from the closest edge so a wide field responds at either end.
function nearby(box: DOMRect, pointer: PointerEvent) {
  const dx = Math.max(box.left - pointer.clientX, 0, pointer.clientX - box.right);
  const dy = Math.max(box.top - pointer.clientY, 0, pointer.clientY - box.bottom);
  return Math.hypot(dx, dy) < lightRadius;
}

function shortestTurn(angle: number) {
  return (((angle % 360) + 540) % 360) - 180;
}

export function steerPage(root: HTMLElement) {
  let pointer: PointerEvent | undefined;
  let frame = 0;
  let lastTime = 0;
  let dirty = false;
  const lit = new Map<HTMLElement, number>();
  const targets = new Map<HTMLElement, number>();

  function measure(pointer: PointerEvent) {
    targets.clear();
    for (const el of root.querySelectorAll<HTMLElement>(surfaces)) {
      const box = el.getBoundingClientRect();
      if (!box.width || !box.height || !nearby(box, pointer) || el.matches(excluded)) continue;
      if (box.bottom < 0 || box.top > innerHeight || box.right < 0 || box.left > innerWidth) continue;
      const angle = pointerAngle(box, pointer);
      if (angle === undefined) continue;
      targets.set(el, angle - parseFloat(getComputedStyle(el).getPropertyValue("--rixl-direction")));
      if (!lit.has(el)) lit.set(el, 0);
    }
  }

  function update(time: number) {
    frame = 0;
    if (!pointer) return;
    if (dirty) measure(pointer);
    dirty = false;
    // Ease in and out along the shorter arc, independent of display refresh rate.
    const elapsed = lastTime ? time - lastTime : 16;
    const step = 1 - Math.exp(-elapsed / 90);
    let moving = false;
    for (const [el, turn] of lit) {
      const target = targets.get(el) ?? 0;
      const delta = shortestTurn(target - turn);
      const settled = Math.abs(delta) < 0.5;
      if (settled && !targets.has(el)) {
        el.style.removeProperty("--rixl-turn");
        lit.delete(el);
        continue;
      }
      moving ||= !settled;
      const next = settled ? target : turn + delta * step;
      if (turn !== next) el.style.setProperty("--rixl-turn", next + "deg");
      lit.set(el, next);
    }
    lastTime = moving ? time : 0;
    if (moving) frame = requestAnimationFrame(update);
  }

  function schedule() {
    dirty = true;
    if (pointer && !frame) frame = requestAnimationFrame(update);
  }

  function clear() {
    cancelAnimationFrame(frame);
    frame = 0;
    lastTime = 0;
    pointer = undefined;
    targets.clear();
    for (const el of lit.keys()) el.style.removeProperty("--rixl-turn");
    lit.clear();
  }

  function track(event: PointerEvent) {
    pointer = event;
    schedule();
  }

  return trackPointer(root, track, clear, schedule);
}

// Native fields and drag handles need unrestricted pointer events. Use the
// library clocks directly on the hovered surface, without a second element.
export function steerFields(root: HTMLElement) {
  // Match the feature gate for the two animation clocks in styles.css.
  if (!CSS.supports("(backdrop-filter: blur(1px)) and (width: abs(-1px))")) return;

  let active: HTMLElement | undefined;
  let frame = 0;
  let aim = 0;
  let lastDelta = 0;

  function clear() {
    cancelAnimationFrame(frame);
    if (active) delete active.dataset.docsSteer;
    active = undefined;
  }

  function steer() {
    if (!active || !active.isConnected) return clear();
    const style = getComputedStyle(active);
    const turn = parseFloat(style.getPropertyValue("--rixl-forward")) - parseFloat(style.getPropertyValue("--rixl-reverse"));
    const delta = shortestTurn(aim - turn);
    if (Math.abs(delta) <= 7 || (lastDelta * delta < 0 && Math.abs(delta) < 60)) {
      active.dataset.docsSteer = "paused";
      return;
    }
    lastDelta = delta;
    active.dataset.docsSteer = delta > 0 ? "forward" : "reverse";
    frame = requestAnimationFrame(steer);
  }

  function track(event: PointerEvent) {
    if (!(event.target instanceof Element)) return clear();
    const target = event.target;
    const tab = target.closest('[data-slot="tabs-trigger"][data-active]');
    const el = tab
      ? tab.parentElement?.querySelector<HTMLElement>(':scope:not([data-rim]) > [data-slot="tabs-indicator"].rixl-glass')
      : target.closest<HTMLElement>(surfaces);
    if (!el || el.hasAttribute("data-rim") || el.matches(excluded)) return clear();
    if (active !== el) {
      clear();
      active = el;
      el.dataset.docsSteer = "paused";
    }
    cancelAnimationFrame(frame);
    const angle = pointerAngle(el.getBoundingClientRect(), event);
    if (angle === undefined) {
      el.dataset.docsSteer = "paused";
      return;
    }
    aim = angle - parseFloat(getComputedStyle(el).getPropertyValue("--rixl-direction"));
    lastDelta = 0;
    steer();
  }

  return trackPointer(root, track, clear);
}
