import {afterEach, expect, it, vi} from "vitest";
import {cdp, userEvent} from "vitest/browser";
import {cleanup, render} from "@testing-library/react";
import {axeViolations} from "../../../../test/a11y";
import {disableTouchEmulation, enableTouchEmulation} from "../../../../test/touch-emulation";
import {Switch} from "../switch";

afterEach(async () => {
  cleanup();
  await disableTouchEmulation();
});

// CDP positions include the test frame. Start at the thumb so its travel is measurable.
function pointer(track: HTMLElement, type: "mouse" | "touch" = "mouse") {
  const thumb = track.querySelector('[data-slot="switch-thumb"]')!;
  const rect = thumb.getBoundingClientRect();
  const frame = window.frameElement?.getBoundingClientRect();
  const x = rect.left + rect.width / 2 + (frame?.left ?? 0);
  const y = rect.top + rect.height / 2 + (frame?.top ?? 0);
  const session = cdp();
  function mouse(event: "mousePressed" | "mouseMoved" | "mouseReleased", dx: number, dy = 0) {
    return session.send("Input.dispatchMouseEvent", {
      type: event,
      x: x + dx,
      y: y + dy,
      button: "left",
      buttons: event === "mouseReleased" ? 0 : 1,
      clickCount: 1,
    });
  }
  return {
    offset: () => thumb.getBoundingClientRect().left - rect.left,
    async down() {
      if (type === "mouse") return mouse("mousePressed", 0);
      await enableTouchEmulation();
      await session.send("Input.dispatchTouchEvent", {type: "touchStart", touchPoints: [{x, y}]});
    },
    move(dx: number, dy = 0) {
      if (type === "mouse") return mouse("mouseMoved", dx, dy);
      return session.send("Input.dispatchTouchEvent", {type: "touchMove", touchPoints: [{x: x + dx, y: y + dy}]});
    },
    up(dx: number, dy = 0) {
      if (type === "mouse") return mouse("mouseReleased", dx, dy);
      return session.send("Input.dispatchTouchEvent", {type: "touchEnd", touchPoints: []});
    },
  };
}

it.each(["ltr", "rtl"])("follows the pointer, clamps outside and commits once on release in %s", async (dir) => {
  const change = vi.fn();
  const {getByRole, container} = render(
    <form className="p-24" dir={dir}>
      <Switch label="Notifications" name="notify" onCheckedChange={change} />
    </form>
  );
  const track = getByRole("switch");
  const drag = pointer(track);
  const direction = dir === "rtl" ? -1 : 1;
  await drag.down();
  try {
    await drag.move(6 * direction);
    expect(drag.offset() * direction).toBeGreaterThan(4);
    expect(drag.offset() * direction).toBeLessThan(8);
    expect(getComputedStyle(track).cursor).toBe("grabbing");
    await drag.move(60 * direction);
    expect(drag.offset() * direction).toBeCloseTo(16, 0);
    expect(track).not.toBeChecked();
    expect(change).not.toHaveBeenCalled();
  } finally {
    await drag.up(60 * direction);
  }
  expect(track).toBeChecked();
  expect(change).toHaveBeenCalledTimes(1);
  expect(new FormData(container.querySelector("form")!).get("notify")).toBe("on");
  expect(getComputedStyle(track).cursor).toBe("pointer");
  expect(await axeViolations(document.body)).toEqual([]);
  await userEvent.keyboard(" ");
  expect(track).not.toBeChecked();
});

it.each(["mouse", "touch"] as const)("returns to the starting side without a second click on %s", async (type) => {
  const change = vi.fn();
  const {getByRole} = render(
    <div className="p-24">
      <Switch aria-label="Alerts" defaultChecked onCheckedChange={change} />
    </div>
  );
  const track = getByRole("switch");
  const drag = pointer(track, type);
  await drag.down();
  try {
    await drag.move(-14);
    await expect.poll(drag.offset).toBeLessThan(-10);
    await drag.move(-4);
  } finally {
    await drag.up(-4);
  }
  expect(track).toBeChecked();
  expect(change).not.toHaveBeenCalled();
  await drag.down();
  await drag.move(-12);
  await drag.up(-12);
  await expect.poll(() => track.getAttribute("aria-checked")).toBe("false");
  expect(change).toHaveBeenCalledTimes(1);
});

