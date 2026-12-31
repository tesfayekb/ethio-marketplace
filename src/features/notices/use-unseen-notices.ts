import { QueryClientContext, useQuery } from "@tanstack/react-query";
import { createElement, useContext, useEffect, useState, useSyncExternalStore } from "react";

import { useShell } from "@/components/shell-context";
import type { NoticePanel } from "@/config/panels.types";
import { useFailureKind, type FailureKind } from "@/components/shell/failure-reason";
import { useI18n } from "@/i18n";
import { formatNumber } from "@/lib/format";
import { loadOnce } from "@/lib/load-once";
import { logOnDemandFailure, reportOnDemandFailure } from "@/lib/on-demand-failure";
import { setTitleMark } from "@/lib/title-mark";
import { UNSEEN_NOTICES_KEY } from "./notice-keys";
import type { UnseenNotices } from "./notices-service";

const service = loadOnce(() => import("./notices-service"));

type FailedRead = { kind: "failed"; reason: FailureKind; diagnostic: string };
/** The one unseen read's state for every reader (undefined: unread or signed out). */
export type UnseenNoticesState = { kind: "counts"; counts: UnseenNotices } | FailedRead | undefined;
/** One panel's part of that read: its count, the failed reading, or undefined while unread. */
export type PanelUnseenState = { kind: "count"; count: number } | FailedRead | undefined;

/** A part of a panel's number: its notices, or its unread messages. */
export type UnseenPart = "notices" | "messages";

/**
 * Stage 3 (LS3A, DEC-659) — one panel's count out of the one read. A panel that holds no notice
 * (Marketplace: null) has no state; the Admin panel of a person who reads no staff notice counts 0.
 * A failed read is failed for every panel, never a zero.
 *
 * LX1 part 2 (INC-1693) — a panel's number is its notices plus its unread messages; `part` asks
 * for one of the two alone (the Notifications row, the Messages row). Admin holds no messages.
 */
export function panelUnseen(
  state: UnseenNoticesState,
  panel: NoticePanel | null,
  part?: UnseenPart,
): PanelUnseenState {
  if (state === undefined || panel === null) return undefined;
  if (state.kind === "failed") return state;
  const notices = state.counts[panel] ?? 0;
  const messages = panel === "admin" ? 0 : state.counts.messages[panel];
  return {
    kind: "count",
    count: part === "notices" ? notices : part === "messages" ? messages : notices + messages,
  };
}

let current: UnseenNoticesState;
const listeners = new Set<() => void>();
function publish(next: UnseenNoticesState): void {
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
 * LB — the one form of an unseen count, for a panel's dot, its Notifications row and the tab's title:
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
 * LB (item 4), Stage 3 (LS3A, DEC-659) — THE ONE UNSEEN READ for each panel's dot, its Notifications
 * row and the tab's title (the sum of the panels' counts). One query on the unseen key, once per
 * session (the seen mark, useMarkSeenOnce, refreshes it, and so does the page coming back into view
 * with counts older than UNSEEN_AWAY_MS, INC-1790), only for a signed-in person and only after the first paint. The
 * service arrives on demand; a failed download raises the shell's one notice, while a failed read
 * is logged and its FailedMark says so on each panel's name and row. The header draws
 * `UnseenNoticesRead` once; the readers take the read's state through `useUnseenNotices`. The
 * census (unseen-reader.census.test.ts)
 * refuses a `readUnseen` call anywhere else.
 */
/** How old the counts may be before the page's return to view asks them again. */
export const UNSEEN_AWAY_MS = 60_000;

function UnseenQuery(): null {
  const { language } = useI18n();
  const [painted, setPainted] = useState(false);
  useEffect(() => setPainted(true), []);
  const query = useQuery({
    queryKey: UNSEEN_NOTICES_KEY,
    enabled: painted,
    // INC-1790: back in view (or online again) with counts older than UNSEEN_AWAY_MS, they are asked
    // once more; never on a timer, so a page left in the background asks nothing.
    staleTime: UNSEEN_AWAY_MS,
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
  const failure = useFailureKind(query.error);
  const read = query.isSuccess;
  const account = read ? query.data.account : 0;
  const selling = read ? query.data.selling : 0;
  const admin = read ? query.data.admin : null;
  const accountMessages = read ? query.data.messages.account : 0;
  const sellingMessages = read ? query.data.messages.selling : 0;
  // The tab's title carries the sum of the panels' numbers, each its notices and its unread
  // messages (99+ from 100, as each panel's own).
  const title = read
    ? (unseenMark(account + selling + (admin ?? 0) + accountMessages + sellingMessages, language)
        ?.title ?? null)
    : null;
  useEffect(() => {
    publish(
      query.isError
        ? { kind: "failed", reason: failure.kind, diagnostic: failure.diagnostic }
        : read
          ? {
              kind: "counts",
              counts: {
                account,
                selling,
                admin,
                messages: { account: accountMessages, selling: sellingMessages },
              },
            }
          : undefined,
    );
    setTitleMark(title);
  }, [
    account,
    accountMessages,
    admin,
    failure.diagnostic,
    failure.kind,
    query.isError,
    read,
    selling,
    sellingMessages,
    title,
  ]);
  useEffect(
    () => () => {
      publish(undefined);
      setTitleMark(null);
    },
    [],
  );
  return null;
}

/** The one read's place in the tree: signing out unmounts its observer before the hard reset. */
export function UnseenNoticesRead(): ReturnType<typeof createElement> | null {
  const { auth, signingOut } = useShell();
  return useContext(QueryClientContext) && auth.isAuthenticated && !signingOut
    ? createElement(UnseenQuery)
    : null;
}

/** The one unseen read: the panels' counts, its failed reading, or undefined while unread/signed out. */
export function useUnseenNotices(): UnseenNoticesState {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => undefined,
  );
}
