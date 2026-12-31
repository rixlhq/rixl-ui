import {describe, it, expect, afterEach} from "vitest";
import {page, userEvent} from "vitest/browser";
import {render, cleanup, fireEvent} from "@testing-library/react";
import {axeViolations} from "../../../../test/a11y";
import {Tabs, TabsList, TabsTrigger, TabsContent} from "../index";

function TestTabs() {
  return (
    <div className="p-8">
      <Tabs defaultValue="overview" data-testid="tabs-root">
        <TabsList data-testid="tabs-list">
          <TabsTrigger value="overview" data-testid="tab-overview">
            Overview
          </TabsTrigger>
          <TabsTrigger value="metrics" data-testid="tab-metrics">
            Metrics
          </TabsTrigger>
          <TabsTrigger value="settings" data-testid="tab-settings">
            Settings
          </TabsTrigger>
        </TabsList>
        <TabsContent value="overview" data-testid="panel-overview">
          Overview content
        </TabsContent>
        <TabsContent value="metrics" data-testid="panel-metrics">
          Metrics content
        </TabsContent>
        <TabsContent value="settings" data-testid="panel-settings">
          Settings content
        </TabsContent>
      </Tabs>
    </div>
  );
}

describe("Tabs Browser Mode", () => {
  afterEach(() => {
    cleanup();
  });

  it("measures the active tab geometry and positions the travelling indicator", async () => {
    render(<TestTabs />);

    const overviewTab = page.getByTestId("tab-overview");
    await expect.element(overviewTab).toBeVisible();

    const indicator = document.querySelector<HTMLElement>("[data-slot='tabs-indicator']")!;
    expect(indicator).not.toBeNull();
    const initialLeft = indicator.style.getPropertyValue("--active-tab-left");
    const initialWidth = indicator.style.getPropertyValue("--active-tab-width");
    expect(parseFloat(initialWidth)).toBeGreaterThan(0);

    await userEvent.click(page.getByTestId("tab-metrics"));

    await expect.element(page.getByTestId("panel-metrics")).toBeVisible();
    await expect.element(page.getByTestId("panel-metrics")).toHaveAttribute("data-activation-direction", "right");

    const nextLeft = indicator.style.getPropertyValue("--active-tab-left");
    expect(parseFloat(nextLeft)).toBeGreaterThan(parseFloat(initialLeft));
  });

  it("keeps the pill centered after a held press", async () => {
    render(
      <Tabs defaultValue="light">
        <TabsList aria-label="Theme">
          <TabsTrigger value="light" aria-label="Light">
            <svg />
          </TabsTrigger>
          <TabsTrigger value="dark" aria-label="Dark">
            <svg />
          </TabsTrigger>
        </TabsList>
      </Tabs>
    );
    const tab = page.getByRole("tab", {name: "Dark"});
    const target = tab.element().getBoundingClientRect();
    let pressed: DOMRect | undefined;
    tab.element().addEventListener(
      "pointerup",
      () => {
        pressed = tab.element().getBoundingClientRect();
      },
      {once: true}
    );
    await tab.click({delay: 200});
    await expect.element(tab).toHaveAttribute("aria-selected", "true");
    expect(pressed?.width).toBe(target.width);
    expect(pressed?.height).toBe(target.height);
    await expect
      .poll(() => {
        const pill = document.querySelector("[data-slot='tabs-indicator']")!.getBoundingClientRect();
        return Math.max(Math.abs(pill.x - target.x), Math.abs(pill.y - target.y));
      })
      .toBeLessThan(0.1);
  });

  it("keeps one panel in layout throughout a tab switch", () => {
    const {getByRole, getByTestId} = render(<TestTabs />);
    const root = getByTestId("tabs-root");
    const height = root.getBoundingClientRect().height;
    const top = getByRole("tabpanel").getBoundingClientRect().top;

    for (const name of ["Metrics", "Overview"]) {
      // Read the first committed layout before a browser click could wait out the fade.
      fireEvent.click(getByRole("tab", {name}));
      expect(getByRole("tabpanel", {name}).getBoundingClientRect().top).toBe(top);
      expect(root.getBoundingClientRect().height).toBe(height);
    }
  });

  it("keeps a deliberately inert selected panel visible", () => {
    const {getByText} = render(
      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
        </TabsList>
        <TabsContent value="overview" inert>
          Read only
        </TabsContent>
      </Tabs>
    );
    expect(getByText("Read only").getBoundingClientRect().height).toBeGreaterThan(0);
  });

  it("fades a newly activated panel in with no slide, and leaves the first panel still", async () => {
    render(<TestTabs />);
    const initial = getComputedStyle(page.getByTestId("panel-overview").element());
    expect(initial.animationName).toBe("none");

    await userEvent.click(page.getByTestId("tab-metrics"));
    const style = getComputedStyle(page.getByTestId("panel-metrics").element());
    expect(style.animationName).toBe("rixl-enter");
    expect(style.animationDuration).toBe("0.12s");
    expect(style.getPropertyValue("--rixl-enter-opacity")).toBe("0");
    expect(style.getPropertyValue("--rixl-enter-translate-x")).toBe("");
  });

  it("navigates tabs with ArrowRight and ArrowLeft keys", async () => {
    render(<TestTabs />);

    const overviewTab = page.getByTestId("tab-overview");
    (overviewTab.element() as HTMLElement).focus();

    await userEvent.keyboard("{ArrowRight}");
    await expect.element(page.getByTestId("tab-metrics")).toHaveFocus();

    await userEvent.keyboard("{ArrowLeft}");
    await expect.element(page.getByTestId("tab-overview")).toHaveFocus();
  });

  // There is no full-width mode: an app that wants stretched tabs says so with classNames.
  it("stretches the row across the root when the app passes w-full and flex-1", async () => {
    render(
      <div className="w-[480px]">
        <Tabs defaultValue="a" data-testid="stretch-root">
          <TabsList className="w-full">
            <TabsTrigger value="a" className="flex-1">
              A
            </TabsTrigger>
            <TabsTrigger value="b" className="flex-1" data-testid="stretch-last">
              B
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
    );
    await expect.element(page.getByTestId("stretch-last")).toBeVisible();
    const root = document.querySelector<HTMLElement>("[data-testid='stretch-root']")!.getBoundingClientRect();
    const list = document.querySelector<HTMLElement>("[data-slot='tabs-list']")!.getBoundingClientRect();
    expect(list.width).toBeCloseTo(root.width, 0);
  });

  it("has no WCAG 2.2 AA violations", async () => {
    render(<TestTabs />);
    await expect.element(page.getByTestId("panel-overview")).toBeVisible();

    expect(await axeViolations(document.body)).toEqual([]);
  });
});
