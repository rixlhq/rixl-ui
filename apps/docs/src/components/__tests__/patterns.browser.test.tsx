import {flushSync} from "react-dom";
import {createRoot} from "react-dom/client";
import {RouterProvider} from "@tanstack/react-router";
import {afterEach, expect, it} from "vite-plus/test";
import {page, userEvent} from "vite-plus/test/browser";
import {loadDocsRouter} from "../../__tests__/render-docs";
import "../../styles.css";

async function mount(path: string, width = 390) {
  await page.viewport(width, 900);
  window.history.replaceState(null, "", path);
  const container = document.createElement("div");
  document.body.append(container);
  const root = createRoot(container);
  const router = await loadDocsRouter();
  flushSync(() => root.render(<RouterProvider router={router} />));
  return () => {
    flushSync(() => root.unmount());
    container.remove();
  };
}

let unmount: () => void;
afterEach(() => {
  unmount?.();
  window.history.replaceState(null, "", "/");
});

it.each([390, 1280])("keyboard navigation focuses Patterns and preserves component discovery at %ipx", async (width) => {
  unmount = await mount("/button", width);
  if (width === 390) await page.getByRole("button", {name: "Toggle sidebar", exact: true}).click();
  const link = page.getByRole("link", {name: "Patterns", exact: true});
  await expect.element(link).toBeVisible();
  link.element().focus();
  await userEvent.keyboard("{Enter}");
  await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();
  await expect.element(page.getByRole("heading", {level: 1, name: "Patterns"})).toHaveFocus();
  await page.getByRole("button", {name: "Search components"}).click();
  const search = page.getByRole("textbox", {name: "Search components"});
  await search.fill("Checkbox");
  await userEvent.keyboard("{Enter}");
  await expect.element(page.getByRole("heading", {level: 1, name: "Checkbox"})).toHaveFocus();
});

it("patterns support correction, save and labelled toggles", async () => {
  unmount = await mount("/patterns", 320);
  const field = page.getByRole("textbox", {name: "Display name"});
  const save = page.getByRole("button", {name: "Save changes"});
  await field.fill(" ");
  await save.click();
  await expect.element(field).toHaveAttribute("aria-invalid", "true");
  await expect.element(field).toHaveFocus();
  await field.fill("Robin");
  await save.click();
  await expect.element(page.getByText("Saved as Robin.")).toBeVisible();
  await expect.element(field).not.toHaveAttribute("aria-invalid", "true");
  const digest = page.getByRole("switch", {name: "Weekly digest"});
  await expect.element(digest).not.toBeChecked();
  await digest.click();
  await expect.element(digest).toBeChecked();
});

function checkTargets(targets: Element[]) {
  const bounds = targets.map((element) => element.getBoundingClientRect());
  for (const [index, rect] of bounds.entries()) {
    expect(rect.height).toBeGreaterThanOrEqual(44);
    expect(rect.left).toBeGreaterThanOrEqual(0);
    expect(rect.right).toBeLessThanOrEqual(window.innerWidth);
    if (index) expect(rect.top).toBeGreaterThanOrEqual(bounds[index - 1].bottom);
  }
}

it("comfortable toggle rows, menu trigger and items have disjoint 44px targets", async () => {
  unmount = await mount("/patterns", 320);
  const preferences = page.getByRole("region", {name: "Notification preferences"});
  const switches = preferences.getByRole("switch");
  await expect.element(switches.first()).toBeVisible();
  const rows = [...preferences.element().querySelectorAll("label")];
  const trigger = preferences.getByRole("button", {name: /^Delivery schedule/});
  expect(rows).toHaveLength(2);
  checkTargets([...rows, trigger.element()]);
  for (const [i, row] of rows.entries()) {
    const toggle = switches.nth(i);
    const before = toggle.element().getAttribute("aria-checked");
    await userEvent.click(row, {position: {x: 6, y: 6}});
    await expect.element(toggle).not.toHaveAttribute("aria-checked", before!);
  }
  expect(switches.first().element().getBoundingClientRect()).toMatchObject({width: 36, height: 20});
  expect(trigger.element()).toHaveAccessibleName("Delivery schedule Every Monday");
  await trigger.click();
  const menu = page.getByRole("menu");
  await expect.element(menu).toBeVisible();
  const items = menu.getByRole("menuitemradio").elements();
  expect(items[0]).toHaveAttribute("aria-checked", "true");
  expect(items).toHaveLength(2);
  await expect.poll(() => items[0].getBoundingClientRect().height).toBeGreaterThanOrEqual(44);
  checkTargets(items);
  await menu.getByText("Every Friday").click();
  await expect.element(trigger).toHaveFocus();
  await expect.element(trigger).toHaveAccessibleName("Delivery schedule Every Friday");
  await userEvent.keyboard("{ArrowDown}");
  await expect.element(menu.getByRole("menuitemradio", {name: "Every Friday"})).toHaveAttribute("aria-checked", "true");
  await userEvent.keyboard("{Escape}");
});
