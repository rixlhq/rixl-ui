import {forwardRef, type ComponentProps} from "react";
import {cn} from "../../lib/cn";
import {ArrowUp, ArrowDown, ArrowUpDown} from "lucide-react";
import {Button} from "../button";
import {stickyColumn, type TableCellProps} from "./row";

export type TableHeaderProps = ComponentProps<"thead"> & {sticky?: boolean};
export type TableSort = "ascending" | "descending";
export type TableHeadProps = ComponentProps<"th"> &
  Pick<TableCellProps, "sticky"> & {
    sort?: TableSort;
    onSortChange?: (direction: TableSort) => void;
  };
const sortIcons = {ascending: ArrowUp, descending: ArrowDown, none: ArrowUpDown};

/**
 * `sticky` pins the header to the top of the scroll context. The top offset is
 * `0` by default — pass `className="top-N"` when it sits under a fixed toolbar.
 * A sticky header needs the page (or the container via `containerClassName`
 * `overflow-y`) to be the vertical scroller.
 */
export const TableHeader = forwardRef<HTMLTableSectionElement, TableHeaderProps>(({className, sticky, ...props}, ref) => (
  <thead
    ref={ref}
    data-slot="table-header"
    className={cn(
      "[&_tr]:border-b",
      sticky &&
        "sticky top-0 z-10 bg-rixl-bg/90 backdrop-blur-sm [@media(prefers-reduced-transparency:reduce)]:bg-rixl-bg [@media(prefers-reduced-transparency:reduce)]:backdrop-blur-none",
      className
    )}
    {...props}
  />
));
TableHeader.displayName = "TableHeader";

export const TableHead = forwardRef<HTMLTableCellElement, TableHeadProps>(
  ({className, sticky, sort, onSortChange, children, ...props}, ref) => {
    const Icon = sortIcons[sort ?? "none"];
    return (
      <th
        ref={ref}
        data-slot="table-head"
        aria-sort={sort}
        className={cn(
          "text-rixl-fg-muted h-10 px-2 text-start align-middle text-xs font-semibold [&:has([role=checkbox])]:pe-0 [&>[role=checkbox]]:translate-y-[2px]",
          stickyColumn(sticky),
          className
        )}
        {...props}
      >
        {onSortChange ? (
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="-mx-1 min-h-11 px-1 text-inherit text-[length:inherit] leading-[inherit]"
            onClick={() => onSortChange(sort === "ascending" ? "descending" : "ascending")}
          >
            {children}
            <Icon aria-hidden="true" />
          </Button>
        ) : (
          children
        )}
      </th>
    );
  }
);
TableHead.displayName = "TableHead";
