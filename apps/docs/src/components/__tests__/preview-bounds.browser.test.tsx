import {flushSync} from "react-dom";
import {createRoot} from "react-dom/client";
import {RouterProvider} from "@tanstack/react-router";
import {afterEach, beforeEach, expect, it, vi} from "vite-plus/test";
import {page, userEvent} from "vite-plus/test/browser";
import {loadDocsRouter} from "../../__tests__/render-docs";
import "../../styles.css";

let container: HTMLDivElement;
let root: ReturnType<typeof createRoot>;

beforeEach(() => {
  window.history.replaceState(null, "", "/");
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
});

afterEach(() => {
  vi.restoreAllMocks();
  flushSync(() => root.unmount());
  container.remove();
  document.documentElement.removeAttribute("dir");
  window.history.replaceState(null, "", "/");
  localStorage.removeItem("rixl-ui-playground-direction");
});

function expectPagerWithinPreview(pager: Element) {
  const preview = pager.closest(".docs-demo-cell, .docs-example-frame");
  expect(preview).not.toBeNull();
  const bounds = preview!.getBoundingClientRect();
  const controls = pager.querySelectorAll("button, input:not([aria-hidden='true']), label, [data-slot='pagination-info']");
  expect(controls.length).toBeGreaterThan(0);
  for (const control of [pager, ...controls]) {
    const rect = control.getBoundingClientRect();
    expect(rect.width).toBeGreaterThan(0);
    const name = control.getAttribute("aria-label") ?? control.textContent ?? control.tagName;
    expect(rect.left, name).toBeGreaterThanOrEqual(Math.max(0, bounds.left));
    expect(rect.right, name).toBeLessThanOrEqual(Math.min(window.innerWidth, bounds.right));
    expect(rect.top, name).toBeGreaterThanOrEqual(bounds.top);
    expect(rect.bottom, name).toBeLessThanOrEqual(bounds.bottom);
  }
}

it.for(["ltr", "rtl"])("page controls stay inside their own tile and frame (%s)", async (direction) => {
  localStorage.setItem("rixl-ui-playground-direction", direction);
  const router = await loadDocsRouter();
  flushSync(() => root.render(<RouterProvider router={router} />));

  const routes = [
    {name: "Components", pagers: 2},
    {name: "Pagination", pagers: 7, path: "pagination"},
    {name: "Locale", pagers: 2, path: "locale"},
  ];
  for (const route of routes) {
    if (route.path) await router.navigate({to: "/$path", params: {path: route.path}});
    await expect.element(page.getByRole("heading", {name: route.name, level: 1})).toBeVisible();
    expect(document.documentElement.dir).toBe(direction);

    for (const width of [320, 390, 768, 1280]) {
      await page.viewport(width, 900);
      const pagers = document.querySelectorAll("[data-slot='pagination']");
      expect(pagers).toHaveLength(route.pagers);
      for (const pager of pagers) expectPagerWithinPreview(pager);
      if (!route.path) {
        const locale = page.getByRole("link", {name: "Locale", exact: true}).last().element().closest(".docs-demo-cell")!;
        const field = locale.querySelector("input")!.getBoundingClientRect();
        const tile = locale.getBoundingClientRect();
        expect(field.left).toBeGreaterThanOrEqual(tile.left);
        expect(field.right).toBeLessThanOrEqual(tile.right);
      }
    }
  }
});

it("updates the German preview when navigating to a different page", async () => {
  const router = await loadDocsRouter();
  await router.navigate({to: "/$path", params: {path: "locale"}});
  flushSync(() => root.render(<RouterProvider router={router} />));

  const preview = page.getByRole("region", {name: "Switch locale"});
  await expect.element(preview.getByText("Zeige 11–20 von 80")).toBeVisible();
  await preview.getByRole("button", {name: "Go to last page"}).click();
  await expect.element(preview.getByText("Zeige 71–80 von 80")).toBeVisible();
});

it.for(["ltr", "rtl"])("tabs and copy actions stay operable without crossing tile edges (%s)", async (direction) => {
  localStorage.setItem("rixl-ui-playground-direction", direction);
  const router = await loadDocsRouter();
  flushSync(() => root.render(<RouterProvider router={router} />));
  await expect.element(page.getByRole("heading", {name: "Components", level: 1})).toBeVisible();
  const write = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue(undefined);
  const tabs = page.getByRole("tablist", {name: "Demo sections"});
  const copy = document.querySelector<HTMLElement>('.docs-demo-cell [data-slot="copy-block"]')!;
  const action = copy.querySelector<HTMLButtonElement>('[data-slot="copy-block-button"]')!;
  const scroller = copy.querySelector("p")!.parentElement!;
  for (const width of [320, 390, 768, 1280]) {
    await page.viewport(width, 900);
    for (const item of [tabs.element(), copy, action]) {
      const tile = item.closest(".docs-demo-cell")!.getBoundingClientRect();
      const rect = item.getBoundingClientRect();
      expect(rect.left, item.getAttribute("data-slot") ?? "").toBeGreaterThanOrEqual(tile.left);
      expect(rect.right, item.getAttribute("data-slot") ?? "").toBeLessThanOrEqual(tile.right);
    }
    expect(action).toBeEnabled();
    write.mockClear();
    await userEvent.click(action);
    await expect.poll(() => write.mock.calls[0]?.[0]).toBe(scroller.textContent);
    if (width === 320) {
      expect(scroller.scrollWidth).toBeGreaterThan(scroller.clientWidth);
      scroller.focus();
      expect(scroller).toHaveFocus();
      await userEvent.keyboard(direction === "rtl" ? "{ArrowLeft}" : "{ArrowRight}");
      await expect.poll(() => Math.abs(scroller.scrollLeft)).toBeGreaterThan(0);
    }
    await tabs.getByRole("tab", {name: "Settings"}).click();
    await expect.element(page.getByText("Manage your workspace preferences.")).toBeVisible();
    await tabs.getByRole("tab", {name: "Overview"}).click();
  }
});
