import { useQuery } from "@tanstack/react-query";
import { useCallback, useRef, useState } from "react";

/**
 * LX1 part 1 — the page this hook holds: its rows and the next page's mark. The notices' own page
 * (with its unseen count) and a conversations page both fit it.
 */
export type ListPage<T> = Readonly<{ items: readonly T[]; next: string | null }>;

type Held<T> = Readonly<{ stamp: number; pages: readonly ListPage<T>[] }>;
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
 * Show more, so no row can fall between two pages read at different times. A window focus does not
 * refetch while further pages are held (INC-1594).
 */
export function useNoticePages<T>(
  queryKey: readonly unknown[],
  read: (before: string | null) => Promise<ListPage<T>>,
  enabled = true,
) {
  const [held, setHeld] = useState<Held<T>>({ stamp: 0, pages: NO_PAGES });
  // INC-1594 — a window focus never refetches the first page while further pages are drawn, so
  // the list does not fold back after Show more; Retry and a refresh after a write still do.
  const holding = useRef(false);
  const first = useQuery({
    queryKey,
    queryFn: () => read(null),
    retry: false,
    enabled,
    refetchOnWindowFocus: () => !holding.current,
  });
  const stamp = first.dataUpdatedAt;
  const [moreLoading, setMoreLoading] = useState(false);
  const [moreFailure, setMoreFailure] = useState<{ stamp: number; error: unknown } | null>(null);
  const more = held.stamp === stamp ? held.pages : NO_PAGES;
  holding.current = more.length > 0;
  const last = more.length > 0 ? more[more.length - 1] : first.data;
  const next = last?.next ?? null;
  const onMore = useCallback(() => {
    if (next === null || moreLoading) return;
    setMoreLoading(true);
    setMoreFailure(null);
    read(next).then(
      (page) => {
        setHeld((now) => ({ stamp, pages: now.stamp === stamp ? [...now.pages, page] : [page] }));
        setMoreLoading(false);
      },
      (error: unknown) => {
        setMoreFailure({ stamp, error });
        setMoreLoading(false);
      },
    );
  }, [next, moreLoading, read, stamp]);
  return {
    items: [...(first.data?.items ?? []), ...more.flatMap((page) => page.items)],
    next,
    loading: first.isPending,
    error: first.error ?? undefined,
    read: first.isSuccess,
    /** When the first page last answered; 0 until it has. One number a read, whatever re-renders. */
    answeredAt: stamp,
    onRetry: () => void first.refetch(),
    onMore,
    moreLoading,
    moreError: moreFailure?.stamp === stamp ? moreFailure.error : undefined,
  };
}

/** What the hook hands a list: its rows, its states and the next page's act. */
export type NoticePages<T> = ReturnType<typeof useNoticePages<T>>;
