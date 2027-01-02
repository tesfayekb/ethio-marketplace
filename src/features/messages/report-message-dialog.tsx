import { Link } from "@tanstack/react-router";
import { Flag } from "lucide-react";
import { useId, useState } from "react";

import { Field } from "@/components/forms/field";
import { FailureNotice } from "@/components/shell/failure-notice";
import { LIST_CHOICE_ON, LIST_ROW, LIST_ROW_WRAP } from "@/components/shell/menu-row";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { PanelBody, PanelFooter, PanelHeader } from "@/components/ui/dialog-parts-facade";
import { useI18n, type MessageKey } from "@/i18n";
import { formatDate } from "@/lib/format";
import { hasForeignLink } from "@/lib/links";
import { messageLength, REPORT_NOTE_MAX } from "@/lib/message-limits";
import { readRefusal, refusalCode } from "@/lib/refusal";
import { cn } from "@/lib/utils";

import { ActionFailure } from "./action-failure";
import type { MessagesPath } from "./conversation-row";
import {
  blockConversation,
  REPORT_REASONS,
  reportMessage,
  type ConversationMessage,
  type ReportReason,
} from "./messages-service";
import { reportable } from "./reportable";
import { REPORT_NOTE_REFUSAL, REPORT_REFUSALS } from "./safety-refusals";

const REASON_KEY: Readonly<Record<ReportReason, MessageKey>> = {
  scam: "messages.report.reason.scam",
  harassment: "messages.report.reason.harassment",
  spam: "messages.report.reason.spam",
  minor: "messages.report.reason.minor",
  other: "messages.report.reason.other",
};

const STEP_LINK =
  "inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4";

/**
 * LX1 part 3 — "REPORT A MESSAGE": which of the other person's delivered messages (the newest
 * chosen), and why, one of five reasons. The door takes the message's number and the reason's
 * code; with "Something else" alone, the reporter's few words too (optional, DEC-715). "Seems
 * under 18" says that a person of the team reads it first. A report also blocks the person (DEC-682), unless the reporter takes the
 * tick away (DEC-761, the operator, 1 January 2027): after the report lands the block is sent, unless
 * the conversation already reads as blocked by the caller; a block that fails
 * after a sent report says so and offers the block alone again. Mounted afresh on each opening.
 */
