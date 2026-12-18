import {flushSync} from "react-dom";
import {createRoot} from "react-dom/client";
import {afterEach, describe, expect, it} from "vite-plus/test";
import {page, userEvent} from "vite-plus/test/browser";
import {DirectionProvider} from "@rixl/ui/direction-provider";
import {examples, Showcase} from "../../showcases/date-picker";
import "../../styles.css";

let container: HTMLDivElement;
let unmount: () => void;

afterEach(() => {
  unmount?.();
  container?.remove();
  document.documentElement.removeAttribute("dir");
  document.documentElement.style.removeProperty("font-size");
});

describe.each(["ltr", "rtl"] as const)("date picker overview in %s", (direction) => {
  it.each([16, 20])("keeps the open range calendar stationary at a %ipx root", async (fontSize) => {
    document.documentElement.dir = direction;
    document.documentElement.style.fontSize = `${fontSize}px`;
    await page.viewport(1600, 1000);
    container = document.createElement("div");
    container.className = "mx-auto max-w-xl";
    document.body.append(container);
    const root = createRoot(container);
    unmount = () => flushSync(() => root.unmount());
    const Range = examples.find(({id}) => id === "range-popover")!.render;
    flushSync(() =>
      root.render(
        <DirectionProvider direction={direction}>
          <Range state={{}} />
        </DirectionProvider>
      )
    );
    await page.getByRole("button", {name: "Select dates"}).click();
    const popup = page.getByRole("dialog");
    const grid = popup.getByRole("grid").first();
    await expect.element(grid).toBeVisible();
    // Base UI can keep the popup at its initial 95% scale until focus moves inside.
    await expect.element(popup).not.toHaveAttribute("data-starting-style");
    await expect.poll(() => popup.element().contains(document.activeElement)).toBe(true);
    const calendar = popup.element();
    const settle = async () => {
      await new Promise(requestAnimationFrame);
      await Promise.all(calendar.getAnimations().map((animation) => animation.finished));
      await new Promise(requestAnimationFrame);
    };
    await settle();
    const left = calendar.getBoundingClientRect().left;
    for (const day of [4, 17, 8]) {
      await grid
        .getByRole("button")
        .nth(day - 1)
        .click();
      await settle();
      expect(calendar.getBoundingClientRect().left).toBe(left);
    }
  });

  it("keeps its centered caret and trigger width after selecting a date", async () => {
    document.documentElement.dir = direction;
    await page.viewport(390, 900);
    container = document.createElement("div");
    document.body.append(container);
    const root = createRoot(container);
    unmount = () => flushSync(() => root.unmount());
    flushSync(() => root.render(<Showcase />));

    const trigger = page.getByRole("button", {name: "Pick a date", exact: true});
    const button = trigger.element();
    const caret = button.querySelector("svg")!;
    const initialWidth = button.getBoundingClientRect().width;
    const expectCaretPlacement = () => {
      const buttonBounds = button.getBoundingClientRect();
      const caretBounds = caret.getBoundingClientRect();
      expect(buttonBounds.width).toBe(initialWidth);
      expect(caretBounds.width).toBe(16);
      expect(caretBounds.height).toBe(16);
      expect(Math.abs(caretBounds.top + caretBounds.height / 2 - (buttonBounds.top + buttonBounds.height / 2))).toBeLessThanOrEqual(1);
      const inlineEndGap = direction === "ltr" ? buttonBounds.right - caretBounds.right : caretBounds.left - buttonBounds.left;
      const inlineStartGap = direction === "ltr" ? caretBounds.left - buttonBounds.left : buttonBounds.right - caretBounds.right;
      expect(inlineEndGap).toBeLessThan(inlineStartGap);
    };

    expectCaretPlacement();
    await trigger.click();
    const popup = page.getByRole("dialog");
    await expect.element(popup.getByRole("grid")).toBeVisible();
    await userEvent.click(popup.getByRole("grid").getByRole("button").first());
    expectCaretPlacement();
    expect(button.textContent).not.toContain("Pick a date");
  });
});
