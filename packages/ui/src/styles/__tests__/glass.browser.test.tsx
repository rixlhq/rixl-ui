import {afterEach, expect, it} from "vitest";
import {cdp, userEvent} from "vitest/browser";
import {cleanup, render} from "@testing-library/react";
import {axeViolations} from "../../../test/a11y";
import {contrastRatio, paintedBackground} from "../../../test/contrast";
import {Button} from "../../components/button";
import {CopyBlock} from "../../components/copy-block";
import {InputArea} from "../../components/input";
import {SidebarMenuButton, SidebarProvider} from "../../components/sidebar";

afterEach(cleanup);

// Only the linear fill sits behind the text. The radial highlights are clipped to the border.
function fillColors(background: string) {
  const fill = background.slice(background.indexOf("linear-gradient"));
  return fill.match(/(?:rgba?|oklch|color)\([^)]+\)/g) ?? [];
}

function scene() {
  const {getByText, getByTestId} = render(
    <div className="dark">
      <div className="light">
        <Button variant="secondary">Upload</Button>
        <div data-testid="frame" className="rixl-clear h-24 rounded-xl">
          <Button variant="secondary" className="rixl-glass absolute bottom-2 start-2">
            Play
          </Button>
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
  ["dark", "black"],
  ["light", "white"],
])("keeps all %s glass gradient stops legible over %s footage", (theme, backdrop) => {
  const {getByText, getByTestId} = render(
    <div className={theme} style={{backgroundColor: backdrop}}>
      <Button>Play</Button>
      <Button variant="secondary">Cancel</Button>
      <Button variant="destructive">Delete</Button>
      <Button variant="secondary-destructive">Remove</Button>
      <span data-testid="stop" />
    </div>
  );
  const primary = getByText("Play");
  const secondary = getByText("Cancel");
  const destructive = getByText("Delete");
  expect(getComputedStyle(destructive).color).toBe("oklch(1 0 0)");
  expect(getComputedStyle(primary).color).not.toBe(getComputedStyle(secondary).color);
  const stop = getByTestId("stop");
  for (const button of [primary, secondary, destructive, getByText("Remove")]) {
    const colors = fillColors(getComputedStyle(button).backgroundImage);
    expect(colors.length).toBeGreaterThanOrEqual(2);
    for (const color of colors) {
      stop.style.backgroundColor = color;
      expect(contrastRatio(button, stop, button.parentElement!)).toBeGreaterThanOrEqual(4.5);
    }
  }
});

