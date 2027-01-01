import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { noteFailure } from "@/components/shell/failure-reason";
import { FailureNotice } from "@/components/shell/failure-notice";
import { TableActions } from "@/components/shell/table-actions";
import { ActionMessage } from "@/components/ui/action-message";
import { LoadingState } from "@/components/ui/loading-state";
import { stepUpAbortKey } from "@/features/auth/mfa/mfa-service";
import { StepUpGate } from "@/features/auth/mfa/step-up-gate";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { useMayCall } from "@/features/permissions/use-may-call";
import { useI18n, type MessageKey } from "@/i18n";
import { readRefusal, refusalText } from "@/lib/refusal";
import { refreshAfterWrite } from "@/lib/refresh-after-write";

import { MailSenders } from "./mail-senders";
import { ChannelsTable } from "./notice-channels-table";
import type { Write } from "./notice-control-cells";
import {
  NOTICE_CONTROL_KEY,
  NOTICE_CONTROL_REFUSALS,
  readNoticeMatrix,
} from "./notice-control-service";
import { KindsTable } from "./notice-kinds-table";

/** The refusals after which the page no longer says what the door holds: it is read again. */
const REREAD: readonly MessageKey[] = [
  "admin.notices.refusal.nothingChanged",
  "admin.notices.refusal.notEditable",
];

/** What a viewer may change: each control's switch names the door it calls (F3). */
type May = Readonly<{ event: boolean; eventChannel: boolean; channel: boolean }>;

/**
 * Stage 3 (LS3A, DEC-686) — ADMIN › AI AND SAFETY › NOTIFICATION CONTROL: every notice channel and
 * every notice kind for the whole site, each change logged by its door.
 *
 * Gate tier: `services:view` opens the section (the /admin layout owns it). Each write re-checks
 * `services:manage` and a second factor inside its door (F3), so a control a viewer cannot use is
 * drawn as its state in words, a convenience and never the authority.
 *
 * ONE READ, TWO TABLES in the one console shape: the channels (switch, waiting, failed in 24
 * hours), then the kinds (name, group, panel, priority, the site switch and one switch per
 * channel), filtered by group. A locked kind's site switch is the words "Always on" and no
 * control; its priority and its channels may still change. Between them stand the senders
 * (mail-senders.tsx, INC-1808), a read of their own: whose name and address each way carries.
 */
export function NoticeControlPage() {
  const { t } = useI18n();
  const { mayCall, loading, error } = useMayCall();
  const mayRead = !loading && mayCall({ door: "admin_notice_matrix" });
  const may: May = {
    event: !loading && mayCall({ door: "admin_notice_event_set" }),
    eventChannel: !loading && mayCall({ door: "admin_notice_event_channel_set" }),
    channel: !loading && mayCall({ door: "admin_notice_channel_set" }),
  };
  return (
    <StepUpGate>
      {(guard) => (
        <div data-testid="admin-section-noticeControl" className="min-w-0 space-y-6">
          <TableActions
            testid="notice-control-header"
            title={t("admin.section.noticeControl.title")}
          />
          {error === null || error === undefined ? null : (
            // F4 — a permission read that failed is said as a failure, never as "no permission".
            <FailureNotice error={error} testid="notice-control-permissions-error" size="line" />
          )}
          {mayRead ? <ControlBody guard={guard} may={may} /> : null}
        </div>
      )}
    </StepUpGate>
  );
}

function ControlBody({ guard, may }: { guard: GuardFn; may: May }) {
  const { t, language } = useI18n();
  const queryClient = useQueryClient();
  const matrix = useQuery({ queryKey: NOTICE_CONTROL_KEY, queryFn: readNoticeMatrix });
  const [busy, setBusy] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const reread = () => refreshAfterWrite(queryClient, { queryKey: NOTICE_CONTROL_KEY });
  const save = async (id: string, action: () => Promise<void>) => {
    setBusy(id);
    setProblem(null);
    setNotice(null);
    try {
      await guard(action);
      await reread();
      setNotice(t("admin.notices.saved"));
    } catch (error) {
      const abort = stepUpAbortKey(error);
      if (abort === undefined) noteFailure("[notices] switch failed", error);
      // A second sign-in the person cancelled: nothing ran, so nothing is said.
      if (abort === null) return;
      if (abort !== undefined) {
        setProblem(t(abort));
        return;
      }
      const refusal = readRefusal(error, NOTICE_CONTROL_REFUSALS);
      if (REREAD.includes(refusal.key)) await reread();
      setProblem(refusalText(refusal, t, undefined, language));
    } finally {
      setBusy(null);
    }
  };
  const write: Write = (id, action) => void save(id, action);
  const mayChange = may.event || may.eventChannel || may.channel;

  return (
    <>
      {matrix.isLoading ? (
        <LoadingState testid="notice-control-loading" label={t("admin.notices.loading")} />
      ) : matrix.error ? (
        // One read feeds both tables: its failure is said once, with Retry, never as empty tables.
        <FailureNotice
          testid="notice-control-error"
          error={matrix.error}
          onRetry={() => void matrix.refetch()}
        />
      ) : matrix.data ? (
        <>
          <ChannelsTable
            rows={matrix.data.channels}
            may={may.channel}
            busy={busy !== null}
            write={write}
          />
          <MailSenders guard={guard} />
          <KindsTable rows={matrix.data.events} may={may} busy={busy !== null} write={write} />
        </>
      ) : null}
      {!mayChange ? (
        <p data-testid="notice-control-read-only" className="text-sm text-muted-foreground">
          {t("admin.notices.readOnly")}
        </p>
      ) : null}
      <ActionMessage
        persistent
        role="status"
        testid="notice-control-notice"
        tone="done"
        text={notice}
        className="text-foreground"
      />
      <ActionMessage
        persistent
        role="alert"
        testid="notice-control-problem"
        tone="error"
        text={problem}
      />
    </>
  );
}

export default NoticeControlPage;
