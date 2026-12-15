import {afterEach, expect, it, vi} from "vitest";
import {page, userEvent} from "vitest/browser";
import {cleanup, render} from "@testing-library/react";
import {axeViolations} from "../../../../test/a11y";
import {renderRtl, resetDirection} from "../../../../test/rtl";
import {Field, FieldControl} from "../../field";
import {Select} from "../index";

afterEach(cleanup);
afterEach(resetDirection);
const items = [
  {value: "eu", label: "Europe"},
  {value: "us", label: "United States"},
  {value: "ca", label: "Canada", disabled: true},
];

it("connects custom fields to the active message", async () => {
  const field = (error?: string) => (
    <Field label="Title" description="Public title" error={error}>
      <FieldControl />
    </Field>
  );
  const {rerender} = render(field());
  const input = page.getByRole("textbox", {name: "Title"});
  await expect.element(input).toHaveAccessibleDescription("Public title");
  rerender(field("Missing title"));
  await expect.element(input).toHaveAccessibleDescription("Missing title");
  await expect.element(input).toHaveAttribute("aria-invalid", "true");
});

it("opens a shaded glass list with labels aligned to the search text", async () => {
  render(
    <div className="max-w-sm p-8">
      <Select searchable label="Home region" items={items} placeholder="Search regions" />
    </div>
  );
  const input = page.getByRole("combobox", {name: "Home region"});
  await input.click();
  const row = page.getByRole("option", {name: "Europe"});
  await expect.element(row).toBeVisible();
  const panel = row.element().closest(".rixl-popup")!;
  await Promise.all(panel.getAnimations().map((animation) => animation.finished));
  const style = getComputedStyle(panel);
  expect(style.backdropFilter).toContain("blur");
  const fill = style.backgroundImage.split("linear-gradient(").at(-1)!;
  expect(fill.match(/rgba\(/g)?.length).toBeGreaterThan(2);
  const text = document.createRange();
  text.selectNodeContents(row.element());
  expect(text.getBoundingClientRect().left).toBeCloseTo(input.element().getBoundingClientRect().left, 0);
});

it.each(["ltr", "rtl"])("keeps the Markets label and checkmark inside the highlighted row in %s", async (dir) => {
  const mount = dir === "rtl" ? renderRtl : render;
  mount(<Select multiple label="Markets" items={items} defaultValue={["eu"]} removeLabel={(name) => "Remove " + name} />);
  await page.getByRole("combobox", {name: "Markets"}).click();
  const row = page.getByRole("option", {name: "Europe"});
  await expect.element(row).toBeVisible();
  await row.hover();
  await expect.element(row).toHaveAttribute("data-highlighted");
  expect(await axeViolations(document.body)).toEqual([]);
  const option = row.element();
  const box = option.getBoundingClientRect();
  const check = option.querySelector("svg")!.getBoundingClientRect();
  expect(parseFloat(getComputedStyle(option).paddingInlineStart)).toBeGreaterThanOrEqual(8);
  const inset = dir === "rtl" ? check.left - box.left : box.right - check.right;
  expect(inset).toBeGreaterThanOrEqual(6);
  expect(inset).toBeLessThan(check.width);
});

it("filters labels, ignores free text and submits the selected ID", async () => {
  const change = vi.fn();
  const {container} = render(
    <form>
      <Select searchable label="Region" name="region" items={items} empty="No regions" onValueChange={change} />
    </form>
  );
  const input = page.getByRole("combobox", {name: "Region"});
  await input.fill("xyz");
  await expect.element(page.getByText("No regions")).toBeVisible();
  expect(change).not.toHaveBeenCalled();
  await input.fill("unit");
  await expect.element(page.getByRole("option", {name: "Europe"})).not.toBeInTheDocument();
  await userEvent.keyboard("{ArrowDown}{Enter}");
  expect(change.mock.calls[0]?.[0]).toBe("us");
  await expect.element(input).toHaveValue("United States");
  expect(new FormData(container.querySelector("form")!).get("region")).toBe("us");
});

it("clears a saved choice explicitly and returns focus to the search field", async () => {
  const change = vi.fn();
  const {container} = render(
    <form>
      <Select searchable label="Region" clearLabel="Clear region" items={items} name="region" defaultValue="eu" onValueChange={change} />
    </form>
  );
  const clear = page.getByRole("button", {name: "Clear region"});
  expect(clear.query()).toBeTruthy();
  await clear.click();
  expect(change).toHaveBeenCalledTimes(1);
  expect(change.mock.calls[0][0]).toBeNull();
  await expect.element(page.getByRole("combobox")).toHaveFocus();
  await expect.element(page.getByRole("combobox")).toHaveValue("");
  expect(new FormData(container.querySelector("form")!).get("region")).toBeFalsy();
});

it("removes individual values and skips disabled items", async () => {
  const change = vi.fn();
  render(
    <Select multiple label="Regions" items={items} defaultValue={["eu"]} removeLabel={(name) => "Remove " + name} onValueChange={change} />
  );
  const input = page.getByRole("combobox", {name: "Regions"});
  expect(getComputedStyle(input.element()).cursor).toBe("text");
  expect(getComputedStyle(page.getByRole("button", {name: "Remove Europe"}).element()).cursor).toBe("pointer");
  await input.click();
  await expect.element(page.getByRole("option", {name: "Canada"})).toHaveAttribute("aria-disabled", "true");
  expect(getComputedStyle(page.getByRole("option", {name: "Canada"}).element()).cursor).not.toBe("pointer");
  await page.getByRole("option", {name: "United States"}).click();
  expect(change.mock.calls[0]?.[0]).toEqual(["eu", "us"]);
  await userEvent.keyboard("{Escape}");
  await page.getByRole("button", {name: "Remove Europe"}).click();
  expect(change.mock.calls.at(-1)?.[0]).toEqual(["us"]);
});

it("keeps chips on Escape when the list is closed", async () => {
  const change = vi.fn();
  render(
    <Select
      multiple
      label="Regions"
      items={items}
      defaultValue={["eu"]}
      removeLabel={(label) => "Remove " + label}
      onValueChange={change}
    />
  );
  await userEvent.tab();
  await expect.element(page.getByRole("combobox")).toHaveFocus();
  await userEvent.keyboard("{Escape}");
  expect(change).not.toHaveBeenCalled();
  await expect.element(page.getByRole("button", {name: "Remove Europe"})).toBeVisible();
});

it.each([true, false])("keeps a submitted choice on Escape after editing the query: %s", async (edit) => {
  const change = vi.fn();
  const {container} = render(
    <form>
      <Select searchable name="region" label="Region" items={items} defaultValue="eu" onValueChange={change} />
    </form>
  );
  const input = page.getByRole("combobox");
  await userEvent.tab();
  if (edit) {
    await input.click();
    await input.fill("");
  }
  await userEvent.keyboard("{Escape}");
  expect(change).not.toHaveBeenCalled();
  await expect.element(input).toHaveValue("Europe");
  expect(new FormData(container.querySelector("form")!).get("region")).toBe("eu");
});

it.each([undefined, "eu"])("reports loading without offering stale choices for %s", async (defaultValue) => {
  render(<Select searchable label="Region" defaultValue={defaultValue} items={items} loading="Loading regions" empty="No regions" />);
  await page.getByRole("combobox").click();
  if (defaultValue) await expect.element(page.getByRole("combobox")).toHaveValue("Europe");
  await expect.element(page.getByText("Loading regions")).toBeVisible();
  await expect.element(page.getByText("No regions")).not.toBeInTheDocument();
  await expect.element(page.getByRole("option")).not.toBeInTheDocument();
  expect(await axeViolations(document.body)).toEqual([]);
});