export function ReportMessageDialog({
  conversation,
  messages,
  blocked,
  listPath,
  open,
  onOpenChange,
  onDone,
}: {
  conversation: string;
  /** The messages as the conversation holds them. */
  messages: readonly ConversationMessage[];
  /** The conversation already reads as blocked by the caller: no block follows. */
  blocked: boolean;
  listPath: MessagesPath;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** A report or a block landed: the conversation reads again. */
  onDone: () => void;
}) {
  const { t, language } = useI18n();
  const id = useId();
  const [choices] = useState(() => reportable(messages));
  const [seq, setSeq] = useState<number | null>(choices[0]?.seq ?? null);
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [note, setNote] = useState("");
  const [blocking, setBlocking] = useState(true);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<unknown>(undefined);
  const [state, setState] = useState<"form" | "sent" | "blockFailed">("form");
  const [blockFailure, setBlockFailure] = useState<unknown>(undefined);

  const block = async () => {
    setBusy(true);
    try {
      await blockConversation(conversation);
    } catch (error) {
      // Blocked already (from this conversation, a moment ago): nothing is left to do.
      if (refusalCode(error) !== "nothingChanged") {
        setBlockFailure(error);
        setState("blockFailed");
        setBusy(false);
        onDone();
        return;
      }
    }
    setState("sent");
    setBusy(false);
    onDone();
  };
  const send = async () => {
    if (seq === null || reason === null || busy || noteTooLong || linked) return;
    setBusy(true);
    setFailure(undefined);
    try {
      // The reporter's words go with "Something else" alone, and only when there are some.
      if (reason === "other" && note.trim() !== "")
        await reportMessage(conversation, seq, reason, note);
      else await reportMessage(conversation, seq, reason);
    } catch (error) {
      setFailure(error);
      setBusy(false);
      return;
    }
    if (blocked || !blocking) {
      setState("sent");
      setBusy(false);
      onDone();
      return;
    }
    await block();
  };
  const close = () => onOpenChange(false);
  const linked = reason === "other" && hasForeignLink(note);
  const noteTooLong = reason === "other" && messageLength(note) > REPORT_NOTE_MAX;
  // The door's refusal of the note (`badValue:note`) is said under the note, not as a failed report.
  const noteRefused =
    failure !== undefined &&
    refusalCode(failure) === "badValue" &&
    readRefusal(failure, REPORT_REFUSALS).tail === "note";

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next || !busy) onOpenChange(next);
      }}
    >
      <DialogContent bands aria-describedby={`${id}-pick`} data-testid="message-report-dialog">
        <PanelHeader icon={<Flag />}>
          <DialogTitle>{t("messages.report.title")}</DialogTitle>
          <DialogDescription id={`${id}-pick`}>{t("messages.report.pick")}</DialogDescription>
        </PanelHeader>
        <PanelBody>
          {state === "form" ? (
            <>
              <div
                role="radiogroup"
                aria-labelledby={`${id}-pick`}
                aria-required
                data-testid="message-report-messages"
                className="grid gap-1"
              >
                {choices.map((message) => (
                  <div
                    key={message.seq}
                    className={cn(LIST_ROW, LIST_ROW_WRAP, LIST_CHOICE_ON, "cursor-pointer")}
                  >
                    <Field
                      id={`${id}-m-${message.seq}`}
                      field="seq"
                      label={
                        <span className="min-w-0">
                          <span className="line-clamp-2 break-words">{message.body}</span>
                          {message.at === null ? null : (
                            <time
                              dateTime={message.at}
                              className="block text-xs text-muted-foreground"
                            >
                              {formatDate("dayTime", message.at, language)}
                            </time>
                          )}
                        </span>
                      }
                      required={true}
                      marked={false}
                      refusal={null}
                      layout="choice"
                    >
                      {(field) => (
                        <input
                          type="radio"
                          {...field}
                          name={`${id}-seq`}
                          value={message.seq}
                          className="mt-0.5 size-5 accent-primary"
                          data-testid={`message-report-message-${message.seq}`}
                          checked={seq === message.seq}
                          disabled={busy}
                          onChange={() => setSeq(message.seq)}
                        />
                      )}
                    </Field>
                  </div>
                ))}
              </div>
              <p id={`${id}-why`} className="text-sm font-medium text-foreground">
                {t("messages.report.why")}
              </p>
              <div
                role="radiogroup"
                aria-labelledby={`${id}-why`}
                aria-required
                data-testid="message-report-reasons"
                className="grid gap-1"
              >
                {REPORT_REASONS.map((entry) => (
                  <div
                    key={entry}
                    className={cn(LIST_ROW, LIST_ROW_WRAP, LIST_CHOICE_ON, "cursor-pointer")}
                  >
                    <Field
                      id={`${id}-r-${entry}`}
                      field="reason"
                      label={<span className="min-w-0 break-words">{t(REASON_KEY[entry])}</span>}
                      required={true}
                      marked={false}
                      refusal={null}
                      layout="choice"
                    >
                      {(field) => (
                        <input
                          type="radio"
                          {...field}
                          name={`${id}-reason`}
                          value={entry}
                          className="mt-0.5 size-5 accent-primary"
                          data-testid={`message-report-reason-${entry}`}
                          checked={reason === entry}
                          disabled={busy}
                          onChange={() => setReason(entry)}
                        />
                      )}
                    </Field>
                  </div>
                ))}
              </div>
              {reason !== "other" ? null : (
                <Field
                  id={`${id}-note`}
                  field="note"
                  label={t("messages.report.note")}
                  required={false}
                  // INC-1744 — the note's limit is the box's own refusal.
                  refusal={
                    noteTooLong || noteRefused
                      ? { field: "note", reason: "badValue" }
                      : linked
                        ? { field: "note", reason: "linkNotAllowed" }
                        : null
                  }
                  family={{
                    words: {
                      badValue: REPORT_NOTE_REFUSAL,
                      linkNotAllowed: "messages.refused.linkNotAllowed",
                    },
                  }}
                  refusalTestId="message-report-note-refused"
                >
                  {(field) => (
                    <Textarea
                      {...field}
                      rows={2}
                      data-testid="message-report-note"
                      value={note}
                      disabled={busy}
                      onChange={(event) => setNote(event.target.value)}
                    />
                  )}
                </Field>
              )}
              {reason !== "minor" ? null : (
                <p data-testid="message-report-minor" className="text-sm text-muted-foreground">
                  {t("messages.report.minorNote")}
                </p>
              )}
              {blocked ? null : (
                <Field
                  id={`${id}-block`}
                  field="block"
                  testId="message-report-also-blocks"
                  label={t("messages.report.alsoBlocks")}
                  hint={
                    <p className="text-sm text-muted-foreground">
                      {t("messages.report.alsoBlocksHint")}
                    </p>
                  }
                  required={false}
                  layout="choice"
                  refusal={null}
                >
                  {(field) => (
                    <Checkbox
                      {...field}
                      data-testid="message-report-block"
                      checked={blocking}
                      disabled={busy}
                      onCheckedChange={(checked) => setBlocking(checked === true)}
                    />
                  )}
                </Field>
              )}
              {failure === undefined || noteRefused ? null : (
                <ActionFailure
                  failure={failure}
                  family={REPORT_REFUSALS}
                  testid="message-report-failed"
                  onRetry={() => void send()}
                  steps={{
                    nothingChanged: (
                      <Button
                        type="button"
                        variant="outline"
                        size="touch"
                        data-testid="message-report-close"
                        onClick={close}
                      >
                        {t("common.close")}
                      </Button>
                    ),
                    conversationNotFound: (
                      <Link to={listPath} data-testid="message-report-all" className={STEP_LINK}>
                        {t("messages.back")}
                      </Link>
                    ),
                  }}
                />
              )}
            </>
          ) : (
            <>
              <p role="status" data-testid="message-report-thanks" className="text-sm">
                {t("messages.report.thanks")}
              </p>
              {state === "blockFailed" ? (
                <FailureNotice
                  error={blockFailure}
                  subject={t("messages.report.blockFailed")}
                  onRetry={() => void block()}
                  exit={{ label: "messages.back", to: listPath }}
                  size="line"
                  testid="message-report-block-failed"
                />
              ) : null}
            </>
          )}
        </PanelBody>
        <PanelFooter>
          {state === "form" ? (
            <>
              <Button
                type="button"
                size="touch"
                variant="outline"
                data-testid="message-report-cancel"
                onClick={close}
                disabled={busy}
              >
                {t("common.cancel")}
              </Button>
              <Button
                type="button"
                size="touch"
                data-testid="message-report-send"
                disabled={seq === null || reason === null || busy || noteTooLong || linked}
                onClick={() => void send()}
              >
                {t(busy ? "messages.report.sending" : "messages.report.send")}
              </Button>
            </>
          ) : (
            <>
              {state === "blockFailed" ? (
                <Button
                  type="button"
                  size="touch"
                  variant="outline"
                  data-testid="message-report-block-again"
                  disabled={busy}
                  onClick={() => void block()}
                >
                  {t("messages.report.blockRetry")}
                </Button>
              ) : null}
              <Button type="button" size="touch" data-testid="message-report-done" onClick={close}>
                {t("common.close")}
              </Button>
            </>
          )}
        </PanelFooter>
      </DialogContent>
    </Dialog>
  );
}

export default ReportMessageDialog;
