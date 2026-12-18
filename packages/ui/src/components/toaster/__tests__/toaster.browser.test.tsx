import {describe, it, expect, afterEach} from "vitest";
import {cdp, page, userEvent} from "vitest/browser";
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

function pillRadius() {
  const probe = document.createElement("div");
  probe.className = "rounded-full";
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
      it("uses popup glass on neutral toast cards and a solid close button", async () => {
        renderToaster(theme);
        for (const type of ["default", "info"] as const) {
          const card = await openToast(type);
          const style = getComputedStyle(card);
          expect(style.backgroundImage).toContain("linear-gradient");
          expect(style.backdropFilter).toContain("blur(");
          expect(style.color).toBe(resolveColor("--rixl-fg", "color"));
          expect(style.borderTopColor).toBe(resolveColor("--rixl-border", "borderTopColor"));
          const close = getComputedStyle(card.querySelector("[data-close-button]")!);
          expect(close.backgroundImage).toBe("none");
          expect(close.backgroundColor).toBe(resolveColor("--rixl-surface"));
        }
      });

      it("gives success, error and warning toasts distinct non-default backgrounds", async () => {
        renderToaster(theme);
        const backgrounds = new Set<string>();
        for (const type of ["default", "success", "error", "warning"] as const) {
          const style = getComputedStyle(await openToast(type));
          expect(style.backdropFilter).toContain("blur(");
          backgrounds.add(style.backgroundImage);
        }
        expect(backgrounds.size).toBe(4);
      });

      it("tints opaque success toward green and error toward red", async () => {
        const view = renderToaster(theme);
        view.getByTestId("theme-root").setAttribute("data-opaque", "");
        // color(srgb r g b): a green tint has g above r, a red tint r above g. A mix in oklch once dragged every hue toward the surface's.
        const channels = (type: string) =>
          /color\(srgb (\S+) (\S+) (\S+)\)/
            .exec(getComputedStyle(findToastOrThrow(type)).backgroundColor)!
            .slice(1)
            .map(Number);
        await openToast("success");
        await openToast("error");
        expect(getComputedStyle(findToastOrThrow("success")).backdropFilter).toBe("none");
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
    expect(style.backgroundImage).toContain("linear-gradient");
    expect(style.color).toBe(resolveColor("--rixl-fg", "color"));
    const probe = document.createElement("div");
    probe.style.backgroundImage = "linear-gradient(var(--rixl-popup-stops))";
    document.querySelector("[data-testid=theme-root]")!.append(probe);
    expect(style.backgroundImage).toBe(getComputedStyle(probe).backgroundImage);
    document.body.append(probe);
    expect(style.backgroundImage).not.toBe(getComputedStyle(probe).backgroundImage);
    probe.remove();
  });

  it("follows a theme class change without remounting", async () => {
    renderToaster("light");
    const element = await openToast("default");
    const light = getComputedStyle(element).backgroundImage;
    document.documentElement.classList.remove("light");
    document.documentElement.classList.add("dark");
    expect(getComputedStyle(element).backgroundImage).not.toBe(light);
  });

  it("turns rich colours off when asked", async () => {
    renderToaster("light", {richColors: false});
    const success = getComputedStyle(await openToast("success")).backgroundImage;
    expect(success).toBe(getComputedStyle(await openToast("default")).backgroundImage);
  });

  it("leaves unstyled and explicitly painted toasts to the caller", async () => {
    renderToaster("light");
    toast("Custom", {unstyled: true});
    await expect.poll(() => findToast("default")).not.toBeNull();
    const custom = getComputedStyle(findToastOrThrow("default"));
    expect(custom.backgroundImage).toBe("none");
    expect(custom.backdropFilter).toBe("none");
    toast.success("Painted", {style: {background: "var(--rixl-surface-muted)"}});
    await expect.poll(() => findToast("success")).not.toBeNull();
    const painted = getComputedStyle(findToastOrThrow("success"));
    expect(painted.backgroundImage).toBe("none");
    expect(painted.backgroundColor).toBe(resolveColor("--rixl-surface-muted"));
  });

  it("uses a solid status tint with reduced transparency", async () => {
    renderToaster("light");
    const card = await openToast("warning");
    const media = cdp();
    await media.send("Emulation.setEmulatedMedia", {features: [{name: "prefers-reduced-transparency", value: "reduce"}]});
    try {
      const style = getComputedStyle(card);
      expect(style.backgroundImage).toBe("none");
      expect(style.backdropFilter).toBe("none");
      expect(style.backgroundColor).toBe(getComputedStyle(card.querySelector("[data-close-button]")!).backgroundColor);
    } finally {
      await media.send("Emulation.setEmulatedMedia", {features: []});
    }
  });

  it.each(THEMES)("styles the action button like a small Button in the %s theme", async (theme) => {
    renderToaster(theme);
    toast("Archived", {action: {label: "Undo", onClick: () => undefined}});
    await expect.poll(() => document.querySelector("[data-button]")).not.toBeNull();
    const style = getComputedStyle(document.querySelector("[data-button]")!);
    expect(style.height).toBe("32px");
    expect(style.borderTopLeftRadius).toBe(pillRadius());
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
