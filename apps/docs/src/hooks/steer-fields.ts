// Native fields and drag handles need unrestricted pointer events. Use the
// library clocks directly on the hovered surface, without a second element.
export function steerFields(root: HTMLElement) {
  const enabled = matchMedia(
    "(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference) and (not (prefers-reduced-transparency:reduce)) and (forced-colors:none)"
  );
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
    const delta = ((((aim - turn) % 360) + 540) % 360) - 180;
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
      : target.closest<HTMLElement>(".rixl-glass:not(.bg-transparent),.rixl-rim,.rixl-clear");
    if (
      !enabled.matches ||
      !el ||
      el.matches(
        "[data-rim],[data-opaque],[data-opaque] *,[aria-invalid=true],:has([aria-invalid=true]),.rixl-field:not(.border-rixl-field)"
      )
    )
      return clear();
    if (active !== el) {
      clear();
      active = el;
      el.dataset.docsSteer = "paused";
    }
    cancelAnimationFrame(frame);
    const box = el.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5,
      y = (event.clientY - box.top) / box.height - 0.5;
    if (Math.hypot(x * box.width, y * box.height) < 3) {
      el.dataset.docsSteer = "paused";
      return;
    }
    const origin = parseFloat(getComputedStyle(el).getPropertyValue("--rixl-direction")) - 180;
    aim = (Math.atan2(x, -y) * 180) / Math.PI - origin;
    lastDelta = 0;
    steer();
  }
  const controller = new AbortController();
  const options = {signal: controller.signal};
  root.addEventListener("pointermove", track, {...options, capture: true});
  root.addEventListener("pointerleave", clear, options);
  root.addEventListener("pointercancel", clear, options);
  window.addEventListener("scroll", clear, {...options, capture: true});
  root.addEventListener("pointerdown", clear, options);
  enabled.addEventListener("change", clear, options);
  window.addEventListener("resize", clear, options);
  return () => {
    controller.abort();
    clear();
  };
}
