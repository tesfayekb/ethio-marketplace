import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useId, useRef, useState, type ReactNode } from "react";

import { noteFailure } from "@/components/shell/failure-reason";
import { FailureNotice } from "@/components/shell/failure-notice";
import { Field } from "@/components/forms/field";
import { ActionMessage } from "@/components/ui/action-message";
import { Button } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { SafetyConfirm } from "@/features/admin-safety/safety-confirm";
import { stepUpAbortKey } from "@/features/auth/mfa/mfa-service";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { AudienceChoice } from "@/features/messages/audience-choice";
import { useI18n } from "@/i18n";
import { refreshAfterWrite } from "@/lib/refresh-after-write";

import { AskOnce } from "./ask-once";
import { INBOX_KEY } from "./case-counts";
import type { DraftActs } from "./draft-card";
import { CASE_REFUSALS, INBOX_LIMITS, inboxRefusal } from "./inbox-refusals";
import {
  DESK_STAFF_KEY,
  assignCase,
  confirmCaseAddress,
  fetchDeskStaff,
  setCaseState,
  takeCase,
  writeCaseLetter,
  type CaseDetail,
} from "./inbox-service";

type Confirm = "close" | "address" | null;
type Audience = "answer" | "note";

/**
 * lovable-lx2 part 2a — THE ACTS ON AN OPEN CASE, for a person who may work its desk: Take it
 * (nobody owns it), Give to… (the desk's staff), Wait for reply, Close with a note, and the
 * one box that writes an answer to the person or a staff-only note. An answer to an address not
 * confirmed is not offered: the line says so, with Confirm it myself.
 *
 * Each act runs through the page's second sign-in guard. A refusal stands beside the acts in the
 * door's words, the typed words stay, and the case reads itself again after every act that
 * answered (a refusal that means the case changed included). A letter sent again UNCHANGED keeps
 * its client id, so a retry or a double tap never writes twice; changed words, or a note in place
 * of an answer, are another letter with an id of its own (INC-1747), or the door would take them
 * for the first one and drop them.
 *
 * lovable-lx7 (item 1) — THE DRAFTED ANSWER GOES THROUGH THIS BOX: "Send this answer" is the
 * box's own send with the draft's text unchanged and a client id of its own kept for a retry;
 * the typed words stay. "Edit first" puts the text in the box, as an answer, with the focus; it
 * asks before it replaces words already typed. Neither is handed out for an address not
 * confirmed.
 */
