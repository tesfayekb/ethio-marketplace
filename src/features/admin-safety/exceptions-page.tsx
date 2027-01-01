import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { noteFailure } from "@/components/shell/failure-reason";
import { FailureNotice } from "@/components/shell/failure-notice";
import { TableActions } from "@/components/shell/table-actions";
import { ActionMessage } from "@/components/ui/action-message";
import { stepUpAbortKey } from "@/features/auth/mfa/mfa-service";
import { StepUpGate } from "@/features/auth/mfa/step-up-gate";
import { useMayCall } from "@/features/permissions/use-may-call";
import { useI18n } from "@/i18n";
import { readRefusal, refusalCode, refusalText } from "@/lib/refusal";
import { refreshAfterWrite } from "@/lib/refresh-after-write";

import {
  EXCEPTION_ACTION_WORDS,
  ExceptionsList,
  type ExceptionAction,
  type ExceptionRow,
} from "./exceptions-list";
import { SafetyConfirm } from "./safety-confirm";
import { SafetyTabs } from "./safety-tabs";
import {
  decideAppeal,
  decideException,
  REASON_MAX,
  SAFETY_EXCEPTIONS_KEY,
  SAFETY_LOG_KEY,
  SAFETY_OVERVIEW_KEY,
  SAFETY_REFUSALS,
} from "./safety-service";
import { WAITING_ACTION_WORDS, WaitingList, type WaitingAction } from "./waiting-list";
import { decideWaiting, WAITING_GONE, WAITING_REFUSALS, type WaitingItem } from "./waiting-service";

const DONE = {
  release: "admin.safety.exceptions.done.released",
  refuse: "admin.safety.exceptions.done.refused",
  uphold: "admin.safety.exceptions.done.upheld",
  overturn: "admin.safety.exceptions.done.overturned",
} as const;

const WAITING_DONE = {
  release: "admin.safety.exceptions.waiting.done.released",
  refuse: "admin.safety.exceptions.waiting.done.refused",
} as const;
/** The state a release leaves a message in when its sender may not deliver it now. */
const UNDELIVERED = "releasedUndelivered";

/** What the one confirmation is open for: an ad's or an appeal's row, or an item that waits. */
type Asked =
  | Readonly<{ of: "ad"; row: ExceptionRow; action: ExceptionAction }>
  | Readonly<{ of: "waiting"; row: WaitingItem; action: WaitingAction }>;

