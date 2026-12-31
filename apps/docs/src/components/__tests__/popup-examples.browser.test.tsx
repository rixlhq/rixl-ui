import {RouterProvider} from "@tanstack/react-router";
import {flushSync} from "react-dom";
import {createRoot} from "react-dom/client";
import {afterEach, expect, it} from "vite-plus/test";
import {page, userEvent} from "vite-plus/test/browser";
import {axeViolations} from "../../../../../packages/ui/test/a11y";
import {loadDocsRouter} from "../../__tests__/render-docs";
import "../../styles.css";

const walkthroughs = [
  {
    path: "/select",
    title: "Disabled option",
    trigger: {role: "combobox", name: "Plan"},
    popupRole: "listbox",
    rowRole: "option",
    selectedName: "Pro",
    nextName: "Free",
    nextKey: "{ArrowUp}",
    selectionAttribute: "aria-selected",
  },
  {
    path: "/dropdown-menu",
    title: "Radio group",
    trigger: {role: "button", name: "Sort"},
    popupRole: "menu",
    rowRole: "menuitemradio",
    selectedName: "Most recent",
    nextName: "Name (A–Z)",
    nextKey: "{ArrowDown}",
    selectionAttribute: "aria-checked",
  },
] as const;

let unmount: () => void;

async function mount(path: string) {
  await page.viewport(390, 900);
  window.history.replaceState(null, "", path);
  const container = document.createElement("div");
  document.body.append(container);
  const root = createRoot(container);
  unmount = () => {
    flushSync(() => root.unmount());
    container.remove();
  };
  const router = await loadDocsRouter();
  flushSync(() => root.render(<RouterProvider router={router} />));
}

afterEach(() => {
  unmount?.();
  window.history.replaceState(null, "", "/");
});

it.each(walkthroughs)("$title walkthrough moves the outline, keeps the selection and returns focus on Escape", async (walkthrough) => {
  await mount(walkthrough.path);
  const example = page.getByRole("region", {name: walkthrough.title, exact: true});
  const trigger = example.getByRole(walkthrough.trigger.role, {name: walkthrough.trigger.name, exact: true});
  const popup = page.getByRole(walkthrough.popupRole);
  const selected = popup.getByRole(walkthrough.rowRole, {name: walkthrough.selectedName, exact: true});
  const next = popup.getByRole(walkthrough.rowRole, {name: walkthrough.nextName, exact: true});

  await expect.element(example).toBeVisible();
  example.element().focus();
  await userEvent.tab();
  await expect.element(trigger).toHaveFocus();
  await userEvent.keyboard("{ArrowDown}");
  await expect.element(selected).toHaveFocus();

  await userEvent.keyboard(walkthrough.nextKey);
  await expect.element(next).toHaveFocus();
  expect(getComputedStyle(next.element()).outlineStyle).toBe("solid");
  expect(getComputedStyle(selected.element()).outlineStyle).toBe("none");
  await expect.element(selected).toHaveAttribute(walkthrough.selectionAttribute, "true");
  await expect.element(next).toHaveAttribute(walkthrough.selectionAttribute, "false");
  await expect
    .poll(() => selected.element().querySelector("svg")?.checkVisibility({opacityProperty: true, visibilityProperty: true}))
    .toBe(true);
  expect(await axeViolations(document.body)).toEqual([]);

  await userEvent.keyboard("{Escape}");
  await expect.element(popup).not.toBeInTheDocument();
  await expect.element(trigger).toHaveFocus();
  await userEvent.keyboard("{ArrowDown}");
  await expect.element(selected).toHaveAttribute(walkthrough.selectionAttribute, "true");
  await expect.element(next).toHaveAttribute(walkthrough.selectionAttribute, "false");
});

it("lets phone users leave the activity dialog without scrolling to the final action", async () => {
  await mount("/dialog");
  const trigger = page.getByRole("button", {name: "Review activity"});
  await trigger.click();
  const close = page.getByRole("button", {name: "Close", exact: true});
  await expect.element(close).toBeInViewport();
  expect(await axeViolations(document.body)).toEqual([]);
  await close.click();
  await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();
  await expect.element(trigger).toHaveFocus();
});
