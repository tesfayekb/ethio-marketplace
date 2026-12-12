import { useQuery } from "@tanstack/react-query";
import { useCallback, useState } from "react";

import type { NoticePage } from "./notices-service";

/**
 * Stage 2 (LS2H Part 2) — A NOTICE LIST'S PAGES, for the member page and the staff page: the first
 * page through the one query (its loading, its failure and Retry are the query's), and each further
 * page appended on Show more by the id the door answered. A failed further page keeps the rows drawn
 * and the Show more control, so the person can ask again.
 */
export function useNoticePages<T>(
  queryKey: readonly unknown[],
  read: (before: string | null) => Promise<NoticePage<T>>,
  enabled = true,
) {
  const first = useQuery({ queryKey, queryFn: () => read(null), retry: false, enabled });
  const [more, setMore] = useState<readonly NoticePage<T>[]>([]);
  const [moreLoading, setMoreLoading] = useState(false);
  const last = more.length > 0 ? more[more.length - 1] : first.data;
  const next = last?.next ?? null;
  const onMore = useCallback(() => {
    if (next === null || moreLoading) return;
    setMoreLoading(true);
    read(next).then(
      (page) => {
        setMore((pages) => [...pages, page]);
        setMoreLoading(false);
      },
      () => setMoreLoading(false),
    );
  }, [next, moreLoading, read]);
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
