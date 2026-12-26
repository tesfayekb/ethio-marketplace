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

import { INBOX_KEY } from "./case-counts";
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
 */
export function CaseActs({
  found,
  guard,
  children,
}: {
  found: CaseDetail;
  guard: GuardFn;
  /** Places the two parts: the box to write in, and the acts on the request itself. */
  children: (box: ReactNode, acts: ReactNode) => ReactNode;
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

  const send = async () => {
    if (sending.current || words.trim() === "" || tooLong) return;
    sending.current = true;
    const kept = attempt.current;
    const letter =
      kept !== null && kept.words === words && kept.sends === sends
        ? kept
        : { client: crypto.randomUUID(), words, sends };
    attempt.current = letter;
    const went = await run(
      () =>
        writeCaseLetter({
          id: found.id,
          text: words,
          client: letter.client,
          internal: sends === "note",
        }),
      setProblem,
    );
    if (went) {
      setWords("");
      attempt.current = null;
    }
    sending.current = false;
  };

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
    </div>
  );
  return children(box, acts);
}

export default CaseActs;
