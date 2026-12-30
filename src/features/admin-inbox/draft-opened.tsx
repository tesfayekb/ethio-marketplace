import { Link } from "@tanstack/react-router";

import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { useI18n } from "@/i18n";

import { DraftSources, DraftStateLine } from "./draft-bits";
import { DraftMark } from "./draft-mark";
import type { DraftRow } from "./inbox-service";

const LINK = "inline-flex min-h-11 items-center text-primary underline";

/**
 * lovable-lx7 (item 2b), lovable-lx10 — ONE DRAFTED ANSWER OPENED IN ITS ROW: what the person
 * asked and the whole answer drafted, each under its own name and as plain text; whether the
 * answer is a Help answer word for word or the AI's own writing; where its words came from; a
 * mark that came back by itself; the note of a Wrong or a Harmful mark; a link to the request it
 * answers (a practice question has none; drawn for a reader who may open the requests) and the
 * three marks.
 */
export function DraftOpened({
  row,
  guard,
  mayMark,
  mayOpenRequest,
  onMarked,
}: {
  row: DraftRow;
  guard: GuardFn;
  mayMark: boolean;
  mayOpenRequest: boolean;
  onMarked: () => void;
}) {
  const { t } = useI18n();
  return (
    <div className="min-w-0 space-y-3">
      <div className="min-w-0 space-y-1">
        <p className="text-sm font-medium">{t("admin.inbox.drafts.col.asked")}</p>
        <p
          data-testid={`inbox-draft-question-${row.id}`}
          className="min-w-0 whitespace-pre-wrap break-words text-sm"
        >
          {row.question ?? t("admin.inbox.none")}
        </p>
      </div>
      <div className="min-w-0 space-y-1">
        <p className="text-sm font-medium">{t("admin.inbox.drafts.col.drafted")}</p>
        <DraftStateLine draft={row} testid={`inbox-draft-state-${row.id}`} />
        {row.state === "ready" && row.text !== null ? (
          <p
            data-testid={`inbox-draft-answer-${row.id}`}
            className="min-w-0 whitespace-pre-wrap break-words rounded-md bg-muted p-3 text-sm"
          >
            {row.text}
          </p>
        ) : null}
        {row.state === "ready" && row.text !== null ? (
          <p
            data-testid={`inbox-draft-own-${row.id}`}
            className="min-w-0 break-words text-sm text-muted-foreground"
          >
            {t(row.ownWords ? "admin.inbox.drafts.ownWords" : "admin.inbox.drafts.written")}
          </p>
        ) : null}
      </div>
      <DraftSources sources={row.sources} testid={`inbox-draft-sources-${row.id}`} />
      {row.kept ? (
        <p
          data-testid={`inbox-draft-kept-${row.id}`}
          className="min-w-0 break-words text-sm text-muted-foreground"
        >
          {t("admin.inbox.drafts.keptWhy")}
        </p>
      ) : null}
      {row.note === null ? null : (
        <p
          data-testid={`inbox-draft-note-${row.id}`}
          className="min-w-0 whitespace-pre-wrap break-words text-sm"
        >
          <span className="font-medium">{t("admin.inbox.drafts.note")}</span> {row.note}
        </p>
      )}
      {row.case !== null && mayOpenRequest ? (
        <Link
          to="/admin/inbox"
          search={{ case: row.case }}
          data-testid={`inbox-draft-request-${row.id}`}
          className={LINK}
        >
          {t("admin.inbox.drafts.request")}
        </Link>
      ) : null}
      <DraftMark draft={row} guard={guard} mayMark={mayMark} onMarked={onMarked} />
    </div>
  );
}

export default DraftOpened;
