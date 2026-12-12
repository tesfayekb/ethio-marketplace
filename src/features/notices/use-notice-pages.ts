import { useQuery } from "@tanstack/react-query";
import { useCallback, useState } from "react";

import type { NoticePage } from "./notices-service";

type Held<T> = Readonly<{ stamp: number; pages: readonly NoticePage<T>[] }>;
/** One shared empty list, so a render with no held page never builds a new array. */
const NO_PAGES: readonly never[] = [];

/**
 * Stage 2 (LS2H Part 2) — A NOTICE LIST'S PAGES, for the member page and the staff page: the first
 * page through the one query (its loading, its failure and Retry are the query's), and each further
 * page appended on Show more by the id the door answered. A failed further page keeps the rows drawn
 * and the Show more control, so the person can ask again.
 *
 * A further page is held with the first page's `dataUpdatedAt` at the time it was read, and is
 * drawn only while the first page still carries that stamp. When the first page answers again (a
 * refetch) the held further pages are dropped: the list then shows the fresh first page and its own
 * Show more, so no row can fall between two pages read at different times.
 */
export function useNoticePages<T>(
  queryKey: readonly unknown[],
  read: (before: string | null) => Promise<NoticePage<T>>,
  enabled = true,
) {
  const first = useQuery({ queryKey, queryFn: () => read(null), retry: false, enabled });
  const stamp = first.dataUpdatedAt;
  const [held, setHeld] = useState<Held<T>>({ stamp: 0, pages: NO_PAGES });
  const [moreLoading, setMoreLoading] = useState(false);
  const more = held.stamp === stamp ? held.pages : NO_PAGES;
  const last = more.length > 0 ? more[more.length - 1] : first.data;
  const next = last?.next ?? null;
  const onMore = useCallback(() => {
    if (next === null || moreLoading) return;
    setMoreLoading(true);
    read(next).then(
      (page) => {
        setHeld((now) => ({ stamp, pages: now.stamp === stamp ? [...now.pages, page] : [page] }));
        setMoreLoading(false);
      },
      () => setMoreLoading(false),
    );
  }, [next, moreLoading, read, stamp]);
  return {
    items: [...(first.data?.items ?? []), ...more.flatMap((page) => page.items)],
    next,
    loading: first.isPending,
    error: first.error ?? undefined,
    read: first.isSuccess,
    onRetry: () => void first.refetch(),
    onMore,
    moreLoading,
  };
}
