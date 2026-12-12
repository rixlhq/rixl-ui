import {flushSync} from "react-dom";
import {createRoot} from "react-dom/client";
import {afterEach, describe, expect, it} from "vite-plus/test";
import {page, userEvent, type Locator} from "vite-plus/test/browser";
import {RouterProvider} from "@tanstack/react-router";
import axe from "axe-core";
import {loadDocsRouter} from "../../__tests__/render-docs";
import "../../styles.css";

const TOLERANCE = 1;
let container: HTMLDivElement;
let root: ReturnType<typeof createRoot>;

async function mountCalendar(width: number, direction: "ltr" | "rtl"): Promise<void> {
  await page.viewport(width, 540);
  localStorage.setItem("rixl-ui-playground-direction", direction);
  window.history.replaceState(null, "", "/date-picker");
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  const router = await loadDocsRouter();
  flushSync(() => root.render(<RouterProvider router={router} />));
  await expect.element(page.getByRole("heading", {name: "Date Picker", exact: true})).toBeVisible();
  await expect.poll(() => document.documentElement.dir).toBe(direction);
}

afterEach(() => {
  flushSync(() => root?.unmount());
  container?.remove();
  window.history.replaceState(null, "", "/");
  document.documentElement.removeAttribute("dir");
  localStorage.removeItem("rixl-ui-playground-direction");
});

function expectControlsWithin(locator: Locator, bounds: DOMRect, monthCount: number): void {
  const root = locator.element();
  const weekdays = [...root.querySelectorAll(".rdp-weekday")];
  expect(weekdays).toHaveLength(7 * monthCount);
  const days = root.querySelectorAll('[data-slot="calendar-day-button"]');
  const previous = locator.getByRole("button", {name: /previous month/i}).element();
  const next = locator.getByRole("button", {name: /next month/i}).element();
  for (const control of [...weekdays, ...days, previous, next]) {
    const {left, right} = control.getBoundingClientRect();
    expect(left, control.getAttribute("aria-label") ?? control.textContent).toBeGreaterThanOrEqual(bounds.left - TOLERANCE);
    expect(right, control.getAttribute("aria-label") ?? control.textContent).toBeLessThanOrEqual(bounds.right + TOLERANCE);
  }
}

describe.each([320, 390, 768, 1280])("calendar previews at %spx", (width) => {
  it.each(["ltr", "rtl"] as const)(
    "keeps inline calendars inside their frames and popover controls reachable in %s",
    async (direction) => {
      await mountCalendar(width, direction);
      for (const [name, count] of [
        ["Single", 1],
        ["Multiple", 1],
        ["Range", 2],
        ["Min/Max", 1],
        ["Dropdowns", 1],
        ["Disabled + Footer", 1],
      ] as const) {
        const region = page.getByRole("region", {name, exact: true});
        await expect.element(region.getByRole("grid").first()).toBeVisible();
        const frame = region.element().querySelector(".docs-example-frame")!;
        expectControlsWithin(region, frame.getBoundingClientRect(), count);
      }

      for (const {name, triggerName, count} of [
        {name: "With Popover", triggerName: "Pick a date", count: 1},
        {name: "Range with Popover", triggerName: "Select dates", count: 2},
        {name: "Range with Presets", triggerName: "Select dates", count: 2},
      ]) {
        const trigger = page.getByRole("region", {name, exact: true}).getByRole("button", {name: triggerName, exact: true});
        await checkPopover(trigger, count, name === "Range with Presets");
      }
    },
    30_000
  );
});

async function checkPopover(trigger: Locator, monthCount: number, hasPresets: boolean): Promise<void> {
  const button = trigger.element();
  await trigger.click();
  const popup = page.getByRole("dialog");
  const finalMonth = popup.getByRole("grid").last();
  await expect.element(finalMonth).toBeVisible();
  // Wait for opening styles and initial focus before scrolling away from the first month.
  await expect.element(popup).not.toHaveAttribute("data-starting-style");
  await expect.poll(() => popup.element().contains(document.activeElement)).toBe(true);
  await Promise.all(
    popup
      .element()
      .getAnimations({subtree: true})
      .map((animation) => animation.finished.catch(() => undefined))
  );

  const bounds = popup.element().getBoundingClientRect();
  expect(bounds.left).toBeGreaterThanOrEqual(-TOLERANCE);
  expect(bounds.right).toBeLessThanOrEqual(window.innerWidth + TOLERANCE);
  expect(bounds.top).toBeGreaterThanOrEqual(-TOLERANCE);
  expect(bounds.bottom).toBeLessThanOrEqual(window.innerHeight + TOLERANCE);
  expectControlsWithin(popup, bounds, monthCount);
  expect(popup.element().scrollWidth).toBeLessThanOrEqual(popup.element().clientWidth + TOLERANCE);

  const last = finalMonth.getByRole("button").last();
  last.element().scrollIntoView({block: "nearest"});
  await expect.element(last).toBeInViewport();
  if (monthCount === 2 && window.innerWidth === 320) {
    const {violations} = await axe.run(popup.element(), {
      runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]},
    });
    expect(violations.map((violation) => violation.id)).toEqual([]);
  }
  if (hasPresets) {
    const preset = popup.getByRole("button", {name: "Last 7 days", exact: true});
    await preset.click();
    await expect.element(preset).toHaveAttribute("data-active", "true");
    expect(button).not.toHaveTextContent("Select dates");
  }
  await userEvent.keyboard("{Escape}");
  await expect.element(popup).not.toBeInTheDocument();
  await expect.poll(() => document.activeElement).toBe(button);
}
