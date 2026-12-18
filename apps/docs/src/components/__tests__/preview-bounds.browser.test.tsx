import {flushSync} from "react-dom";
import {createRoot} from "react-dom/client";
import {RouterProvider} from "@tanstack/react-router";
import {afterEach, beforeEach, expect, it, vi} from "vite-plus/test";
import {page, userEvent} from "vite-plus/test/browser";
import {loadDocsRouter} from "../../__tests__/render-docs";
import {examples as disclosures} from "../../showcases/collapsible";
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
  document.documentElement.style.removeProperty("font-size");
  window.history.replaceState(null, "", "/");
  localStorage.removeItem("rixl-ui-playground-direction");
});

async function resizePreview(width: number) {
  await page.viewport(width, 900);
  // The desktop sidebar mounts on the media query change, after the viewport resizes.
  await expect.poll(() => !!document.querySelector(".docs-shell > [data-slot='sidebar']")).toBe(width >= 768);
}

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

function relativeRect(element: Element, ancestor: Element) {
  const rect = element.getBoundingClientRect();
  const bounds = ancestor.getBoundingClientRect();
  return {left: rect.left - bounds.left, top: rect.top - bounds.top, width: rect.width, height: rect.height};
}

it.for(["ltr", "rtl"])("aligns the visible accordion text with its heading (%s)", async (direction) => {
  document.documentElement.dir = direction;
  const Accordion = disclosures.find(({id}) => id === "accordion")!.render;
  flushSync(() => root.render(<Accordion state={{}} />));
  await page.getByRole("button", {name: "Returns"}).click();
  const label = page.getByText("Returns", {exact: true}).element();
  const body = page.getByText("Unused items can be returned within 30 days.");
  await expect.element(body).toBeVisible();
  await document.fonts.ready;
  const start = direction === "rtl" ? "right" : "left";
  const range = document.createRange();
  for (const size of [16, 20]) {
    document.documentElement.style.fontSize = `${size}px`;
    range.selectNodeContents(label);
    const edge = range.getBoundingClientRect()[start];
    range.selectNodeContents(body.element());
    for (const line of range.getClientRects()) expect(Math.abs(line[start] - edge)).toBeLessThan(1);
  }
});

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

    // 305px simulates a 320px viewport with a classic scrollbar.
    for (const width of [305, 320, 390, 768, 1280]) {
      await resizePreview(width);
      const pagers = document.querySelectorAll("[data-slot='pagination']");
      expect(pagers).toHaveLength(route.pagers);
      for (const pager of pagers) expectPagerWithinPreview(pager);
      if (!route.path) {
        const locale = page.getByRole("link", {name: "Locale", exact: true}).last().element().closest(".docs-demo-cell")!;
        const field = locale.querySelector("input")!.getBoundingClientRect();
        const tile = locale.getBoundingClientRect();
        const caption = locale.querySelector(".docs-demo-caption")!.getBoundingClientRect();
        expect(locale.querySelector("label")!.getBoundingClientRect().top - caption.bottom).toBeGreaterThanOrEqual(8);
        expect(field.left).toBeGreaterThanOrEqual(tile.left);
        expect(field.right).toBeLessThanOrEqual(tile.right);
      }
    }
  }
});

it.for(["ltr", "rtl"])("wraps long implementation notes inside the reading column (%s)", async (direction) => {
  localStorage.setItem("rixl-ui-playground-direction", direction);
  await page.viewport(305, 900);
  const router = await loadDocsRouter();
  await router.navigate({to: "/$path", params: {path: "card"}});
  flushSync(() => root.render(<RouterProvider router={router} />));
  await expect.element(page.getByRole("heading", {name: "Implementation notes"})).toBeVisible();
  const notes = document.querySelector(".docs-notes p")!;
  expect(notes.scrollWidth).toBeLessThanOrEqual(notes.clientWidth);
});

