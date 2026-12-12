import {describe, it, expect, afterEach} from "vitest";
import {page, userEvent} from "vitest/browser";
import {render, cleanup} from "@testing-library/react";
import {axeViolations} from "../../../../test/a11y";
import {ButtonGroup} from "../button-group";
import {Button} from "../../button/button";
import {DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem} from "../../dropdown-menu/dropdown-menu";

function CaretIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function TestSplitButton({wrapped = false}: {wrapped?: boolean}) {
  const menu = (
    <DropdownMenu>
      <DropdownMenuTrigger
        data-testid="split-trigger"
        render={
          <Button variant="primary" shape="square" aria-label="More deploy options">
            <CaretIcon />
          </Button>
        }
      />
      <DropdownMenuContent data-testid="split-content">
        <DropdownMenuItem>Deploy to staging</DropdownMenuItem>
        <DropdownMenuItem>Deploy and tail logs</DropdownMenuItem>
        <DropdownMenuItem>Schedule deploy…</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
  return (
    <div className="p-8">
      <span data-testid="pill" className="rounded-full" />
      <ButtonGroup aria-label="Deploy">
        <Button variant="primary">Deploy</Button>
        {wrapped ? <span className="inline-flex">{menu}</span> : menu}
      </ButtonGroup>
    </div>
  );
}

describe("ButtonGroup Browser Mode", () => {
  afterEach(() => {
    cleanup();
  });

  it("renders the primary action and the caret trigger as one group", async () => {
    render(<TestSplitButton />);

    const group = page.getByRole("group", {name: "Deploy"});
    await expect.element(group).toBeVisible();
    await expect.element(group).toHaveAttribute("data-slot", "button-group");

    await expect.element(page.getByRole("button", {name: "Deploy"})).toBeVisible();
    await expect.element(page.getByRole("button", {name: "More deploy options"})).toBeVisible();
  });

  it("opens the secondary actions on caret click", async () => {
    render(<TestSplitButton />);

    await userEvent.click(page.getByRole("button", {name: "More deploy options"}));

    const content = page.getByTestId("split-content");
    await expect.element(content).toBeVisible();
    await expect.element(page.getByText("Deploy to staging")).toBeVisible();
  });

  it("has no WCAG 2.2 AA violations when open", async () => {
    render(<TestSplitButton />);
    await userEvent.click(page.getByRole("button", {name: "More deploy options"}));
    await expect.element(page.getByTestId("split-content")).toBeVisible();

    expect(await axeViolations(document.body)).toEqual([]);
  });
});

describe.each([
  ["light", "ltr"],
  ["light", "rtl"],
  ["dark", "ltr"],
  ["dark", "rtl"],
])("split actions in %s %s", (theme, dir) => {
  afterEach(() => {
    cleanup();
    document.documentElement.classList.remove(theme);
    document.documentElement.removeAttribute("dir");
  });

  it("opens the menu from the keyboard and restores focus to the trigger", async () => {
    document.documentElement.classList.add(theme);
    document.documentElement.dir = dir;
    render(<TestSplitButton />);
    const trigger = page.getByTestId("split-trigger");
    await userEvent.tab();
    await userEvent.tab();
    await expect.element(trigger).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect.element(page.getByTestId("split-content")).toBeVisible();
    await userEvent.keyboard("{Escape}");
    await expect.element(trigger).toHaveFocus();
  });

  it.each(["primary", "secondary"] as const)("each %s segment focuses and presses independently across one divider", async (variant) => {
    document.documentElement.classList.add(theme);
    let saves = 0;
    let menus = 0;
    const more = (
      <Button variant={variant} onClick={() => menus++}>
        More
      </Button>
    );
    const {getByRole} = render(
      <div dir={dir} className="p-4">
        <ButtonGroup aria-label="Save options">
          <Button variant={variant} onClick={() => saves++}>
            Save
          </Button>
          {variant === "primary" ? more : <span className="inline-flex">{more}</span>}
        </ButtonGroup>
      </div>
    );
    const save = getByRole("button", {name: "Save"});
    const menu = getByRole("button", {name: "More"});
    const seam = () => menu.getBoundingClientRect()[dir === "ltr" ? "left" : "right"];
    const start = seam();
    const end = () => save.getBoundingClientRect()[dir === "ltr" ? "right" : "left"];
    expect(end()).toBe(start);
    expect(getComputedStyle(menu).borderStartStartRadius).toBe("0px");
    expect(getComputedStyle(save).borderInlineEndWidth).toBe("0px");
    expect(getComputedStyle(save).borderStartEndRadius).toBe("0px");
    expect(getComputedStyle(menu).borderInlineStartWidth).toBe("1px");
    expect(getComputedStyle(menu).borderInlineStartColor).not.toBe(getComputedStyle(menu).backgroundColor);
    expect(getComputedStyle(menu).borderInlineStartColor).not.toBe("rgba(0, 0, 0, 0)");
    for (const segment of [save, menu]) {
      await userEvent.tab();
      expect(segment).toHaveFocus();
      expect(segment.matches(":focus-visible")).toBe(true);
      await userEvent.keyboard("[Space>]");
      try {
        expect(segment.matches(":active")).toBe(true);
        expect(seam()).toBe(start);
        expect(end()).toBe(start);
        expect(getComputedStyle(menu).borderInlineStartWidth).toBe("1px");
      } finally {
        await userEvent.keyboard("[/Space]");
      }
      expect([saves, menus]).toEqual([1, segment === save ? 0 : 1]);
    }
  });
});

describe.each([false, true])("split button wrapper %s", (wrapped) => {
  afterEach(() => {
    cleanup();
    document.documentElement.removeAttribute("dir");
  });

  it.each(["ltr", "rtl"] as const)("keeps corners and the shared seam through press and menu open in %s", async (dir) => {
    document.documentElement.dir = dir;
    render(<TestSplitButton wrapped={wrapped} />);
    const group = page.getByRole("group", {name: "Deploy"});
    const deploy = group.getByRole("button", {name: "Deploy"}).element();
    const trigger = group.getByRole("button", {name: "More deploy options"});
    const button = trigger.element();
    const inlineStart = (element: Element) => getComputedStyle(element).borderStartStartRadius;
    const inlineEnd = (element: Element) => getComputedStyle(element).borderStartEndRadius;
    const geometry = () => {
      const leading = deploy.getBoundingClientRect()[dir === "ltr" ? "right" : "left"];
      const trailing = button.getBoundingClientRect()[dir === "ltr" ? "left" : "right"];
      return {corners: [inlineStart(deploy), inlineEnd(deploy), inlineStart(button), inlineEnd(button)], gap: trailing - leading};
    };

    const cap = getComputedStyle(page.getByTestId("pill").element()).borderStartStartRadius;
    const joined = {corners: [cap, "0px", "0px", cap], gap: 0};
    expect(geometry()).toEqual(joined);
    // Opening the menu can move focus before the pointer command returns.
    // Sample the pressed frame synchronously, before the trigger handles it.
    let pressed;
    button.addEventListener(
      "pointerdown",
      () => {
        pressed = {active: button.matches(":active"), ...geometry()};
      },
      {capture: true, once: true}
    );
    const held: ReturnType<typeof geometry>[] = [];
    let frame = 0;
    function sample() {
      if (button.matches(':active[aria-expanded="true"]')) held.push(geometry());
      frame = requestAnimationFrame(sample);
    }
    sample();
    try {
      await trigger.click({delay: 200});
    } finally {
      cancelAnimationFrame(frame);
    }
    expect(pressed).toEqual({active: true, ...joined});
    expect(held.length).toBeGreaterThan(0);
    for (const snapshot of held) expect(snapshot).toEqual(joined);
    await expect.element(page.getByTestId("split-content")).toBeVisible();
    expect(geometry()).toEqual(joined);
    await userEvent.keyboard("{Escape}");
    await expect.element(trigger).toHaveFocus();
    await expect.element(trigger).toHaveAttribute("aria-expanded", "false");
    expect(geometry()).toEqual(joined);
  });
});
