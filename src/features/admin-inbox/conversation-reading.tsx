import { useId, useState } from "react";

import { Field } from "@/components/forms/field";
import { noteFailure } from "@/components/shell/failure-reason";
import { ActionMessage } from "@/components/ui/action-message";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { stepUpAbortKey } from "@/features/auth/mfa/mfa-service";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { useI18n } from "@/i18n";

import { ConversationTalk } from "./conversation-talk";
import { CONVERSATION_REFUSALS, INBOX_LIMITS, inboxRefusal } from "./inbox-refusals";
import { openConversation, type OpenedMessage, type OpenedPage } from "./inbox-service";

/** What was read: the reason it was opened with, the messages so far, whether more wait. */
type Read = Readonly<{
  reason: string;
  head: OpenedPage["head"];
  messages: readonly OpenedMessage[];
  /** The number the first page was read after: above 0, earlier messages are not drawn yet. */
  from: number;
  more: boolean;
}>;

/** A page of the door holds fifty messages; a reported one beyond it is read with those before it. */
const PAGE = 50;
const BEFORE_REPORTED = 30;
const firstAfter = (reported: number | null) =>
  reported === null || reported <= PAGE ? 0 : reported - BEFORE_REPORTED;

/**
 * lovable-lx2 part 2a, INC-1823 — READING A CONVERSATION, the one way staff do it, on its own page
 * and inside the report it was named in. Nothing is read until the person says why (10 to 280
 * characters); every opening is written down with their name and that reason, and the door asks for a
 * fresh second sign-in. From a report the reason is filled in and can be changed. The words come in
 * pages, each further page the same act with the same reason. They live in THIS component's state
 * alone: never in the query cache, never in the address, and gone when the view is left.
 */
export function ConversationReading({
  id,
  caseId,
  guard,
  reported = null,
  suggested = "",
}: {
  id: string;
  /** The report it is read for: the opening names it. */
  caseId: string | null;
  guard: GuardFn;
  /** The reported message's number: the reading starts where it stands and marks it. */
  reported?: number | null;
  /** The reason filled in for the person, who may change it. */
  suggested?: string;
}) {
  const { t, tv, language } = useI18n();
  const fieldId = useId();
  const [reason, setReason] = useState(suggested);
  const [short, setShort] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [read, setRead] = useState<Read | null>(null);

  /** One call of the reading door: a first page, or the next one with the same reason. */
  const open = async (why: string, after: number, first: boolean) => {
    setBusy(true);
    setProblem(null);
    try {
      const page = await guard(() =>
        openConversation({ conversation: id, reason: why, case: caseId, after }),
      );
      setRead((now) => ({
        reason: why,
        head: page.head,
        messages: first || now === null ? page.messages : [...now.messages, ...page.messages],
        from: first || now === null ? after : now.from,
        more: page.more,
      }));
    } catch (error) {
      const abort = stepUpAbortKey(error);
      if (abort === undefined) noteFailure("[inbox] conversation read failed", error);
      if (abort === null) return;
      setProblem(
        abort === undefined
          ? inboxRefusal(error, CONVERSATION_REFUSALS, t, language).words
          : t(abort),
      );
    } finally {
      setBusy(false);
    }
  };

  if (read === null)
    return (
      <form
        noValidate
        data-testid="inbox-conversation-ask"
        className="min-w-0 space-y-3"
        onSubmit={(event) => {
          event.preventDefault();
          const why = reason.trim();
          if (why.length < INBOX_LIMITS.reason.min || why.length > INBOX_LIMITS.reason.max) {
            setShort(true);
            return;
          }
          void open(why, firstAfter(reported), true);
        }}
      >
        <Field
          id={`${fieldId}-why`}
          field="reason"
          label={t("admin.inbox.conversations.why")}
          required
          hint={
            <p className="text-sm text-muted-foreground">
              {t("admin.inbox.conversations.whyLine")}{" "}
              {tv("admin.safety.confirm.reasonLimits", INBOX_LIMITS.reason)}
            </p>
          }
          refusal={short ? { field: "reason", reason: "reasonRequired" } : null}
          family={CONVERSATION_REFUSALS}
          testId="inbox-conversation-why-field"
          refusalTestId="inbox-conversation-why-refusal"
        >
          {(control) => (
            <Textarea
              {...control}
              data-testid="inbox-conversation-why"
              rows={suggested === "" ? 3 : 2}
              value={reason}
              disabled={busy}
              onChange={(event) => {
                setReason(event.target.value);
                setShort(false);
              }}
            />
          )}
        </Field>
        <ActionMessage tone="error" testid="inbox-conversation-problem" text={problem} />
        <Button
          type="submit"
          className="min-h-11"
          data-testid="inbox-conversation-open"
          disabled={busy}
        >
          {t("admin.inbox.conversations.open")}
        </Button>
      </form>
    );
  const last = read.messages[read.messages.length - 1];
  return (
    <div data-testid="inbox-conversation-text" className="min-w-0 space-y-3">
      {read.from === 0 ? null : (
        <Button
          type="button"
          variant="outline"
          className="min-h-11"
          data-testid="inbox-conversation-start"
          disabled={busy}
          onClick={() => void open(read.reason, 0, true)}
        >
          {t("admin.inbox.conversations.fromStart")}
        </Button>
      )}
      <ConversationTalk head={read.head} messages={read.messages} reported={reported} />
      <ActionMessage tone="error" testid="inbox-conversation-problem" text={problem} />
      {read.more && last !== undefined ? (
        <Button
          type="button"
          variant="outline"
          className="min-h-11"
          data-testid="inbox-conversation-more"
          disabled={busy}
          onClick={() => void open(read.reason, last.seq, false)}
        >
          {t("notices.more")}
        </Button>
      ) : null}
    </div>
  );
}

export default ConversationReading;
