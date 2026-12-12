import {RouterProvider} from "@tanstack/react-router";
import {flushSync} from "react-dom";
import {createRoot} from "react-dom/client";
import {afterEach, expect, it} from "vite-plus/test";
import {page, userEvent} from "vite-plus/test/browser";
import {loadDocsRouter} from "../../__tests__/render-docs";
import "../../styles.css";

let unmount: () => void;
afterEach(() => {
  unmount?.();
  localStorage.removeItem("rixl-ui-playground-direction");
  document.documentElement.removeAttribute("dir");
});

async function mount(direction: string) {
  window.history.replaceState(null, "", "/");
  localStorage.setItem("rixl-ui-playground-direction", direction);
  await page.viewport(1280, 900);
  const container = document.createElement("div");
  document.body.append(container);
  const root = createRoot(container);
  unmount = () => {
    flushSync(() => root.unmount());
    container.remove();
  };
  const router = await loadDocsRouter();
  flushSync(() => root.render(<RouterProvider router={router} />));
  await expect.poll(() => document.documentElement.dir).toBe(direction);
  await document.fonts.ready;
}

const examples = [
  {role: "button", name: "Search components", popup: ".docs-search-popup"},
  {role: "button", name: "Open popover", popup: '[data-slot="popover-content"]'},
  {role: "combobox", name: "Favourite fruit", popup: '[data-slot="select-content"]'},
] as const;

for (const direction of ["ltr", "rtl"]) {
  it.each(examples)(`$name stays anchored through a held press and release in ${direction}`, async ({role, name, popup}) => {
    await mount(direction);
    const trigger = page.getByRole(role, {name, exact: true});
    await expect.element(trigger).toBeVisible();
    const button = trigger.element();
    button.scrollIntoView({block: "center"});
    const resting = button.getBoundingClientRect();
    const widths: number[] = [];
    const positions: number[] = [];
    let frame = 0;
    function sample() {
      widths.push(button.getBoundingClientRect().width);
      const panel = document.querySelector(popup);
      // Base UI sets opacity on the parent until positioning completes. Include every painted frame.
      if (panel?.checkVisibility({checkOpacity: true, checkVisibilityCSS: true})) {
        const surface = popup === ".docs-search-popup" ? panel : panel.parentElement!;
        positions.push(surface.getBoundingClientRect().left);
      }
      frame = requestAnimationFrame(sample);
    }
    sample();
    try {
      await trigger.click({delay: 180});
      await expect.poll(() => positions.length).toBeGreaterThan(3);
      await Promise.all(button.getAnimations().map((animation) => animation.finished.catch(() => undefined)));
    } finally {
      cancelAnimationFrame(frame);
    }
    expect(Math.max(...positions) - Math.min(...positions)).toBeLessThanOrEqual(1);
    expect(Math.min(...widths)).toBeCloseTo(resting.width, 0);
    await userEvent.keyboard("{Escape}");
    await expect.element(trigger).toHaveFocus();
  });
}
