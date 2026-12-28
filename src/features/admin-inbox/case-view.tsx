import { useQuery } from "@tanstack/react-query";
import type { ReactNode } from "react";

import { Section } from "@/components/layout/section";
import { SplitLayout } from "@/components/layout/split-layout";
import { FailureNotice } from "@/components/shell/failure-notice";
import { LoadingState } from "@/components/ui/loading-state";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { HELP_ANSWERS_KEY, readHelpPage } from "@/features/contact/contact-service";
import { useMayCall } from "@/features/permissions/use-may-call";
import { BASE_LANGUAGE, useI18n } from "@/i18n";
import { formatDate } from "@/lib/format";
import { ownValue } from "@/lib/own-key";
import { formatCountryName } from "@/lib/reader-locale";

import { CaseActs } from "./case-acts";
import { DraftCard, type DraftActs } from "./draft-card";
import { DraftMark } from "./draft-mark";
import { HoldAction } from "./hold-action";
import { BackToList, CodeWord, DueTime, Fact, PersonLink } from "./inbox-bits";
import {
  CASE_KEY,
  HELP_TOPICS_KEY,
  fetchCase,
  fetchHelpTopics,
  topicName,
  type CaseDetail,
  type CaseLetter,
} from "./inbox-service";
import {
  CASE_KIND_WORDS,
  CASE_STATE_WORDS,
  DESK_RESOURCE,
  LETTER_AUTHOR_WORDS,
  MAIL_WORDS,
} from "./inbox-words";
import { TopicsUnread } from "./topics-unread";

/**
 * lovable-lx2 part 2a — ONE CASE of a letter desk, opened in place: its facts, its letters in
 * order (a staff-only note set apart, a mailed reply with its state), and the acts a person who
 * may work its desk can do. Every letter and every typed address is drawn as plain text.
 *
 * lovable-lx6 (item 2) — under the subject: the Help topic the person wrote from (its name for a
 * reader who may read the topics, the key's plain form otherwise), the Help answer they wrote from
 * (INC-1778: its question, or its key when Help no longer shows it) and, while the request is set to
 * close by itself (`closes_at`, DEC-737), the line that says the day.
 *
 * lovable-lx7 (item 1) — between the messages and the box: the AI's drafted answer of the
 * person's newest message (draft-card.tsx), for a request that has one. Send and Edit show only
 * while the person's message is the newest that is not staff-only: once it is answered the card
 * keeps the text, the sources and the marks.
 */
export function CaseView({
  id,
  guard,
  onBack,
}: {
  id: string;
  guard: GuardFn;
  onBack: () => void;
}) {
  const { t } = useI18n();
  const query = useQuery({
    queryKey: [...CASE_KEY, id],
    queryFn: () => fetchCase(id),
    retry: false,
  });
  return (
    <div data-testid="inbox-case" className="min-w-0 space-y-4">
      <BackToList testid="inbox-case-back" onBack={onBack} />
      {query.isPending ? (
        <LoadingState testid="inbox-case-loading" label={t("common.loading")} shape="rows" />
      ) : query.isError ? (
        <FailureNotice
          error={query.error}
          testid="inbox-case-failed"
          onRetry={() => void query.refetch()}
        />
      ) : (
        <CaseBody found={query.data} guard={guard} />
      )}
    </div>
  );
}