it("cancels touch tracking and still accepts a tap", async () => {
  const change = vi.fn();
  const {getByRole} = render(
    <div className="p-24">
      <Switch label="Alerts" onCheckedChange={change} />
    </div>
  );
  const track = getByRole("switch");
  const drag = pointer(track, "touch");
  await drag.down();
  await drag.move(28);
  await cdp().send("Input.dispatchTouchEvent", {type: "touchCancel", touchPoints: []});
  await expect.poll(drag.offset).toBeCloseTo(0);
  expect(change).not.toHaveBeenCalled();
  await drag.down();
  await drag.up(0);
  await expect.poll(() => track.getAttribute("aria-checked")).toBe("true");
  expect(change).toHaveBeenCalledTimes(1);
});

it("lets a vertical swipe over the switch scroll the page", async () => {
  const {getByRole, getByTestId} = render(
    <div data-testid="scroll" className="h-64 overflow-auto">
      <div className="h-[800px] p-24">
        <Switch aria-label="Alerts" />
      </div>
    </div>
  );
  const track = getByRole("switch");
  const drag = pointer(track, "touch");
  await drag.down();
  await drag.move(1, -35);
  await drag.move(3, -75);
  await drag.up(3);
  await expect.poll(() => getByTestId("scroll").scrollTop).toBeGreaterThan(0);
  expect(track).not.toBeChecked();
});

it("does not activate when the mouse leaves vertically", async () => {
  const {getByRole} = render(
    <div className="p-24">
      <Switch aria-label="Alerts" />
    </div>
  );
  const track = getByRole("switch");
  const drag = pointer(track);
  await drag.down();
  await drag.move(1, 45);
  await drag.up(1, 45);
  expect(track).not.toBeChecked();
});

it("discards the preview when pointer capture is lost and accepts a small click movement", async () => {
  const {getByRole} = render(
    <div className="p-24">
      <Switch aria-label="Alerts" />
    </div>
  );
  const track = getByRole("switch");
  track.addEventListener("gotpointercapture", (event) => track.releasePointerCapture(event.pointerId), {once: true});
  const drag = pointer(track);
  await drag.down();
  await drag.move(12);
  await drag.move(14);
  await drag.up(14);
  expect(track).not.toBeChecked();
  await expect.poll(drag.offset).toBeCloseTo(0);
  await drag.down();
  await drag.move(2);
  await drag.up(2);
  expect(track).toBeChecked();
});

it.each(["disabled", "readOnly"] as const)("keeps a %s thumb fixed", async (state) => {
  const {getByRole} = render(
    <div className="p-24">
      <Switch aria-label="Alerts" disabled={state === "disabled"} readOnly={state === "readOnly"} />
    </div>
  );
  const track = getByRole("switch");
  const drag = pointer(track);
  await drag.down();
  try {
    await drag.move(13);
    expect(Math.abs(drag.offset())).toBeLessThan(1);
  } finally {
    await drag.up(13);
  }
  expect(track).not.toBeChecked();
});

it("respects controlled values and forwards consumer events once", async () => {
  const change = vi.fn();
  const onClick = vi.fn();
  const onClickCapture = vi.fn();
  const onPointerUp = vi.fn();
  const {getByRole} = render(
    <div className="p-24">
      <Switch
        aria-label="Alerts"
        checked={false}
        onCheckedChange={change}
        onClick={onClick}
        onClickCapture={onClickCapture}
        onPointerUp={onPointerUp}
      />
    </div>
  );
  const track = getByRole("switch");
  const drag = pointer(track);
  await drag.down();
  await drag.move(12);
  await drag.up(12);
  expect(change).toHaveBeenCalledExactlyOnceWith(true, expect.anything());
  expect(onPointerUp).toHaveBeenCalledTimes(1);
  expect(onClick).toHaveBeenCalledTimes(1);
  expect(onClickCapture).toHaveBeenCalledTimes(1);
  expect(track).not.toBeChecked();
  await expect.poll(drag.offset).toBeCloseTo(0);
});