export function SafetyExceptionsPage() {
  const { t, language } = useI18n();
  const queryClient = useQueryClient();
  const permissions = useMayCall();
  const mayRead =
    !permissions.loading && permissions.mayCall({ door: "admin_screening_exceptions" });
  const mayHeld = !permissions.loading && permissions.mayCall({ door: "admin_decide_exception" });
  const mayAppeal = !permissions.loading && permissions.mayCall({ door: "admin_decide_appeal" });
  const mayOpenAd = !permissions.loading && permissions.mayCall({ door: "admin_listing_detail" });
  const mayWaiting = !permissions.loading && permissions.mayCall({ door: "admin_decide_waiting" });
  const mayReadWords =
    !permissions.loading && permissions.mayCall({ door: "admin_conversation_open" });
  const [active, setActive] = useState<Asked | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const ask = (next: Asked) => {
    setProblem(null);
    setNotice(null);
    setActive(next);
  };
  const open = (row: ExceptionRow, action: ExceptionAction) => ask({ of: "ad", row, action });
  const words =
    active === null
      ? null
      : active.of === "waiting"
        ? WAITING_ACTION_WORDS[active.action]
        : EXCEPTION_ACTION_WORDS[active.action];
  return (
    <StepUpGate>
      {(guard) => (
        <div data-testid="admin-section-safetyExceptions" className="min-w-0 space-y-6">
          <TableActions
            testid="safety-exceptions-header"
            title={t("admin.section.safetyExceptions.title")}
          />
          <SafetyTabs active="exceptions" />
          {permissions.error == null ? null : (
            <FailureNotice
              error={permissions.error}
              testid="safety-exceptions-permissions-error"
              size="line"
            />
          )}
          {mayRead ? (
            <>
              <ExceptionsList
                kind="held"
                mayDecide={mayHeld}
                mayOpenAd={mayOpenAd}
                onDecide={open}
              />
              <ExceptionsList
                kind="appeal"
                mayDecide={mayAppeal}
                mayOpenAd={mayOpenAd}
                onDecide={open}
              />
              <WaitingList
                mayDecide={mayWaiting}
                mayOpenAd={mayOpenAd}
                mayRead={mayReadWords}
                onDecide={(row, action) => ask({ of: "waiting", row, action })}
              />
              {!mayHeld && !mayAppeal && !mayWaiting ? (
                <p
                  data-testid="safety-exceptions-read-only"
                  className="text-sm text-muted-foreground"
                >
                  {t("admin.safety.exceptions.readOnly")}
                </p>
              ) : null}
            </>
          ) : null}
          {notice === null ? null : (
            <ActionMessage
              persistent
              role="status"
              testid="safety-exceptions-notice"
              tone="done"
              text={notice}
            />
          )}
          {active === null || words === null ? null : (
            <SafetyConfirm
              key={`${active.of}|${active.action}|${
                active.of === "waiting"
                  ? active.row.id
                  : "appealId" in active.row
                    ? active.row.appealId
                    : active.row.listingId
              }`}
              testid="safety-exceptions-confirm"
              open
              title={t(words.name)}
              action={t(words.name)}
              body={t(words.body)}
              busy={busy}
              refusal={problem}
              onCancel={() => {
                if (!busy) setActive(null);
              }}
              onConfirm={(reason) => {
                const picked = active;
                const write = async (): Promise<string> => {
                  if (picked.of === "waiting") {
                    const state = await decideWaiting({
                      kind: picked.row.kind,
                      item: picked.row.id,
                      decision: picked.action,
                      reason,
                    });
                    return t(
                      state === UNDELIVERED
                        ? "admin.safety.exceptions.waiting.done.undelivered"
                        : WAITING_DONE[picked.action],
                    );
                  }
                  if (
                    (picked.action === "release" || picked.action === "refuse") &&
                    "heldAt" in picked.row
                  ) {
                    await decideException({
                      listingId: picked.row.listingId,
                      decision: picked.action,
                      reason,
                    });
                  } else if (
                    (picked.action === "uphold" || picked.action === "overturn") &&
                    "appealId" in picked.row
                  ) {
                    await decideAppeal({
                      appealId: picked.row.appealId,
                      outcome: picked.action === "uphold" ? "upheld" : "overturned",
                      reason,
                    });
                  } else {
                    throw new Error("illegalTransition");
                  }
                  return t(DONE[picked.action]);
                };
                const run = async () => {
                  setBusy(true);
                  setProblem(null);
                  setNotice(null);
                  try {
                    const said = await guard(write);
                    await refreshAfterWrite(queryClient, { queryKey: SAFETY_EXCEPTIONS_KEY });
                    await refreshAfterWrite(queryClient, { queryKey: SAFETY_OVERVIEW_KEY });
                    await refreshAfterWrite(queryClient, { queryKey: SAFETY_LOG_KEY });
                    setActive(null);
                    setNotice(said ?? null);
                  } catch (error) {
                    const abort = stepUpAbortKey(error);
                    if (abort === undefined)
                      noteFailure("[safety] exception decision failed", error);
                    if (abort === null) return;
                    if (abort !== undefined) {
                      setProblem(t(abort));
                      return;
                    }
                    if (picked.of === "waiting") {
                      const code = refusalCode(error);
                      const read = readRefusal(error, WAITING_REFUSALS);
                      if (code !== null && WAITING_GONE.includes(code))
                        await refreshAfterWrite(queryClient, { queryKey: SAFETY_EXCEPTIONS_KEY });
                      // Nobody decides about their own words: the door names it by its detail.
                      setProblem(
                        code === "permissionDenied" && read.tail?.trim() === "own"
                          ? t("admin.safety.exceptions.error.ownWords")
                          : refusalText(read, t, { max: REASON_MAX }, language),
                      );
                      return;
                    }
                    const refusal = readRefusal(error, SAFETY_REFUSALS);
                    if (
                      refusal.key === "admin.safety.exceptions.error.notHeld" ||
                      refusal.key === "admin.safety.exceptions.error.staleAppeal" ||
                      refusal.key === "admin.safety.exceptions.error.appealNotForPerson" ||
                      refusal.key === "admin.safety.exceptions.error.listingNotFound" ||
                      refusal.key === "admin.safety.exceptions.error.illegal"
                    ) {
                      await refreshAfterWrite(queryClient, { queryKey: SAFETY_EXCEPTIONS_KEY });
                    }
                    const text = refusalText(refusal, t, { max: REASON_MAX }, language);
                    setProblem(
                      refusal.key === "admin.safety.exceptions.error.appealNotForPerson" ||
                        refusal.key === "admin.safety.exceptions.error.listingNotFound"
                        ? `${text} ${t("admin.safety.exceptions.listUpdated")}`
                        : text,
                    );
                  } finally {
                    setBusy(false);
                  }
                };
                void run();
              }}
            />
          )}
        </div>
      )}
    </StepUpGate>
  );
}