function CaseBody({ found, guard }: { found: CaseDetail; guard: GuardFn }) {
  const { t, tv, language } = useI18n();
  const { mayCall, loading } = useMayCall();
  const mayTopics = !loading && mayCall({ door: "admin_help_topics" });
  const topics = useQuery({
    queryKey: HELP_TOPICS_KEY,
    queryFn: fetchHelpTopics,
    retry: false,
    enabled: mayTopics && found.topic !== null,
  });
  const topic = mayTopics ? topics.data?.find((one) => one.key === found.topic) : undefined;
  // The question's words come from Help's own public read, which every reader of a request may call.
  const answered = useQuery({
    queryKey: [...HELP_ANSWERS_KEY, language, found.country],
    queryFn: () => readHelpPage(language, found.country),
    retry: false,
    enabled: found.question !== null,
  });
  const asked = answered.data
    ?.flatMap((one) => one.answers)
    .find((one) => one.key === found.question)?.question;
  const resource = ownValue(DESK_RESOURCE, found.desk);
  // The acts ask the desk's own work permission: the row's desk names the resource.
  const mayWork =
    !loading &&
    mayCall(
      resource === undefined ? { door: "admin_case_take" } : { door: "admin_case_take", resource },
    );
  const mayOpenPerson = !loading && mayCall({ door: "admin_get_user" });
  const mayMark = !loading && mayCall({ door: "admin_desk_draft_mark" });
  // The person waits for an answer while theirs is the newest message that is not staff-only.
  const awaiting = found.letters.filter((one) => !one.internal).at(-1)?.author === "person";
  const closed = found.state === "closed";
  const facts = (
    <dl className="min-w-0 space-y-1" data-testid="inbox-case-facts">
      <Fact name={t("admin.inbox.case.person")}>
        {found.person !== null ? (
          <PersonLink
            id={found.person}
            name={found.personName}
            mayOpen={mayOpenPerson}
            testid="inbox-case-person"
          />
        ) : found.address !== null ? (
          // A signed-out person's typed address: plain text, never a link.
          <span data-testid="inbox-case-address" className="break-all">
            {found.address.email}
          </span>
        ) : (
          t("admin.inbox.noName")
        )}
      </Fact>
      <Fact name={t("admin.inbox.support.col.kind")}>
        <CodeWord code={found.kind} words={CASE_KIND_WORDS} />
      </Fact>
      <Fact name={t("admin.inbox.support.col.state")}>
        <span data-testid="inbox-case-state">
          <CodeWord code={found.state} words={CASE_STATE_WORDS} />
        </span>
      </Fact>
      {found.country === null ? null : (
        <Fact name={t("admin.inbox.case.country")}>
          {formatCountryName(found.country, language)}
        </Fact>
      )}
      <Fact name={t("admin.inbox.support.col.due")}>
        <DueTime at={found.dueAt} waiting={!closed} />
      </Fact>
      <Fact name={t("admin.inbox.support.col.owner")}>
        <span data-testid="inbox-case-owner">
          {found.owner === null
            ? t("admin.inbox.support.nobody")
            : (found.ownerName ?? t("admin.inbox.noName"))}
        </span>
      </Fact>
      {found.facts === null ? null : (
        <Fact name={t("admin.inbox.case.place")}>
          <span data-testid="inbox-case-place">
            {[
              found.facts.place,
              found.facts.country === null
                ? null
                : formatCountryName(found.facts.country, language),
            ]
              .filter((part): part is string => part !== null)
              .join(", ")}
          </span>
        </Fact>
      )}
      {found.summary === null ? null : (
        <Fact name={t("admin.inbox.support.summary")}>{found.summary}</Fact>
      )}
    </dl>
  );
  const letters = (
    <ol className="mt-3 min-w-0 space-y-2" data-testid="inbox-case-letters">
      {found.letters.map((letter) => (
        <Letter key={letter.seq} letter={letter} />
      ))}
    </ol>
  );
  /** The request's one frame: the letters and the box beside the facts and the acts on them. */
  const frame = (box: ReactNode, acts: ReactNode, draft: DraftActs | null) => (
    <SplitLayout
      main={
        <div className="min-w-0 space-y-4">
          <Section title={t("admin.inbox.case.letters")}>{letters}</Section>
          {found.draft === null ? null : (
            <DraftCard
              draft={found.draft}
              acts={awaiting ? draft : null}
              marks={<DraftMark draft={found.draft} guard={guard} mayMark={mayMark} />}
            />
          )}
          {box === null ? null : <Section>{box}</Section>}
        </div>
      }
      aside={
        <Section title={t("admin.inbox.case.facts")}>
          <div className="mt-3 min-w-0 space-y-4">
            {facts}
            {acts}
            {/* lovable-lx6 (item 7): a request, open or closed, may be kept from erasure. */}
            <HoldAction kind="case" id={found.id} guard={guard} />
          </div>
        </Section>
      }
    />
  );
  const ended = (
    <p data-testid="inbox-case-closed" className="min-w-0 break-words text-sm">
      <span className="font-medium">{t("admin.inbox.error.caseClosed")}</span>{" "}
      {[
        found.closedByName,
        found.closedAt === null ? null : formatDate("dayTime", found.closedAt, language),
        found.closedNote,
      ]
        .filter((part): part is string => part !== null)
        .join(" · ")}
    </p>
  );
  return (
    <>
      <h2 className="min-w-0 break-words text-lg font-semibold" data-testid="inbox-case-subject">
        {found.subject}
      </h2>
      {found.topic === null ? null : (
        <p data-testid="inbox-case-topic" className="min-w-0 break-words text-sm">
          {topic === undefined ? (
            <code className="font-mono text-xs">{found.topic}</code>
          ) : (
            topicName(topic, language, BASE_LANGUAGE)
          )}
        </p>
      )}
      <TopicsUnread topics={topics} />
      {found.question === null ? null : (
        <p data-testid="inbox-case-question" className="min-w-0 break-words text-sm">
          {tv("admin.inbox.case.question", {
            question: answered.isPending ? "…" : (asked ?? found.question),
          })}
        </p>
      )}
      {answered.isError ? (
        <FailureNotice
          error={answered.error}
          size="line"
          subject={t("admin.inbox.answers.read")}
          testid="inbox-question-unread"
          onRetry={() => void answered.refetch()}
        />
      ) : null}
      {found.closesAt === null ? null : (
        <p data-testid="inbox-case-closes" className="text-sm text-muted-foreground">
          {tv("admin.inbox.case.closesAt", { date: formatDate("day", found.closesAt, language) })}
        </p>
      )}
      {closed ? (
        frame(null, ended, null)
      ) : mayWork ? (
        <CaseActs found={found} guard={guard}>
          {frame}
        </CaseActs>
      ) : (
        frame(null, null, null)
      )}
    </>
  );
}

