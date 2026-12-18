import type {PointerEvent, RefObject} from "react";
import {act, fireEvent, render, renderHook, screen} from "@testing-library/react";
import {afterEach, describe, expect, it, vi} from "vitest";
import {Tabs, TabsList, TabsTrigger} from "../index";
import {useHorizontalDragScroll} from "../use-horizontal-drag-scroll";

function renderOverflowingTabs({rtl = false, scrollable = true}: {rtl?: boolean; scrollable?: boolean} = {}) {
  render(
    <Tabs defaultValue="account">
      <TabsList scrollable={scrollable} style={rtl ? {direction: "rtl"} : undefined}>
        <TabsTrigger value="account" data-testid="tab-account">
          Account
        </TabsTrigger>
        <TabsTrigger value="password" data-testid="tab-password">
          Password
        </TabsTrigger>
      </TabsList>
    </Tabs>
  );
  const row = screen.getByRole("tablist");
  setScrollMetrics(row, {scrollWidth: 400, clientWidth: 200, scrollLeft: rtl ? -100 : 100});
  row.setPointerCapture = vi.fn();
  row.releasePointerCapture = vi.fn();
  row.hasPointerCapture = vi.fn().mockReturnValue(true);
  act(() => fireEvent.scroll(row));
  return row;
}

function setScrollMetrics(row: Element, metrics: {scrollWidth: number; clientWidth: number; scrollLeft: number}) {
  Object.defineProperties(row, {
    scrollWidth: {value: metrics.scrollWidth, configurable: true},
    clientWidth: {value: metrics.clientWidth, configurable: true},
    scrollLeft: {value: metrics.scrollLeft, writable: true, configurable: true},
  });
}

function pointer(row: Element, type: "Down" | "Move" | "Up" | "Cancel", clientX = 100, init: MouseEventInit & {pointerId?: number} = {}) {
  return fireEvent[`pointer${type}`](row, {
    pointerType: "mouse",
    button: 0,
    pointerId: 1,
    clientX,
    ...init,
  });
}