it.each(["light", "dark"])("keeps glass focus, square corners and pressed feedback in %s", async (theme) => {
  const {getByRole} = render(
    <div className={theme}>
      <Button variant="secondary" shape="square" title="Save" icon={<svg aria-hidden="true" />} />
      <Button>Continue</Button>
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
  expect(edge.backgroundImage).toContain("radial-gradient");
  expect(edge.maskComposite).toContain("exclude");
  expect(edge.backdropFilter).toBe("none");
  expect(edge.pointerEvents).toBe("none");
  expect(style.boxShadow).toContain("inset");
  expect(style.borderRadius).toBe("10px");
  expect(getComputedStyle(getByRole("button", {name: "Disabled"})).opacity).toBe("0.5");
  await userEvent.tab();
  expect(button).toHaveFocus();
  expect(style.outlineStyle).toBe("solid");
  const gradient = style.backgroundImage;
  const resting = style.backgroundColor;
  await userEvent.keyboard("[Space>]");
  try {
    await expect.poll(() => style.backgroundColor).not.toBe(resting);
    expect(style.backgroundImage).toBe(gradient);
    expect(style.backgroundColor).not.toMatch(/^rgb\(/);
  } finally {
    await userEvent.keyboard("[/Space]");
  }
  await userEvent.tab();
  const primary = getByRole("button", {name: "Continue"});
  expect(primary).toHaveFocus();
  expect(getComputedStyle(primary).outlineStyle).toBe("solid");
});

it.each(["light", "dark"])("preserves glass and contrast through hover and press in %s", async (theme) => {
  const {getAllByRole, getByTestId} = render(
    <div className={theme} style={{backgroundColor: theme === "light" ? "black" : "white"}}>
      <Button>Play</Button>
      <Button variant="secondary">Save</Button>
      <Button variant="destructive">Delete</Button>
      <Button variant="secondary-destructive">Remove</Button>
      <Button glass variant="outline">
        Edit
      </Button>
      <Button glass variant="ghost">
        More
      </Button>
      <span data-testid="base" />
      <span data-testid="stop" />
    </div>
  );
  const base = getByTestId("base");
  const stop = getByTestId("stop");
  for (const button of getAllByRole("button")) {
    const style = getComputedStyle(button);
    const gradient = style.backgroundImage;
    const blur = style.backdropFilter;
    const resting = style.backgroundColor;
    expect(gradient).toContain("linear-gradient");
    expect(blur).toContain("blur");
    async function checkGlass() {
      await Promise.all(button.getAnimations().map((animation) => animation.finished));
      expect(style.backgroundImage).toBe(gradient);
      expect(style.backdropFilter).toBe(blur);
      const backdrop = button.parentElement!;
      const tinted = paintedBackground(button, backdrop);
      base.style.backgroundColor = theme === "light" ? "white" : "black";
      expect(paintedBackground(button, base)).not.toEqual(tinted);
      base.style.backgroundColor = "rgb(" + tinted.join(",") + ")";
      for (const color of fillColors(gradient)) {
        stop.style.backgroundColor = color;
        expect(contrastRatio(button, stop, base)).toBeGreaterThanOrEqual(4.5);
      }
    }
    await userEvent.hover(button);
    await checkGlass();
    const hover = style.backgroundColor;
    expect(hover).not.toBe(resting);
    button.focus();
    await userEvent.keyboard("[Space>]");
    try {
      await checkGlass();
      expect(style.backgroundColor).not.toBe(hover);
    } finally {
      await userEvent.keyboard("[/Space]");
    }
  }
});

it("lets consumer utilities replace the automatic glass fill, ink and shadow", async () => {
  const custom = "bg-rixl-primary text-rixl-primary-fg shadow-md";
  const {getByText, getByRole} = render(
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
    const style = getComputedStyle(getByRole("button", {name}));
    await expect.poll(() => style.backgroundColor).toBe(expected.backgroundColor);
    expect(style.backgroundImage).toBe("none");
    expect(style.color).toBe(expected.color);
    expect(style.boxShadow).toBe(expected.boxShadow);
  }
});

it.each([0.9, 1, 1.25])("keeps the rim on the painted border at %s zoom", (zoom) => {
  const {getByTestId} = render(
    <>
      <CopyBlock text="One" data-testid="row" style={{zoom}} />
      <CopyBlock text="Two" data-testid="plain" className="border-0" />
      <InputArea aria-label="Notes" data-testid="field" style={{zoom}} />
      <Button variant="outline" glass data-testid="button" style={{zoom}}>
        Edit
      </Button>
    </>
  );
  for (const id of ["row", "field", "button"]) {
    const control = getByTestId(id);
    expect(getComputedStyle(control).backgroundClip).toBe("border-area, border-area, border-box");
    expect(getComputedStyle(control, "::after").backgroundImage).toBe("none");
  }
  expect(getComputedStyle(getByTestId("plain"), "::after").backgroundImage).toContain("radial-gradient");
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

it.each([
  ["prefers-reduced-transparency", "reduce"],
  ["forced-colors", "active"],
])("retains an opaque selection edge and readable controls with %s", async (name, value) => {
  const media = cdp();
  await media.send("Emulation.setEmulatedMedia", {features: [{name, value}]});
  try {
    const {upload, play, frame} = scene();
    const {getByRole} = render(<InputArea aria-label="Notes" />);
    const field = getByRole("textbox");
    expect(getComputedStyle(field).borderTopColor).not.toBe("rgba(0, 0, 0, 0)");
    for (const control of [upload, play, field]) {
      await userEvent.hover(control);
      const style = getComputedStyle(control);
      expect(style.backdropFilter).toBe("none");
      const rim = getComputedStyle(control, "::after");
      expect(rim.backgroundImage).toBe("none");
      expect(rim.backdropFilter).toBe("none");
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