function Letter({ letter }: { letter: CaseLetter }) {
  const { t, language } = useI18n();
  const mail = letter.mail === null ? undefined : ownValue(MAIL_WORDS, letter.mail);
  return (
    <li
      data-testid={`inbox-letter-${letter.seq}`}
      data-author={letter.author}
      data-internal={letter.internal ? "true" : "false"}
      className={
        letter.internal
          ? "min-w-0 rounded-md border border-dashed border-border p-3"
          : "min-w-0 rounded-md bg-muted p-3"
      }
    >
      <p className="flex min-w-0 flex-wrap gap-x-2 text-xs text-muted-foreground">
        <span className="font-medium text-foreground">
          <CodeWord code={letter.author} words={LETTER_AUTHOR_WORDS} />
          {letter.author === "staff" && letter.authorName !== null ? ` · ${letter.authorName}` : ""}
        </span>
        {letter.internal ? (
          <span className="font-medium text-foreground">{t("admin.inbox.case.staffOnly")}</span>
        ) : null}
        <span className="tabular-nums">{formatDate("dayTime", letter.at, language)}</span>
      </p>
      <p className="mt-1 min-w-0 whitespace-pre-wrap break-words text-sm">{letter.text}</p>
      {letter.mail === null ? null : (
        <p
          data-testid={`inbox-letter-mail-${letter.seq}`}
          className={
            letter.mail === "failed"
              ? "mt-1 text-xs font-medium text-destructive"
              : "mt-1 text-xs text-muted-foreground"
          }
        >
          {mail === undefined ? letter.mail : t(mail)}
        </p>
      )}
    </li>
  );
}

export default CaseView;
