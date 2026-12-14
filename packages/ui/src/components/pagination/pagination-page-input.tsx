import {forwardRef, useRef, type KeyboardEvent} from "react";
import {cn} from "../../lib/cn";
import {Input, type InputProps} from "../input";
import {usePaginationContext} from "./use-pagination-context";
import {usePageDraft} from "./use-page-draft";

export type PaginationPageInputProps = InputProps;

function parsePage(draft: string, totalPages?: number): number | null {
  const trimmed = draft.trim();
  if (totalPages === undefined || !/^\d+$/.test(trimmed)) return null;
  return Math.min(Math.max(1, Number(trimmed)), totalPages);
}

/** Strict integer page entry with invalid-draft recovery. */
export const PaginationPageInput = forwardRef<HTMLInputElement, PaginationPageInputProps>(
  ({onChange, onBlur, onKeyDown, className, ...props}, ref) => {
    const {page, totalPages, setPage} = usePaginationContext();
    const {value, setDraft, resetDraft} = usePageDraft(page);
    const edited = useRef(false);

    const commit = (raw: string) => {
      // A controlled parent may still be fetching the requested page when focus leaves.
      if (!edited.current) return;
      edited.current = false;
      const target = parsePage(raw, totalPages);
      if (target === null) return resetDraft();
      setDraft(String(target));
      if (target !== page) setPage(target);
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented || event.nativeEvent.isComposing) return;
      if (event.key === "Enter") {
        event.preventDefault();
        commit(event.currentTarget.value);
      } else if (event.key === "Escape") {
        edited.current = false;
        resetDraft();
      }
    };

    return (
      <Input
        ref={ref}
        data-slot="pagination-page-input"
        inputMode="numeric"
        className={cn("h-11 w-16 min-w-11 rounded-full bg-rixl-surface px-1 text-center font-medium tabular-nums", className)}
        value={value}
        onChange={(event) => {
          edited.current = true;
          setDraft(event.target.value);
          onChange?.(event);
        }}
        onBlur={(event) => {
          commit(event.target.value);
          onBlur?.(event);
        }}
        onKeyDown={handleKeyDown}
        {...props}
      />
    );
  }
);
PaginationPageInput.displayName = "PaginationPageInput";
