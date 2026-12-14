import {forwardRef, type ComponentProps} from "react";
import {cn} from "../../lib/cn";
import type {PaginationLabels} from "./pagination-labels";
import {PaginationControls, type PaginationControlsProps} from "./pagination-controls";
import {PaginationInfo, type PaginationInfoProps} from "./pagination-info";
import {PaginationPageSize, type PaginationPageSizeProps} from "./pagination-page-size";
import {PaginationSeparator} from "./pagination-separator";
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
  const {className, children, text, setPerPage, pageSizeOptions, controls, pageSelector, navProps, ...provider} = usePaginationView(props);
  const {perPage} = provider.normalized;
  return (
    <nav
      ref={ref}
      data-slot="pagination"
      aria-label={provider.labels.navigation}
      className={cn("flex w-full flex-wrap items-center justify-center gap-x-4 gap-y-2", children == null && "@container", className)}
      {...navProps}
    >
      <PaginationProvider {...provider}>
        {children ?? (
          <>
            <div className="flex flex-col items-center gap-x-4 gap-y-2 @sm:me-auto @sm:flex-row">
              <PaginationInfo>{text}</PaginationInfo>
              {setPerPage && perPage !== undefined && (
                <>
                  <PaginationSeparator className="hidden @sm:block" />
                  <PaginationPageSize
                    value={perPage}
                    options={pageSizeOptions}
                    onChange={(size) => {
                      setPerPage(size);
                      provider.setPage(1);
                    }}
                  />
                </>
              )}
            </div>
            <PaginationControls controls={controls} pageSelector={pageSelector} />
          </>
        )}
      </PaginationProvider>
    </nav>
  );
});
Pagination.displayName = "Pagination";
