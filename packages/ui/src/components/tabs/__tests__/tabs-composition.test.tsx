import {createRef} from "react";
import {act, fireEvent, render, screen} from "@testing-library/react";
import {expect, it, vi} from "vitest";
import {Tabs, TabsList, TabsTrigger, TabsContent} from "../index";
import type {TabsSize, TabsVariant} from "../context";

function renderOverflowingTabs({variant, size, scrollLeft = 0}: {variant?: TabsVariant; size?: TabsSize; scrollLeft?: number} = {}) {
  render(
    <Tabs defaultValue="a" variant={variant} size={size}>
      <TabsList>
        <TabsTrigger value="a">Alpha</TabsTrigger>
      </TabsList>
    </Tabs>
  );
  const list = screen.getByRole("tablist");
  Object.defineProperties(list, {
    scrollWidth: {value: 400, configurable: true},
    clientWidth: {value: 100, configurable: true},
    scrollLeft: {value: scrollLeft, writable: true, configurable: true},
  });
  act(() => fireEvent.scroll(list));
  return {
    start: document.querySelector<HTMLElement>("[data-slot='tabs-overflow-control'][data-side='start']")!,
    end: document.querySelector<HTMLElement>("[data-slot='tabs-overflow-control'][data-side='end']")!,
  };
}

it("forwards each DOM ref while retaining the measured list", () => {
  const root = createRef<HTMLDivElement>();
  const list = createRef<HTMLDivElement>();
  const trigger = createRef<HTMLButtonElement>();
  const panel = createRef<HTMLDivElement>();
  render(
    <Tabs ref={root} defaultValue="a">
      <TabsList ref={list}>
        <TabsTrigger ref={trigger} value="a">
          Alpha
        </TabsTrigger>
      </TabsList>
      <TabsContent ref={panel} value="a">
        Content
      </TabsContent>
    </Tabs>
  );
  expect(root.current).toHaveAttribute("data-slot", "tabs");
  expect(list.current).toBe(screen.getByRole("tablist"));
  expect(trigger.current).toBe(screen.getByRole("tab"));
  expect(panel.current).toBe(screen.getByRole("tabpanel"));
});

it("detects logical RTL bounds and uses reduced-motion scroll requests", () => {
  vi.stubGlobal("matchMedia", vi.fn().mockReturnValue({matches: true}));
  render(
    <Tabs defaultValue="a" dir="rtl">
      <TabsList style={{direction: "rtl"}}>
        <TabsTrigger value="a">Alpha</TabsTrigger>
      </TabsList>
    </Tabs>
  );
  const list = screen.getByRole("tablist");
  Object.defineProperties(list, {
    scrollWidth: {value: 400, configurable: true},
    clientWidth: {value: 100, configurable: true},
    scrollLeft: {value: -100, writable: true, configurable: true},
  });
  const scroll = vi.fn();
  list.scrollBy = scroll;
  act(() => fireEvent.scroll(list));
  expect(list).toHaveAttribute("data-overflow-start");
  expect(list).toHaveAttribute("data-overflow-end");
  const startControl = document.querySelector<HTMLElement>("[data-slot='tabs-overflow-control'][data-side='start']")!;
  startControl.click();
  expect(scroll).toHaveBeenCalledWith({left: 80, behavior: "instant"});
});

it("keeps the overflow scroll buttons out of the accessibility tree and the tab order, even while they show", () => {
  render(
    <Tabs defaultValue="a">
      <TabsList>
        <TabsTrigger value="a">Alpha</TabsTrigger>
      </TabsList>
    </Tabs>
  );
  const list = screen.getByRole("tablist");
  Object.defineProperties(list, {
    scrollWidth: {value: 400, configurable: true},
    clientWidth: {value: 100, configurable: true},
    scrollLeft: {value: 50, writable: true, configurable: true},
  });
  act(() => fireEvent.scroll(list));
  expect(list).toHaveAttribute("data-overflow-end");
  const controls = document.querySelectorAll("[data-slot='tabs-overflow-control']");
  expect(
    [...controls].map((control) => [
      control.getAttribute("aria-hidden"),
      control.getAttribute("tabindex"),
      control.hasAttribute("aria-label"),
    ])
  ).toEqual([
    ["true", "-1", false],
    ["true", "-1", false],
  ]);
});

it("positions overflow controls at their logical edges and disables the unavailable edge", () => {
  const {start, end} = renderOverflowingTabs({scrollLeft: 0});

  expect(start.className).toContain("start-0");
  expect(start.className).toContain("justify-start");
  expect(start.className).toContain("pointer-events-none");
  expect(start.className).toContain("opacity-0");
  expect(start.querySelector("span")?.className).toContain("ms-1");
  expect(end.className).toContain("end-0");
  expect(end.className).toContain("justify-end");
  expect(end.className).toContain("pointer-events-auto");
  expect(end.className).toContain("transition-opacity");
  expect(end.querySelector("span")?.className).toContain("me-1");
  expect(end.querySelector("span")?.className).toContain("rounded-sm");
  expect(end.querySelector("svg")?.className).toContain("size-3.5");
});

it.each([
  {variant: "segmented" as const, size: "base" as const, width: "w-9", iconBox: "size-6", tone: "from-rixl-surface-muted"},
  {variant: "segmented" as const, size: "sm" as const, width: "w-7", iconBox: "size-5", tone: "from-rixl-surface-muted"},
  {variant: "underline" as const, size: "base" as const, width: "w-8", iconBox: "size-6", tone: "from-rixl-bg"},
])("sizes the $variant $size overflow control for its tab row", ({variant, size, width, iconBox, tone}) => {
  const {end} = renderOverflowingTabs({variant, size});

  expect(end.className).toContain(width);
  expect(end.className).toContain(tone);
  expect(end.querySelector("span")?.className).toContain(iconBox);
});
