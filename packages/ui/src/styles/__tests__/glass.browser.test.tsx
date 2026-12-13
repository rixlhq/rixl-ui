import {afterEach, expect, it} from "vitest";
import {cdp, userEvent} from "vitest/browser";
import {cleanup, render} from "@testing-library/react";
import {axeViolations} from "../../../test/a11y";
import {contrastRatio} from "../../../test/contrast";
import {Button} from "../../components/button";
import {SidebarMenuButton, SidebarProvider} from "../../components/sidebar";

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

it.each([
  ["dark", "white"],
  ["light", "black"],
])("keeps both %s Pearl gradient stops legible over opposite-brightness footage", (theme, backdrop) => {
  const {getByText, getByTestId} = render(
    <div className={theme} style={{backgroundColor: backdrop}}>
      <Button glass="pearl">Play</Button>
      <span data-testid="stop" />
    </div>
  );
  const button = getByText("Play");
  const stop = getByTestId("stop");
  const colors = getComputedStyle(button).backgroundImage.match(/rgba?\([^)]+\)/g) ?? [];
  expect(colors).toHaveLength(2);
  for (const color of colors) {
    stop.style.backgroundColor = color;
    expect(contrastRatio(button, stop, button.parentElement!)).toBeGreaterThanOrEqual(4.5);
  }
});

it.each(["light", "dark"])("keeps Pearl focus, square corners and pressed feedback in %s", async (theme) => {
  const {getByRole} = render(
    <div className={theme}>
      <Button variant="secondary" shape="square" title="Save" icon={<svg aria-hidden="true" />} />
      <Button variant="secondary" disabled>
        Disabled
      </Button>
    </div>
  );
  const button = getByRole("button", {name: "Save"});
  const style = getComputedStyle(button);
  expect(style.backdropFilter).toContain("blur(22px)");
  expect(style.backgroundImage).toContain("linear-gradient");
  expect(style.borderRadius).toBe("10px");
  expect(getComputedStyle(getByRole("button", {name: "Disabled"})).opacity).toBe("0.5");
  await userEvent.tab();
  expect(button).toHaveFocus();
  expect(style.outlineStyle).toBe("solid");
  await userEvent.keyboard("[Space>]");
  try {
    await expect.poll(() => style.backgroundImage).toBe("none");
    await expect.poll(() => style.backgroundColor).toMatch(/^rgb\(/);
  } finally {
    await userEvent.keyboard("[/Space]");
  }
});

it.each(["light", "dark"])("keeps explicit Pearl ink readable through hover and press in %s", async (theme) => {
  const {getByRole} = render(
    <div className={theme}>
      <Button glass="pearl">Play</Button>
    </div>
  );
  const button = getByRole("button");
  const host = button.parentElement!;
  async function checkContrast() {
    await Promise.all(button.getAnimations().map((animation) => animation.finished));
    expect(getComputedStyle(button).backgroundImage).toBe("none");
    expect(contrastRatio(button, button, host)).toBeGreaterThanOrEqual(4.5);
  }
  await userEvent.hover(button);
  await checkContrast();
  button.focus();
  await userEvent.keyboard("[Space>]");
  try {
    await checkContrast();
  } finally {
    await userEvent.keyboard("[/Space]");
  }
});

it("lets consumer utilities replace the automatic Pearl fill, ink and shadow", async () => {
  const custom = "bg-rixl-primary text-rixl-primary-fg shadow-md";
  const {getByText} = render(
    <SidebarProvider>
      <span className={custom}>Reference</span>
      <Button variant="secondary" className={custom}>
        Save
      </Button>
      <SidebarMenuButton isActive className={custom}>
        Library
      </SidebarMenuButton>
    </SidebarProvider>
  );
  const reference = getByText("Reference");
  await userEvent.hover(reference);
  const expected = getComputedStyle(reference);
  for (const name of ["Save", "Library"]) {
    const style = getComputedStyle(getByText(name));
    await expect.poll(() => style.backgroundColor).toBe(expected.backgroundColor);
    expect(style.backgroundImage).toBe("none");
    expect(style.color).toBe(expected.color);
    expect(style.boxShadow).toBe(expected.boxShadow);
  }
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
