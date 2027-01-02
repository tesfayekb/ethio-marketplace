import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";

import { Section } from "@/components/layout/section";
import { SplitLayout } from "@/components/layout/split-layout";
import { FailureNotice } from "@/components/shell/failure-notice";
import { LoadingState } from "@/components/ui/loading-state";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { useMayCall } from "@/features/permissions/use-may-call";
import { useI18n } from "@/i18n";
import { formatDate } from "@/lib/format";

import { ConversationReading } from "./conversation-reading";
import { BackToList, CodeWord, DueTime, Fact, PersonLink } from "./inbox-bits";
import {
  REPORT_KEY,
  fetchReport,
  type AiAnswer,
  type ReportDetail,
  type StandingTrack,
} from "./inbox-service";
import {
  AI_OUTCOME_WORDS,
  REPORT_DECISION_WORDS,
  REPORT_KIND_WORDS,
  REPORT_STATE_WORDS,
  TRACK_WORDS,
} from "./inbox-words";
import { ReasonWord } from "./reason-word";
import { ReportDecide } from "./report-decide";

/**
 * lovable-lx2 part 2a — ONE REPORT of the standing desk, opened in place: the person and their
 * standing, the breach or the report with the reporter's note, and for a person who may be under 18
 * what the AI answered, the pause and each appeal. INC-1823 — the conversation is read here, in its
 * own place above the decision, by the one reading door with this case named and the reason filled
 * in; the reported message is marked. Its own page (its acts, who opened it) is a link away. A closed
 * case shows its decision and offers no act. A quote, a note and a statement are drawn as plain text.
 */
export function ReportView({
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
    queryKey: [...REPORT_KEY, id],
    queryFn: () => fetchReport(id),
    retry: false,
  });
  return (
    <div data-testid="inbox-report" className="min-w-0 space-y-4">
      <BackToList testid="inbox-report-back" onBack={onBack} />
      {query.isPending ? (
        <LoadingState testid="inbox-report-loading" label={t("common.loading")} shape="rows" />
      ) : query.isError ? (
        <FailureNotice
          error={query.error}
          testid="inbox-report-failed"
          onRetry={() => void query.refetch()}
        />
      ) : (
        <ReportBody found={query.data} guard={guard} />
      )}
    </div>
  );
}

function TrackLine({ track, state }: { track: "posting" | "messaging"; state: StandingTrack }) {
  const { t, tv, language } = useI18n();
  return (
    <span className="block" data-testid={`inbox-report-track-${track}`}>
      {tv("admin.inbox.reports.standing.track", {
        track: t(TRACK_WORDS[track]),
        count: state.strikes,
      })}
      {state.closed ? ` · ${t("admin.inbox.reports.standing.closed")}` : ""}
      {state.limitEnds === null
        ? ""
        : ` · ${tv("admin.inbox.reports.standing.limit", {
            date: formatDate("dayTime", state.limitEnds, language),
          })}`}
    </span>
  );
}

/** What the AI answered: its outcome, the quoted words in quotation marks, its reason's word. */
function AiBlock({ ai, testid }: { ai: AiAnswer; testid: string }) {
  const { t, language } = useI18n();
  return (
    <div data-testid={testid} className="min-w-0 space-y-1 rounded-md bg-muted p-3 text-sm">
      <p className="font-medium">
        {t("admin.inbox.reports.ai")}: <CodeWord code={ai.outcome} words={AI_OUTCOME_WORDS} />
      </p>
      {ai.quote === null ? null : (
        <p className="min-w-0 break-words">
          <q>{ai.quote}</q>
        </p>
      )}
      {ai.reason === null ? null : (
        <p className="min-w-0">
          <ReasonWord code={ai.reason} />
        </p>
      )}
      {ai.note === null ? null : <p className="min-w-0 break-words">{ai.note}</p>}
      {ai.shadow ? (
        <p data-testid={`${testid}-trial`} className="font-medium">
          {t("admin.inbox.reports.trial")}
        </p>
      ) : null}
      <p className="text-xs text-muted-foreground tabular-nums">
        {formatDate("dayTime", ai.at, language)}
      </p>
    </div>
  );
}

