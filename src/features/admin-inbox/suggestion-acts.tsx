import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { FailureNotice } from "@/components/shell/failure-notice";
import { noteFailure } from "@/components/shell/failure-reason";
import type { RowMoreAction } from "@/components/shell/row-actions";
import { ActionMessage } from "@/components/ui/action-message";
import { Button } from "@/components/ui/button";
import { stepUpAbortKey } from "@/features/auth/mfa/mfa-service";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { useMayCall } from "@/features/permissions/use-may-call";
import { useI18n } from "@/i18n";
import { refreshAfterWrite } from "@/lib/refresh-after-write";

import { AnswerEditor, type AnswerInput } from "./answer-editor";
import { AnswerPlaceEditor } from "./answer-place-editor";
import { AskOnce } from "./ask-once";
import { ANSWER_REFUSALS, NOTE_REFUSALS, PROPOSAL_REFUSALS, inboxRefusal } from "./inbox-refusals";
import {
  ANSWERS_KEY,
  HELP_TOPICS_KEY,
  NOTES_KEY,
  PROPOSALS_KEY,
  closeProposal,
  fetchDeskAnswers,
  fetchHelpTopics,
  placeDeskAnswer,
  setDeskAnswer,
  setNote,
  type DeskAnswer,
  type Proposal,
} from "./inbox-service";
import { NoteEditor } from "./note-editor";
import { TopicsUnread } from "./topics-unread";

/** What is open over the list: an editor filled from a suggestion, the drop's confirm, the placement. */
type Open =
  | Readonly<{ kind: "answer" | "note" | "drop"; of: Proposal }>
  | Readonly<{ kind: "place"; answer: DeskAnswer }>;
/** Something was saved from a suggestion whose close did not go through. */
type Unclosed = Readonly<{
  of: Proposal;
  key: string;
  made: "answer" | "note";
  answer?: DeskAnswer;
}>;

const marketsOf = (row: Proposal): readonly string[] => (row.country === null ? [] : [row.country]);

/**
 * lovable-lx7 (item 3) — THE ACTS ON AN OPEN SUGGESTED ANSWER, each through the second sign-in.
 * "Add Help answer" opens the new-answer editor with both texts filled and the switch on; once it
 * is saved the suggestion is closed as used with that answer's key (`admin_desk_proposal_close`),
 * then Change placement opens with the suggestion's market chosen, because an answer without a
 * topic is not on the Help page (cancelling it leaves the answer saved). "Add note" does the same
 * with the note's editor. "Drop suggestion" asks once. A close that does not go through after the
 * save says that the answer (or the note) is saved, and offers the close alone again.
 *
 * The answers' keys guard a new answer against writing over one that stands, and the topics are
 * what the placement offers: each of the two reads says its failure above the list, with Retry.
 */
