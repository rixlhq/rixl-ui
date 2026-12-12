import {afterEach, expect, it} from "vitest";
import {cdp} from "vitest/browser";
import {cleanup, render} from "@testing-library/react";
import {axeViolations} from "../../../test/a11y";
import {Button} from "../../components/button";

afterEach(cleanup);

function scene() {
  const {getByText, getByTestId} = render(
    <div className="dark">
      <div className="light">
        <Button className="rixl-glass" data-surface="pearl">
          Upload
        </Button>
        <div data-testid="frame" className="rixl-clear h-24 rounded-xl">
          <Button className="rixl-glass absolute bottom-2 start-2" data-surface="original">
            Play
          </Button>
        </div>
      </div>
    </div>
  );
  return {pearl: getByText("Upload"), original: getByText("Play"), frame: getByTestId("frame")};
}

it("uses the closest theme for Pearl, keeping Original white over media", () => {
  const {pearl, original} = scene();
  expect(getComputedStyle(pearl).color).toBe("rgb(18, 19, 22)");
  expect(getComputedStyle(pearl).backdropFilter).toContain("blur(22px)");
  expect(getComputedStyle(original).color).toBe("rgb(255, 255, 255)");
  expect(getComputedStyle(original).backdropFilter).toContain("blur(40px)");
});

it("leaves the footage untinted until contrast is requested", async () => {
  const {original} = scene();
  expect(getComputedStyle(original).backgroundColor).toBe("rgba(0, 0, 0, 0)");
  original.toggleAttribute("data-contrast", true);
  await expect.poll(() => getComputedStyle(original).backgroundColor).toBe("rgba(0, 0, 0, 0.56)");
  expect(getComputedStyle(original).backdropFilter).toContain("blur(40px)");
});

it("feathers Clear inward without obstructing positioned controls", () => {
  const {frame, original} = scene();
  expect(getComputedStyle(frame).filter).toBe("opacity(1)");
  const edge = getComputedStyle(frame, "::before");
  expect(edge.maskImage).toContain("linear-gradient");
  expect(edge.maskImage).toContain("radial-gradient");
  expect(edge.borderTopLeftRadius).toBe("0px");
  const largeBlur = edge.backdropFilter;
  frame.style.setProperty("--rixl-corner", "10px");
  expect(edge.backdropFilter).toContain("blur");
  expect(edge.backdropFilter).not.toBe(largeBlur);
  expect(getComputedStyle(frame, "::after").pointerEvents).toBe("none");
  expect(getComputedStyle(original).position).toBe("absolute");
  const {x, y} = original.getBoundingClientRect();
  expect(document.elementFromPoint(x + 12, y + 12)).toBe(original);
});

it("retains an opaque selection edge and readable controls with reduced transparency", async () => {
  const media = cdp();
  await media.send("Emulation.setEmulatedMedia", {features: [{name: "prefers-reduced-transparency", value: "reduce"}]});
  try {
    const {pearl, original, frame} = scene();
    for (const control of [pearl, original]) {
      const style = getComputedStyle(control);
      expect(style.backdropFilter).toBe("none");
      expect(style.backgroundColor).toMatch(/^rgb\(/);
      expect(style.backgroundImage).toBe("none");
    }
    expect(getComputedStyle(frame, "::before").backdropFilter).toBe("none");
    expect(getComputedStyle(frame, "::after").borderTopStyle).toBe("solid");
    expect(await axeViolations(document.body)).toEqual([]);
  } finally {
    await media.send("Emulation.setEmulatedMedia", {features: []});
  }
});
