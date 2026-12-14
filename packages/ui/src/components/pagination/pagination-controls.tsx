import {forwardRef, type ComponentProps} from "react";
import {ChevronFirst, ChevronLast, ChevronLeft, ChevronRight} from "lucide-react";
import {cn} from "../../lib/cn";
import {pearlControl} from "../../lib/glass";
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
      data-surface="pearl"
      className={cn(pearlControl, "flex min-w-0 items-center rounded-full p-1 text-sm tabular-nums", className)}
      {...props}
    >
      {jumpTo && <PaginationNavButton target={1} Icon={ChevronFirst} aria-label={labels.firstPage} {...backward} className={jump} />}
      <PaginationNavButton target={page - 1} Icon={ChevronLeft} aria-label={labels.previousPage} {...backward} className={step} />
      {jumpTo &&
        (pageSelector === "dropdown" ? (
          <PaginationPageSelect totalPages={totalPages} />
        ) : (
          <PaginationPageInput
            aria-label={labels.pageNumber}
            aria-description={labels.pageCount?.(totalPages)}
            onFocus={(event) => event.currentTarget.select()}
          />
        ))}
      <PaginationNavButton target={page + 1} Icon={ChevronRight} aria-label={labels.nextPage} {...forward} className={step} />
      {jumpTo && <PaginationNavButton target={totalPages} Icon={ChevronLast} aria-label={labels.lastPage} {...forward} className={jump} />}
    </div>
  );
});
PaginationControls.displayName = "PaginationControls";
