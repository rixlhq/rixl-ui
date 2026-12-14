import {afterEach, expect, it, vi} from "vitest";
import {cdp, userEvent} from "vitest/browser";
import {cleanup, render} from "@testing-library/react";
import {Badge} from "../../components/badge";
import {Button} from "../../components/button";
import {Input, InputArea} from "../../components/input";
import {InputOTP, InputOTPGroup, InputOTPSlot} from "../../components/input-otp";
import {CopyBlock} from "../../components/copy-block";
import {Tabs, TabsList, TabsTrigger} from "../../components/tabs";

afterEach(cleanup);

function hoverScene() {
  const {getByRole, getByText} = render(
    <div data-rim="hover">
      <div className="rixl-clear">
        <Input aria-label="Title" />
      </div>
      <Input aria-label="Invalid" aria-invalid="true" />
      <InputArea aria-label="Notes" />
      <CopyBlock text="Example" />
      <Button glass rim="static">
        Static
      </Button>
      <Button glass rim="glow">
        Glow
      </Button>
      <Button glass data-opaque="">
        Solid
      </Button>
    </div>
  );
  return {
    title: getByRole("textbox", {name: "Title"}),
    invalid: getByRole("textbox", {name: "Invalid"}),
    notes: getByRole("textbox", {name: "Notes"}),
    row: getByText("Example").closest('[data-slot="copy-block"]')!,
    glow: getByText("Glow"),
    excluded: [getByText("Static"), getByText("Solid")],
  };
}

it("sweeps just the hovered glass control and preserves explicit rim modes", async () => {
  const {title, invalid, notes, row, glow, excluded} = hoverScene();
  const rowRim = getComputedStyle(row, "::after");
  await userEvent.hover(title);
  expect(getComputedStyle(title).animationName).toBe("rixl-sweep");
  expect(getComputedStyle(title.closest(".rixl-clear")!, "::after").animationName).toBe("none");
  expect(getComputedStyle(notes).animationName).toBe("none");
  expect(rowRim.animationName).toBe("none");
  await userEvent.fill(title, "Media");
  expect(title).toHaveValue("Media");
  await userEvent.hover(notes);
  expect(getComputedStyle(notes).animationName).toBe("rixl-sweep");
  expect(getComputedStyle(title).animationName).toBe("none");
  await userEvent.hover(invalid);
  expect(getComputedStyle(invalid).animationName).toBe("none");
  expect(getComputedStyle(invalid).backgroundImage).not.toContain("conic-gradient");
  await userEvent.hover(row);
  expect(rowRim.animationName).toBe("rixl-sweep");
  expect(rowRim.backgroundImage).toContain("conic-gradient");
  await expect.poll(() => rowRim.getPropertyValue("--rixl-sweep")).toBe("112deg");
  await userEvent.hover(glow);
  expect(getComputedStyle(glow).animationName).toContain("rixl-reverse");
  expect(rowRim.animationName).toBe("none");
  for (const button of excluded) {
    await userEvent.hover(button);
    expect(getComputedStyle(button, "::after").animationName).toBe("none");
  }
});

it("sweeps the code slots when their shared input receives the pointer", async () => {
  const {getByLabelText, getByText} = render(
    <div data-rim="hover">
      <InputOTP maxLength={2} aria-label="Code" defaultValue="12">
        <InputOTPGroup>
          <InputOTPSlot index={0} />
          <InputOTPSlot index={1} />
        </InputOTPGroup>
      </InputOTP>
    </div>
  );
  const code = getByLabelText("Code");
  await userEvent.hover(code);
  const rim = getComputedStyle(getByText("1"), "::after");
  expect(rim.animationName).toBe("rixl-sweep");
  code.setAttribute("aria-invalid", "true");
  expect(rim.animationName).toBe("none");
});

function scene() {
  const click = vi.fn();
  const {getByRole, getByTestId, getByText} = render(
    <div className="p-8">
      <div data-testid="frame" className="rixl-clear h-32 w-64" data-rim="glow">
        <Button className="rixl-glass absolute start-3 bottom-3" data-rim="sweep" onClick={click}>
          Play
        </Button>
        <span className="rixl-cw" aria-hidden="true" />
        <span className="rixl-ccw" aria-hidden="true" />
      </div>
      <Tabs defaultValue="photos">
        <TabsList aria-label="Media" data-rim="sweep">
          <TabsTrigger value="photos">Photos</TabsTrigger>
          <TabsTrigger value="clips">Clips</TabsTrigger>
        </TabsList>
      </Tabs>
    </div>
  );
  return {frame: getByTestId("frame"), play: getByText("Play"), clips: getByRole("tab", {name: "Clips"}), click};
}

