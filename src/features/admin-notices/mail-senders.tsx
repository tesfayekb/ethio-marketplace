import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { CARD_SURFACE } from "@/components/layout/surface";
import { FailureNotice } from "@/components/shell/failure-notice";
import { noteFailure } from "@/components/shell/failure-reason";
import { TableActions } from "@/components/shell/table-actions";
import { ActionMessage } from "@/components/ui/action-message";
import { Button } from "@/components/ui/button";
import { LoadingState } from "@/components/ui/loading-state";
import { stepUpAbortKey } from "@/features/auth/mfa/mfa-service";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { noticeChannelLabel } from "@/features/notices/notice-words";
import { useMayCall } from "@/features/permissions/use-may-call";
import { useI18n } from "@/i18n";
import { formatNumber } from "@/lib/format";
import { readRefusal, refusalText } from "@/lib/refusal";
import { refreshAfterWrite } from "@/lib/refresh-after-write";
import { cn } from "@/lib/utils";

import { MailSenderEditor } from "./mail-sender-editor";
import {
  MAIL_SENDERS_KEY,
  MAIL_SENDER_REFUSALS,
  isBotStream,
  readMailSenders,
  setMailSender,
  type MailSender,
  type MailSenderInput,
} from "./mail-senders-service";

/** The way a sender serves: its stream is the mail's own, or the channel it is named after. */
const channelOf = (stream: string) => (isBotStream(stream) ? stream : "email");

/**
 * lovable-lset7 (INC-1808) — THE SENDERS, under the channels of Notification control: for each way a
 * notice goes out, whose name it carries, from which address, and how many went out today of the
 * most a day. A way whose sender is not set sends nothing, and the line says so. Changing one asks
 * the second sign-in first; the door checks the permission again (F3), so the button is a
 * convenience and never the authority.
 */
export function MailSenders({ guard }: { guard: GuardFn }) {
  const { t, tv, language } = useI18n();
  const client = useQueryClient();
  const { mayCall } = useMayCall();
  const mayRead = mayCall({ door: "admin_mail_streams" });
  const mayChange = mayCall({ door: "admin_mail_stream_set" });
  const senders = useQuery({
    queryKey: MAIL_SENDERS_KEY,
    queryFn: readMailSenders,
    enabled: mayRead,
  });
  const [open, setOpen] = useState<MailSender | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  if (!mayRead) return null;

  const nameOf = (sender: MailSender) => t(noticeChannelLabel(channelOf(sender.stream)));
  const save = async (input: MailSenderInput) => {
    setBusy(true);
    setProblem(null);
    setNotice(null);
    try {
      await guard(() => setMailSender(input));
      await refreshAfterWrite(client, { queryKey: MAIL_SENDERS_KEY });
      setOpen(null);
      setNotice(t("admin.notices.saved"));
    } catch (error) {
      const abort = stepUpAbortKey(error);
      if (abort === undefined) noteFailure("[notices] sender change failed", error);
      // A second sign-in the person cancelled: nothing ran, so nothing is said.
      if (abort === null) return;
      setProblem(
        abort !== undefined
          ? t(abort)
          : refusalText(readRefusal(error, MAIL_SENDER_REFUSALS), t, undefined, language),
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <section data-testid="notice-senders" className="min-w-0 space-y-3">
      <TableActions
        testid="notice-senders-header"
        level="h2"
        title={t("admin.notices.senders.title")}
      />
      <div className={cn(CARD_SURFACE, "min-w-0 space-y-3 p-4 md:p-6")}>
        <p className="text-sm text-muted-foreground">{t("admin.notices.senders.body")}</p>
        {senders.isLoading ? (
          <LoadingState testid="notice-senders-loading" label={t("common.loading")} />
        ) : senders.error ? (
          <FailureNotice
            testid="notice-senders-failed"
            error={senders.error}
            onRetry={() => void senders.refetch()}
            size="line"
          />
        ) : (
          <ul className="min-w-0 divide-y divide-border">
            {(senders.data ?? []).map((sender) => (
              <li
                key={sender.stream}
                data-testid={`notice-sender-${sender.stream}`}
                className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-start gap-3 py-3"
              >
                <div className="min-w-0 space-y-1 text-sm">
                  <p className="font-medium break-words">{nameOf(sender)}</p>
                  <p data-testid={`notice-sender-${sender.stream}-who`} className="break-words">
                    {[sender.name, sender.address].filter((part) => part !== null).join(" · ") ||
                      t("admin.notices.senders.notSet")}
                  </p>
                  <p
                    data-testid={`notice-sender-${sender.stream}-today`}
                    className="text-muted-foreground"
                  >
                    {tv("admin.notices.senders.today", {
                      sent: formatNumber(sender.sentToday, language),
                      limit: formatNumber(sender.limit, language),
                    })}
                  </p>
                </div>
                {mayChange ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="touch"
                    data-testid={`notice-sender-${sender.stream}-change`}
                    aria-label={tv("admin.notices.senders.changeOf", { name: nameOf(sender) })}
                    disabled={busy}
                    onClick={() => {
                      setProblem(null);
                      setNotice(null);
                      setOpen(sender);
                    }}
                  >
                    {t("admin.notices.senders.change")}
                  </Button>
                ) : null}
              </li>
            ))}
          </ul>
        )}
        <ActionMessage testid="notice-senders-notice" tone="done" text={notice} />
      </div>
      {open === null ? null : (
        <MailSenderEditor
          key={open.stream}
          sender={open}
          label={nameOf(open)}
          busy={busy}
          refusal={problem}
          onCancel={() => {
            setProblem(null);
            setOpen(null);
          }}
          onSave={(input) => void save(input)}
        />
      )}
    </section>
  );
}

export default MailSenders;
