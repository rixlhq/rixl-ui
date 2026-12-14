import {afterEach, expect, it, vi} from "vitest";
import {page, userEvent} from "vitest/browser";
import {cleanup, render} from "@testing-library/react";
import {Field, FieldControl} from "../../field";
import {Select} from "../index";

afterEach(cleanup);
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

it("removes individual values and skips disabled items", async () => {
  const change = vi.fn();
  render(
    <Select multiple label="Regions" items={items} defaultValue={["eu"]} removeLabel={(name) => "Remove " + name} onValueChange={change} />
  );
  await page.getByRole("combobox", {name: "Regions"}).click();
  await expect.element(page.getByRole("option", {name: "Canada"})).toHaveAttribute("aria-disabled", "true");
  await page.getByRole("option", {name: "United States"}).click();
  expect(change.mock.calls[0]?.[0]).toEqual(["eu", "us"]);
  await userEvent.keyboard("{Escape}");
  await page.getByRole("button", {name: "Remove Europe"}).click();
  expect(change.mock.calls.at(-1)?.[0]).toEqual(["us"]);
});

it("reports loading without offering stale choices", async () => {
  render(<Select searchable label="Region" items={items} loading="Loading regions" empty="No regions" />);
  await page.getByRole("combobox").click();
  await expect.element(page.getByText("Loading regions")).toBeVisible();
  await expect.element(page.getByText("No regions")).not.toBeInTheDocument();
  await expect.element(page.getByRole("option")).not.toBeInTheDocument();
});
