import { QueryClientContext, useQuery } from "@tanstack/react-query";
import { createElement, useContext, useEffect, useState, useSyncExternalStore } from "react";

import { useShell } from "@/components/shell-context";
import { useI18n } from "@/i18n";
import { formatNumber } from "@/lib/format";
import { loadOnce } from "@/lib/load-once";
import { logOnDemandFailure, reportOnDemandFailure } from "@/lib/on-demand-failure";
import { setTitleMark } from "@/lib/title-mark";
import { UNSEEN_NOTICES_KEY } from "./notice-keys";

const service = loadOnce(() => import("./notices-service"));

/** The member's count as last read (undefined: unread, failed or signed out), for every reader. */
let current: number | undefined;
const listeners = new Set<() => void>();
function publish(next: number | undefined): void {
  if (next === current) return;
  current = next;
  for (const listener of listeners) listener();
}
function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** The most a count draws before it caps: the door counts to 100 at most. */
const CAP = 99;

/**
 * LB — the one form of the member's unseen count, for the bell, the dot and the tab's title:
 * nothing at 0 or unknown; 1 to 99 in the reader's numerals; then "99+".
 */
export function unseenMark(
  count: number | undefined,
  language: string,
): { count: string; title: string } | null {
  if (count === undefined || count <= 0) return null;
  const shown = count > CAP ? `${formatNumber(CAP, language)}+` : formatNumber(count, language);
  return { count: shown, title: `(${shown}) ` };
}

/**
 * LB (item 4) — THE ONE UNSEEN READ for the header's bell, the bottom bar's dot and the tab's
 * title. One query on the unseen key, once per session (no refetch on focus; the seen mark,
 * useMarkSeenOnce, refreshes it), only for a signed-in person and only after the first paint. The
 * service arrives on demand; a failed download raises the shell's one notice, while a failed read
 * is logged and draws no mark (the Notifications page says why a read fails). The header draws
 * `UnseenNoticesRead` once; the
 * readers take the count through `useUnseenNotices`. The census (unseen-reader.census.test.ts)
 * refuses a `readUnseen` call anywhere else.
 */
function UnseenQuery(): null {
  const { auth, signingOut } = useShell();
  const { language } = useI18n();
  const [painted, setPainted] = useState(false);
  useEffect(() => setPainted(true), []);
  const signedIn = auth.isAuthenticated && !signingOut;
  const query = useQuery({
    queryKey: UNSEEN_NOTICES_KEY,
    enabled: painted && signedIn,
    staleTime: Infinity,
    refetchOnWindowFocus: false,
    retry: false,
    queryFn: async () => {
      let readUnseen: typeof import("./notices-service").readUnseen;
      try {
        ({ readUnseen } = await service.load());
      } catch (error) {
        reportOnDemandFailure("notices.unseenRead", error);
        throw error;
      }
      try {
        return await readUnseen();
      } catch (error) {
        logOnDemandFailure("notices.unseenRead", error);
        throw error;
      }
    },
  });
  const count = signedIn && query.isSuccess ? query.data.member : undefined;
  const title = unseenMark(count, language)?.title ?? null;
  useEffect(() => {
    publish(count);
    setTitleMark(title);
  }, [count, title]);
  useEffect(
    () => () => {
      publish(undefined);
      setTitleMark(null);
    },
    [],
  );
  return null;
}

/** The one read's place in the tree: it reads only where the app's query client is. */
export function UnseenNoticesRead(): ReturnType<typeof createElement> | null {
  return useContext(QueryClientContext) ? createElement(UnseenQuery) : null;
}

/** The member's unseen count: undefined while unread, after a failed read and signed out. */
export function useUnseenNotices(): number | undefined {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => undefined,
  );
}
