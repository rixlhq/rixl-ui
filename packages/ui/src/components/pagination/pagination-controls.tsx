import {forwardRef, useId, type ComponentProps} from "react";
import {ChevronFirst, ChevronLast, ChevronLeft, ChevronRight} from "lucide-react";
import {cn} from "../../lib/cn";
import {PaginationNavButton} from "./pagination-nav-button";
import {PaginationPageInput} from "./pagination-page-input";
import {PaginationPageSelect} from "./pagination-page-select";
import {usePaginationContext} from "./use-pagination-context";

export type PaginationControlsProps = Omit<ComponentProps<"div">, "children"> & {
  /** `full` renders first, previous, a page input, next and last; `simple` renders previous and next. Default `full`. */
  controls?: "full" | "simple";
  /** `dropdown` renders a Select of pages in place of the page input. Default `input`. */
  pageSelector?: "input" | "dropdown";
};

function PageSelector({totalPages, dropdown}: {totalPages: number; dropdown: boolean}) {
  const id = useId();
  const {labels} = usePaginationContext();
  return (
    <div className={cn("@container flex min-w-0 items-center justify-center gap-1.5", totalPages >= 1000 ? "w-36" : "w-24")}>
      {dropdown ? (
        <PaginationPageSelect totalPages={totalPages} describedBy={id} />
      ) : (
        <PaginationPageInput aria-label={labels.pageNumber} aria-describedby={id} onFocus={(event) => event.currentTarget.select()} />
      )}
      {/* Give the field the full remaining width before shrinking a navigation target. */}
      <span
        id={id}
        className={cn(
          "min-w-0 truncate text-rixl-fg-muted",
          totalPages < 10 ? "@max-[4.25rem]:hidden" : "@max-[5.5rem]:hidden",
          totalPages >= 1000 && "@max-[8rem]:hidden"
        )}
      >
        / {totalPages}
      </span>
    </div>
  );
}

export const PaginationControls = forwardRef<HTMLDivElement, PaginationControlsProps>(function PaginationControls(
  {controls = "full", pageSelector = "input", className, ...props},
  ref
) {
  const {page, totalPages, hasNextPage, setPage, labels} = usePaginationContext();
  const jumpTo = controls === "full" && totalPages !== undefined;
  const backward = {setPage, disabled: page <= 1};
  const forward = {setPage, disabled: !hasNextPage};
  const jump = "text-rixl-fg-muted";
  const step = "[&_svg:not([class*='size-'])]:size-5";
  return (
    <div
      ref={ref}
      data-slot="pagination-controls"
      className={cn("flex min-w-0 items-center rounded-lg bg-rixl-surface-muted p-1 text-sm tabular-nums", className)}
      {...props}
    >
      {jumpTo && <PaginationNavButton target={1} Icon={ChevronFirst} aria-label={labels.firstPage} {...backward} className={jump} />}
      <PaginationNavButton target={page - 1} Icon={ChevronLeft} aria-label={labels.previousPage} {...backward} className={step} />
      {jumpTo && <PageSelector totalPages={totalPages} dropdown={pageSelector === "dropdown"} />}
      <PaginationNavButton target={page + 1} Icon={ChevronRight} aria-label={labels.nextPage} {...forward} className={step} />
      {jumpTo && <PaginationNavButton target={totalPages} Icon={ChevronLast} aria-label={labels.lastPage} {...forward} className={jump} />}
    </div>
  );
});
PaginationControls.displayName = "PaginationControls";
