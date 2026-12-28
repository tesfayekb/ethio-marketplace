import { Link, useNavigate } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { useState } from "react";

import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { Section } from "@/components/layout/section";
import { useShell } from "@/components/shell-context";
import { FailureNotice } from "@/components/shell/failure-notice";
import { PageGuide, type BlockGuideSpec, type GuidePart } from "@/components/shell/page-guide";
import { Input } from "@/components/ui/input";
import { LoadingState } from "@/components/ui/loading-state";
import { useI18n } from "@/i18n";
import { helpSearchWords, searchHelp } from "@/lib/help-search";

import { CommonQuestions } from "./common-questions";
import { ContactAsk } from "./contact-ask";
import { HelpSearchResults } from "./help-search-results";
import { HelpTopics } from "./help-topics";
import { useHelpAnswers } from "./use-help-answers";

/** The page's Guide: the search, the topics, then Contact us; texts under `helpPage.guide.*`. */
const GUIDE: BlockGuideSpec = { prefix: "helpPage", next: { to: "/" } };
const GUIDE_PARTS: readonly GuidePart[] = [
  { key: "search" },
  { key: "topics" },
  { key: "contact" },
];
const SEARCH_MAX = 80;
const BACK_LINK =
  "inline-flex min-h-11 items-center text-sm font-medium text-primary underline underline-offset-4";
const ROW =
  "flex min-h-11 items-center gap-3 rounded py-2 text-sm font-medium text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring";

/**
 * lovable-lx2 part 2b; lovable-lx6 (item 1); lovable-lx8 (DEC-747, which replaces DEC-736) — HELP,
 * ONE PAGE UNDER ONE NAME FOR EVERY READER: the search box, for a signed-in person the row "My
 * requests", then the topics. It is public, and it never draws the form.
 *
 * ONE READ (`help_page`, by the page's language and the viewing market) draws the topics, a
 * topic's answers and the search. The address names the open topic (`?topic=`), so Back returns
 * to the topics; a topic the read does not hold (switched off, another market) draws the topics.
 *
 * ANSWERS FIRST, "CONTACT US" AFTER THEM: "Didn't find your answer?" with Contact us stands at the
 * foot of the topics, at the foot of an open topic, under every opened answer and, without the
 * line, with "No answer found.". It is a link to the form's own page (/help/contact) and carries
 * what the person did: the open topic, the answer opened last in it and the search box's words.
 * With no topic at all the same line and button stand alone; a failed read says so with Retry,
 * and the line and the button stand under it.
 *
 * "My requests" is drawn once the session is read, so a visitor never sees it come and go.
 */
export function ContactPage({ topic }: { topic?: string }) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const { user, authLoading } = useShell();
  const page = useHelpAnswers();
  const [query, setQuery] = useState("");
  /** The answer opened last (Contact us is told it), and the one a search result opened. */
  const [last, setLast] = useState<string | null>(null);
  const [found, setFound] = useState<string | null>(null);

  const topics = page.data ?? [];
  const chosen = topics.find((one) => one.key === topic) ?? null;
  // INC-1759 — the sentence names the answers only while there are some, or they are on their way.
  const answered = page.isPending || topics.length > 0;
  const searching = helpSearchWords(query).length > 0;
  const words = query.trim();
  // The answer opened last counts only while its topic is the open one.
  const question = chosen !== null && chosen.answers.some((one) => one.key === last) ? last : null;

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
          {authLoading || user === null ? null : (
            <Link to="/account/requests" data-testid="help-my-requests" className={ROW}>
              <span className="min-w-0 break-words">{t("nav.requests")}</span>
              <ChevronRight
                className="ms-auto h-4 w-4 shrink-0 text-muted-foreground rtl:rotate-180"
                aria-hidden="true"
              />
            </Link>
          )}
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
                setLast(answer);
                setQuery("");
                if (key !== topic) openTopic(key);
              }}
            />
          ) : chosen === null ? (
            <nav aria-label={t("help.topics")}>
              <HelpTopics topics={topics} />
            </nav>
          ) : (
            <>
              <Link to="/help" search={{}} data-testid="help-all-topics" className={BACK_LINK}>
                {t("help.allTopics")}
              </Link>
              <CommonQuestions
                answers={chosen.answers}
                open={found}
                onOpened={setLast}
                from={{ topic: chosen.key, words }}
              />
            </>
          )}
          {/* While the answers are on their way there is nothing to have missed; a search that found
              nothing offers the button itself. */}
          {page.isPending || (page.isSuccess && topics.length > 0 && searching) ? null : (
            <ContactAsk
              from={{ topic: chosen?.key ?? null, question, words }}
              testid="contact-write-open"
              className={answered ? "border-t border-border pt-3" : undefined}
            />
          )}
        </div>
      </Section>
    </PageShell>
  );
}

export default ContactPage;
