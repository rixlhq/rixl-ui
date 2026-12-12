import {forwardRef, type KeyboardEvent} from "react";
import {cn} from "../../lib/cn";
import {Input, type InputProps} from "../input";
import {usePaginationContext} from "./use-pagination-context";
import {usePageDraft} from "./use-page-draft";

export type PaginationPageInputProps = InputProps;

function parseStrictPage(draft: string): number | null {
  const trimmed = draft.trim();
  if (!/^\d+$/.test(trimmed)) return null;
  return Number(trimmed);
}

/** Strict integer page entry with invalid-draft recovery. */
export const PaginationPageInput = forwardRef<HTMLInputElement, PaginationPageInputProps>(
  ({onChange, onBlur, onKeyDown, className, ...props}, ref) => {
    const {page, totalPages, setPage} = usePaginationContext();
    const {value, setDraft, resetDraft} = usePageDraft(page);

    const commit = (raw: string) => {
      const parsed = parseStrictPage(raw);
      if (parsed === null || totalPages === undefined) {
        resetDraft();
        return;
      }
      const target = Math.min(Math.max(1, parsed), totalPages);
      setDraft(String(target));
      if (target !== page) setPage(target);
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
      if (event.key === "Enter") commit(event.currentTarget.value);
      else if (event.key === "Escape") resetDraft();
      onKeyDown?.(event);
    };

    return (
      <Input
        ref={ref}
        data-slot="pagination-page-input"
        inputMode="numeric"
        className={cn("h-11 w-16 min-w-11 bg-rixl-surface px-1 text-center font-medium tabular-nums", className)}
        value={value}
        onChange={(event) => {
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
