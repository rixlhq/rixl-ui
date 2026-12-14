import {forwardRef, type ComponentProps} from "react";
import {cn} from "../../lib/cn";
import type {PaginationLabels} from "./pagination-labels";
import {PaginationControls, type PaginationControlsProps} from "./pagination-controls";
import {PaginationInfo, type PaginationInfoProps} from "./pagination-info";
import {PaginationPageSize, type PaginationPageSizeProps} from "./pagination-page-size";
import type {PaginationTotals} from "./normalize-pagination";
import {PaginationProvider} from "./pagination-provider";
import {usePaginationView} from "./use-pagination-view";

export type PaginationProps = ComponentProps<"nav"> &
  PaginationTotals & {
    /** 1-indexed current page. Clamped for display when out of range. Defaults to 1. */
    page?: number;
    /** Called with the 1-indexed target page. */
    setPage: (page: number) => void;
    /** `full` renders first, previous, a page input, next and last; `simple` renders previous and next. Default layout only. */
    controls?: PaginationControlsProps["controls"];
    /** Replace the page input with a dropdown for short lists. Default layout only. */
    pageSelector?: PaginationControlsProps["pageSelector"];
    /** With perPage, show a size picker in the default layout. Changing the size also requests page 1. */
    setPerPage?: PaginationPageSizeProps["onChange"];
    /** Choices for the default size picker. Defaults to [25, 50, 100, 250]. */
    pageSizeOptions?: PaginationPageSizeProps["options"];
    /** Names for the landmark and the controls, and the default info text. Each defaults to the locale provider's string, then English. */
    labels?: Partial<PaginationLabels>;
    /** Info text for the default layout. Compose `PaginationInfo` instead when you pass `children`. */
    text?: PaginationInfoProps["children"];
  };

/**
 * Pass `totalCount` with `perPage`, or `hasNextPage` when the total is
 * unknown. Supply `setPerPage` to offer page sizes, or compose the parts
 * as children for a custom layout or page reset policy.
 */
export const Pagination = forwardRef<HTMLElement, PaginationProps>((props, ref) => {
  const view = usePaginationView(props);
  const {normalized, setPage, labels, setPerPage} = view;
  return (
    <nav
      ref={ref}
      data-slot="pagination"
      aria-label={labels.navigation}
      className={cn(
        "flex w-full flex-wrap items-center justify-center gap-x-4 gap-y-2",
        view.children == null && "@container",
        view.className
      )}
      {...view.navProps}
    >
      <PaginationProvider normalized={normalized} setPage={setPage} labels={labels}>
        {view.children ?? (
          <>
            <PaginationInfo className="@min-[26rem]:me-auto">{view.text}</PaginationInfo>
            {setPerPage && normalized.perPage !== undefined && (
              <PaginationPageSize
                value={normalized.perPage}
                options={view.pageSizeOptions}
                onChange={(size) => {
                  setPerPage(size);
                  setPage(1);
                }}
              />
            )}
            <PaginationControls controls={view.controls} pageSelector={view.pageSelector} />
          </>
        )}
      </PaginationProvider>
    </nav>
  );
});
Pagination.displayName = "Pagination";
