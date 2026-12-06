import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { FailureNotice } from "@/components/shell/failure-notice";
import { TableActions } from "@/components/shell/table-actions";
import { ActionMessage } from "@/components/ui/action-message";
import { stepUpAbortKey } from "@/features/auth/mfa/mfa-service";
import { StepUpGate } from "@/features/auth/mfa/step-up-gate";
import { useMayCall } from "@/features/permissions/use-may-call";
import { useI18n } from "@/i18n";
import { readRefusal, refusalText } from "@/lib/refusal";
import { refreshAfterWrite } from "@/lib/refresh-after-write";

import { ExceptionsList, type ExceptionAction, type ExceptionRow } from "./exceptions-list";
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

const DONE = {
  release: "admin.safety.exceptions.done.released",
  refuse: "admin.safety.exceptions.done.refused",
  uphold: "admin.safety.exceptions.done.upheld",
  overturn: "admin.safety.exceptions.done.overturned",
} as const;

export function SafetyExceptionsPage() {
  const { t, language } = useI18n();
  const queryClient = useQueryClient();
  const permissions = useMayCall();
  const mayRead =
    !permissions.loading && permissions.mayCall({ door: "admin_screening_exceptions" });
  const mayHeld = !permissions.loading && permissions.mayCall({ door: "admin_decide_exception" });
  const mayAppeal = !permissions.loading && permissions.mayCall({ door: "admin_decide_appeal" });
  const mayOpenAd = !permissions.loading && permissions.mayCall({ door: "admin_listing_detail" });
  const [active, setActive] = useState<{ row: ExceptionRow; action: ExceptionAction } | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const open = (row: ExceptionRow, action: ExceptionAction) => {
    setProblem(null);
    setNotice(null);
    setActive({ row, action });
  };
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
              {!mayHeld && !mayAppeal ? (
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
          {active === null ? null : (
            <SafetyConfirm
              key={`${active.action}|${"appealId" in active.row ? active.row.appealId : active.row.listingId}`}
              testid="safety-exceptions-confirm"
              open
              title={t(
                active.action === "release"
                  ? "admin.safety.exceptions.release"
                  : active.action === "refuse"
                    ? "admin.safety.exceptions.refuse"
                    : active.action === "uphold"
                      ? "admin.safety.exceptions.uphold"
                      : "admin.safety.exceptions.overturn",
              )}
              action={t(
                active.action === "release"
                  ? "admin.safety.exceptions.release"
                  : active.action === "refuse"
                    ? "admin.safety.exceptions.refuse"
                    : active.action === "uphold"
                      ? "admin.safety.exceptions.uphold"
                      : "admin.safety.exceptions.overturn",
              )}
              body={t(
                active.action === "release"
                  ? "admin.safety.exceptions.release.body"
                  : active.action === "refuse"
                    ? "admin.safety.exceptions.refuse.body"
                    : active.action === "uphold"
                      ? "admin.safety.exceptions.uphold.body"
                      : "admin.safety.exceptions.overturn.body",
              )}
              busy={busy}
              refusal={problem}
              onCancel={() => {
                if (!busy) setActive(null);
              }}
              onConfirm={(reason) => {
                const picked = active;
                const write = async () => {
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
                };
                const run = async () => {
                  setBusy(true);
                  setProblem(null);
                  setNotice(null);
                  try {
                    await guard(write);
                    await refreshAfterWrite(queryClient, { queryKey: SAFETY_EXCEPTIONS_KEY });
                    await refreshAfterWrite(queryClient, { queryKey: SAFETY_OVERVIEW_KEY });
                    await refreshAfterWrite(queryClient, { queryKey: SAFETY_LOG_KEY });
                    setActive(null);
                    setNotice(t(DONE[picked.action]));
                  } catch (error) {
                    const abort = stepUpAbortKey(error);
                    if (abort === null) return;
                    if (abort !== undefined) {
                      setProblem(t(abort));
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
