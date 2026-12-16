import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";

import type { NoticePanel } from "@/config/panels.types";
import { logOnDemandFailure } from "@/lib/on-demand-failure";
import { refreshAfterWrite } from "@/lib/refresh-after-write";

import { UNSEEN_NOTICES_KEY, markSeen } from "./notices-service";

/**
 * INC-1593 — THE ONE SEEN MARK of a notice page: its own panel's notices are marked seen once, after
 * the first read that succeeds (never on a failed read, never again on Show more), and the unseen
 * count is read again after the mark. A failed mark is logged through `logOnDemandFailure` and
 * changes nothing on the page: the rows are already drawn. The census (mark-seen.census.test.ts)
 * refuses a `markSeen` call anywhere else.
 */
export function useMarkSeenOnce(panel: NoticePanel, read: boolean): void {
  const queryClient = useQueryClient();
  const marked = useRef(false);
  useEffect(() => {
    if (!read || marked.current) return;
    marked.current = true;
    markSeen(panel).then(
      () => void refreshAfterWrite(queryClient, { queryKey: UNSEEN_NOTICES_KEY }),
      (error: unknown) => {
        logOnDemandFailure("notices.markSeen", error);
      },
    );
  }, [panel, read, queryClient]);
}
