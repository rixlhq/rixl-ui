import {forwardRef, type ComponentProps} from "react";
import {cn} from "../../lib/cn";

export type TableRowProps = ComponentProps<"tr">;
export type TableCellProps = ComponentProps<"td"> & {sticky?: "start" | "end"};

export function stickyColumn(side: TableCellProps["sticky"]) {
  return side && cn("sticky z-1 bg-rixl-bg in-aria-selected:bg-rixl-surface-muted", side === "start" ? "start-0" : "end-0");
}

/** A row reads as selected from `aria-selected="true"`, the accessible attribute on a selectable grid row. */
export const TableRow = forwardRef<HTMLTableRowElement, TableRowProps>(({className, ...props}, ref) => (
  <tr
    ref={ref}
    data-slot="table-row"
    className={cn(
      "hover:bg-rixl-surface-muted/75 aria-selected:bg-rixl-surface-muted border-b border-rixl-border transition-colors duration-(--rixl-motion-fast) ease-out motion-reduce:transition-none",
      className
    )}
    {...props}
  />
));
TableRow.displayName = "TableRow";

export const TableCell = forwardRef<HTMLTableCellElement, TableCellProps>(({className, sticky, ...props}, ref) => (
  <td
    ref={ref}
    data-slot="table-cell"
    className={cn(
      "p-2 align-middle whitespace-nowrap [&:has([role=checkbox])]:pe-0 [&>[role=checkbox]]:translate-y-[2px]",
      stickyColumn(sticky),
      className
    )}
    {...props}
  />
));
TableCell.displayName = "TableCell";
