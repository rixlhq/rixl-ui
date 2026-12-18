import {afterEach, describe, expect, it, vi} from "vitest";
import {cdp, page, userEvent} from "vitest/browser";
import {cleanup, render} from "@testing-library/react";
import {axeViolations} from "../../../../test/a11y";
import {CopyBlock} from "../copy-block";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("CopyBlock Browser Mode", () => {
  it.each(["sm", "base", "lg"] as const)("balances the %s text and copy icon in both directions", (size) => {
    const {getByTestId, rerender} = render(<CopyBlock data-testid="row" text="Token" size={size} />);
    const row = getByTestId("row");
    for (const dir of ["ltr", "rtl"]) {
      rerender(<CopyBlock data-testid="row" dir={dir} text="Token" size={size} title={dir === "rtl" ? "Key" : undefined} />);
      const frame = row.getBoundingClientRect();
      const start = row.firstElementChild!.getBoundingClientRect();
      const icon = row.querySelector('[data-slot="copy-icon"]')!.getBoundingClientRect();
      const leading = dir === "rtl" ? frame.right - start.right : start.left - frame.left;
      const trailing = dir === "rtl" ? icon.left - frame.left : frame.right - icon.right;
      expect(leading).toBeCloseTo(trailing);
    }
  });

  it.each(["sm", "base", "lg"] as const)("keeps long %s values centered on one line and copies every character", async (size) => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", {...navigator, clipboard: {writeText}});
    const value = "example token ".repeat(12) + "end";
    const {getByRole, getByText} = render(<CopyBlock className="w-60" size={size} title="Token" text={value} />);
    const area = getByRole("group", {name: "Token:"});
    const row = area.parentElement!;
    const line = getByText(value);
    const rect = line.getBoundingClientRect();
    const button = getByRole("button");
    const action = button.getBoundingClientRect();
    expect(getComputedStyle(area).scrollbarWidth).toBe("none");
    expect(area.scrollWidth).toBeGreaterThan(area.clientWidth);
    expect(rect.height).toBe(parseFloat(getComputedStyle(line).lineHeight));
    expect(getComputedStyle(row).backgroundImage).toContain("linear-gradient");
    expect(rect.top + rect.height / 2).toBeCloseTo(action.top + action.height / 2);
    await userEvent.click(button);
    expect(writeText).toHaveBeenCalledWith(value);
  });

  it("selects the whole key by double-clicking its visible part", async () => {
    const value = "example_api_key_".repeat(5);
    const {getByText} = render(<CopyBlock className="w-60" title="API Key" text={value} />);
    await userEvent.dblClick(getByText(value));
    expect(window.getSelection()?.toString()).toBe(value);
  });

  it("shows the last character when scrolling horizontally without a click", async () => {
    const value = "example_value_".repeat(5) + "end";
    const {getByRole, rerender} = render(<CopyBlock dir="rtl" className="w-60" text={value} />);
    const area = getByRole("group");
    const mask = () => getComputedStyle(area).maskImage;
    const rect = area.getBoundingClientRect();
    const frame = window.frameElement?.getBoundingClientRect();
    const wheel = (deltaX: number) =>
      cdp().send("Input.dispatchMouseEvent", {
        type: "mouseWheel",
        x: rect.left + rect.width / 2 + (frame?.left ?? 0),
        y: rect.top + rect.height / 2 + (frame?.top ?? 0),
        deltaX,
        deltaY: 0,
      });
    await wheel(area.scrollWidth);
    await expect.poll(() => area.scrollLeft + area.clientWidth).toBe(area.scrollWidth);
    expect(area).not.toHaveFocus();
    expect(getComputedStyle(area).textOverflow).toBe("clip");
    await expect.poll(mask).not.toContain("to right");
    expect(mask()).toContain("to left");
    const textRange = document.createRange();
    textRange.selectNodeContents(area);
    expect(Math.abs(textRange.getBoundingClientRect().right - rect.right)).toBeLessThan(1);
    await wheel(-area.clientWidth);
    await expect.poll(mask).toContain("to right");
    expect(mask()).toContain("to left");
    await wheel(-area.scrollWidth);
    await expect.poll(mask).not.toContain("to left");
    expect(mask()).toContain("to right");
    rerender(<CopyBlock dir="rtl" className="w-60" text="short" />);
    await expect.poll(mask).toBe("none");
  });

  it.each(["ltr", "rtl"])("tabs into overflowing custom content before its link and copy action (%s)", async (dir) => {
    const value = "example_value_".repeat(5);
    const fixture = (width: number) => (
      <div dir={dir} style={{width}}>
        <button type="button">Start</button>
        <CopyBlock title="Zugriffsschlüssel" text={value} labels={{copyAction: "Kopieren"}}>
          <a href="#example" className="whitespace-nowrap">
            {value}
          </a>
        </CopyBlock>
      </div>
    );
    const {rerender, getByRole} = render(fixture(240));
    const link = getByRole("link");
    const area = link.parentElement!;
    const copy = getByRole("button", {name: "Kopieren"});
    const start = copy.getBoundingClientRect().left;
    getByRole("button", {name: "Start"}).focus();
    await userEvent.tab();
    expect(area).toHaveFocus();
    expect(getComputedStyle(area).maskImage).toBe("none");
    expect(getComputedStyle(area).outlineStyle).toBe("solid");
    expect(area).toHaveAccessibleName("Zugriffsschlüssel:");
    expect(area.clientWidth).toBeGreaterThanOrEqual(100);
    await userEvent.keyboard(dir === "rtl" ? "{ArrowLeft}" : "{ArrowRight}");
    await expect.poll(() => Math.abs(area.scrollLeft)).toBeGreaterThan(0);
    expect(copy.getBoundingClientRect().left).toBe(start);
    await userEvent.tab();
    expect(link).toHaveFocus();
    await userEvent.tab();
    expect(copy).toHaveFocus();
    expect(await axeViolations(document.body)).toEqual([]);
    rerender(fixture(1000));
    await expect.poll(() => area.tabIndex).toBe(-1);
  });

  it("shows the start of a right-to-left value inside a left-to-right row", async () => {
    const {getByRole} = render(<CopyBlock dir="ltr" className="w-60" title="Name" text={"مرحبا ".repeat(24)} />);
    const area = getByRole("group", {name: "Name:"});
    expect(getComputedStyle(area).direction).toBe("rtl");
    expect(getComputedStyle(area).maskImage).toContain("to left");
    expect(area.scrollLeft).toBe(0);
    area.focus();
    await userEvent.keyboard("{ArrowLeft}");
    await expect.poll(() => area.scrollLeft).toBeLessThan(0);
  });

  it("only adds the scroll stop while a long value is revealed", async () => {
    const {getByRole} = render(<CopyBlock className="w-60" title="Token" text={"example_".repeat(12)} masked />);
    const reveal = getByRole("button", {name: "Reveal value"});
    await userEvent.tab();
    expect(reveal).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    const area = getByRole("group", {name: "Token:"});
    await userEvent.tab({shift: true});
    expect(area).toHaveFocus();
    await userEvent.tab();
    await userEvent.keyboard("{Enter}");
    expect(area).toHaveTextContent("••••••••");
    expect(area.tabIndex).toBe(-1);
  });

  it("shows the tooltip text on hover and the copied text after a click, with no axe violations", async () => {
    vi.stubGlobal("navigator", {...navigator, clipboard: {writeText: () => Promise.resolve()}});
    render(
      <div className="p-12">
        <CopyBlock title="Token" text="abc" tooltip={{text: "Copy", copiedText: "Copied!"}} />
      </div>
    );
    const button = page.getByRole("button", {name: "Copy to clipboard"});
    await userEvent.hover(button);
    await expect.element(page.getByText("Copy", {exact: true})).toBeVisible();
    expect(await axeViolations(document.body)).toEqual([]);
    await userEvent.click(button);
    await expect.element(page.getByText("Copied!", {exact: true}).first()).toBeVisible();
  });

  it("has no axe violations without a tooltip", async () => {
    render(<CopyBlock title="Token" text="abc" />);
    await expect.element(page.getByRole("button", {name: "Copy to clipboard"})).toBeVisible();
    expect(await axeViolations(document.body)).toEqual([]);
  });

  it("has no axe violations masked or revealed, and the reveal button swaps the content", async () => {
    render(<CopyBlock title="Token" text="abc" masked />);
    await expect.element(page.getByRole("button", {name: "Reveal value"})).toBeVisible();
    expect(await axeViolations(document.body)).toEqual([]);
    await userEvent.click(page.getByRole("button", {name: "Reveal value"}));
    await expect.element(page.getByText("abc", {exact: true})).toBeVisible();
    expect(await axeViolations(document.body)).toEqual([]);
  });
});
