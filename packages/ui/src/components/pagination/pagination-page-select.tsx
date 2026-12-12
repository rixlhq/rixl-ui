import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "../select";
import {usePaginationContext} from "./use-pagination-context";

/** A Select of every page, for `PaginationControls pageSelector="dropdown"`. */
export function PaginationPageSelect({totalPages, describedBy}: {totalPages: number; describedBy: string}) {
  const {page, setPage, labels} = usePaginationContext();
  return (
    // Base UI keys items by string, so the page number crosses the Select as text.
    <Select value={String(page)} onValueChange={(next) => setPage(Number(next))}>
      <SelectTrigger
        data-slot="pagination-page-select"
        aria-label={labels.pageNumber}
        aria-describedby={describedBy}
        className="h-11 w-16 min-w-11 justify-center gap-1 bg-rixl-surface px-1 font-medium"
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {Array.from({length: totalPages}, (_, index) => (
          <SelectItem key={index + 1} value={String(index + 1)}>
            {index + 1}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
