import {afterEach, beforeEach, expect, it, vi} from "vitest";
import {cleanup, render} from "@testing-library/react";
import {cdp} from "vitest/browser";
import {axeViolations} from "../../../test/a11y";
import {disableTouchEmulation, enableTouchEmulation} from "../../../test/touch-emulation";
import {Button} from "../../components/button";
import {Checkbox} from "../../components/checkbox";
import {Pagination, PaginationPageSize, PaginationControls} from "../../components/pagination";
import {RadioGroup, RadioGroupItem} from "../../components/radio-group";
import {Select, SelectTrigger, SelectValue} from "../../components/select";
import {SidebarMenuButton, SidebarMenuSubButton, SidebarProvider} from "../../components/sidebar";
import {Switch} from "../../components/switch";
import {Tabs, TabsList, TabsTrigger} from "../../components/tabs";
import {Tooltip} from "../../components/tooltip";

beforeEach(async () => {
  await enableTouchEmulation();
});

afterEach(async () => {
  cleanup();
  await disableTouchEmulation();
  await cdp().send("Emulation.setEmulatedMedia", {features: []});
});

// CDP targets the whole page, including the offset of Vitest's test frame.
function center(target: Element) {
  const box = target.getBoundingClientRect();
  const frame = window.frameElement?.getBoundingClientRect();
  const x = box.left + box.width / 2 + (frame?.left ?? 0);
  const y = box.top + box.height / 2 + (frame?.top ?? 0);
  return {x, y};
}

// Let Chromium time the whole tap without a round trip to the test runner between down and up.
function tap(target: Element) {
  return cdp().send("Input.synthesizeTapGesture", {...center(target), gestureSourceType: "touch"});
}

async function hold(target: Element, check: () => Promise<void>, end: "touchEnd" | "touchCancel" = "touchCancel") {
  const session = cdp();
  await session.send("Input.dispatchTouchEvent", {type: "touchStart", touchPoints: [center(target)]});
  try {
    await check();
  } finally {
    await session.send("Input.dispatchTouchEvent", {type: end, touchPoints: []});
  }
}

async function expectPress(control: HTMLElement, target = control) {
  const style = getComputedStyle(control);
  const rest = style.scale;
  await hold(target, async () => {
    await expect.poll(() => parseFloat(style.scale)).toBeLessThan(1);
  });
  await expect.poll(() => style.scale).toBe(rest);
}

it("presses buttons, tabs and sidebar links while held and releases on cancellation", async () => {
  const {getByRole} = render(
    <div className="flex flex-col items-start gap-4 p-6">
      <Button>Save</Button>
      <Tabs defaultValue="tab1">
        <TabsList aria-label="Tabs">
          <TabsTrigger value="tab1">First</TabsTrigger>
          <TabsTrigger value="tab2">Next</TabsTrigger>
        </TabsList>
      </Tabs>
      <SidebarProvider className="flex-col items-start gap-4">
        <SidebarMenuButton>Settings</SidebarMenuButton>
        <SidebarMenuSubButton href="#profile">Profile</SidebarMenuSubButton>
      </SidebarProvider>
    </div>
  );
  await expectPress(getByRole("button", {name: "Save"}));
  const tab = getByRole("tab", {name: "Next"});
  const style = getComputedStyle(tab);
  await hold(tab, async () => {
    await expect.poll(() => Number(style.opacity)).toBeLessThan(1);
    expect(style.scale).toBe("none");
  });
  await expect.poll(() => style.opacity).toBe("1");
  expect(getByRole("tab", {name: "First"})).toHaveAttribute("aria-selected", "true");
  await expectPress(getByRole("button", {name: "Settings"}));
  await expectPress(getByRole("link", {name: "Profile"}));
});

it("presses toggles from their own surface and label text without activating on cancel", async () => {
  const {getByRole, getByText} = render(
    <div className="flex flex-col items-start gap-4 p-6">
      <Switch label="Notify" />
      <Checkbox label="Agree" controlFirst={false} />
      <RadioGroup aria-label="Plan">
        <RadioGroupItem value="pro" label="Pro" />
      </RadioGroup>
      <Switch aria-label="Bare" />
    </div>
  );
  for (const [role, name] of [
    ["switch", "Notify"],
    ["checkbox", "Agree"],
    ["radio", "Pro"],
  ] as const) {
    const control = getByRole(role, {name});
    await expectPress(control);
    await expectPress(control, getByText(name));
    expect(control).not.toBeChecked();
  }
  await expectPress(getByRole("switch", {name: "Bare"}));
});

it("leaves disabled toggles and a label's separate tooltip trigger independent", async () => {
  const {getByRole, getByText} = render(
    <div className="flex flex-col items-start gap-4 p-6">
      <Switch label="Disabled" disabled />
      <Checkbox label="Agree" labelTooltip="Details" labelTooltipAriaLabel="More" />
    </div>
  );
  for (const [control, target] of [
    [getByRole("switch"), getByText("Disabled")],
    [getByRole("checkbox"), getByRole("button", {name: "More"})],
  ] as const) {
    const style = getComputedStyle(control);
    const rest = style.scale;
    await hold(target, async () => {
      await new Promise(requestAnimationFrame);
      await Promise.all(control.getAnimations().map((animation) => animation.finished));
      expect(style.scale).toBe(rest);
    });
  }
});

