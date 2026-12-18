import {afterEach, expect, it} from "vitest";
import {page} from "vitest/browser";
import {cleanup, render, screen} from "@testing-library/react";
import {Button} from "../../button";
import {InputGroup, InputGroupInput} from "../../input-group";
import {Select, SelectTrigger, SelectValue} from "../../select";
import {Table, TableHead, TableHeader, TableRow} from "../../table";
import {Tabs, TabsList, TabsTrigger} from "../../tabs";
import {Input} from "../index";

afterEach(cleanup);

it.each([
  ["xs", 28, "12px"],
  ["sm", 32, "14px"],
  ["base", 36, "14px"],
  ["lg", 40, "14px"],
] as const)("aligns %s fields and actions", async (size, height, font) => {
  await page.viewport(1280, 800);
  render(
    <>
      <Button size={size}>Save</Button>
      <Input size={size} aria-label="Name" />
      <InputGroup size={size}>
        <InputGroupInput aria-label="Group" />
      </InputGroup>
      <Select>
        <SelectTrigger aria-label="Region" size={size}>
          <SelectValue placeholder="Region" />
        </SelectTrigger>
      </Select>
      <Input size={size} type="file" aria-label="File" />
    </>
  );
  const field = screen.getByLabelText("Group");
  for (const el of [screen.getByText("Save"), screen.getByLabelText("Name"), field.parentElement!, screen.getByLabelText("Region")]) {
    expect(el.offsetHeight).toBe(height);
    expect(getComputedStyle(el).fontSize).toBe(font);
  }
  expect(getComputedStyle(field).fontSize).toBe(font);
  for (const editor of [field, screen.getByLabelText("Name")]) {
    const style = getComputedStyle(editor);
    expect(parseFloat(style.paddingBottom) - parseFloat(style.paddingTop)).toBe(size === "xs" ? 1 : 0);
  }
  const file = screen.getByLabelText("File");
  expect(file.offsetHeight).toBe(height);
  expect(file.scrollHeight).toBe(file.clientHeight);
  await page.viewport(390, 800);
  for (const editor of [field, screen.getByLabelText("Name")]) {
    const style = getComputedStyle(editor);
    expect(style.fontSize).toBe("16px");
    expect(style.paddingTop).toBe(style.paddingBottom);
  }
});

it.each([
  ["sm", 32],
  ["base", 36],
] as const)("keeps a 2px inset in %s segmented tabs", (size, height) => {
  render(
    <Tabs size={size} defaultValue="all">
      <TabsList aria-label="Filter">
        <TabsTrigger value="all">All</TabsTrigger>
      </TabsList>
    </Tabs>
  );
  const list = screen.getByRole("tablist").getBoundingClientRect();
  const tab = screen.getByRole("tab").getBoundingClientRect();
  expect([list.height, tab.top - list.top, list.bottom - tab.bottom]).toEqual([height, 2, 2]);
});

it("aligns one-line search and multiple selects with default fields", () => {
  const items = [{label: "Europe", value: "eu"}];
  render(
    <>
      <Select searchable items={items} aria-label="Region" />
      <Select multiple items={items} defaultValue={["eu"]} removeLabel={(label) => "Remove " + label} aria-label="Regions" />
    </>
  );
  const inputs = screen.getAllByRole("combobox");
  expect(inputs).toHaveLength(2);
  for (const input of inputs) expect(input.parentElement!.offsetHeight).toBe(36);
  const multiple = screen.getByLabelText("Regions").parentElement!;
  multiple.style.width = "140px";
  expect(multiple.offsetHeight).toBeGreaterThan(36);
});

it("keeps sortable headers at the plain header text size", () => {
  render(
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead onSortChange={() => {}}>Name</TableHead>
          <TableHead>Region</TableHead>
        </TableRow>
      </TableHeader>
    </Table>
  );
  expect(getComputedStyle(screen.getByRole("button")).fontSize).toBe(getComputedStyle(screen.getByText("Region")).fontSize);
});