export function CaseActs({
  found,
  guard,
  children,
}: {
  found: CaseDetail;
  guard: GuardFn;
  /**
   * Places the parts: the box to write in, the acts on the request itself, and what the box does
   * with a drafted answer (null where it may not answer the person).
   */
  children: (box: ReactNode, acts: ReactNode, draft: DraftActs | null) => ReactNode;
}) {
  const { t, tv, language } = useI18n();
  const client = useQueryClient();
  const id = useId();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  /** A refusal of an act on the request (Take it, Give, Wait for reply), said beside the acts. */
  const [actProblem, setActProblem] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<Confirm>(null);
  const [confirmProblem, setConfirmProblem] = useState<string | null>(null);
  const [giveTo, setGiveTo] = useState("");
  const [audience, setAudience] = useState<Audience>("answer");
  const [words, setWords] = useState("");
  /** A refused send of the drafted answer, said on its card. */
  const [draftProblem, setDraftProblem] = useState<string | null>(null);
  /** The drafted text waiting for a yes before it replaces the typed words. */
  const [replacing, setReplacing] = useState<string | null>(null);
  const wordsBox = useRef<HTMLTextAreaElement>(null);
  const attempt = useRef<{ client: string; words: string; sends: Audience } | null>(null);
  const sending = useRef(false);
  const staff = useQuery({
    queryKey: [...DESK_STAFF_KEY, found.desk],
    queryFn: () => fetchDeskStaff(found.desk),
    retry: false,
  });
  const mayAnswer = !found.unconfirmed;
  const sends: Audience = mayAnswer ? audience : "note";
  const tooLong = words.length > INBOX_LIMITS.letter;

  /** Runs one act; answers whether it was taken. A refusal's words go to `say`. */
  const run = async (act: () => Promise<void>, say: (words: string | null) => void) => {
    setBusy(true);
    say(null);
    try {
      await guard(act);
      await refreshAfterWrite(client, { queryKey: INBOX_KEY });
      return true;
    } catch (error) {
      const abort = stepUpAbortKey(error);
      if (abort === undefined) noteFailure("[inbox] case act failed", error);
      if (abort === null) return false;
      if (abort !== undefined) say(t(abort));
      else {
        const refusal = inboxRefusal(error, CASE_REFUSALS, t, language);
        say(refusal.words);
        // The case is no longer as drawn: it reads itself again.
        if (
          refusal.code === "caseClosed" ||
          refusal.code === "nothingChanged" ||
          refusal.code === "caseTaken" ||
          refusal.code === "addressUnconfirmed"
        )
          await refreshAfterWrite(client, { queryKey: INBOX_KEY });
      }
      return false;
    } finally {
      setBusy(false);
    }
  };

  /** The box's one send: the words as an answer or a note; answers whether they went. */
  const sendWords = async (text: string, as: Audience, say: (words: string | null) => void) => {
    if (sending.current || text.trim() === "" || text.length > INBOX_LIMITS.letter) return false;
    sending.current = true;
    const kept = attempt.current;
    const letter =
      kept !== null && kept.words === text && kept.sends === as
        ? kept
        : { client: crypto.randomUUID(), words: text, sends: as };
    attempt.current = letter;
    const went = await run(
      () => writeCaseLetter({ id: found.id, text, client: letter.client, internal: as === "note" }),
      say,
    );
    if (went) attempt.current = null;
    sending.current = false;
    return went;
  };
  const send = async () => {
    if (await sendWords(words, sends, setProblem)) setWords("");
  };
  /** The drafted text becomes the box's words, as an answer, with the focus. */
  const fill = (text: string) => {
    setWords(text);
    setAudience("answer");
    setReplacing(null);
    wordsBox.current?.focus();
  };
  const draft: DraftActs | null = mayAnswer
    ? {
        busy,
        problem: draftProblem,
        send: (text) => void sendWords(text, "answer", setDraftProblem),
        edit: (text) => {
          if (words.trim() === "" || words === text) fill(text);
          else setReplacing(text);
        },
      }
    : null;

  const acts = (
    <div data-testid="inbox-case-acts" className="min-w-0 space-y-3">
      <div className="flex min-w-0 flex-wrap items-end gap-2">
        {found.owner === null ? (
          <Button
            type="button"
            className="min-h-11"
            data-testid="inbox-case-take"
            disabled={busy}
            onClick={() => void run(() => takeCase(found.id), setActProblem)}
          >
            {t("admin.inbox.case.take")}
          </Button>
        ) : null}
        <Field
          id={`${id}-give`}
          field="staff"
          label={t("admin.inbox.case.giveTo")}
          required
          marked={false}
          refusal={null}
          testId="inbox-case-give-field"
        >
          {(control) => (
            <NativeSelect
              {...control}
              data-testid="inbox-case-give"
              value={giveTo}
              disabled={busy || staff.isPending}
              onChange={(event) => setGiveTo(event.target.value)}
            >
              <option value="">{t("admin.inbox.case.giveChoose")}</option>
              {(staff.data ?? [])
                .filter((one) => one.id !== found.owner)
                .map((one) => (
                  <option key={one.id} value={one.id}>
                    {one.name ?? t("admin.inbox.noName")}
                  </option>
                ))}
            </NativeSelect>
          )}
        </Field>
        <Button
          type="button"
          variant="outline"
          className="min-h-11"
          data-testid="inbox-case-give-go"
          disabled={busy || giveTo === ""}
          onClick={() =>
            void run(() => assignCase(found.id, giveTo), setActProblem).then((went) => {
              if (went) setGiveTo("");
            })
          }
        >
          {t("admin.inbox.case.give")}
        </Button>
        {found.state === "waiting" ? null : (
          <Button
            type="button"
            variant="outline"
            className="min-h-11"
            data-testid="inbox-case-wait"
            disabled={busy}
            onClick={() =>
              void run(() => setCaseState({ id: found.id, state: "waiting" }), setActProblem)
            }
          >
            {t("admin.inbox.case.wait")}
          </Button>
        )}
        <Button
          type="button"
          variant="outline"
          className="min-h-11"
          data-testid="inbox-case-close"
          disabled={busy}
          onClick={() => {
            setConfirmProblem(null);
            setConfirm("close");
          }}
        >
          {t("admin.inbox.case.close")}
        </Button>
      </div>
      <ActionMessage tone="error" testid="inbox-case-act-problem" text={actProblem} />
      {staff.isError ? (
        <FailureNotice
          error={staff.error}
          testid="inbox-case-staff-failed"
          size="line"
          subject={t("admin.inbox.case.staffRead")}
          onRetry={() => void staff.refetch()}
        />
      ) : null}
      {mayAnswer ? null : (
        <div data-testid="inbox-case-unconfirmed" className="min-w-0 space-y-2">
          <p className="text-sm">{t("admin.inbox.error.addressUnconfirmed")}</p>
          <Button
            type="button"
            variant="outline"
            className="min-h-11"
            data-testid="inbox-case-confirm-address"
            disabled={busy}
            onClick={() => {
              setConfirmProblem(null);
              setConfirm("address");
            }}
          >
            {t("admin.inbox.case.confirmAddress")}
          </Button>
        </div>
      )}
      {confirm === null ? null : (
        <SafetyConfirm
          testid={confirm === "close" ? "inbox-case-close-confirm" : "inbox-case-address-confirm"}
          open
          tone="plain"
          limits={INBOX_LIMITS.note}
          family={CASE_REFUSALS}
          reasonLabel={t("admin.inbox.case.noteLabel")}
          title={t(
            confirm === "close" ? "admin.inbox.case.closeTitle" : "admin.inbox.case.confirmAddress",
          )}
          body={
            confirm === "close"
              ? tv("admin.inbox.case.closeBody", { subject: found.subject })
              : t("admin.inbox.case.confirmAddressBody")
          }
          action={t(
            confirm === "close" ? "admin.inbox.case.close" : "admin.inbox.case.confirmAddressGo",
          )}
          busy={busy}
          refusal={confirmProblem}
          onCancel={() => setConfirm(null)}
          onConfirm={(note) =>
            void run(
              () =>
                confirm === "close"
                  ? setCaseState({ id: found.id, state: "closed", note })
                  : confirmCaseAddress(found.id, note),
              setConfirmProblem,
            ).then((went) => {
              if (went) setConfirm(null);
            })
          }
        />
      )}
    </div>
  );
  const box = (
    <div className="min-w-0 space-y-2" data-testid="inbox-case-box">
      {mayAnswer ? (
        <AudienceChoice<Audience>
          legend={t("admin.inbox.case.write")}
          testid="inbox-case-audience"
          value={audience}
          disabled={busy}
          onChange={setAudience}
          options={[
            {
              value: "answer",
              label: t("admin.inbox.case.answer"),
              help: t("admin.inbox.case.answerHelp"),
            },
            {
              value: "note",
              label: t("admin.inbox.case.note"),
              help: t("admin.inbox.case.noteHelp"),
            },
          ]}
        />
      ) : null}
      <Field
        id={`${id}-words`}
        field="text"
        label={t(sends === "note" ? "admin.inbox.case.note" : "admin.inbox.case.answer")}
        required
        marked={false}
        refusal={tooLong ? { field: "text", reason: "badValue:text" } : null}
        family={{ words: { badValue: "admin.inbox.error.badText" } }}
        refusalValues={{ max: INBOX_LIMITS.letter }}
        testId="inbox-case-words-field"
        refusalTestId="inbox-case-words-refusal"
      >
        {(control) => (
          <Textarea
            {...control}
            ref={wordsBox}
            data-testid="inbox-case-words"
            rows={4}
            value={words}
            disabled={busy}
            onChange={(event) => setWords(event.target.value)}
          />
        )}
      </Field>
      <ActionMessage tone="error" testid="inbox-case-problem" text={problem} />
      <Button
        type="button"
        className="min-h-11"
        data-testid="inbox-case-send"
        disabled={busy || words.trim() === "" || tooLong}
        onClick={() => void send()}
      >
        {t(sends === "note" ? "admin.inbox.case.sendNote" : "admin.inbox.case.sendAnswer")}
      </Button>
      {replacing === null ? null : (
        <AskOnce
          testid="inbox-draft-replace"
          title={t("admin.inbox.draft.replace.title")}
          body={<p>{t("admin.inbox.draft.replace.body")}</p>}
          action={t("admin.inbox.draft.replace.go")}
          busy={false}
          refusal={null}
          onCancel={() => setReplacing(null)}
          onConfirm={() => fill(replacing)}
        />
      )}
    </div>
  );
  return children(box, acts, draft);
}

export default CaseActs;