export function useSuggestionActs(guard: GuardFn, markets: readonly string[]) {
  const { t, language } = useI18n();
  const client = useQueryClient();
  const { mayCall } = useMayCall();
  const mayClose = mayCall({ door: "admin_desk_proposal_close" });
  const mayAnswer = mayClose && mayCall({ door: "admin_desk_answer_set" });
  const mayNote = mayClose && mayCall({ door: "admin_desk_note_set" });
  const mayPlace = mayCall({ door: "admin_desk_answer_place" });
  const answers = useQuery({
    queryKey: ANSWERS_KEY,
    queryFn: fetchDeskAnswers,
    retry: false,
    enabled: mayAnswer,
  });
  const topics = useQuery({
    queryKey: HELP_TOPICS_KEY,
    queryFn: fetchHelpTopics,
    retry: false,
    enabled: mayAnswer && mayPlace,
  });
  const [open, setOpen] = useState<Open | null>(null);
  const [unclosed, setUnclosed] = useState<Unclosed | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  /** One guarded write; answers its refusal's words (empty for a cancelled second sign-in), or null. */
  const attempt = async (
    write: () => Promise<void>,
    family: typeof ANSWER_REFUSALS | typeof NOTE_REFUSALS | typeof PROPOSAL_REFUSALS,
    log: string,
  ): Promise<string | null> => {
    try {
      await guard(write);
      return null;
    } catch (error) {
      const abort = stepUpAbortKey(error);
      if (abort === undefined) noteFailure(log, error);
      if (abort === null) return "";
      return abort !== undefined ? t(abort) : inboxRefusal(error, family, t, language).words;
    }
  };

  /** Closes the suggestion as used; then the placement of a new answer, where the reader may place. */
  const close = async (made: Unclosed) => {
    const refused = await attempt(
      () => closeProposal({ id: made.of.id, outcome: "taken", key: made.key }),
      PROPOSAL_REFUSALS,
      "[inbox] suggestion close failed",
    );
    await refreshAfterWrite(client, { queryKey: PROPOSALS_KEY });
    if (refused !== null) {
      setUnclosed(made);
      setProblem(refused === "" ? null : refused);
      setOpen(null);
      return;
    }
    setUnclosed(null);
    setProblem(null);
    setNotice(t("admin.inbox.answers.done"));
    setOpen(made.answer !== undefined && mayPlace ? { kind: "place", answer: made.answer } : null);
  };

  /** Saves what was made of a suggestion, then closes it. A refused save stays in its editor. */
  const make = async (
    of: Proposal,
    made: "answer" | "note",
    key: string,
    save: () => Promise<void>,
    answer?: DeskAnswer,
  ) => {
    setBusy(true);
    setProblem(null);
    setNotice(null);
    const refused = await attempt(
      save,
      made === "answer" ? ANSWER_REFUSALS : NOTE_REFUSALS,
      "[inbox] suggestion save failed",
    );
    if (refused !== null) {
      setProblem(refused === "" ? null : refused);
      setBusy(false);
      return;
    }
    await refreshAfterWrite(client, { queryKey: made === "answer" ? ANSWERS_KEY : NOTES_KEY });
    await close(answer === undefined ? { of, key, made } : { of, key, made, answer });
    setBusy(false);
  };

  const saveAnswer = (of: Proposal, input: AnswerInput) =>
    void make(of, "answer", input.key, () => setDeskAnswer(input), {
      ...input,
      approvedByName: null,
      approvedAt: null,
      topic: null,
      sort: 0,
      step: null,
      // The suggestion's market is the placement's first choice.
      countries: marketsOf(of),
      button: null,
    });

  const drop = async (of: Proposal) => {
    setBusy(true);
    setProblem(null);
    setNotice(null);
    const refused = await attempt(
      () => closeProposal({ id: of.id, outcome: "dropped", key: null }),
      PROPOSAL_REFUSALS,
      "[inbox] suggestion drop failed",
    );
    if (refused === null) {
      setOpen(null);
      setNotice(t("admin.inbox.answers.done"));
    } else setProblem(refused === "" ? null : refused);
    if (refused !== "") await refreshAfterWrite(client, { queryKey: PROPOSALS_KEY });
    setBusy(false);
  };

  const place = async (input: Parameters<typeof placeDeskAnswer>[0]) => {
    setBusy(true);
    setProblem(null);
    const refused = await attempt(
      () => placeDeskAnswer(input),
      ANSWER_REFUSALS,
      "[inbox] suggestion placement failed",
    );
    if (refused === null) {
      await refreshAfterWrite(client, { queryKey: ANSWERS_KEY });
      setOpen(null);
      setNotice(t("admin.inbox.answers.done"));
    } else setProblem(refused === "" ? null : refused);
    setBusy(false);
  };

  /** Cancel closes the piece and takes its refusal with it. */
  const cancel = () => {
    setProblem(null);
    setOpen(null);
  };

  const ask = (kind: "answer" | "note" | "drop", of: Proposal) => () => {
    setProblem(null);
    setNotice(null);
    setOpen({ kind, of });
  };

  /** An open suggestion's menu, each act by its own door; none for one that is used or dropped. */
  const moreOf = (row: Proposal): RowMoreAction[] | null =>
    row.state === "open" && mayClose
      ? [
          ...(mayAnswer
            ? [
                {
                  key: "answer",
                  label: t("admin.inbox.suggested.toAnswer"),
                  // The keys on the list are not read yet, or their read failed.
                  disabled: busy || answers.data === undefined,
                  onSelect: ask("answer", row),
                },
              ]
            : []),
          ...(mayNote
            ? [
                {
                  key: "note",
                  label: t("admin.inbox.suggested.toNote"),
                  disabled: busy,
                  onSelect: ask("note", row),
                },
              ]
            : []),
          {
            key: "drop",
            label: t("admin.inbox.suggested.drop"),
            tone: "danger" as const,
            disabled: busy,
            onSelect: ask("drop", row),
          },
        ]
      : null;

  const above = (
    <>
      <ActionMessage testid="inbox-suggested-notice" tone="done" text={notice} />
      {answers.isError ? (
        <FailureNotice
          error={answers.error}
          testid="inbox-suggested-answers-failed"
          size="line"
          subject={t("admin.inbox.answers.read")}
          onRetry={() => void answers.refetch()}
        />
      ) : null}
      <TopicsUnread topics={topics} />
      {unclosed === null ? null : (
        <div data-testid="inbox-suggested-unclosed" className="min-w-0 space-y-2">
          <p className="min-w-0 break-words text-sm font-medium">
            {t(
              unclosed.made === "answer"
                ? "admin.inbox.suggested.savedAnswer"
                : "admin.inbox.suggested.savedNote",
            )}
          </p>
          <ActionMessage tone="error" testid="inbox-suggested-close-problem" text={problem} />
          <Button
            type="button"
            variant="outline"
            className="min-h-11"
            data-testid="inbox-suggested-close-again"
            disabled={busy}
            onClick={() => {
              setBusy(true);
              void close(unclosed).finally(() => setBusy(false));
            }}
          >
            {t("admin.inbox.suggested.closeAgain")}
          </Button>
        </div>
      )}
    </>
  );
  const below = (
    <>
      {open === null && unclosed === null ? (
        <ActionMessage testid="inbox-suggested-problem" tone="error" text={problem} />
      ) : null}
      {open?.kind === "answer" ? (
        <AnswerEditor
          key={open.of.id}
          ask={{ mode: "new", filled: { question: open.of.question, answer: open.of.answer } }}
          taken={(answers.data ?? []).map((row) => row.key)}
          busy={busy}
          refusal={problem}
          onCancel={cancel}
          onSave={(input) => saveAnswer(open.of, input)}
        />
      ) : open?.kind === "note" ? (
        <NoteEditor
          key={open.of.id}
          ask={{
            mode: "new",
            filled: {
              text: `${open.of.question}\n${open.of.answer}`,
              countries: marketsOf(open.of),
            },
          }}
          markets={markets}
          busy={busy}
          refusal={problem}
          onCancel={cancel}
          onSave={(input) => void make(open.of, "note", input.key, () => setNote(input))}
        />
      ) : open?.kind === "drop" ? (
        <AskOnce
          testid="inbox-suggested-drop"
          tone="danger"
          title={t("admin.inbox.suggested.drop.title")}
          body={
            <>
              <p className="min-w-0 break-words font-medium">{open.of.question}</p>
              <p>{t("admin.inbox.suggested.drop.body")}</p>
            </>
          }
          action={t("admin.inbox.suggested.drop")}
          busy={busy}
          refusal={problem}
          onCancel={cancel}
          onConfirm={() => void drop(open.of)}
        />
      ) : open?.kind === "place" ? (
        <AnswerPlaceEditor
          key={open.answer.key}
          answers={[open.answer]}
          topics={topics.data ?? []}
          markets={markets}
          busy={busy}
          refusal={problem}
          onCancel={cancel}
          onSave={(input) => void place(input)}
        />
      ) : null}
    </>
  );
  return { moreOf, above, below };
}
