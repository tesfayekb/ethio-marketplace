import { Link } from "@tanstack/react-router";

import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { useI18n } from "@/i18n";

import { DraftSources, DraftStateLine } from "./draft-bits";
import { DraftMark } from "./draft-mark";
import type { DraftRow } from "./inbox-service";

const LINK = "inline-flex min-h-11 items-center text-primary underline";

/**
 * lovable-lx7 (item 2b) — ONE DRAFTED ANSWER OPENED IN ITS ROW: the whole question and the whole
 * answer as plain text, where the answer's words came from, the note of a Wrong or a Harmful
 * mark, a link to the request it answers (a practice question has none; drawn for a reader who
 * may open the requests) and the three marks.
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
        <p className="text-sm font-medium">{t("admin.inbox.answers.col.question")}</p>
        <p
          data-testid={`inbox-draft-question-${row.id}`}
          className="min-w-0 whitespace-pre-wrap break-words text-sm"
        >
          {row.question ?? t("admin.inbox.none")}
        </p>
      </div>
      <div className="min-w-0 space-y-1">
        <p className="text-sm font-medium">{t("admin.inbox.answers.col.answer")}</p>
        <DraftStateLine draft={row} testid={`inbox-draft-state-${row.id}`} />
        {row.state === "ready" && row.text !== null ? (
          <p
            data-testid={`inbox-draft-answer-${row.id}`}
            className="min-w-0 whitespace-pre-wrap break-words rounded-md bg-muted p-3 text-sm"
          >
            {row.text}
          </p>
        ) : null}
      </div>
      <DraftSources sources={row.sources} testid={`inbox-draft-sources-${row.id}`} />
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
