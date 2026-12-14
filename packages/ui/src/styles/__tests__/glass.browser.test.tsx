import {afterEach, expect, it} from "vitest";
import {cdp, userEvent} from "vitest/browser";
import {cleanup, render} from "@testing-library/react";
import {axeViolations} from "../../../test/a11y";
import {contrastRatio} from "../../../test/contrast";
import {Button} from "../../components/button";
import {CopyBlock} from "../../components/copy-block";
import {InputArea} from "../../components/input";
import {SidebarMenuButton, SidebarProvider} from "../../components/sidebar";

afterEach(cleanup);

function scene() {
  const {getByText, getByTestId} = render(
    <div className="dark">
      <div className="light">
        <Button variant="secondary">Upload</Button>
        <div data-testid="frame" className="rixl-clear h-24 rounded-xl">
          <Button className="rixl-glass absolute bottom-2 start-2">Play</Button>
        </div>
      </div>
    </div>
  );
  return {upload: getByText("Upload"), play: getByText("Play"), frame: getByTestId("frame")};
}

it("uses the closest theme on secondary buttons and custom media controls", () => {
  const {upload, play} = scene();
  for (const button of [upload, play]) {
    const style = getComputedStyle(button);
    expect(style.color).toBe("rgb(18, 19, 22)");
    expect(style.backgroundImage).toContain("linear-gradient");
    expect(style.backdropFilter).toContain("blur(18px)");
  }
});

it.each([
  ["dark", "white"],
  ["light", "black"],
])("keeps all %s glass gradient stops legible over opposite-brightness footage", (theme, backdrop) => {
  const {getByText, getByTestId} = render(
    <div className={theme} style={{backgroundColor: backdrop}}>
      <Button glass>Play</Button>
      <span data-testid="stop" />
    </div>
  );
  const button = getByText("Play");
  const stop = getByTestId("stop");
  const colors = getComputedStyle(button).backgroundImage.match(/rgba?\([^)]+\)/g) ?? [];
  expect(colors.length).toBeGreaterThanOrEqual(2);
  for (const color of colors) {
    stop.style.backgroundColor = color;
    expect(contrastRatio(button, stop, button.parentElement!)).toBeGreaterThanOrEqual(4.5);
  }
});

it.each(["light", "dark"])("keeps glass focus, square corners and pressed feedback in %s", async (theme) => {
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
  expect(style.backdropFilter).toContain("blur(18px)");
  expect(style.backgroundImage).toContain("linear-gradient");
  const edge = getComputedStyle(button, "::after");
  expect(edge.backgroundImage).toContain("linear-gradient");
  expect(edge.maskComposite).toContain("exclude");
  expect(edge.pointerEvents).toBe("none");
  expect(style.boxShadow).toContain("inset");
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

it.each(["light", "dark"])("keeps explicit glass ink readable through hover and press in %s", async (theme) => {
  const {getByRole} = render(
    <div className={theme}>
      <Button glass>Play</Button>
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

it("lets consumer utilities replace the automatic glass fill, ink and shadow", async () => {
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

it("aligns the reflection with the border and avoids a second highlight on fields", () => {
  const {getByTestId} = render(
    <>
      <CopyBlock text="One" data-testid="row" />
      <CopyBlock text="Two" data-testid="plain" className="border-0" />
      <InputArea aria-label="Notes" data-testid="field" />
    </>
  );
  for (const row of [getByTestId("row"), getByTestId("plain")]) {
    const edge = getComputedStyle(row, "::after");
    expect(parseFloat(edge.top) + parseFloat(getComputedStyle(row).borderTopWidth)).toBe(0);
  }
  const field = getComputedStyle(getByTestId("field"));
  expect(field.boxShadow.match(/inset/g)).toHaveLength(2);
});

it("feathers Clear inward without obstructing positioned controls", () => {
  const {frame, play} = scene();
  expect(getComputedStyle(frame).filter).toBe("opacity(1)");
  const edge = getComputedStyle(frame, "::before");
  expect(edge.maskImage).toContain("linear-gradient");
  expect(edge.maskImage).toContain("radial-gradient");
  expect(edge.borderTopLeftRadius).toBe("0px");
  const largeBlur = edge.backdropFilter;
  const rim = getComputedStyle(frame, "::after");
  expect(rim.paddingTop).toBe("1px");
  frame.style.setProperty("--rixl-corner", "10px");
  expect(rim.paddingTop).toBe("1px");
  expect(edge.backdropFilter).toContain("blur");
  expect(edge.backdropFilter).not.toBe(largeBlur);
  expect(getComputedStyle(frame, "::after").pointerEvents).toBe("none");
  expect(getComputedStyle(play).position).toBe("absolute");
  const {x, y} = play.getBoundingClientRect();
  expect(document.elementFromPoint(x + 12, y + 12)).toBe(play);
});

it("retains an opaque selection edge and readable controls with reduced transparency", async () => {
  const media = cdp();
  await media.send("Emulation.setEmulatedMedia", {features: [{name: "prefers-reduced-transparency", value: "reduce"}]});
  try {
    const {upload, play, frame} = scene();
    for (const control of [upload, play]) {
      const style = getComputedStyle(control);
      expect(style.backdropFilter).toBe("none");
      expect(getComputedStyle(control, "::after").backgroundImage).toBe("none");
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
