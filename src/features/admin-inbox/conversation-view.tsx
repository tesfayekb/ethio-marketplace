import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useId, useState } from "react";

import { noteFailure } from "@/components/shell/failure-reason";
import { Section } from "@/components/layout/section";
import { Field } from "@/components/forms/field";
import { FailureNotice } from "@/components/shell/failure-notice";
import { ActionMessage } from "@/components/ui/action-message";
import { Button } from "@/components/ui/button";
import { LoadingState } from "@/components/ui/loading-state";
import { Textarea } from "@/components/ui/textarea";
import { SafetyConfirm } from "@/features/admin-safety/safety-confirm";
import { stepUpAbortKey } from "@/features/auth/mfa/mfa-service";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { useMayCall } from "@/features/permissions/use-may-call";
import { useI18n } from "@/i18n";
import { formatDate } from "@/lib/format";
import { refreshAfterWrite } from "@/lib/refresh-after-write";

import { HoldAction } from "./hold-action";
import { BackToList, CodeWord } from "./inbox-bits";
import { CONVERSATION_REFUSALS, INBOX_LIMITS, inboxRefusal } from "./inbox-refusals";
import {
  CONVERSATIONS_KEY,
  OPENINGS_KEY,
  endConversation,
  fetchOpenings,
  openConversation,
  unblockConversation,
  type ConversationRow,
  type OpenedMessage,
  type OpenedPage,
} from "./inbox-service";
import { SIDE_WORDS } from "./inbox-words";
import { ReasonWord } from "./reason-word";

/** What was read: the reason it was opened with, the messages so far, whether more wait. */
type Read = Readonly<{
  reason: string;
  head: OpenedPage["head"];
  messages: readonly OpenedMessage[];
  more: boolean;
}>;

/**
 * lovable-lx2 part 2a — ONE CONVERSATION, READ BY STAFF. Nothing is read until the person says
 * why (10 to 280 characters); every opening is written down with their name and that reason, and
 * the door asks for a fresh second sign-in. The words come in pages, each further page the same
 * act with the same reason. They live in THIS component's state alone: never in the query cache,
 * never in the address, and gone when the view is left; coming back asks again. The view is
 * read-only; every message is drawn as plain text.
 *
 * For a person who may act: End this conversation and, while a block stands, Lift block, each
 * with a reason and a confirm. For a reader of the audit log: who opened it, with the reason.
 */