it.for(["ltr", "rtl"])("keeps the longest import on one line through feedback (%s)", async (direction) => {
  localStorage.setItem("rixl-ui-playground-direction", direction);
  const write = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue(undefined);
  await page.viewport(320, 900);
  const router = await loadDocsRouter();
  await router.navigate({to: "/$path", params: {path: "direction"}});
  flushSync(() => root.render(<RouterProvider router={router} />));
  const copy = page.getByRole("button", {name: "Copy import path"});
  await expect.element(copy).toBeVisible();
  await document.fonts.ready;
  const code = document.querySelector(".docs-import code")!;
  const before = code.getBoundingClientRect();
  expect(before.height).toBeLessThanOrEqual(parseFloat(getComputedStyle(code).lineHeight) + 1);
  expect(code.scrollWidth).toBeLessThanOrEqual(code.clientWidth);
  await copy.click();
  await expect.poll(() => write.mock.calls[0]?.[0]).toBe("@rixl/ui/direction-provider");
  expect(code.getBoundingClientRect().width).toBe(before.width);
  expect(code.getBoundingClientRect().height).toBe(before.height);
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
  const title = copy.querySelector<HTMLElement>("[id]")!;
  for (const width of [320, 390, 768, 1280]) {
    await resizePreview(width);
    for (const item of [tabs.element(), copy, action]) {
      const tile = item.closest(".docs-demo-cell")!.getBoundingClientRect();
      const rect = item.getBoundingClientRect();
      expect(rect.left, item.getAttribute("data-slot") ?? "").toBeGreaterThanOrEqual(tile.left);
      expect(rect.right, item.getAttribute("data-slot") ?? "").toBeLessThanOrEqual(tile.right);
    }
    const titleRect = title.getBoundingClientRect();
    const valueRect = scroller.getBoundingClientRect();
    const actionRect = action.getBoundingClientRect();
    const copyRect = copy.getBoundingClientRect();
    const actionInset = copyRect.right - actionRect.right;
    expect(Math.abs(titleRect.top + titleRect.height / 2 - valueRect.top - valueRect.height / 2)).toBeLessThanOrEqual(4);
    expect(Math.abs(actionRect.top + actionRect.height / 2 - valueRect.top - valueRect.height / 2)).toBeLessThanOrEqual(4);
    expect(action).toBeEnabled();
    write.mockClear();
    await userEvent.click(action);
    await expect.poll(() => write.mock.calls[0]?.[0]).toBe(scroller.textContent);
    const afterCopy = action.getBoundingClientRect();
    expect(afterCopy.width).toBe(actionRect.width);
    expect(afterCopy.height).toBe(actionRect.height);
    expect(copy.getBoundingClientRect().right - afterCopy.right).toBe(actionInset);
    expect(
      Math.abs(afterCopy.top + afterCopy.height / 2 - scroller.getBoundingClientRect().top - scroller.getBoundingClientRect().height / 2)
    ).toBeLessThanOrEqual(4);
    if (width === 320) {
      expect(scroller.scrollWidth).toBeGreaterThan(scroller.clientWidth);
      await userEvent.keyboard("{Shift>}{Tab}{/Shift}");
      expect(scroller).toHaveFocus();
      expect(getComputedStyle(scroller).direction).toBe("ltr");
      expect(scroller.scrollLeft).toBe(0);
      await userEvent.keyboard("{ArrowRight}");
      await expect.poll(() => scroller.scrollLeft).toBeGreaterThan(0);
    }
    await tabs.getByRole("tab", {name: "Settings"}).click();
    await expect.element(page.getByText("Manage your workspace preferences.")).toBeVisible();
    await tabs.getByRole("tab", {name: "Overview"}).click();
  }

  await router.navigate({to: "/$path", params: {path: "copy-block"}});
  await expect.element(page.getByRole("heading", {name: "Copy Block", level: 1})).toBeVisible();
  const masked = document.querySelector<HTMLElement>('#example-labels [data-slot="copy-block"]')!;
  const maskedValue = masked.querySelector("p")!.parentElement!;
  const reveal = masked.querySelector<HTMLButtonElement>('[data-slot="copy-block-reveal-button"]')!;
  const maskedCopy = masked.querySelector<HTMLButtonElement>('[data-slot="copy-block-button"]')!;
  expect(reveal.getAttribute("aria-label")).toBe("Wert anzeigen");
  for (const width of [320, 1280]) {
    await resizePreview(width);
    const controls = [maskedValue, reveal, maskedCopy];
    const before = controls.map((control) => relativeRect(control, masked));
    const valueCenter = maskedValue.getBoundingClientRect().top + maskedValue.getBoundingClientRect().height / 2;
    for (const control of controls.slice(1)) {
      const rect = control.getBoundingClientRect();
      expect(rect.width).toBe(rect.height);
      expect(Math.abs(rect.top + rect.height / 2 - valueCenter)).toBeLessThanOrEqual(4);
    }
    await userEvent.click(reveal);
    expect(maskedValue.textContent).toBe("example_api_key_12345678");
    expect(controls.map((control) => relativeRect(control, masked))).toEqual(before);
    await userEvent.click(reveal);
    expect(maskedValue.textContent).toBe("••••••••");
    await userEvent.click(maskedCopy);
    await expect.poll(() => write.mock.calls.at(-1)?.[0]).toBe("example_api_key_12345678");
    expect(controls.map((control) => relativeRect(control, masked))).toEqual(before);
  }
});
