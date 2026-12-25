import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { CutText } from "@/components/ui/cut-text";
import { useI18n, type MessageKey } from "@/i18n";
import { formatDate } from "@/lib/format";
import { ownValue } from "@/lib/own-key";

/**
 * lovable-lx2 part 2a — THE INBOX'S SMALL SHARED PIECES: a code's word (or the code itself in a
 * plain form, never nothing), a due time that says "Late" in words, a person with the link to
 * their page in Users for a reader who may open it, the list's Show more, a fact's row, and the
 * way back to a list.
 */

/** A code's word from its list; a code the list does not know is drawn as it came. */
export function CodeWord({
  code,
  words,
}: {
  code: string | null;
  words: Readonly<Record<string, MessageKey>>;
}) {
  const { t } = useI18n();
  if (code === null) return <>{t("admin.inbox.none")}</>;
  const key = ownValue(words, code);
  return key === undefined ? <code className="font-mono text-xs">{code}</code> : <>{t(key)}</>;
}

/** Whether a due time has passed. A time that cannot be read is not late. */
export function isLate(dueAt: string | null, now: number): boolean {
  return dueAt !== null && Date.parse(dueAt) < now;
}

/** The due time; once passed (and still waiting) the word "Late" before it, in red and in words. */
export function DueTime({ at, waiting }: { at: string | null; waiting: boolean }) {
  const { t, language } = useI18n();
  if (at === null) return <>{t("admin.inbox.none")}</>;
  const late = waiting && isLate(at, Date.now());
  return (
    <span data-late={late ? "true" : "false"} className="min-w-0">
      {late ? (
        <span className="me-1 font-medium text-destructive">{t("admin.inbox.late")}</span>
      ) : null}
      <span className="tabular-nums">{formatDate("dayTime", at, language)}</span>
    </span>
  );
}

/** A person by their public name, a link to their page in Users for a reader who may open it. */
export function PersonLink({
  id,
  name,
  mayOpen,
  testid,
}: {
  id: string | null;
  name: string | null;
  mayOpen: boolean;
  testid: string;
}) {
  const { t } = useI18n();
  const shown = name ?? t("admin.inbox.noName");
  return id !== null && mayOpen ? (
    <Link
      to="/admin/users/$userId"
      params={{ userId: id }}
      data-testid={testid}
      className="inline-flex min-h-11 max-w-full items-center text-primary underline"
    >
      <CutText text={shown} />
    </Link>
  ) : (
    <span data-testid={testid} className="min-w-0">
      <CutText text={shown} />
    </span>
  );
}

/** Show more under a list, while its door names a further page. */
export function ShowMore({
  testid,
  next,
  busy,
  onMore,
}: {
  testid: string;
  next: string | null;
  busy: boolean;
  onMore: () => void;
}) {
  const { t } = useI18n();
  return next === null ? null : (
    <Button
      type="button"
      variant="outline"
      className="min-h-11"
      data-testid={testid}
      disabled={busy}
      onClick={onMore}
    >
      {t("notices.more")}
    </Button>
  );
}

/** One fact of an opened case: its name and its value, on one line where there is room. */
export function Fact({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="grid min-w-0 grid-cols-1 gap-x-3 sm:grid-cols-[10rem_minmax(0,1fr)]">
      <dt className="text-sm text-muted-foreground">{name}</dt>
      <dd className="min-w-0 break-words text-sm">{children}</dd>
    </div>
  );
}

/** The way back to the list an opened row came from (the address keeps the list's filters). */
export function BackToList({ testid, onBack }: { testid: string; onBack: () => void }) {
  const { t } = useI18n();
  return (
    <Button
      type="button"
      variant="ghost"
      className="min-h-11 px-2"
      data-testid={testid}
      onClick={onBack}
    >
      {t("admin.inbox.back")}
    </Button>
  );
}
