import {RouterProvider} from "@tanstack/react-router";
import {flushSync} from "react-dom";
import {createRoot} from "react-dom/client";
import {afterEach, expect, it} from "vite-plus/test";
import {page} from "vite-plus/test/browser";
import {loadDocsRouter} from "../../__tests__/render-docs";
import "../../styles.css";

let unmount: () => void;
async function mount(width: number) {
  await page.viewport(width, 900);
  window.history.replaceState(null, "", "/");
  const container = document.createElement("div");
  document.body.append(container);
  const root = createRoot(container);
  unmount = () => {
    flushSync(() => root.unmount());
    container.remove();
  };
  const router = await loadDocsRouter();
  flushSync(() => root.render(<RouterProvider router={router} />));
  await expect.element(page.getByRole("heading", {level: 1, name: "Components"})).toBeVisible();
  await document.fonts.ready;
}

afterEach(() => unmount?.());

it("keeps guide pills and component captions free of hover underlines", async () => {
  await mount(1280);
  const guides = page.getByRole("navigation", {name: "Design guides"});
  for (const name of ["Colors", "Glass", "Sizes", "Typography"]) {
    const link = guides.getByRole("link", {name});
    await link.hover();
    expect(getComputedStyle(link.element()).textDecorationLine, name).toBe("none");
    const pill = getComputedStyle(link.getByText(name).element());
    expect(pill.textDecorationLine, name).toBe("none");
    expect(pill.backgroundColor, name).not.toBe("rgba(0, 0, 0, 0)");
    expect(pill.backdropFilter, name).toContain("blur");
  }
  const caption = page.getByRole("main").getByRole("link", {name: "Button", exact: true});
  const arrow = getComputedStyle(caption.element().querySelector("svg")!);
  const rest = arrow.color;
  await caption.hover();
  expect(getComputedStyle(caption.element()).textDecorationLine).toBe("none");
  expect(getComputedStyle(caption.getByText("Button").element()).textDecorationLine).toBe("none");
  expect(arrow.color).not.toBe(rest);
});

it("uses glass for overview actions and popup triggers", async () => {
  await mount(1280);
  for (const name of [
    "Continue",
    "Cancel",
    "Toggle section",
    "Pick a date",
    "Edit profile",
    "Open popover",
    "Hover or tap",
    "Trigger toast",
  ]) {
    const button = page.getByRole("button", {name}).first().element();
    expect(getComputedStyle(button).backgroundImage, name).toContain("linear-gradient");
  }
  for (const slot of ["select-trigger", "dropdown-menu-trigger"]) {
    const triggers = document.querySelectorAll(`.docs-demo-cell [data-slot="${slot}"]`);
    expect(triggers.length).toBeGreaterThan(0);
    for (const trigger of triggers) expect(getComputedStyle(trigger).backgroundImage, slot).toContain("linear-gradient");
  }
});

function position(control: Element) {
  const tile = control.closest(".docs-demo-cell")!;
  const frame = tile.getBoundingClientRect();
  const target = control.getBoundingClientRect();
  const neighbour = (tile.nextElementSibling ?? tile.previousElementSibling)!.getBoundingClientRect();
  return [target.left - frame.left, target.top - frame.top, frame.width, frame.height, neighbour.top - frame.top].map(Math.round);
}

it.each([320, 390, 768, 1280])("holds the tab strip and nearby tiles still when panels change at %ipx", async (width) => {
  await mount(width);
  const tabs = page.getByRole("tablist", {name: "Demo sections"});
  const start = position(tabs.element());
  for (const name of ["Activity", "Settings", "Overview"]) {
    const tab = tabs.getByRole("tab", {name});
    await tab.click();
    await expect.element(tab).toHaveAttribute("aria-selected", "true");
    expect(position(tabs.element()), name).toEqual(start);
    const panels = tabs.element().closest('[data-slot="tabs"]')!;
    await Promise.all(panels.getAnimations({subtree: true}).map((animation) => animation.finished.catch(() => undefined)));
    expect(position(tabs.element()), name).toEqual(start);
  }
});

it.each([320, 1280])("keeps the disclosure trigger still while its panel expands and collapses at %ipx", async (width) => {
  await mount(width);
  const trigger = page.getByRole("button", {name: "Toggle section"});
  const start = position(trigger.element());
  await trigger.click();
  const text = page.getByText("Expandable panel content.");
  await expect.element(text).toBeVisible();
  const panel = text.element().closest('[data-slot="collapsible-content"]')!;
  await Promise.all(panel.getAnimations().map((animation) => animation.finished));
  expect(position(trigger.element())).toEqual(start);
  expect(panel.getBoundingClientRect().bottom).toBeLessThanOrEqual(
    trigger.element().closest(".docs-demo-cell")!.getBoundingClientRect().bottom
  );
  await trigger.click();
  await expect.element(text).not.toBeInTheDocument();
  expect(position(trigger.element())).toEqual(start);
});

it("keeps the Edit profile trigger still when a status appears", async () => {
  await mount(1280);
  const trigger = page.getByRole("button", {name: "Edit profile", exact: true});
  const start = position(trigger.element());
  await trigger.click();
  await page.getByRole("button", {name: "Save changes"}).click();
  await expect.element(page.getByText("Profile saved for this demo.")).toBeVisible();
  expect(position(trigger.element())).toEqual(start);
});
