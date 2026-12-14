import {afterEach, expect, it, vi} from "vitest";
import {cdp, userEvent} from "vitest/browser";
import {cleanup, render} from "@testing-library/react";
import {Badge} from "../../components/badge";
import {Button} from "../../components/button";
import {Tabs, TabsList, TabsTrigger} from "../../components/tabs";

afterEach(cleanup);

function scene() {
  const click = vi.fn();
  const {getByRole, getByTestId, getByText} = render(
    <div className="p-8">
      <div data-testid="frame" className="rixl-clear h-32 w-64" data-rim="glow">
        <span className="rixl-glass" data-testid="nested" />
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
  return {
    frame: getByTestId("frame"),
    nested: getByTestId("nested"),
    play: getByText("Play"),
    clips: getByRole("tab", {name: "Clips"}),
    click,
  };
}

it.each(["light", "dark"])("rotates the static %s rim and keeps nested controls independent", async (theme) => {
  const {frame, nested, play, click, clips} = scene();
  frame.classList.add(theme);
  await userEvent.hover(clips);
  const rim = getComputedStyle(frame, "::after");
  expect(getComputedStyle(frame).animationName).toBe("none");
  const idle = getComputedStyle(nested, "::after").backgroundImage;
  expect(idle).toContain("linear-gradient");
  expect(rim.backgroundImage).toBe(idle);
  const mask = rim.maskImage;
  await userEvent.hover(frame, {position: {x: 240, y: 64}});
  await expect.poll(() => rim.backgroundImage).not.toBe(idle);
  expect(getComputedStyle(frame).animationDuration).toBe("1.4s, 1.4s");
  await expect.poll(() => getComputedStyle(frame).animationPlayState).toBe("paused, paused");
  const right = rim.backgroundImage;
  expect(right.slice(right.indexOf("rgb"))).toBe(idle.slice(idle.indexOf("rgb")));
  expect(rim.maskImage).toBe(mask);
  expect(rim.paddingTop).toBe("1px");
  expect(rim.boxShadow).toBe("none");
  expect(getComputedStyle(nested, "::after").backgroundImage).toBe(idle);
  await userEvent.hover(frame, {position: {x: 10, y: 20}});
  await expect.poll(() => rim.backgroundImage).not.toBe(right);
  await userEvent.click(play);
  expect(click).toHaveBeenCalledTimes(1);
  await userEvent.hover(clips);
  await expect.poll(() => rim.backgroundImage).toBe(idle);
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
  } finally {
    await media.send("Emulation.setEmulatedMedia", {features: []});
  }
});
