import {forwardRef, type ComponentProps, type ReactNode} from "react";
import {cn} from "../../lib/cn";
import {usePaginationContext} from "./use-pagination-context";
import type {PaginationContextValue} from "./pagination-context";

export type PaginationInfoState = Pick<PaginationContextValue, "page" | "perPage" | "totalCount" | "totalPages" | "pageShowingRange">;

export type PaginationInfoProps = Omit<ComponentProps<"span">, "children"> & {
  /** Text, or a function of the page state. Defaults to `Showing <range> of <total>`, or `Page <n>` when the total is unknown. */
  children?: ReactNode | ((state: PaginationInfoState) => ReactNode);
};

export const PaginationInfo = forwardRef<HTMLSpanElement, PaginationInfoProps>(({className, children, ...props}, ref) => {
  const {page, perPage, totalCount, totalPages, pageShowingRange, labels} = usePaginationContext();
  let content = children;
  if (typeof content === "function") {
    content = content({page, perPage, totalCount, totalPages, pageShowingRange});
  } else if (content == null) {
    content = pageShowingRange === undefined || totalCount === undefined ? labels.page(page) : labels.showing(pageShowingRange, totalCount);
  }
  return (
    <span
      ref={ref}
      data-slot="pagination-info"
      aria-live="polite"
      aria-atomic="true"
      className={cn("text-center text-sm tabular-nums wrap-anywhere text-rixl-fg-muted", className)}
      {...props}
    >
      {content}
    </span>
  );
});
PaginationInfo.displayName = "PaginationInfo";