export function ConversationView({
  id,
  row,
  caseId,
  guard,
  onBack,
}: {
  id: string;
  /** The list's row it was opened from (its block and ended mark), or null when opened by address. */
  row: ConversationRow | null;
  /** The report it was reached from: the opening names it. */
  caseId: string | null;
  guard: GuardFn;
  onBack: () => void;
}) {
  const { t, tv, language } = useI18n();
  const fieldId = useId();
  const { mayCall, loading } = useMayCall();
  const mayOpen = !loading && mayCall({ door: "admin_conversation_open" });
  const mayAct = !loading && mayCall({ door: "admin_conversation_end" });
  const mayLog = !loading && mayCall({ door: "admin_conversation_openings" });
  const [reason, setReason] = useState("");
  const [short, setShort] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [read, setRead] = useState<Read | null>(null);

  /** One call of the reading door: the first page, or the next with the same reason. */
  const open = async (why: string, after: number) => {
    setBusy(true);
    setProblem(null);
    try {
      const page = await guard(() =>
        openConversation({ conversation: id, reason: why, case: caseId, after }),
      );
      setRead((now) => ({
        reason: why,
        head: page.head,
        messages: after === 0 || now === null ? page.messages : [...now.messages, ...page.messages],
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

  const last = read?.messages[read.messages.length - 1];
  return (
    <div data-testid="inbox-conversation" className="min-w-0 space-y-4">
      <BackToList testid="inbox-conversation-back" onBack={onBack} />
      {/* lovable-lx6 (item 7): the conversation may be kept from erasure; no word of it is read for that. */}
      <HoldAction kind="conversation" id={id} guard={guard} />
      {!mayOpen ? (
        <p data-testid="inbox-conversation-no-read" className="text-sm text-muted-foreground">
          {t("admin.inbox.conversations.noRead")}
        </p>
      ) : read === null ? (
        <Section>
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
              void open(why, 0);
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
                  rows={3}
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
        </Section>
      ) : (
        <Section testid="inbox-conversation-text" className="space-y-3">
          <h2 className="min-w-0 break-words text-lg font-semibold">
            {read.head.title ?? t("admin.section.inboxConversations.title")}
          </h2>
          <p className="min-w-0 break-words text-sm text-muted-foreground">
            {tv("admin.inbox.conversations.between", {
              buyer: read.head.buyerName ?? t("admin.inbox.noName"),
              seller: read.head.sellerName ?? t("admin.inbox.noName"),
            })}
          </p>
          {read.messages.length === 0 ? (
            <p data-testid="inbox-conversation-none" className="text-sm text-muted-foreground">
              {t("admin.inbox.conversations.noMessages")}
            </p>
          ) : (
            <ol className="min-w-0 space-y-2">
              {read.messages.map((message) => (
                <li
                  key={message.id}
                  data-testid={`inbox-message-${message.seq}`}
                  data-side={message.side}
                  data-hidden={message.hidden ? "true" : "false"}
                  className="min-w-0 rounded-md bg-muted p-3"
                >
                  <p className="flex min-w-0 flex-wrap gap-x-2 text-xs text-muted-foreground">
                    <span className="font-medium text-foreground">
                      <CodeWord code={message.side} words={SIDE_WORDS} />
                      {message.authorName === null ? "" : ` · ${message.authorName}`}
                    </span>
                    {message.kind === "person" ? null : (
                      <span className="font-medium text-foreground">
                        {t(
                          message.kind === "auto"
                            ? "admin.inbox.conversations.auto"
                            : "admin.inbox.author.system",
                        )}
                      </span>
                    )}
                    <span className="tabular-nums">
                      {formatDate("dayTime", message.at, language)}
                    </span>
                  </p>
                  <p className="mt-1 min-w-0 whitespace-pre-wrap break-words text-sm">
                    {message.text}
                  </p>
                  {message.hidden ? (
                    <p className="mt-1 min-w-0 text-xs font-medium">
                      {t("admin.inbox.decisions.message.hidden")}
                      {message.code === null ? null : (
                        <>
                          {" · "}
                          <ReasonWord code={message.code} />
                        </>
                      )}
                    </p>
                  ) : null}
                  {message.warn ? (
                    <p className="mt-1 text-xs font-medium">
                      {t("admin.inbox.conversations.warned")}
                    </p>
                  ) : null}
                </li>
              ))}
            </ol>
          )}
          <ActionMessage tone="error" testid="inbox-conversation-problem" text={problem} />
          {read.more && last !== undefined ? (
            <Button
              type="button"
              variant="outline"
              className="min-h-11"
              data-testid="inbox-conversation-more"
              disabled={busy}
              onClick={() => void open(read.reason, last.seq)}
            >
              {t("notices.more")}
            </Button>
          ) : null}
        </Section>
      )}
      {mayAct ? <ConversationActs id={id} row={row} guard={guard} /> : null}
      {mayLog ? <Openings id={id} /> : null}
    </div>
  );
}

function ConversationActs({
  id,
  row,
  guard,
}: {
  id: string;
  row: ConversationRow | null;
  guard: GuardFn;
}) {
  const { t, language } = useI18n();
  const client = useQueryClient();
  const [act, setAct] = useState<"end" | "unblock" | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [done, setDone] = useState<{ ended: boolean; lifted: boolean }>({
    ended: false,
    lifted: false,
  });
  const ended = done.ended || row?.ended === true;
  const block = done.lifted ? null : (row?.block ?? null);

  const run = async (reason: string) => {
    if (act === null) return;
    setBusy(true);
    setProblem(null);
    try {
      await guard(() =>
        act === "end"
          ? endConversation(id, reason)
          : block === null
            ? Promise.resolve()
            : unblockConversation(block, reason),
      );
      setDone((now) => (act === "end" ? { ...now, ended: true } : { ...now, lifted: true }));
      setAct(null);
      await refreshAfterWrite(client, { queryKey: CONVERSATIONS_KEY });
    } catch (error) {
      const abort = stepUpAbortKey(error);
      if (abort === undefined) noteFailure("[inbox] conversation act failed", error);
      if (abort === null) return;
      if (abort !== undefined) setProblem(t(abort));
      else {
        const refusal = inboxRefusal(
          error,
          CONVERSATION_REFUSALS,
          t,
          language,
          "admin.inbox.conversations.error.own",
        );
        setProblem(refusal.words);
        if (refusal.code === "nothingChanged") {
          // Someone did it already: the act is no longer offered.
          setDone((now) => (act === "end" ? { ...now, ended: true } : { ...now, lifted: true }));
          await refreshAfterWrite(client, { queryKey: CONVERSATIONS_KEY });
        }
      }
    } finally {
      setBusy(false);
    }
  };

  if (ended && block === null)
    return (
      <p data-testid="inbox-conversation-is-ended" className="text-sm font-medium">
        {t("admin.inbox.conversations.ended")}
      </p>
    );
  return (
    <div data-testid="inbox-conversation-acts" className="flex min-w-0 flex-wrap gap-2">
      {ended ? null : (
        <Button
          type="button"
          variant="outline"
          className="min-h-11"
          data-testid="inbox-conversation-end"
          onClick={() => {
            setProblem(null);
            setAct("end");
          }}
        >
          {t("admin.inbox.conversations.end")}
        </Button>
      )}
      {block === null ? null : (
        <Button
          type="button"
          variant="outline"
          className="min-h-11"
          data-testid="inbox-conversation-unblock"
          onClick={() => {
            setProblem(null);
            setAct("unblock");
          }}
        >
          {t("admin.inbox.conversations.unblock")}
        </Button>
      )}
      {act === null ? null : (
        <SafetyConfirm
          testid="inbox-conversation-act"
          open
          limits={INBOX_LIMITS.reason}
          family={CONVERSATION_REFUSALS}
          tone={act === "end" ? "danger" : "plain"}
          title={t(
            act === "end" ? "admin.inbox.conversations.end" : "admin.inbox.conversations.unblock",
          )}
          body={
            <p>
              {t(
                act === "end"
                  ? "admin.inbox.conversations.endBody"
                  : "admin.inbox.conversations.unblockBody",
              )}
            </p>
          }
          action={t(
            act === "end" ? "admin.inbox.conversations.endGo" : "admin.inbox.conversations.unblock",
          )}
          busy={busy}
          refusal={problem}
          onCancel={() => {
            setProblem(null);
            setAct(null);
          }}
          onConfirm={(reason) => void run(reason)}
        />
      )}
    </div>
  );
}

/** Who opened it: asked for by a tap, for a reader of the audit log. */
function Openings({ id }: { id: string }) {
  const { t, language } = useI18n();
  const [asked, setAsked] = useState(false);
  const query = useQuery({
    queryKey: [...OPENINGS_KEY, id],
    queryFn: () => fetchOpenings(id),
    enabled: asked,
    retry: false,
  });
  return (
    <section data-testid="inbox-conversation-openings" className="min-w-0 space-y-2">
      {asked ? (
        <h3 className="text-sm font-semibold">{t("admin.inbox.conversations.whoOpened")}</h3>
      ) : (
        <Button
          type="button"
          variant="outline"
          className="min-h-11"
          data-testid="inbox-conversation-openings-show"
          onClick={() => setAsked(true)}
        >
          {t("admin.inbox.conversations.whoOpened")}
        </Button>
      )}
      {!asked ? null : query.isPending ? (
        <LoadingState testid="inbox-openings-loading" label={t("common.loading")} />
      ) : query.isError ? (
        <FailureNotice
          error={query.error}
          testid="inbox-openings-failed"
          size="line"
          onRetry={() => void query.refetch()}
        />
      ) : query.data.length === 0 ? (
        <p data-testid="inbox-openings-empty" className="text-sm text-muted-foreground">
          {t("admin.inbox.conversations.nobodyOpened")}
        </p>
      ) : (
        <ul className="min-w-0 divide-y divide-border">
          {query.data.map((opening) => (
            <li key={opening.id} data-testid="inbox-opening" className="min-w-0 py-2 text-sm">
              <p className="font-medium">
                {opening.staffName ?? t("admin.inbox.noName")}{" "}
                <span className="font-normal text-muted-foreground tabular-nums">
                  {formatDate("dayTime", opening.at, language)}
                </span>
              </p>
              <p className="min-w-0 whitespace-pre-wrap break-words">{opening.reason}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default ConversationView;
