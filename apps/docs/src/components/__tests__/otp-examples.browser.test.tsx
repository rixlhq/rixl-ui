import {flushSync} from "react-dom";
import {createRoot} from "react-dom/client";
import {afterEach, expect, it, vi} from "vite-plus/test";
import {page, userEvent} from "vite-plus/test/browser";
import axe from "axe-core";
import {RouterProvider} from "@tanstack/react-router";
import {loadDocsRouter} from "../../__tests__/render-docs";
import "../../styles.css";

const exampleNames = {
  Lengths: ["4-digit verification code", "6-digit verification code", "8-digit verification code"],
  Disabled: ["Disabled verification code"],
  Invalid: ["Invalid verification code"],
  Contiguous: ["Contiguous 4-digit verification code"],
  Prefilled: ["Prefilled verification code"],
  Controlled: ["Controlled verification code"],
};

let container: HTMLDivElement;
let root: ReturnType<typeof createRoot>;

async function mount(path: string, direction = "ltr") {
  localStorage.setItem("rixl-ui-playground-direction", direction);
  window.history.replaceState(null, "", path);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  const router = await loadDocsRouter();
  flushSync(() => root.render(<RouterProvider router={router} />));
}

afterEach(() => {
  flushSync(() => root.unmount());
  container.remove();
  document.documentElement.removeAttribute("dir");
  window.history.replaceState(null, "", "/");
  localStorage.removeItem("rixl-ui-playground-direction");
  vi.restoreAllMocks();
});

function getSlots(input: Element): Element[] {
  return [...input.closest("[data-input-otp-container]")!.querySelectorAll("[data-slot='input-otp-slot']")];
}

function expectLastSlotToFit(input: Element, frame: Element) {
  const slots = getSlots(input);
  expect(slots).toHaveLength(Number(input.getAttribute("maxlength")));
  const last = slots[slots.length - 1].getBoundingClientRect();
  const bounds = frame.getBoundingClientRect();
  const {paddingLeft, paddingRight} = getComputedStyle(frame);
  expect(last.width).toBeGreaterThan(0);
  expect(last.left).toBeGreaterThanOrEqual(bounds.left + parseFloat(paddingLeft));
  expect(last.right).toBeLessThanOrEqual(bounds.right - parseFloat(paddingRight));
}

it.each(["ltr", "rtl"])("OTP inputs expose meaningful names and the correct validity with a visible final slot (%s)", async (direction) => {
  await mount("/input-otp", direction);
  await page.viewport(320, 900);
  await expect.element(page.getByRole("heading", {name: "Input OTP", exact: true})).toBeVisible();
  expect(document.documentElement.dir).toBe(direction);

  for (const [title, names] of Object.entries(exampleNames)) {
    const example = page.getByRole("region", {name: title, exact: true});
    expect(example.getByRole("textbox").all()).toHaveLength(names.length);
    for (const name of names) {
      const input = example.getByRole("textbox", {name, exact: true});
      await expect.element(input).toBeVisible();
      if (title === "Invalid") await expect.element(input).toBeInvalid();
      else await expect.element(input).toBeValid();
      if (title === "Disabled") await expect.element(input).toBeDisabled();
      expectLastSlotToFit(input.element(), example.element().querySelector(".docs-example-stage")!);
    }
  }

  const {violations} = await axe.run(container.querySelector(".docs-examples")!, {
    runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]},
  });
  expect(violations.map((violation) => violation.id)).toEqual([]);
});

it("keeps the danger border on every slot while the invalid input is focused", async () => {
  await mount("/input-otp");
  await page.viewport(320, 900);
  const input = page.getByRole("textbox", {name: "Invalid verification code", exact: true});
  await expect.element(input).toHaveAttribute("aria-invalid", "true");
  const slots = getSlots(input.element());
  const danger = document.createElement("span");
  danger.style.color = "var(--rixl-danger)";
  input.element().closest(".docs-example-stage")!.append(danger);
  const dangerColor = getComputedStyle(danger).color;
  const borders = () => slots.map((slot) => getComputedStyle(slot).borderTopColor);
  expect(borders()).toEqual(slots.map(() => dangerColor));

  await userEvent.click(input);
  await expect.element(input).toHaveFocus();
  await expect.poll(() => slots.some((slot) => getComputedStyle(slot).outlineStyle === "solid")).toBe(true);
  expect(borders()).toEqual(slots.map(() => dangerColor));
});

it("shows and copies the same accessible names and validity in every OTP Code tab", async () => {
  await mount("/input-otp");
  await page.viewport(390, 900);
  const copy = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue(undefined);

  for (const [title, names] of Object.entries(exampleNames)) {
    const example = page.getByRole("region", {name: title, exact: true});
    await example.getByRole("tab", {name: "Code", exact: true}).click();
    const code = example.element().querySelector("pre:not([hidden]) code")!.textContent!;
    const inputs = [...code.matchAll(/<InputOTP ([^>]+)>([\s\S]*?)<\/InputOTP>/g)];
    expect(inputs).toHaveLength(names.length);
    for (const [index, name] of names.entries()) {
      const [, attributes, slots] = inputs[index];
      expect(attributes).toContain(`aria-label="${name}"`);
      const count = Number(attributes.match(/maxLength=\{(\d+)\}/)?.[1]);
      expect(slots.match(/<InputOTPSlot /g)).toHaveLength(count);
      expect(attributes.split(" ").includes("aria-invalid")).toBe(title === "Invalid");
    }
    await example.getByRole("button", {name: "Copy code", exact: true}).click();
    expect(copy).toHaveBeenLastCalledWith(code);
  }
});

it.each(["ltr", "rtl"])("keeps the named OTP overview preview within its tile (%s)", async (direction) => {
  await mount("/", direction);
  const input = page.getByRole("textbox", {name: "Verification code", exact: true});
  for (const width of [320, 390, 768, 1280]) {
    await page.viewport(width, 900);
    await expect.element(input).toBeVisible();
    expectLastSlotToFit(input.element(), input.element().closest(".docs-demo-preview")!);
  }
});
