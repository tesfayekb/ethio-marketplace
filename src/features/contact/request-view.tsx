import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";

import { FailureNotice } from "@/components/shell/failure-notice";
import { goneReading } from "@/components/shell/failure-reason";
import { LoadingState } from "@/components/ui/loading-state";
import {
  MessageComposer,
  type ComposerFailure,
  type ComposerLimit,
} from "@/features/messages/message-composer";
import { newClientId } from "@/features/messages/messages-service";
import { SendStep } from "@/features/messages/send-step";
import { useIsMobile } from "@/hooks/use-mobile";
import { useI18n } from "@/i18n";
import { formatDate } from "@/lib/format";
import { logOnDemandFailure } from "@/lib/on-demand-failure";
import { formatCountryName } from "@/lib/reader-locale";
import { refreshAfterWrite } from "@/lib/refresh-after-write";
import { refusalCode } from "@/lib/refusal";
import { cn } from "@/lib/utils";

import { requestRefusal } from "./contact-refusals";
import {
  CONTACT_LIMITS,
  REQUEST_LIST_KEY,
  REQUESTS_KEY,
  markCaseSeen,
  readMyCase,
  replyToCase,
  requestKey,
  type RequestLetter,
} from "./contact-service";
import { NewRequestLink } from "./new-request-link";
import { letterAuthorWord, requestStateWord } from "./request-words";
import { useHelpAnswers } from "./use-help-answers";

const TEXT_LIMIT: ComposerLimit = { max: CONTACT_LIMITS.text, sentence: "contact.refused.text" };

/** One try: the words as they were sent and their client id, kept while the same words are tried again. */
type Attempt = Readonly<{ client: string; words: string }>;

/**
 * lovable-lx2 part 2b — ONE REQUEST OF THE PERSON'S OWN (`my_case`): its subject, its state in the
 * person's words and the day, a place request's country and place, and the letters oldest first,
 * each as plain text under its author: "You", "ethio.com", or for the assistant
 * "ethio.com, automatic answer". Then the one box to write again (`case_reply`).
 *
 * lovable-lx6 (item 2) — THE TOPIC the person wrote from stands under the subject, by its name in
 * Help's one read; a topic that read does not hold (switched off or unknown) draws nothing, and a
 * failed read says so in its place with Retry. While the request is set to close by itself (`closes_at`, DEC-737) one line says
 * the day.
 *
 * SEEN is marked once the letters are drawn (`case_seen`, up to the last letter), and the list
 * reads again so its mark clears; a failed mark is logged and changes nothing drawn.
 * CLOSED (DEC-737): the request is read and never written in: no box, and New request in its place.
 * A letter that meets a request closed meanwhile opens a NEW one (`opened`): the page goes to it and
 * says why (`onOpened`).
 * A letter sent again unchanged keeps its client id, so a retry never writes twice; a refused
 * letter keeps its words with its sentence and one next step. A request that is not there is gone,
 * with the way back to the list. The view is keyed by its id (opened-in-place.census.test.ts).
 */
