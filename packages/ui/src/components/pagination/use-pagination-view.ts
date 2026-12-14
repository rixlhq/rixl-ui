import type {PaginationProps} from "./pagination";
import {normalizePagination, type NormalizedPagination} from "./normalize-pagination";
import {useTranslations} from "../locale/use-translations";
import {DEFAULT_PAGINATION_LABELS, type PaginationLabels} from "./pagination-labels";

export type PaginationView = Pick<PaginationProps, "setPerPage" | "pageSizeOptions" | "pageSelector"> & {
  className?: string;
  children?: PaginationProps["children"];
  controls: PaginationProps["controls"];
  text: PaginationProps["text"];
  normalized: NormalizedPagination;
  setPage: (page: number) => void;
  labels: PaginationLabels;
  navProps: Record<string, unknown>;
};

export function usePaginationView({
  className,
  children,
  page,
  setPage,
  perPage,
  setPerPage,
  pageSizeOptions,
  pageSelector,
  totalCount,
  hasNextPage,
  controls,
  labels,
  text,
  ...navProps
}: PaginationProps): PaginationView {
  const mergedLabels = useTranslations("pagination", DEFAULT_PAGINATION_LABELS, labels);
  return {
    className,
    children,
    controls,
    setPerPage,
    pageSizeOptions,
    pageSelector,
    text,
    normalized: normalizePagination({page, perPage, totalCount, hasNextPage}),
    setPage,
    labels: mergedLabels,
    navProps,
  };
}
