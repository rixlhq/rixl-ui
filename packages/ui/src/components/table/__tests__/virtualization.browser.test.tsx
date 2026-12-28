import {useState} from "react";
import {cleanup, render, within} from "@testing-library/react";
import {afterEach, expect, it} from "vitest";
import {axeViolations} from "../../../../test/a11y";
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow} from "../index";

const rowCount = 10_000;
const rowHeight = 40;
const viewportHeight = 240;
const windowSize = Math.ceil(viewportHeight / rowHeight) + 2;

function SpacerRow({rows}: {rows: number}) {
  if (rows === 0) return null;
  return (
    <tr aria-hidden="true">
      <td colSpan={2} className="p-0" style={{height: rows * rowHeight}} />
    </tr>
  );
}

function WindowedTable() {
  const [start, setStart] = useState(0);
  const end = start + windowSize;

  return (
    <div
      role="region"
      aria-label="Invoice results"
      tabIndex={0}
      className="overflow-auto"
      style={{height: viewportHeight}}
      onScroll={({currentTarget}) => setStart(Math.min(Math.floor(currentTarget.scrollTop / rowHeight), rowCount - windowSize))}
    >
      <Table aria-label="Invoices" aria-rowcount={rowCount + 1} className="table-fixed" containerClassName="overflow-visible">
        <TableHeader sticky>
          <TableRow aria-rowindex={1}>
            <TableHead scope="col" className="w-1/3">
              Invoice
            </TableHead>
            <TableHead scope="col">Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <SpacerRow rows={start} />
          {Array.from({length: windowSize}, (_, offset) => {
            const index = start + offset;
            return (
              <TableRow key={index} aria-rowindex={index + 2} style={{height: rowHeight}}>
                <TableCell>Invoice {index + 1}</TableCell>
                <TableCell>Paid</TableCell>
              </TableRow>
            );
          })}
          <SpacerRow rows={rowCount - end} />
        </TableBody>
      </Table>
    </div>
  );
}

afterEach(cleanup);

it("scrolls a windowed native table to its final row with the header pinned", async () => {
  const {getByRole} = render(<WindowedTable />);
  const viewport = getByRole("region", {name: "Invoice results"});
  const table = getByRole("table", {name: "Invoices"});
  const cells = within(table);
  const header = cells.getByRole("columnheader", {name: "Invoice"});
  const initialHeader = header.getBoundingClientRect();

  expect(table).toHaveAttribute("aria-rowcount", String(rowCount + 1));
  expect(cells.getAllByRole("row")).toHaveLength(windowSize + 1);
  expect(cells.queryByRole("cell", {name: "Invoice 10000"})).toBeNull();

  viewport.scrollTop = 5000 * rowHeight;
  const middle = await cells.findByRole("row", {name: "Invoice 5001 Paid"});
  expect(middle).toHaveAttribute("aria-rowindex", "5002");
  expect(middle.getBoundingClientRect().top).toBeCloseTo(header.getBoundingClientRect().bottom, 0);
  expect(cells.getAllByRole("row")).toHaveLength(windowSize + 1);

  viewport.scrollTop = viewport.scrollHeight;
  const last = await cells.findByRole("row", {name: "Invoice 10000 Paid"});
  expect(last).toHaveAttribute("aria-rowindex", String(rowCount + 1));
  expect(cells.queryByRole("cell", {name: "Invoice 1"})).toBeNull();
  expect(last.getBoundingClientRect().bottom).toBeCloseTo(viewport.getBoundingClientRect().bottom, 0);
  expect(header.getBoundingClientRect().top).toBeCloseTo(initialHeader.top, 0);
  expect(header.getBoundingClientRect().width).toBeCloseTo(initialHeader.width, 0);
  expect(await axeViolations(document.body)).toEqual([]);
});