it("steers Glow from either edge and keeps the nested action clickable", async () => {
  const {frame, play, click, clips} = scene();
  await userEvent.hover(clips);
  const rim = getComputedStyle(frame, "::after");
  expect(getComputedStyle(frame).animationName).toBe("none");
  // The pointer can start over the frame. Wait for its exit transition before sampling the vertical rim.
  await Promise.all(frame.getAnimations({subtree: true}).map((animation) => animation.finished));
  const idle = rim.maskPosition;
  await userEvent.hover(frame, {position: {x: 240, y: 64}});
  await expect.poll(() => rim.maskPosition).not.toBe(idle);
  await expect.poll(() => getComputedStyle(frame).animationPlayState).toBe("paused, paused");
  const right = rim.maskPosition;
  await userEvent.hover(frame, {position: {x: 10, y: 20}});
  await expect.poll(() => rim.maskPosition).not.toBe(right);
  await userEvent.click(play);
  expect(click).toHaveBeenCalledTimes(1);
  await userEvent.hover(clips);
  await expect.poll(() => rim.maskPosition).toBe(idle);
});

it("sweeps the rim once through a press and preserves the active tab's hit area", async () => {
  const {play, click, clips} = scene();
  const rim = getComputedStyle(play, "::after");
  await userEvent.hover(play);
  await expect.poll(() => rim.getPropertyValue("--rixl-sweep")).toBe("112deg");
  await userEvent.click(play);
  expect(click).toHaveBeenCalledTimes(1);
  expect(rim.getPropertyValue("--rixl-sweep")).toBe("112deg");
  await userEvent.click(clips);
  expect(clips.getAttribute("aria-selected")).toBe("true");
  const indicator = document.querySelector("[data-slot=tabs-indicator]")!;
  await expect.poll(() => getComputedStyle(indicator, "::after").getPropertyValue("--rixl-sweep")).toBe("112deg");
  expect(rim.getPropertyValue("--rixl-sweep")).toBe("0deg");
});

it("steers the active tab and a linked badge with automatic regions", async () => {
  const {getByRole} = render(
    <>
      <Badge render={<a href="#clip" />} rim="glow">
        Clip
      </Badge>
      <Tabs defaultValue="recent" rim="glow">
        <TabsList aria-label="Library">
          <TabsTrigger value="recent">Recent</TabsTrigger>
          <TabsTrigger value="saved">Saved</TabsTrigger>
        </TabsList>
      </Tabs>
    </>
  );
  const link = getByRole("link");
  await userEvent.hover(link);
  expect(getComputedStyle(link).animationName).toContain("rixl-forward");
  await userEvent.tab();
  expect(link).toHaveFocus();
  const saved = getByRole("tab", {name: "Saved"});
  await userEvent.click(saved);
  expect(saved.getAttribute("aria-selected")).toBe("true");
  expect(getComputedStyle(getByRole("tablist")).animationName).toContain("rixl-forward");
  await userEvent.keyboard("{ArrowLeft}");
  await expect.poll(() => getByRole("tab", {name: "Recent"})).toHaveFocus();
});

it("keeps opaque controls, frames and tab indicators still and solid", async () => {
  const {frame, play, clips} = scene();
  for (const element of [frame, play, clips.closest('[role="tablist"]')!]) element.setAttribute("data-opaque", "");
  await userEvent.hover(frame, {position: {x: 240, y: 64}});
  expect(getComputedStyle(frame).animationName).toBe("none");
  expect(getComputedStyle(frame, "::before").backdropFilter).toBe("none");
  await userEvent.click(clips);
  for (const element of [play, document.querySelector("[data-slot=tabs-indicator]")!]) {
    expect(getComputedStyle(element).backdropFilter).toBe("none");
    expect(getComputedStyle(element, "::after").transitionDuration).toBe("0s");
  }
});

it.each([
  ["prefers-reduced-motion", "reduce"],
  ["prefers-reduced-transparency", "reduce"],
  ["forced-colors", "active"],
])("keeps glass still with %s", async (name, value) => {
  const media = cdp();
  await media.send("Emulation.setEmulatedMedia", {features: [{name, value}]});
  try {
    const {frame, play} = scene();
    await userEvent.hover(frame, {position: {x: 240, y: 64}});
    expect(getComputedStyle(frame).animationName).toBe("none");
    await userEvent.hover(play);
    expect(getComputedStyle(play, "::after").transitionDuration).toBe("0s");
    if (name !== "prefers-reduced-motion") expect(getComputedStyle(play).backdropFilter).toBe("none");
    const {title, row} = hoverScene();
    await userEvent.hover(title);
    expect(getComputedStyle(title).animationName).toBe("none");
    await userEvent.hover(row);
    expect(getComputedStyle(row, "::after").animationName).toBe("none");
  } finally {
    await media.send("Emulation.setEmulatedMedia", {features: []});
  }
});
