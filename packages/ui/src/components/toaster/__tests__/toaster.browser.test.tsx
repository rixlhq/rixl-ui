import {describe, it, expect, afterEach} from "vitest";
import {page, userEvent} from "vitest/browser";
import {render, cleanup} from "@testing-library/react";
import {axeViolations} from "../../../../test/a11y";
import {Toaster, toast} from "../toaster";

const THEMES = ["light", "dark"] as const;

// On <html>, where consumers usually put it; nested scopes are covered in src/styles/__tests__/theme-scope.browser.test.tsx.
function renderToaster(theme: (typeof THEMES)[number], props: Parameters<typeof Toaster>[0] = {}) {
  document.documentElement.classList.add(theme);
  return render(
    <div data-testid="theme-root" className="bg-rixl-bg h-96">
      <Toaster closeButton duration={Infinity} {...props} />
    </div>
  );
}

// Sonner leaves data-type off a plain toast.
function findToast(type: string) {
  const selector = type === "default" ? "[data-sonner-toast]:not([data-type])" : `[data-sonner-toast][data-type="${type}"]`;
  return document.querySelector<HTMLElement>(selector);
}

/** Resolves a token the way the browser serialises a computed colour, so tests compare like with like. */
function findToastOrThrow(type: string) {
  const element = findToast(type);
  if (!element) throw new Error(`no ${type} toast is open`);
  return element;
}

function resolveColor(token: string, property: "backgroundColor" | "color" | "borderTopColor" = "backgroundColor") {
  const probe = document.createElement("div");
  probe.style[property] = `var(${token})`;
  document.querySelector("[data-testid=theme-root]")!.append(probe);
  const value = getComputedStyle(probe)[property];
  probe.remove();
  return value;
}

function resolveRadius(token: string) {
  const probe = document.createElement("div");
  probe.style.borderTopLeftRadius = `var(${token})`;
  document.querySelector("[data-testid=theme-root]")!.append(probe);
  const value = getComputedStyle(probe).borderTopLeftRadius;
  probe.remove();
  return value;
}

async function openToast(type: "default" | "success" | "error" | "warning" | "info") {
  if (type === "default") toast("Default message");
  else toast[type](`${type} message`);
  await expect.poll(() => findToast(type)).not.toBeNull();
  return findToast(type)!;
}