function ReportBody({ found, guard }: { found: ReportDetail; guard: GuardFn }) {
  const { t, tv, language } = useI18n();
  const { mayCall, loading } = useMayCall();
  const mayDecide = !loading && mayCall({ door: "admin_standing_decide" });
  const mayOpenPerson = !loading && mayCall({ door: "admin_get_user" });
  const mayRead = !loading && mayCall({ door: "admin_conversation_open" });
  const closed = found.state === "closed";
  return (
    <>
      <h2 className="min-w-0 break-words text-lg font-semibold" data-testid="inbox-report-kind">
        <CodeWord code={found.kind} words={REPORT_KIND_WORDS} />
      </h2>
      <SplitLayout
        main={
          <Section className="space-y-4">
            {found.reason === null && found.note === null ? null : (
              <dl className="min-w-0 space-y-1" data-testid="inbox-report-what">
                {found.reason === null ? null : (
                  <Fact name={t("admin.inbox.reports.col.reason")}>
                    <ReasonWord code={found.reason} />
                  </Fact>
                )}
                {found.note === null ? null : (
                  <Fact name={t("admin.inbox.reports.note")}>
                    <span data-testid="inbox-report-note" className="whitespace-pre-wrap">
                      {found.note}
                    </span>
                  </Fact>
                )}
              </dl>
            )}
            {found.check?.ai == null ? null : (
              <AiBlock ai={found.check.ai} testid="inbox-report-ai" />
            )}
            {found.pause === null ? null : (
              <div data-testid="inbox-report-pause" className="min-w-0 space-y-1 text-sm">
                <p className="font-medium">
                  {tv("admin.inbox.reports.pause", {
                    by: t(
                      found.pause.by === "ai"
                        ? "admin.inbox.reports.byAi"
                        : "admin.inbox.reports.byPerson",
                    ),
                    date: formatDate("dayTime", found.pause.at, language),
                  })}
                </p>
                {found.pause.quote === null ? null : (
                  <p className="min-w-0 break-words">
                    <q>{found.pause.quote}</q>
                  </p>
                )}
                {found.pause.endedAt === null ? null : (
                  <p>
                    {tv("admin.inbox.reports.pauseEnded", {
                      date: formatDate("dayTime", found.pause.endedAt, language),
                    })}
                  </p>
                )}
              </div>
            )}
            {found.appeals.length === 0 ? null : (
              <ol data-testid="inbox-report-appeals" className="min-w-0 space-y-2">
                {found.appeals.map((appeal) => (
                  <li
                    key={appeal.level}
                    className="min-w-0 space-y-1 rounded-md border border-border p-3"
                  >
                    <p className="text-sm font-medium">
                      {tv("admin.inbox.reports.appealOf", {
                        number: appeal.level,
                        date: formatDate("dayTime", appeal.at, language),
                      })}
                    </p>
                    {appeal.statement === null ? null : (
                      <p className="min-w-0 whitespace-pre-wrap break-words text-sm">
                        {appeal.statement}
                      </p>
                    )}
                    {appeal.ai === null ? null : (
                      <AiBlock ai={appeal.ai} testid={`inbox-report-appeal-ai-${appeal.level}`} />
                    )}
                    {appeal.decidedReason === null ? null : (
                      <p className="min-w-0 break-words text-sm">{appeal.decidedReason}</p>
                    )}
                  </li>
                ))}
              </ol>
            )}
            {found.conversation === null || !mayRead ? null : (
              <section
                data-testid="inbox-report-talk"
                className="min-w-0 space-y-3 border-t border-border pt-4"
              >
                <h3 className="text-base font-semibold">{t("admin.inbox.reports.talk")}</h3>
                <ConversationReading
                  id={found.conversation}
                  caseId={found.id}
                  guard={guard}
                  reported={found.seq}
                  suggested={t("admin.inbox.reports.readFor")}
                />
              </section>
            )}
            {closed ? (
              <div data-testid="inbox-report-closed" className="min-w-0 space-y-1 text-sm">
                <p className="font-medium">
                  {t("admin.inbox.reports.decision")}:{" "}
                  <CodeWord code={found.decision ?? found.outcome} words={REPORT_DECISION_WORDS} />
                </p>
                {found.closedNote === null ? null : (
                  <p className="min-w-0 whitespace-pre-wrap break-words">{found.closedNote}</p>
                )}
                <p className="text-muted-foreground">
                  {[
                    found.closedByName,
                    found.closedAt === null
                      ? null
                      : formatDate("dayTime", found.closedAt, language),
                  ]
                    .filter((part): part is string => part !== null)
                    .join(" · ")}
                </p>
              </div>
            ) : mayDecide ? (
              <ReportDecide found={found} guard={guard} />
            ) : null}
          </Section>
        }
        aside={
          <Section title={t("admin.inbox.reports.facts")}>
            <div className="mt-3">
              <dl className="min-w-0 space-y-1" data-testid="inbox-report-facts">
                <Fact name={t("admin.inbox.case.person")}>
                  <PersonLink
                    id={found.person}
                    name={found.personName}
                    mayOpen={mayOpenPerson}
                    testid="inbox-report-person"
                  />
                </Fact>
                {found.standing === null ? null : (
                  <Fact name={t("admin.inbox.reports.standing")}>
                    <TrackLine track="posting" state={found.standing.posting} />
                    <TrackLine track="messaging" state={found.standing.messaging} />
                    {found.standing.frozen ? (
                      <span className="block font-medium" data-testid="inbox-report-frozen">
                        {t("admin.inbox.decisions.word.freeze")}
                      </span>
                    ) : null}
                  </Fact>
                )}
                <Fact name={t("admin.inbox.reports.col.state")}>
                  <CodeWord code={found.state} words={REPORT_STATE_WORDS} />
                </Fact>
                <Fact name={t("admin.inbox.support.col.due")}>
                  <DueTime at={found.dueAt} waiting={!closed} />
                </Fact>
                {found.strike === null ? null : (
                  <Fact name={t("admin.inbox.reports.breach")}>
                    <span data-testid="inbox-report-strike">
                      <ReasonWord code={found.strike.code} />
                      {" · "}
                      <span className="tabular-nums">
                        {formatDate("dayTime", found.strike.at, language)}
                      </span>
                    </span>
                  </Fact>
                )}
                {found.conversation === null ? null : (
                  <Fact name={t("admin.inbox.reports.place")}>
                    <span className="block">
                      {found.seq === null
                        ? t("admin.inbox.reports.placeConversation")
                        : tv("admin.inbox.reports.placeMessage", { number: found.seq })}
                    </span>
                    {mayRead ? (
                      <Link
                        to="/admin/inbox/conversations"
                        search={{ c: found.conversation, case: found.id }}
                        data-testid="inbox-report-open-conversation"
                        className="inline-flex min-h-11 items-center text-primary underline"
                      >
                        {t("admin.inbox.reports.openConversation")}
                      </Link>
                    ) : null}
                  </Fact>
                )}
              </dl>
            </div>
          </Section>
        }
      />
    </>
  );
}

export default ReportView;
