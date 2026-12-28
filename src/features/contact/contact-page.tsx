import { Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";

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
import { helpSearchWords, searchHelp } from "@/lib/help-search";

import { CommonQuestions } from "./common-questions";
import { ContactAsk } from "./contact-ask";
import { HelpSearchResults } from "./help-search-results";
import { HelpTopics } from "./help-topics";
import { useHelpAnswers } from "./use-help-answers";

/** The page's Guide: the search, the topics, then Contact us; texts under `contact.guide.*`. */
const GUIDE: BlockGuideSpec = { prefix: "contact", next: { to: "/" } };
const GUIDE_PARTS: readonly GuidePart[] = [
  { key: "search" },
  { key: "topics" },
  { key: "contact" },
];
const SEARCH_MAX = 80;
const BACK_LINK =
  "inline-flex min-h-11 items-center text-sm font-medium text-primary underline underline-offset-4";

/**
 * lovable-lx2 part 2b; lovable-lx6 (item 1); lovable-lx8 (DEC-747, which replaces DEC-736) — HELP,
 * ONE PAGE UNDER ONE NAME FOR EVERY READER: the search box, then the topics. It is public, and it never draws the form.
 *
 * ONE READ (`help_page`, by the page's language and the viewing market) draws the topics, a
 * topic's answers and the search. The address names the open topic (`?topic=`), so Back returns
 * to the topics, or one answer (`?question=`, lovable-lx9: a link from the screen it helps with,
 * help-link.tsx), which opens in its topic, marked and in view; a topic or an answer the read does
 * not hold (switched off, another market) draws the topics.
 *
 * ANSWERS FIRST, "CONTACT US" AFTER THEM: "Didn't find your answer?" with Contact us stands at the
 * foot of the topics, at the foot of an open topic and, without the line, with "No answer found.":
 * for anything else, it carries the open topic and the search box's words. Under an opened answer
 * stands "Ask about this", which carries that question. Both are links to the form's own
 * page (/help/contact).
 * With no topic at all the same line and button stand alone; a failed read says so with Retry,
 * and the line and the button stand under it.
 *
 * MY REQUESTS IS THE PERSON'S OWN PAGE, a row of the Account menu and never one among the topics
 * (INC-1780): one line at the foot leads a signed-in person there, drawn once the session is read,
 * so a visitor never sees it come and go.
 */
export function ContactPage({ topic, question }: { topic?: string; question?: string }) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const { user, authLoading } = useShell();
  const page = useHelpAnswers();
  const [query, setQuery] = useState("");
  /** The answer a search result opened. */
  const [found, setFound] = useState<string | null>(null);

  const topics = page.data ?? [];
  const holds = (one: (typeof topics)[number], key: string | undefined) =>
    key !== undefined && one.answers.some((answer) => answer.key === key);
  // The address names a topic, or an answer alone, whose topic is the one that holds it.
  const chosen =
    topics.find((one) => one.key === topic) ??
    (topic === undefined ? topics.find((one) => holds(one, question)) : undefined) ??
    null;
  // INC-1759 — the sentence names the answers only while there are some, or they are on their way.
  const answered = page.isPending || topics.length > 0;
  const searching = helpSearchWords(query).length > 0;
  const words = query.trim();
  /** The answer a search result or the address opened, marked and in view. */
  const led = found ?? question ?? null;

  const openTopic = (key: string) => void navigate({ to: "/help", search: { topic: key } });

  return (
    <PageShell as="main" width="reading" data-testid="contact-page" className="space-y-6">
      <PageHeader
        title={t("nav.help")}
        description={answered ? t("contact.intro") : undefined}
        guide={<PageGuide spec={GUIDE} title={t("nav.help")} parts={GUIDE_PARTS} />}
      />
      <Section
        testid="contact-questions"
        title={
          !answered
            ? undefined
            : chosen === null || searching
              ? t("contact.questions.title")
              : chosen.name
        }
      >
        <div className={answered ? "mt-2 space-y-2" : "space-y-2"}>
          {page.isSuccess && topics.length > 0 ? (
            <Input
              type="search"
              data-testid="help-search"
              maxLength={SEARCH_MAX}
              aria-label={t("help.search")}
              placeholder={t("help.search")}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          ) : null}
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
          ) : topics.length === 0 ? null : searching ? (
            <HelpSearchResults
              found={searchHelp(topics, query)}
              words={words}
              onOpen={(key, answer) => {
                setFound(answer);
                setQuery("");
                if (key !== topic || question !== undefined) openTopic(key);
              }}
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
                onClick={() => setFound(null)}
              >
                {t("help.allTopics")}
              </Link>
              <CommonQuestions
                answers={chosen.answers}
                open={led}
                marked={true}
                from={{ topic: chosen.key, words }}
              />
            </>
          )}
          {/* While the answers are on their way there is nothing to have missed; a search that found
              nothing offers the button itself. */}
          {page.isPending || (page.isSuccess && topics.length > 0 && searching) ? null : (
            <ContactAsk
              from={{ topic: chosen?.key ?? null, words }}
              testid="contact-write-open"
              className={answered ? "border-t border-border pt-3" : undefined}
            />
          )}
          {authLoading || user === null ? null : (
            <p className="flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
              <span>{t("help.wrote")}</span>
              <Button asChild size="touch" variant="link" className="px-0">
                <Link to="/account/requests" data-testid="help-my-requests">
                  {t("help.wrote.open")}
                </Link>
              </Button>
            </p>
          )}
        </div>
      </Section>
    </PageShell>
  );
}

export default ContactPage;
