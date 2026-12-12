import {afterEach, describe, expect, it} from "vitest";
import {page, userEvent} from "vitest/browser";
import {cleanup, render} from "@testing-library/react";
import {axeViolations} from "../../../test/a11y";
import {edgeContrast} from "../../../test/contrast";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "../../components/dropdown-menu";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "../../components/select";

const examples = [
  {
    name: "Select",
    triggerRole: "combobox",
    rowRole: "option",
    selectionAttribute: "aria-selected",
    popup: (
      <Select defaultValue="first" label="Plan">
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent data-testid="popup">
          <SelectItem value="first">Starter</SelectItem>
          <SelectItem value="second">Pro</SelectItem>
          <SelectItem value="third" disabled>
            Enterprise
          </SelectItem>
        </SelectContent>
      </Select>
    ),
    items: ["Starter", "Pro", "Enterprise"],
  },
  {
    name: "DropdownMenu checkbox items",
    triggerRole: "button",
    rowRole: "menuitemcheckbox",
    selectionAttribute: "aria-checked",
    popup: (
      <DropdownMenu>
        <DropdownMenuTrigger>Columns</DropdownMenuTrigger>
        <DropdownMenuContent data-testid="popup">
          <DropdownMenuCheckboxItem defaultChecked>Name</DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem>Status</DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem disabled>Owner</DropdownMenuCheckboxItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ),
    items: ["Name", "Status", "Owner"],
  },
  {
    name: "DropdownMenu radio items",
    triggerRole: "button",
    rowRole: "menuitemradio",
    selectionAttribute: "aria-checked",
    popup: (
      <DropdownMenu>
        <DropdownMenuTrigger>Sort</DropdownMenuTrigger>
        <DropdownMenuContent data-testid="popup">
          <DropdownMenuRadioGroup defaultValue="first">
            <DropdownMenuRadioItem value="first">Recently edited</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="second">Name</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="third" disabled>
              Size
            </DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    ),
    items: ["Recently edited", "Name", "Size"],
  },
] as const;

function expectFocusCue(row: Element, popup: Element): void {
  const style = getComputedStyle(row);
  expect(style.outlineStyle).toBe("solid");
  expect(style.outlineWidth).toBe("2px");
  expect(parseFloat(style.outlineOffset)).toBeLessThan(0);
  expect(edgeContrast(row, popup, "outlineColor")).toBeGreaterThanOrEqual(3);
  expect(edgeContrast(row, row, "outlineColor")).toBeGreaterThanOrEqual(3);
  expect(style.transitionDuration).toBe("0s");
}

afterEach(() => {
  cleanup();
  document.documentElement.classList.remove("light", "dark");
});

describe.each(["light", "dark"])("%s popup focus", (theme) => {
  it.each(examples)("$name arrow navigation shows a 3:1 cue, retains selection and returns focus on Escape", async (example) => {
    document.documentElement.classList.add(theme);
    render(<div className="bg-rixl-bg p-8 text-rixl-fg">{example.popup}</div>);

    const trigger = page.getByRole(example.triggerRole);
    const popup = page.getByTestId("popup");
    const [selected, next, disabled] = example.items.map((name) => page.getByRole(example.rowRole, {name}));

    await userEvent.tab();
    await expect.element(trigger).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    await expect.element(selected).toHaveFocus();
    await expect.element(trigger).toHaveAttribute("aria-expanded", "true");
    expectFocusCue(selected.element(), popup.element());
    expect(selected.element().clientHeight).toBeGreaterThanOrEqual(36);
    expect(Number(getComputedStyle(selected.element()).fontWeight)).toBeGreaterThanOrEqual(500);

    await userEvent.keyboard("{ArrowDown}");
    await expect.element(next).toHaveFocus();
    expectFocusCue(next.element(), popup.element());
    expect(getComputedStyle(selected.element()).outlineStyle).toBe("none");
    await expect.element(selected).toHaveAttribute(example.selectionAttribute, "true");
    await expect.element(next).toHaveAttribute(example.selectionAttribute, "false");
    const mark = selected.element().querySelector("svg")!;
    await expect.poll(() => mark.checkVisibility({opacityProperty: true, visibilityProperty: true})).toBe(true);
    expect(getComputedStyle(mark.parentElement!).opacity).toBe("1");
    expect(await axeViolations(document.body)).toEqual([]);

    await userEvent.keyboard("{ArrowDown}");
    await expect.element(disabled).toHaveFocus();
    await expect.element(disabled).toHaveAttribute("aria-disabled", "true");
    expectFocusCue(disabled.element(), popup.element());
    expect(getComputedStyle(disabled.element()).opacity).toBe("1");
    expect(getComputedStyle(disabled.element()).color).not.toBe(getComputedStyle(next.element()).color);
    await userEvent.keyboard("{Enter}");
    await expect.element(disabled).toHaveAttribute(example.selectionAttribute, "false");

    await userEvent.keyboard("{ArrowUp}");
    await expect.element(next).toHaveFocus();
    expect(getComputedStyle(disabled.element()).opacity).toBe("0.5");
    await userEvent.keyboard("{Escape}");
    await expect.element(trigger).toHaveAttribute("aria-expanded", "false");
    await expect.element(trigger).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    await expect.element(selected).toHaveAttribute(example.selectionAttribute, "true");
    await expect.element(next).toHaveAttribute(example.selectionAttribute, "false");
  });
});
