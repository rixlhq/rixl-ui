import {describe, it, expect, afterEach} from "vitest";
import {page, userEvent} from "vitest/browser";
import {render, cleanup} from "@testing-library/react";
import {axeViolations} from "../../../../test/a11y";
import {Slider} from "../slider";

function TestSlider({defaultValue = 30}: {defaultValue?: number} = {}) {
  return (
    <div className="p-8">
      <Slider label="Volume" defaultValue={defaultValue} />
    </div>
  );
}

describe("Slider Browser Mode", () => {
  afterEach(() => {
    cleanup();
  });

  it.each(["sm", "base"] as const)("scales the static reflection with the %s thumb", (size) => {
    render(<Slider label="Volume" size={size} defaultValue={50} />);
    const thumb = document.querySelector('[data-slot="slider-thumb"]')!;
    const rim = getComputedStyle(thumb, "::after");
    expect(rim.backgroundImage).toContain("radial-gradient");
    expect(parseFloat(rim.paddingTop)).toBeCloseTo(thumb.getBoundingClientRect().width * 0.05, 1);
    expect(getComputedStyle(thumb).borderWidth).toBe("0px");
  });

  it("renders the thumb and exposes the seeded value", async () => {
    render(<TestSlider />);

    const slider = page.getByRole("slider");
    await expect.element(slider).toBeVisible();
    await expect.element(slider).toHaveAttribute("aria-valuenow", "30");
    await expect.element(page.getByRole("status")).not.toBeInTheDocument();
  });

  it("steps the value with ArrowRight and restores it with ArrowLeft", async () => {
    render(<TestSlider defaultValue={30} />);

    const slider = page.getByRole("slider");
    // The thumb div overlays Base UI's hidden native input, so a Playwright
    // click on the input never dispatches. Focus it directly instead — the
    // input still owns keyboard handling once focused.
    (slider.element() as HTMLElement).focus();
    const thumb = document.querySelector("[data-slot='slider-thumb']")!;
    expect(getComputedStyle(thumb).outlineWidth).toBe("2px");
    expect(getComputedStyle(thumb).backgroundImage).toContain("linear-gradient");
    await userEvent.keyboard("{ArrowRight}");
    await expect.element(slider).toHaveAttribute("aria-valuenow", "31");

    await userEvent.keyboard("{ArrowLeft}");
    await expect.element(slider).toHaveAttribute("aria-valuenow", "30");
  });

  it("keeps the hand off a disabled slider", () => {
    render(<Slider label="Volume" defaultValue={30} disabled />);
    expect(getComputedStyle(document.querySelector('[data-slot="slider-thumb"]')!).cursor).not.toBe("pointer");
  });

  it("scales the thumb and updates the readout while dragging", async () => {
    render(
      <div className="p-8">
        <Slider label="Volume" defaultValue={30} showValue />
      </div>
    );

    const control = document.querySelector<HTMLElement>("[data-slot='slider-control']")!;
    const thumb = document.querySelector<HTMLElement>("[data-slot='slider-thumb']")!;
    const readout = page.getByRole("status");
    await expect.element(readout).toHaveTextContent("30");
    const start = thumb.getBoundingClientRect();
    const hit = document.elementFromPoint(start.left + start.width / 2, start.top + start.height / 2)!;
    expect(getComputedStyle(hit).cursor).toBe("pointer");
    expect(getComputedStyle(control.querySelector('[data-slot="slider-track"]')!).cursor).toBe("pointer");
    const rect = control.getBoundingClientRect();
    const pointerX = rect.left + rect.width * 0.7;
    const pointer = {
      pointerType: "mouse",
      button: 0,
      buttons: 1,
      bubbles: true,
      clientX: pointerX,
      clientY: rect.top + rect.height / 2,
    };
    control.dispatchEvent(new PointerEvent("pointerdown", pointer));
    await expect.poll(() => thumb.hasAttribute("data-dragging")).toBe(true);
    expect(getComputedStyle(thumb).cursor).toBe("grabbing");
    await expect.element(readout).toHaveTextContent("70");

    // The transition on `scale` is separate from Base UI's inline `translate`, so the thumb's centre stays under the pointer even mid-transition.
    await expect.poll(() => getComputedStyle(thumb).scale).not.toBe("none");
    const thumbRect = thumb.getBoundingClientRect();
    expect(Math.abs(thumbRect.left + thumbRect.width / 2 - pointerX)).toBeLessThan(1);

    const movedPointer = {...pointer, clientX: rect.left + rect.width * 0.8};
    document.dispatchEvent(new PointerEvent("pointermove", movedPointer));
    await expect.poll(() => readout.element().textContent).toBe("80");

    document.dispatchEvent(new PointerEvent("pointerup", {...movedPointer, buttons: 0}));
    await expect.poll(() => getComputedStyle(thumb).cursor).toBe("pointer");
  });

  it("updates a localized single readout with the keyboard without renaming its thumb", async () => {
    render(<Slider label="Distance" defaultValue={12.5} step={0.5} locale="de-DE" format={{minimumFractionDigits: 1}} showValue />);

    const slider = page.getByRole("slider", {name: "Distance", exact: true});
    const readout = page.getByRole("status");
    await expect.element(readout).toBeVisible();
    await expect.poll(() => readout.element().textContent).toBe("12,5");
    await expect.element(readout).toHaveAttribute("aria-live", "off");
    slider.element().focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect.poll(() => readout.element().textContent).toBe("13,0");
    await expect.element(slider).toHaveAccessibleName("Distance");
    await expect.element(slider).toHaveAttribute("aria-valuetext", "13,0");
  });

  it("updates both formatted range endpoints when the controlled value changes", async () => {
    function Range({value}: {value: readonly number[]}) {
      return (
        <Slider
          label="Distance"
          value={value}
          locale="en"
          format={{style: "unit", unit: "kilometer"}}
          getAriaLabel={(index) => (index === 0 ? "Minimum distance" : "Maximum distance")}
          showValue
        />
      );
    }

    const {rerender} = render(<Range value={[10, 70]} />);
    const readout = page.getByRole("status");
    await expect.poll(() => readout.element().textContent).toBe("10 km – 70 km");
    rerender(<Range value={[15, 65]} />);
    await expect.poll(() => readout.element().textContent).toBe("15 km – 65 km");
    await expect.element(page.getByRole("slider", {name: "Minimum distance"})).toHaveAttribute("aria-valuetext", "15 km start range");
    await expect.element(page.getByRole("slider", {name: "Maximum distance"})).toHaveAttribute("aria-valuetext", "65 km end range");
    await expect.element(page.getByRole("slider", {name: "Minimum distance", exact: true})).toHaveValue("15");
    await expect.element(page.getByRole("slider", {name: "Maximum distance", exact: true})).toHaveValue("65");
  });

  it("names the thumb after the visible label", async () => {
    render(<TestSlider />);

    await expect.element(page.getByRole("slider", {name: "Volume"})).toBeVisible();
  });

  it("has no WCAG 2.2 AA violations", async () => {
    render(<TestSlider />);

    expect(await axeViolations(document.body)).toEqual([]);
  });

  it("has no WCAG 2.2 AA violations as a labelled range at size sm", async () => {
    render(
      <div className="p-8">
        <Slider
          label="Price"
          size="sm"
          defaultValue={[20, 80]}
          getAriaLabel={(index) => (index === 0 ? "Minimum price" : "Maximum price")}
          showValue
        />
      </div>
    );

    await expect.element(page.getByRole("slider", {name: "Maximum price"})).toBeVisible();
    expect(await axeViolations(document.body)).toEqual([]);
  });
});