it.each(["light", "dark"])("tints Select without moving the popup anchor in %s mode", async (theme) => {
  const {getAllByRole} = render(
    <div className={theme}>
      <Select>
        <SelectTrigger aria-label="Region">
          <SelectValue placeholder="Pick" />
        </SelectTrigger>
      </Select>
      <Pagination page={2} setPage={vi.fn()} totalCount={100} perPage={25}>
        <PaginationPageSize value={25} onChange={vi.fn()} />
        <PaginationControls pageSelector="dropdown" />
      </Pagination>
    </div>
  );
  const selects = getAllByRole("combobox");
  expect(selects).toHaveLength(3);
  for (const select of selects) {
    const style = getComputedStyle(select);
    const resting = style.backgroundColor;
    const gradient = style.backgroundImage;
    await hold(select, async () => {
      await expect.poll(() => style.backgroundColor).not.toBe(resting);
      expect(style.scale).toBe("none");
      expect(style.backgroundImage).toBe(gradient);
    });
    await expect.poll(() => style.backgroundColor).toBe(resting);
  }
});

it("shows a stationary press on tabs and toggles with reduced motion", async () => {
  await cdp().send("Emulation.setEmulatedMedia", {features: [{name: "prefers-reduced-motion", value: "reduce"}]});
  const {getByRole} = render(
    <div className="p-6">
      <Tabs defaultValue="first">
        <TabsList aria-label="Items">
          <TabsTrigger value="first">First</TabsTrigger>
          <TabsTrigger value="next">Next</TabsTrigger>
        </TabsList>
      </Tabs>
      <Switch label="Updates" />
    </div>
  );
  for (const control of [getByRole("tab", {name: "Next"}), getByRole("switch")]) {
    const style = getComputedStyle(control);
    const rest = style.opacity;
    await hold(control, async () => {
      await expect.poll(() => style.opacity).not.toBe(rest);
      expect(["none", "1"]).toContain(style.scale);
    });
    await expect.poll(() => style.opacity).toBe(rest);
  }
});

it("keeps the Glass tint without scaling under reduced motion and activates once on release", async () => {
  await cdp().send("Emulation.setEmulatedMedia", {features: [{name: "prefers-reduced-motion", value: "reduce"}]});
  const onClick = vi.fn();
  const onPointerDownCapture = vi.fn();
  const {getByRole} = render(
    <Button variant="secondary" onClick={onClick} onPointerDownCapture={onPointerDownCapture}>
      Save
    </Button>
  );
  const button = getByRole("button");
  const glass = getComputedStyle(button);
  const tint = glass.backgroundColor;
  await hold(
    button,
    async () => {
      await expect.poll(() => glass.backgroundColor).not.toBe(tint);
      expect(["none", "1"]).toContain(glass.scale);
      expect(onPointerDownCapture).toHaveBeenCalledOnce();
      expect(onClick).not.toHaveBeenCalled();
    },
    "touchEnd"
  );
  await expect.poll(() => glass.backgroundColor).toBe(tint);
  expect(onClick).toHaveBeenCalledOnce();
});

it("shows a tooltip on tap without swallowing the action and dismisses on a second or outside tap", async () => {
  const action = vi.fn();
  const {getByRole, queryByText} = render(
    <div className="flex gap-6 p-12">
      <Tooltip content="Helpful shortcut" render={<Button id="save" onClick={action} />}>
        Save
      </Tooltip>
      <Button>Outside</Button>
    </div>
  );
  const trigger = getByRole("button", {name: "Save"});
  const label = () => queryByText("Helpful shortcut");
  async function tapTrigger(expectedClicks: number) {
    await tap(trigger);
    await expect.poll(() => action).toHaveBeenCalledTimes(expectedClicks);
  }

  await tapTrigger(1);
  await expect.poll(label).toBeVisible();
  expect(await axeViolations(document.body)).toEqual([]);
  await tapTrigger(2);
  await expect.poll(label).toBeNull();
  await tapTrigger(3);
  await expect.poll(label).toBeVisible();
  await tap(getByRole("button", {name: "Outside"}));
  await expect.poll(label).toBeNull();
});

it("does not open the tooltip or activate its trigger on a cancelled press", async () => {
  const action = vi.fn();
  const cancel = vi.fn();
  const {getByRole, queryByText} = render(
    <Tooltip content="Helpful shortcut" render={<Button onClick={action} onPointerCancel={cancel} />}>
      Save
    </Tooltip>
  );
  await hold(getByRole("button", {name: "Save"}), async () => {
    expect(queryByText("Helpful shortcut")).toBeNull();
  });
  await expect.poll(() => cancel).toHaveBeenCalledOnce();
  expect(queryByText("Helpful shortcut")).toBeNull();
  expect(action).not.toHaveBeenCalled();
});