describe("Tabs drag scrolling", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("drags an overflowing row with the mouse and releases its pointer capture", () => {
    const row = renderOverflowingTabs();

    pointer(row, "Down", 100);
    expect(pointer(row, "Move", 50)).toBe(false);
    expect(row.scrollLeft).toBe(150);
    pointer(row, "Move", 40);
    expect(row.scrollLeft).toBe(160);
    expect(row.setPointerCapture).toHaveBeenCalledTimes(1);
    expect(row.setPointerCapture).toHaveBeenCalledWith(1);

    pointer(row, "Up");
    expect(row.releasePointerCapture).toHaveBeenCalledWith(1);
  });

  it("drags in the physical direction inside RTL's negative scroll range", () => {
    const row = renderOverflowingTabs({rtl: true});

    pointer(row, "Down", 100);
    pointer(row, "Move", 150);

    expect(row.scrollLeft).toBe(-150);
  });

  it("treats movement inside the three-pixel click tolerance as a click", () => {
    const row = renderOverflowingTabs();

    pointer(row, "Down", 100);
    pointer(row, "Move", 98);
    pointer(row, "Up", 98);
    fireEvent.click(screen.getByTestId("tab-password"));

    expect(row.scrollLeft).toBe(100);
    expect(row.setPointerCapture).not.toHaveBeenCalled();
    expect(screen.getByTestId("tab-password")).toHaveAttribute("data-active");
  });

  it.each([
    {x: 97, scrollLeft: 100, captures: 0},
    {x: 96, scrollLeft: 104, captures: 1},
  ])("starts dragging only beyond three pixels", ({x, scrollLeft, captures}) => {
    const row = renderOverflowingTabs();

    pointer(row, "Down", 100);
    pointer(row, "Move", x);

    expect(row.scrollLeft).toBe(scrollLeft);
    expect(row.setPointerCapture).toHaveBeenCalledTimes(captures);
  });

  it("suppresses the click that ends a drag", () => {
    const row = renderOverflowingTabs();

    pointer(row, "Down", 100);
    pointer(row, "Move", 50);
    pointer(row, "Up", 50);
    expect(fireEvent.click(screen.getByTestId("tab-password"))).toBe(false);

    expect(screen.getByTestId("tab-password")).not.toHaveAttribute("data-active");
    expect(screen.getByTestId("tab-account")).toHaveAttribute("data-active");
  });

  it("accepts a later click after drag suppression resets", () => {
    vi.useFakeTimers();
    const row = renderOverflowingTabs();

    pointer(row, "Down", 100);
    pointer(row, "Move", 50);
    pointer(row, "Up", 50);
    vi.runAllTimers();
    fireEvent.click(screen.getByTestId("tab-password"));

    expect(screen.getByTestId("tab-password")).toHaveAttribute("data-active");
  });

  it("does not let a clickless release cancel suppression during a later drag", () => {
    vi.useFakeTimers();
    const row = renderOverflowingTabs();

    pointer(row, "Down", 100);
    pointer(row, "Up", 100);
    pointer(row, "Down", 100);
    pointer(row, "Move", 50);
    act(() => vi.advanceTimersByTime(0));
    pointer(row, "Up", 50);

    expect(fireEvent.click(screen.getByTestId("tab-password"))).toBe(false);
    expect(screen.getByTestId("tab-password")).not.toHaveAttribute("data-active");
  });

  it("accepts the click after a suppressed drag click", () => {
    const row = renderOverflowingTabs();

    pointer(row, "Down", 100);
    pointer(row, "Move", 50);
    pointer(row, "Up", 50);
    fireEvent.click(screen.getByTestId("tab-password"));
    fireEvent.click(screen.getByTestId("tab-password"));

    expect(screen.getByTestId("tab-password")).toHaveAttribute("data-active");
  });

  it("ignores stray pointer events without an active drag", () => {
    const ref: RefObject<HTMLElement | null> = {current: document.createElement("div")};
    const {result} = renderHook(() => useHorizontalDragScroll(ref, true));
    // React only passes a plain event object at runtime; the hook reads these fields.
    const event = {pointerId: 1, clientX: 50, preventDefault: vi.fn()} as unknown as PointerEvent<HTMLElement>;

    expect(() => result.current.onPointerMoveCapture(event)).not.toThrow();
    expect(() => result.current.onPointerUpCapture(event)).not.toThrow();
  });

  it("ignores release events from other pointers", () => {
    const row = renderOverflowingTabs();

    pointer(row, "Down", 100, {pointerId: 1});
    pointer(row, "Move", 50, {pointerId: 1});
    pointer(row, "Up", 50, {pointerId: 2});
    expect(row.releasePointerCapture).not.toHaveBeenCalled();

    pointer(row, "Move", 40, {pointerId: 1});
    expect(row.scrollLeft).toBe(160);
  });

  it("does not release capture the browser no longer holds", () => {
    const row = renderOverflowingTabs();
    vi.mocked(row.hasPointerCapture).mockReturnValue(false);

    pointer(row, "Down", 100);
    pointer(row, "Move", 50);
    pointer(row, "Up", 50);

    expect(row.releasePointerCapture).not.toHaveBeenCalled();
  });

  it.each([
    {name: "touch", init: {pointerType: "touch"}},
    {name: "a secondary button", init: {button: 2}},
  ])("ignores $name", ({init}) => {
    const row = renderOverflowingTabs();

    pointer(row, "Down", 100, init);
    pointer(row, "Move", 50, init);

    expect(row.scrollLeft).toBe(100);
    expect(row.setPointerCapture).not.toHaveBeenCalled();
  });

  it("ignores pointer movement without an active drag", () => {
    const row = renderOverflowingTabs();

    pointer(row, "Move", 50);

    expect(row.scrollLeft).toBe(100);
    expect(row.setPointerCapture).not.toHaveBeenCalled();
  });

  it("ignores pointer release without an active drag", () => {
    const row = renderOverflowingTabs();

    pointer(row, "Up", 50);

    expect(row.releasePointerCapture).not.toHaveBeenCalled();
  });

  it("tracks only the pointer that started the drag", () => {
    const row = renderOverflowingTabs();

    pointer(row, "Down", 100, {pointerId: 1});
    pointer(row, "Move", 50, {pointerId: 2});
    expect(row.scrollLeft).toBe(100);

    pointer(row, "Move", 50, {pointerId: 1});
    expect(row.scrollLeft).toBe(150);
  });

  it("does not arm a drag before the row starts overflowing", () => {
    const row = renderOverflowingTabs();
    setScrollMetrics(row, {scrollWidth: 200, clientWidth: 200, scrollLeft: 0});
    act(() => fireEvent.scroll(row));

    pointer(row, "Down", 100);
    setScrollMetrics(row, {scrollWidth: 400, clientWidth: 200, scrollLeft: 0});
    act(() => fireEvent.scroll(row));
    pointer(row, "Move", 50);

    expect(row.scrollLeft).toBe(0);
    expect(row.setPointerCapture).not.toHaveBeenCalled();
  });

  it("stops dragging when the row no longer overflows", () => {
    const row = renderOverflowingTabs();
    setScrollMetrics(row, {scrollWidth: 400, clientWidth: 200, scrollLeft: 0});
    act(() => fireEvent.scroll(row));

    pointer(row, "Down", 100);
    setScrollMetrics(row, {scrollWidth: 200, clientWidth: 200, scrollLeft: 0});
    act(() => fireEvent.scroll(row));
    pointer(row, "Move", 50);

    expect(row.scrollLeft).toBe(0);
    expect(row.setPointerCapture).not.toHaveBeenCalled();
  });

  it("does not drag when scrolling is disabled", () => {
    const row = renderOverflowingTabs({scrollable: false});

    pointer(row, "Down", 100);
    pointer(row, "Move", 50);

    expect(row.scrollLeft).toBe(100);
    expect(row.setPointerCapture).not.toHaveBeenCalled();
  });
});
