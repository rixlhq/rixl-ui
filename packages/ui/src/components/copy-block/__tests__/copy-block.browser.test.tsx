import {afterEach, describe, expect, it, vi} from "vitest";
import {page, userEvent} from "vitest/browser";
import {cleanup, render} from "@testing-library/react";
import {axeViolations} from "../../../../test/a11y";
import {CopyBlock} from "../copy-block";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("CopyBlock Browser Mode", () => {
  it.each(["sm", "base", "lg"] as const)("keeps long %s values centered on one line and copies every character", async (size) => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", {...navigator, clipboard: {writeText}});
    const value = "example token ".repeat(12) + "end";
    const {getByRole} = render(<CopyBlock className="w-60" size={size} title="Token" text={value} />);
    const area = getByRole("group", {name: "Token:"});
    const row = area.parentElement!;
    const style = getComputedStyle(area);
    expect(style.scrollbarWidth).toBe("none");
    expect(style.textOverflow).toBe("ellipsis");
    expect(area.scrollWidth).toBeGreaterThan(area.clientWidth);
    expect(area.scrollHeight).toBe(parseFloat(style.lineHeight));
    expect(getComputedStyle(row).backgroundImage).toContain("linear-gradient");
    const center = (element: Element) => element.getBoundingClientRect().top + element.getBoundingClientRect().height / 2;
    expect(center(area)).toBe(center(row));
    area.scrollLeft = area.scrollWidth;
    expect(area.scrollLeft).toBeGreaterThan(0);
    await userEvent.click(getByRole("button"));
    expect(writeText).toHaveBeenCalledWith(value);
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
