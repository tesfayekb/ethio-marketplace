import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { noteFailure } from "@/components/shell/failure-reason";
import { ActionMessage } from "@/components/ui/action-message";
import { Button } from "@/components/ui/button";
import { SafetyConfirm } from "@/features/admin-safety/safety-confirm";
import { stepUpAbortKey } from "@/features/auth/mfa/mfa-service";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { useMayCall } from "@/features/permissions/use-may-call";
import { useI18n } from "@/i18n";
import { refreshAfterWrite } from "@/lib/refresh-after-write";

import { HOLD_SET_REFUSALS, INBOX_LIMITS, inboxRefusal } from "./inbox-refusals";
import { HOLDS_KEY, setHold, type HoldKind } from "./inbox-service";

/**
 * lovable-lx6 (item 7) — "HOLD THIS RECORD", the one act that keeps a conversation, a help request
 * or a person from erasure (`admin_hold_set`, `legal_requests:work`), drawn where the record is
 * read: on the conversation, on the request, and on the person's page in Users. It asks a reason of
 * 10 to 280 characters, which staff alone read, and says "A held record is not erased, whatever its
 * age." It runs through the page's second sign-in; a cancelled one says nothing. A record already
 * held says so in the confirm. No read tells this piece whether the record is held: nothing is
 * claimed before the door answers. Drawn for nobody the door would refuse.
 */
export function HoldAction({
  kind,
  id,
  guard,
}: {
  kind: HoldKind;
  /** The record's id: the conversation's, the request's, or the person's. */
  id: string;
  guard: GuardFn;
}) {
  const { t, language } = useI18n();
  const client = useQueryClient();
  const { mayCall, loading } = useMayCall();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  if (loading || !mayCall({ door: "admin_hold_set" })) return null;

  const run = async (reason: string) => {
    setBusy(true);
    setProblem(null);
    setNotice(null);
    try {
      await guard(() => setHold(kind, id, reason));
      await refreshAfterWrite(client, { queryKey: HOLDS_KEY });
      setOpen(false);
      setNotice(t("admin.inbox.holds.setDone"));
    } catch (error) {
      const abort = stepUpAbortKey(error);
      if (abort === undefined) noteFailure("[inbox] hold failed", error);
      if (abort === null) return;
      setProblem(
        abort === undefined ? inboxRefusal(error, HOLD_SET_REFUSALS, t, language).words : t(abort),
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div data-testid={`hold-${kind}`} className="min-w-0 space-y-2">
      <Button
        type="button"
        variant="outline"
        className="min-h-11"
        data-testid={`hold-${kind}-open`}
        onClick={() => {
          setProblem(null);
          setNotice(null);
          setOpen(true);
        }}
      >
        {t("admin.inbox.holds.set")}
      </Button>
      <ActionMessage testid={`hold-${kind}-done`} tone="done" text={notice} />
      {open ? (
        <SafetyConfirm
          testid={`hold-${kind}-confirm`}
          open
          limits={INBOX_LIMITS.reason}
          family={HOLD_SET_REFUSALS}
          tone="plain"
          title={t("admin.inbox.holds.set")}
          body={<p>{t("admin.inbox.holds.setBody")}</p>}
          action={t("admin.inbox.holds.set")}
          reasonLabel={t("admin.inbox.holds.reason")}
          busy={busy}
          refusal={problem}
          onCancel={() => setOpen(false)}
          onConfirm={(reason) => void run(reason)}
        />
      ) : null}
    </div>
  );
}

export default HoldAction;
