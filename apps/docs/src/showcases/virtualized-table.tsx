import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow} from "@rixl/ui/table";
import {useRef, useState, type UIEvent} from "react";

const rowCount = 10_000;
const rowHeightRem = 2.5;
const viewportRows = 6;
const overscan = 2;
const windowSize = viewportRows + 2 * overscan;

function SpacerRow({rows}: {rows: number}) {
  if (rows === 0) return null;
  return (
    <tr aria-hidden="true">
      <TableCell colSpan={2} className="p-0" style={{height: `${rows * rowHeightRem}rem`}} />
    </tr>
  );
}

export function VirtualizedTable() {
  const headerRow = useRef<HTMLTableRowElement>(null);
  const [start, setStart] = useState(0);
  const end = start + windowSize;
  const rowStyle = {height: `${rowHeightRem}rem`};

  function updateWindow({currentTarget}: UIEvent<HTMLElement>) {
    // Measure in CSS pixels so the math follows the reader's root font size.
    const rowHeight = headerRow.current?.getBoundingClientRect().height;
    if (!rowHeight) return;
    const firstVisible = Math.floor(currentTarget.scrollTop / rowHeight);
    setStart(Math.max(0, Math.min(firstVisible - overscan, rowCount - windowSize)));
  }

  return (
    <section
      aria-label="Scroll invoices"
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- Keep the scroll viewport reachable by keyboard across browsers.
      tabIndex={0}
      className="overflow-auto [overflow-anchor:none] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rixl-focus-ring"
      style={{height: `${viewportRows * rowHeightRem}rem`}}
      onScroll={updateWindow}
    >
      <Table aria-label="Invoices" aria-rowcount={rowCount + 1} className="table-fixed" containerClassName="overflow-visible">
        <TableHeader sticky>
          <TableRow ref={headerRow} aria-rowindex={1} style={rowStyle}>
            <TableHead scope="col" className="w-1/2">
              Invoice
            </TableHead>
            <TableHead scope="col" className="text-end">
              Amount
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <SpacerRow rows={start} />
          {Array.from({length: windowSize}, (_, offset) => {
            const index = start + offset;
            const id = `INV-${String(index + 1).padStart(5, "0")}`;
            return (
              <TableRow key={id} aria-rowindex={index + 2} style={rowStyle}>
                <TableCell className="font-medium">{id}</TableCell>
                <TableCell className="text-end">${((index % 10) + 1) * 25}.00</TableCell>
              </TableRow>
            );
          })}
          <SpacerRow rows={rowCount - end} />
        </TableBody>
      </Table>
    </section>
  );
}