export function RequestView({
  id,
  opened,
  onOpened,
}: {
  id: string;
  /** This request was opened by a letter to an old, closed one. */
  opened: boolean;
  onOpened: (request: string) => void;
}) {
  const { t, tv, language } = useI18n();
  const client = useQueryClient();
  const phone = useIsMobile();
  const help = useHelpAnswers();
  const query = useQuery({ queryKey: requestKey(id), queryFn: () => readMyCase(id), retry: false });
  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState<unknown>(undefined);
  const attempt = useRef<Attempt | null>(null);
  const busy = useRef(false);

  const data = query.data;
  const last = data?.letters[data.letters.length - 1]?.seq ?? 0;
  const unseen = data !== undefined && last > data.seen;
  const marked = useRef(0);
  useEffect(() => {
    if (!unseen || marked.current >= last) return;
    marked.current = last;
    markCaseSeen(id, last).then(
      () => void refreshAfterWrite(client, { queryKey: REQUEST_LIST_KEY }),
      (error: unknown) => logOnDemandFailure("requests.markSeen", error),
    );
  }, [client, id, last, unseen]);

  if (query.isPending)
    return <LoadingState label={t("common.loading")} shape="rows" testid="request-loading" />;
  if (query.isError || data === undefined) {
    const exit = { label: "requests.back", to: "/account/requests" } as const;
    // A request that is not there (or not the caller's) is gone, with the way back to the list.
    return refusalCode(query.error) === "caseNotFound" ? (
      <FailureNotice reading={goneReading()} testid="request-failed" exit={exit} />
    ) : (
      <FailureNotice
        error={query.error}
        onRetry={() => void query.refetch()}
        testid="request-failed"
        subject={t("requests.oneFailed")}
        exit={exit}
      />
    );
  }

  const send = async (words: string): Promise<boolean> => {
    // A double tap sends once: the second finds the first still on its way.
    if (busy.current) return false;
    const kept = attempt.current;
    const now: Attempt =
      kept !== null && kept.words === words ? kept : { client: newClientId(), words };
    attempt.current = now;
    busy.current = true;
    setSending(true);
    setFailure(undefined);
    try {
      const done = await replyToCase(id, words, now.client);
      attempt.current = null;
      await refreshAfterWrite(client, { queryKey: REQUESTS_KEY });
      if (done.opened) onOpened(done.request);
      return true;
    } catch (error) {
      setFailure(error);
      return false;
    } finally {
      busy.current = false;
      setSending(false);
    }
  };

  const composerFailure = ((): ComposerFailure | null => {
    if (failure === undefined) return null;
    const refusal = requestRefusal(failure);
    return {
      words: refusal.words(t, language),
      retry: refusal.step === "retry",
      step: <SendStep step={refusal.step} prefix="request" />,
    };
  })();
  const state = requestStateWord(data.state);
  const topic = help.data?.find((one) => one.key === data.topic)?.name;

  return (
    <article data-testid="request-view" data-state={data.state} className="min-w-0 space-y-4">
      <header className="min-w-0 space-y-1">
        <h2
          data-testid="request-subject"
          className="text-lg font-semibold break-words text-foreground"
        >
          {data.subject}
        </h2>
        {topic === undefined ? null : (
          <p data-testid="request-topic" className="min-w-0 break-words text-sm text-foreground">
            {topic}
          </p>
        )}
        {data.topic === null || !help.isError ? null : (
          <FailureNotice
            error={help.error}
            size="line"
            testid="request-topic-failed"
            subject={t("contact.questions.failed")}
            onRetry={() => void help.refetch()}
          />
        )}
        <p className="flex min-w-0 flex-wrap gap-x-2 text-sm text-muted-foreground">
          <span data-testid="request-state">{state === null ? data.state : t(state)}</span>
          <time dateTime={data.at} data-testid="request-day">
            {formatDate("day", data.at, language)}
          </time>
        </p>
        {data.facts === null ? null : (
          <dl data-testid="request-place" className="grid gap-1 text-sm">
            <div className="flex min-w-0 flex-wrap gap-x-2">
              <dt className="text-muted-foreground">{t("contact.place.country")}</dt>
              <dd className="min-w-0 break-words text-foreground">
                {formatCountryName(data.facts.country, language)}
              </dd>
            </div>
            <div className="flex min-w-0 flex-wrap gap-x-2">
              <dt className="text-muted-foreground">{t("contact.place.name")}</dt>
              <dd className="min-w-0 break-words text-foreground">{data.facts.place}</dd>
            </div>
          </dl>
        )}
      </header>
      {data.closesAt === null ? null : (
        <p data-testid="request-closes" className="text-sm text-muted-foreground">
          {tv("requests.closesAt", { date: formatDate("day", data.closesAt, language) })}
        </p>
      )}
      {opened ? (
        <p role="status" data-testid="request-opened" className="text-sm text-foreground">
          {t("requests.opened")}
        </p>
      ) : null}
      <ol data-testid="request-letters" className="flex min-w-0 flex-col gap-3">
        {data.letters.map((letter) => (
          <Letter key={letter.seq} letter={letter} />
        ))}
      </ol>
      {data.state === "closed" ? (
        <div data-testid="request-closed" className="space-y-3 text-sm text-muted-foreground">
          <p>{t("requests.closed")}</p>
          <NewRequestLink testid="request-closed-new" />
        </div>
      ) : (
        <MessageComposer
          sending={sending}
          enterSends={!phone}
          failure={composerFailure}
          onSend={send}
          label={t("messages.composer.label")}
          limit={TEXT_LIMIT}
        />
      )}
    </article>
  );
}

/** One letter: its author in the person's words, the day, and the words as plain text. */
function Letter({ letter }: { letter: RequestLetter }) {
  const { t, language } = useI18n();
  const author = letterAuthorWord(letter.author);
  const mine = letter.author === "person";
  return (
    <li
      data-testid="request-letter"
      data-author={letter.author}
      className={cn("min-w-0 rounded-md px-3 py-2 text-sm", mine ? "bg-muted" : "bg-secondary")}
    >
      <p className="flex min-w-0 flex-wrap gap-x-2 text-xs text-muted-foreground">
        <span data-testid="request-letter-author" className="font-medium">
          {author === null ? letter.author : t(author)}
        </span>
        <time dateTime={letter.at}>{formatDate("day", letter.at, language)}</time>
      </p>
      <p
        data-testid="request-letter-text"
        className="mt-1 break-words whitespace-pre-wrap text-foreground"
      >
        {letter.text}
      </p>
    </li>
  );
}

export default RequestView;