describe("Toaster Browser Mode", () => {
  afterEach(() => {
    toast.dismiss();
    cleanup();
    document.documentElement.classList.remove("light", "dark");
  });

  for (const theme of THEMES) {
    describe(`in the ${theme} theme`, () => {
      it("colours a default toast from the surface, text and border tokens", async () => {
        renderToaster(theme);
        const style = getComputedStyle(await openToast("default"));
        expect(style.backgroundColor).toBe(resolveColor("--rixl-surface"));
        expect(style.color).toBe(resolveColor("--rixl-fg", "color"));
        expect(style.borderTopColor).toBe(resolveColor("--rixl-border", "borderTopColor"));
      });

      it("gives success, error and warning toasts distinct non-default backgrounds", async () => {
        renderToaster(theme);
        const backgrounds = new Set<string>();
        for (const type of ["default", "success", "error", "warning"] as const) {
          backgrounds.add(getComputedStyle(await openToast(type)).backgroundColor);
        }
        expect(backgrounds.size).toBe(4);
      });

      it("tints success toward green and error toward red", async () => {
        renderToaster(theme);
        // color(srgb r g b): a green tint has g above r, a red tint r above g. A mix in oklch once dragged every hue toward the surface's.
        const channels = (type: string) =>
          /color\(srgb (\S+) (\S+) (\S+)\)/
            .exec(getComputedStyle(findToastOrThrow(type)).backgroundColor)!
            .slice(1)
            .map(Number);
        await openToast("success");
        await openToast("error");
        const [successRed, successGreen] = channels("success");
        const [errorRed, errorGreen] = channels("error");
        expect(successGreen).toBeGreaterThan(successRed!);
        expect(errorRed).toBeGreaterThan(errorGreen!);
      });

      it("has no WCAG 2.2 AA violations with a toast of each type open", async () => {
        renderToaster(theme);
        for (const type of ["default", "success", "error", "warning", "info"] as const) {
          await openToast(type);
        }
        toast("With action", {action: {label: "Undo", onClick: () => undefined}, cancel: {label: "Cancel", onClick: () => undefined}});
        await expect.element(page.getByText("Undo")).toBeVisible();
        expect(await axeViolations(document.body)).toEqual([]);
      });
    });
  }

  it("follows the theme of the section it is mounted in, not the root", async () => {
    // Sonner renders its section inline at the mount point — no portal — so a Toaster inside a dark scope on a light page takes the dark tokens.
    render(
      <div className="dark">
        <div data-testid="theme-root" className="bg-rixl-bg h-96">
          <Toaster closeButton duration={Infinity} />
        </div>
      </div>
    );
    const style = getComputedStyle(await openToast("default"));
    expect(style.backgroundColor).toBe(resolveColor("--rixl-surface"));
    expect(style.color).toBe(resolveColor("--rixl-fg", "color"));
    const probe = document.createElement("div");
    probe.style.backgroundColor = "var(--rixl-surface)";
    document.body.append(probe);
    const rootSurface = getComputedStyle(probe).backgroundColor;
    probe.remove();
    expect(style.backgroundColor).not.toBe(rootSurface);
  });

  it("follows a theme class change without remounting", async () => {
    renderToaster("light");
    const element = await openToast("default");
    const light = getComputedStyle(element).backgroundColor;
    document.documentElement.classList.remove("light");
    document.documentElement.classList.add("dark");
    expect(getComputedStyle(element).backgroundColor).not.toBe(light);
  });

  it("turns rich colours off when asked", async () => {
    renderToaster("light", {richColors: false});
    const success = getComputedStyle(await openToast("success")).backgroundColor;
    expect(success).toBe(resolveColor("--rixl-surface"));
  });

  it.each(THEMES)("styles the action button like a small Button in the %s theme", async (theme) => {
    renderToaster(theme);
    toast("Archived", {action: {label: "Undo", onClick: () => undefined}});
    await expect.poll(() => document.querySelector("[data-button]")).not.toBeNull();
    const style = getComputedStyle(document.querySelector("[data-button]")!);
    expect(style.height).toBe("32px");
    expect(style.borderTopLeftRadius).toBe(resolveRadius("--rixl-radius-md"));
    expect(style.backgroundColor).toBe(resolveColor("--rixl-primary"));
    expect(style.color).toBe(resolveColor("--rixl-primary-fg", "color"));
  });

  it.each(THEMES)("styles the cancel button from the secondary tokens in the %s theme", async (theme) => {
    renderToaster(theme);
    toast("Archived", {cancel: {label: "Dismiss", onClick: () => undefined}});
    await expect.poll(() => document.querySelector("[data-cancel]")).not.toBeNull();
    const style = getComputedStyle(document.querySelector("[data-cancel]")!);
    expect(style.backgroundColor).toBe(resolveColor("--rixl-secondary"));
  });

  it("shows a focus ring on the keyboard-focused close button and action button", async () => {
    renderToaster("light");
    toast("Archived", {action: {label: "Undo", onClick: () => undefined}});
    await expect.poll(() => document.querySelector("[data-close-button]")).not.toBeNull();
    const close = document.querySelector<HTMLElement>("[data-close-button]")!;
    const action = document.querySelector<HTMLElement>("[data-button]")!;
    await userEvent.tab();
    for (const element of [close, action]) {
      element.focus({focusVisible: true} as FocusOptions);
      expect(element.matches(":focus-visible")).toBe(true);
      // Sonner transitions box-shadow, so wait for it to settle.
      await expect.poll(() => getComputedStyle(element).boxShadow).toContain("0px 0px 0px 3px");
    }
  });
});
