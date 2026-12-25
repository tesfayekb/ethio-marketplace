import { useQuery } from "@tanstack/react-query";
import { useCallback, useMemo, useState } from "react";

import type { ListPage } from "@/features/notices/use-notice-pages";

/** The marks of the pages before the one drawn, for one list (its key's own text). */
type Held = Readonly<{ of: string; marks: readonly string[] }>;
const NO_MARKS: readonly string[] = [];

/**
 * lovable-lx2 part 2a — AN INBOX LIST'S PAGES, one page of the door at a time (the table's own
 * keyset pager, DataTable's `keyset`): the doors page by the last row's time and id and answer
 * `more`, so there is no total and no page number. Next reads the page after the mark the drawn
 * page answered; Previous returns to the page before; a list whose filters change (another key)
 * starts at its first page. Each page is its own query, so a write that marks the list stale reads
 * the drawn page again.
 */
export function useInboxPages<T>(
  key: readonly unknown[],
  read: (mark: string | null) => Promise<ListPage<T>>,
) {
  const of = JSON.stringify(key);
  const [held, setHeld] = useState<Held>({ of, marks: NO_MARKS });
  const marks = held.of === of ? held.marks : NO_MARKS;
  const mark = marks.at(-1) ?? null;
  const query = useQuery({
    queryKey: [...key, mark],
    queryFn: () => read(mark),
    retry: false,
  });
  const next = query.data?.next ?? null;
  const onFirst = useCallback(() => setHeld({ of, marks: NO_MARKS }), [of]);
  const items = query.data?.items;
  const rows = useMemo(() => (items === undefined ? undefined : [...items]), [items]);
  return {
    loading: query.isPending,
    error: query.error ?? undefined,
    onRetry: () => void query.refetch(),
    /** What DataTable's `serverPage` takes: the door's page as it answered, never sliced. */
    serverPage: {
      rows,
      busy: query.isFetching,
      first: marks.length === 0,
      onFirst,
    },
    /** What DataTable's `keyset` takes. */
    keyset: {
      hasPrevious: marks.length > 0,
      hasNext: next !== null,
      busy: query.isFetching,
      onPrevious: () => setHeld({ of, marks: marks.slice(0, -1) }),
      onNext: () => {
        if (next !== null) setHeld({ of, marks: [...marks, next] });
      },
    },
  };
}
