import {afterEach, expect, it, vi} from "vitest";
import {cleanup, render} from "@testing-library/react";
import {userEvent} from "vitest/browser";
import {getTableSelection, Table, TableHeader, TableHead, TableRow, TableBody, TableCell} from "../index";

afterEach(cleanup);

it.each(["ltr", "rtl"])("keeps the first column pinned while sorting with the keyboard in %s", async (dir) => {
  const sort = vi.fn();
  const {getByRole} = render(
    <div dir={dir} style={{width: 240}}>
      <Table style={{width: 480, tableLayout: "fixed"}}>
        <TableHeader>
          <TableRow>
            <TableHead sticky="start" sort="ascending" onSortChange={sort}>
              Project
            </TableHead>
            <TableHead>Owner</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell sticky="start">Studio</TableCell>
            <TableCell>Alex</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>
  );
  const header = getByRole("columnheader", {name: "Project"});
  expect(header).toHaveAttribute("aria-sort", "ascending");
  getByRole("button").focus();
  await userEvent.keyboard("{Enter}");
  expect(sort).toHaveBeenCalledWith("descending");
  const scroll = getByRole("table").parentElement!;
  const cell = getByRole("cell", {name: "Studio"});
  const start = cell.getBoundingClientRect().left;
  scroll.scrollLeft = dir === "rtl" ? -120 : 120;
  expect(Math.abs(scroll.scrollLeft)).toBe(120);
  expect(cell.getBoundingClientRect().left).toBeCloseTo(start);
  expect(header.getBoundingClientRect().left).toBeCloseTo(start);
});

it("selects the visible rows and preserves selections on other pages", () => {
  const change = vi.fn();
  const selection = getTableSelection(["a", "b"], ["a", "c"], change);
  expect(selection.all.indeterminate).toBe(true);
  selection.all.onCheckedChange(true);
  expect(change).toHaveBeenLastCalledWith(["a", "c", "b"]);
  selection.all.onCheckedChange(false);
  expect(change).toHaveBeenLastCalledWith(["c"]);
  selection.row("a").onCheckedChange(false);
  expect(change).toHaveBeenLastCalledWith(["c"]);
  expect(getTableSelection([], ["a"], change).all.disabled).toBe(true);
});
