import {Badge} from "@rixl/ui/badge";
import {Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow} from "@rixl/ui/table";
import type {ControlValue, Example} from "./registry";
import {VirtualizedTable} from "./virtualized-table";
import virtualizedTableCode from "./virtualized-table.tsx?raw";

export const path = "table";
export const title = "Table";
export const description = "Present structured information in rows and columns.";
export const notes = [
  'Pass sort and onSortChange to TableHead for keyboard sorting with aria-sort. Use sticky="start" or "end" on both header and body cells to pin a column. TableHeader takes sticky to pin the header.',
  "The projects table in Patterns uses getTableSelection(visibleIds, selectedIds, setSelectedIds) with Checkbox. Spread selection.all on the page checkbox and selection.row(id) on each row checkbox. Set aria-selected on the row for the selected background.",
  'To virtualize rows, attach your virtualizer to a height-constrained overflow-auto element around Table and set containerClassName="overflow-visible" so that element owns scrolling. Use table-fixed and set column widths to keep them stable as rows change.',
  'Render the virtual window inside TableBody with stable row keys. Use aria-hidden="true" spacer rows with a full-width cell (colSpan) before and after the window, sized to the omitted rows. Set aria-rowcount on Table and a one-based aria-rowindex on each rendered row, counting header and footer rows as part of the table.',
].join(" ");

export function Showcase() {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Invoice</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-end">Amount</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell className="font-medium">INV-001</TableCell>
          <TableCell>
            <Badge variant="success">Paid</Badge>
          </TableCell>
          <TableCell className="text-end">$250.00</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}

function BasicExample(_props: {state: Record<string, ControlValue>}) {
  return (
    <Table containerClassName="w-full max-w-2xl">
      <TableCaption>A list of recent workspace invoices.</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Invoice</TableHead>
          <TableHead>Method</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-end">Amount</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell className="font-medium">INV-001</TableCell>
          <TableCell>Credit Card</TableCell>
          <TableCell>
            <Badge variant="success">Paid</Badge>
          </TableCell>
          <TableCell className="text-end">$250.00</TableCell>
        </TableRow>
        <TableRow>
          <TableCell className="font-medium">INV-002</TableCell>
          <TableCell>Bank Transfer</TableCell>
          <TableCell>
            <Badge variant="warning">Pending</Badge>
          </TableCell>
          <TableCell className="text-end">$150.00</TableCell>
        </TableRow>
        <TableRow>
          <TableCell className="font-medium">INV-003</TableCell>
          <TableCell>Credit Card</TableCell>
          <TableCell>
            <Badge variant="success">Paid</Badge>
          </TableCell>
          <TableCell className="text-end">$350.00</TableCell>
        </TableRow>
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell colSpan={3}>Total</TableCell>
          <TableCell className="text-end font-semibold">$750.00</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  );
}

function SelectedRowExample() {
  return (
    <Table containerClassName="w-full max-w-2xl">
      <TableHeader>
        <TableRow>
          <TableHead>Invoice</TableHead>
          <TableHead className="text-end">Amount</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow aria-selected="true">
          <TableCell className="font-medium">INV-001</TableCell>
          <TableCell className="text-end">$250.00</TableCell>
        </TableRow>
        <TableRow>
          <TableCell className="font-medium">INV-002</TableCell>
          <TableCell className="text-end">$150.00</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}

export const examples: Example[] = [
  {id: "basic", title: "Invoices table", render: BasicExample},
  {
    id: "selected",
    title: "Selected row",
    description: 'A row with aria-selected="true" gets the selected background.',
    render: SelectedRowExample,
    code: `<TableRow aria-selected="true">
  <TableCell>INV-001</TableCell>
</TableRow>`,
  },
  {
    id: "virtualized",
    title: "Virtualized rows",
    description: "Scroll through 10,000 invoices with a pinned header and only ten data rows mounted at a time.",
    render: VirtualizedTable,
    code: virtualizedTableCode,
  },
];
