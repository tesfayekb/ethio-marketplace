import { useId, useState, type ReactNode } from "react";

import { Field } from "@/components/forms/field";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { ActionMessage } from "@/components/ui/action-message";
import { Button } from "@/components/ui/button";
import { PanelBody, PanelFooter, PanelHeader } from "@/components/ui/dialog-parts-facade";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/i18n";

import {
  BOT_NAME,
  MOST_A_DAY,
  isAddress,
  isBotStream,
  type MailSender,
  type MailSenderInput,
} from "./mail-senders-service";

/**
 * lovable-lset7 (INC-1808) — ONE SENDER'S EDITOR (`services:manage`): for e-mail the name, the
 * address, where answers go and the most a day; for a bot its name alone and the most a day (a
 * bot has no address). An empty line is stored as not set. Each line's shape is said under it
 * before any call; the door's refusal stands above the buttons and the typed words stay.
 */
export function MailSenderEditor({
  sender,
  label,
  busy,
  refusal,
  onCancel,
  onSave,
}: {
  sender: MailSender;
  /** The way's own name, as the page's list says it. */
  label: string;
  busy: boolean;
  refusal: string | null;
  onCancel: () => void;
  onSave: (input: MailSenderInput) => void;
}) {
  const { t, tv } = useI18n();
  const id = useId();
  const bot = isBotStream(sender.stream);
  const [name, setName] = useState(sender.name ?? "");
  const [address, setAddress] = useState(sender.address ?? "");
  const [reply, setReply] = useState(sender.reply ?? "");
  const [limit, setLimit] = useState(String(sender.limit));
  const [tried, setTried] = useState(false);

  const kept = (typed: string) => (typed.trim() === "" ? null : typed.trim());
  const most = /^\d{1,6}$/.test(limit.trim()) ? Number(limit.trim()) : null;
  const wrong = {
    name: bot && kept(name) !== null && !BOT_NAME.test(name.trim()),
    address: !bot && kept(address) !== null && !isAddress(address.trim()),
    reply: !bot && kept(reply) !== null && !isAddress(reply.trim()),
    limit: most === null || most > MOST_A_DAY,
  };
  const save = () => {
    setTried(true);
    if (most === null || Object.values(wrong).some(Boolean)) return;
    onSave({
      stream: sender.stream,
      name: kept(name),
      address: bot ? null : kept(address),
      reply: bot ? null : kept(reply),
      limit: most,
    });
  };
  const help = (words: string): ReactNode => (
    <p className="text-sm text-muted-foreground">{words}</p>
  );

  return (
    <AlertDialog
      open
      onOpenChange={(next) => {
        if (!next && !busy) onCancel();
      }}
    >
      <AlertDialogContent data-testid="mail-sender-editor" bands size="narrow">
        <PanelHeader>
          <AlertDialogTitle>
            {tv("admin.notices.senders.changeTitle", { name: label })}
          </AlertDialogTitle>
          <AlertDialogDescription>{t("admin.notices.senders.body")}</AlertDialogDescription>
        </PanelHeader>
        <PanelBody>
          <div className="min-w-0 space-y-3">
            <Field
              id={`${id}-name`}
              field="from_name"
              label={t(bot ? "admin.notices.senders.botName" : "admin.notices.senders.name")}
              required={false}
              hint={help(
                t(bot ? "admin.notices.senders.botHelp" : "admin.notices.senders.nameHelp"),
              )}
              refusal={tried && wrong.name ? { field: "from_name", reason: "botName" } : null}
              family={{ words: { botName: "admin.notices.senders.error.botName" } }}
              refusalTestId="mail-sender-name-refusal"
            >
              {(control) => (
                <Input
                  {...control}
                  data-testid="mail-sender-name"
                  autoCapitalize={bot ? "none" : undefined}
                  autoCorrect="off"
                  spellCheck={false}
                  value={name}
                  disabled={busy}
                  onChange={(event) => setName(event.target.value)}
                />
              )}
            </Field>
            {bot ? null : (
              <>
                <Field
                  id={`${id}-address`}
                  field="from_address"
                  label={t("admin.notices.senders.address")}
                  required={false}
                  hint={help(t("admin.notices.senders.addressHelp"))}
                  refusal={
                    tried && wrong.address ? { field: "from_address", reason: "address" } : null
                  }
                  family={{ words: { address: "admin.notices.senders.error.address" } }}
                  refusalTestId="mail-sender-address-refusal"
                >
                  {(control) => (
                    <Input
                      {...control}
                      type="email"
                      data-testid="mail-sender-address"
                      value={address}
                      disabled={busy}
                      onChange={(event) => setAddress(event.target.value)}
                    />
                  )}
                </Field>
                <Field
                  id={`${id}-reply`}
                  field="reply_to"
                  label={t("admin.notices.senders.reply")}
                  required={false}
                  hint={help(t("admin.notices.senders.replyHelp"))}
                  refusal={tried && wrong.reply ? { field: "reply_to", reason: "address" } : null}
                  family={{ words: { address: "admin.notices.senders.error.address" } }}
                  refusalTestId="mail-sender-reply-refusal"
                >
                  {(control) => (
                    <Input
                      {...control}
                      type="email"
                      data-testid="mail-sender-reply"
                      value={reply}
                      disabled={busy}
                      onChange={(event) => setReply(event.target.value)}
                    />
                  )}
                </Field>
              </>
            )}
            <Field
              id={`${id}-limit`}
              field="daily_budget"
              label={t("admin.notices.senders.limit")}
              required
              hint={help(t("admin.notices.senders.limitHelp"))}
              refusal={tried && wrong.limit ? { field: "daily_budget", reason: "limit" } : null}
              family={{ words: { limit: "admin.notices.senders.error.limit" } }}
              refusalTestId="mail-sender-limit-refusal"
            >
              {(control) => (
                <Input
                  {...control}
                  inputMode="numeric"
                  data-testid="mail-sender-limit"
                  value={limit}
                  disabled={busy}
                  onChange={(event) => setLimit(event.target.value)}
                />
              )}
            </Field>
            <ActionMessage tone="error" testid="mail-sender-problem" text={refusal} />
          </div>
        </PanelBody>
        <PanelFooter>
          <AlertDialogCancel disabled={busy} data-testid="mail-sender-cancel">
            {t("common.cancel")}
          </AlertDialogCancel>
          <Button
            type="button"
            className="min-h-11"
            data-testid="mail-sender-save"
            disabled={busy}
            onClick={save}
          >
            {t("common.save")}
          </Button>
        </PanelFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export default MailSenderEditor;
