import { Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";

import { ContentGrid } from "@/components/layout/content-grid";
import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { Section } from "@/components/layout/section";
import { useShell } from "@/components/shell-context";
import { FailureNotice } from "@/components/shell/failure-notice";
import { PageGuide, type BlockGuideSpec, type GuidePart } from "@/components/shell/page-guide";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LoadingState } from "@/components/ui/loading-state";
import { useI18n } from "@/i18n";
import type { ContactAbout } from "@/lib/contact-search";
import { helpSearchWords, searchHelp } from "@/lib/help-search";
import type { HelpStep } from "@/lib/help-step";

import { CommonQuestions } from "./common-questions";
import { ContactForm } from "./contact-form";
import { HelpSearchResults } from "./help-search-results";
import { HelpTopics } from "./help-topics";
import { useHelpAnswers } from "./use-help-answers";

/** The page's Guide: the Help answers, then the form; texts under `contact.guide.*`. */
const GUIDE: BlockGuideSpec = { prefix: "contact", next: { to: "/" } };
const GUIDE_PARTS: readonly GuidePart[] = [{ key: "questions" }, { key: "form" }];
const SEARCH_MAX = 80;
const BACK_LINK =
  "inline-flex min-h-11 items-center text-sm font-medium text-primary underline underline-offset-4";

/**
 * lovable-lx2 part 2b; lovable-lx6 (item 1) — HELP, public: the Help answers by topic first, then
 * "Contact us". The page is the route's own chunk, and the form with it: a part fetched after the
 * first paint would need a box held for it (INC-940). It is drawn once the page knows who reads
 * it: a signed-in person writes a request and reads the answer in My requests; a visitor leaves
 * the address we answer to.
 *
 * ONE READ (`help_page`, by the page's language and the viewing market) draws the topics, a
 * topic's answers and the search. The address names the open topic (`?topic=`), so Back returns
 * to the topics; a topic the read does not hold (switched off, another market) draws the topics.
 *
 * DEC-735, DEC-736 — ANSWERS FIRST, THE REQUEST LAST: "Contact us" opens the form on a press. It
 * is open at once when there is nothing to read (no topic, a topic with no answer, a failed read),
 * when the link says what to write about (`?about=`) and when an answer's own button leads to the
 * form. The form is told the open topic and the answer opened last, and it stays where it is while
 * the person changes the topic, so what they typed stays.
 */
export function ContactPage({ about, topic }: { about?: ContactAbout; topic?: string }) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const { user, authLoading } = useShell();
  const page = useHelpAnswers();
  const [asked, setAsked] = useState(false);
  const [query, setQuery] = useState("");
  /** The answer opened last (the form is told it), and the one a search result opened. */
  const [last, setLast] = useState<string | null>(null);
  const [found, setFound] = useState<string | null>(null);
  /** What an answer's own button asked the form to be about. */
  const [stepAbout, setStepAbout] = useState<ContactAbout | null>(null);

  const topics = page.data ?? [];
  const chosen = topics.find((one) => one.key === topic) ?? null;
  // INC-1759 — the sentence names the answers only while there are some, or they are on their way.
  const answered = page.isPending || topics.length > 0;
  const nothingToRead = chosen !== null && chosen.answers.length === 0;
  const writing = asked || about !== undefined || !answered || nothingToRead;
  const searching = helpSearchWords(query).length > 0;
  const waiting = <LoadingState label={t("common.loading")} testid="contact-form-loading" />;

  const openTopic = (key: string | null) =>
    void navigate({ to: "/help", search: key === null ? {} : { topic: key } });
  const toForm = (step: Extract<HelpStep, { kind: "form" }>) => {
    setStepAbout(step.about);
    setAsked(true);
    if (step.topic !== null && step.topic !== topic) openTopic(step.topic);
  };

  return (
    <PageShell as="main" width="wide" data-testid="contact-page" className="space-y-6">
      <PageHeader
        title={t(user === null ? "nav.help" : "nav.newRequest")}
        description={t(answered ? "contact.intro" : "contact.introNone")}
        guide={<PageGuide spec={GUIDE} title={t("contact.title")} parts={GUIDE_PARTS} />}
      />
      <ContentGrid className="items-start">
        {page.isSuccess && topics.length === 0 ? null : (
          <Section
            testid="contact-questions"
            title={chosen === null || searching ? t("contact.questions.title") : chosen.name}
          >
            <div className="mt-2 space-y-2">
              {page.isPending ? (
                <LoadingState
                  label={t("common.loading")}
                  shape="rows"
                  rows={3}
                  testid="contact-questions-loading"
                />
              ) : page.isError ? (
                <FailureNotice
                  error={page.error}
                  size="line"
                  testid="contact-questions-failed"
                  subject={t("contact.questions.failed")}
                  onRetry={() => void page.refetch()}
                />
              ) : (
                <>
                  <Input
                    type="search"
                    data-testid="help-search"
                    maxLength={SEARCH_MAX}
                    aria-label={t("help.search")}
                    placeholder={t("help.search")}
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                  />
                  {searching ? (
                    <HelpSearchResults
                      found={searchHelp(topics, query)}
                      onOpen={(key, answer) => {
                        setFound(answer);
                        setLast(answer);
                        setQuery("");
                        if (key !== topic) openTopic(key);
                      }}
                      onContact={() => setAsked(true)}
                    />
                  ) : chosen === null ? (
                    <nav aria-label={t("help.topics")}>
                      <HelpTopics topics={topics} />
                    </nav>
                  ) : (
                    <>
                      <Link
                        to="/help"
                        search={{}}
                        data-testid="help-all-topics"
                        className={BACK_LINK}
                      >
                        {t("help.allTopics")}
                      </Link>
                      <CommonQuestions
                        answers={chosen.answers}
                        open={found}
                        onOpened={setLast}
                        onForm={toForm}
                      />
                    </>
                  )}
                </>
              )}
            </div>
          </Section>
        )}
        <Section testid="contact-write" title={t("contact.write.title")}>
          <div className="mt-3">
            {!writing ? (
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">{t("contact.write.ask")}</p>
                <Button
                  type="button"
                  size="touch"
                  data-testid="contact-write-open"
                  onClick={() => setAsked(true)}
                >
                  {t("contact.write.title")}
                </Button>
              </div>
            ) : authLoading ? (
              waiting
            ) : (
              <ContactForm
                // A person who signs in or out here starts the form afresh, on their own road.
                key={user === null ? "signedOut" : "signedIn"}
                viewer={user === null ? "signedOut" : "signedIn"}
                about={about ?? stepAbout ?? undefined}
                topic={
                  chosen === null ? null : { key: chosen.key, name: chosen.name, kind: chosen.kind }
                }
                // The answer opened last counts only while its topic is the open one.
                question={
                  chosen !== null && chosen.answers.some((one) => one.key === last) ? last : null
                }
                onChangeTopic={() => {
                  setAsked(true);
                  openTopic(null);
                }}
              />
            )}
          </div>
        </Section>
      </ContentGrid>
    </PageShell>
  );
}

export default ContactPage;
