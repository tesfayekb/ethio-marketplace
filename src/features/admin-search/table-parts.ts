import type { DataTableColumn } from "@/components/shell/data-table";
import type { useKeptPage } from "@/components/shell/use-kept-page";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";

/** What the page hands each of its blocks. */
export interface BlockProps {
  guard: GuardFn;
  /** Whether the caller may change these rows; each door checks again (F3). */
  mayWrite: boolean;
  /** A read or a write of the console is in flight: the verbs wait (INC-558's class). */
  settling: boolean;
  /** Tells the page what was done, in words that name the action only. */
  onDone: (words: string) => void;
}

/** L5B2 (Stage 5) — a table's columns as its Columns button lists them. */
export function columnChoices<T>(
  columns: readonly DataTableColumn<T>[],
  locked: readonly string[],
) {
  return columns.map((column) => ({
    key: column.key,
    label: String(column.header),
    locked: locked.includes(column.key),
  }));
}

/** The footer's moves over a block whose rows arrive whole. */
export function pagerOf(kept: ReturnType<typeof useKeptPage>) {
  const { page, pageSize, pageSizeOptions, setPage, setPageSize } = kept;
  return {
    offset: page * pageSize,
    pageSize,
    pageSizeOptions,
    onPrevious: () => setPage((current) => Math.max(0, current - 1)),
    onNext: () => setPage((current) => current + 1),
    onPage: setPage,
    onPageSize: setPageSize,
  };
}
