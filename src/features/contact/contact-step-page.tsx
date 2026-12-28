import { Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";

import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { Section } from "@/components/layout/section";
import { useShell } from "@/components/shell-context";
import { FailureNotice } from "@/components/shell/failure-notice";
import { PageGuide, type BlockGuideSpec, type GuidePart } from "@/components/shell/page-guide";
import { SignInLink } from "@/components/shell/sign-in-link";
import { Button } from "@/components/ui/button";
import { LoadingState } from "@/components/ui/loading-state";
import { useI18n } from "@/i18n";
import type { ContactAbout } from "@/lib/contact-search";

import { hasDraft } from "./contact-draft";
import { ContactForm } from "./contact-form";
import { ContactSuggestions } from "./contact-suggestions";
import { useHelpAnswers } from "./use-help-answers";

/** The page's Guide: the topic, the form, the answers that may fit; texts under `contact.ask.guide.*`. */
const GUIDE: BlockGuideSpec = { prefix: "contact.ask", next: { to: "/help" } };
const GUIDE_PARTS: readonly GuidePart[] = [
  { key: "topic" },
  { key: "form" },
  { key: "suggestions" },
];
const BACK_LINK =
  "inline-flex min-h-11 items-center text-sm font-medium text-primary underline underline-offset-4";

/**
 * lovable-lx8 (DEC-747) — "CONTACT US", ITS OWN STEP after Help's answers (/help/contact, public,
 * not indexed). Its address says what the person did on Help: what the request is about (`about`),
 * the topic they came from (`topic`), the answer opened last (`question`) and the search box's
 * words, with which the subject starts (`s`).
 *
 * Above the form: Back to Help, then the topic's name with Change, which opens the topics; what
 * the person typed waits in the page's memory for the way back (contact-draft.ts).
 *
 * SIGNED IN: the one form (contact-form.tsx). Under its subject box "These may answer it" names
 * the Help answers that fit the words typed so far (contact-suggestions.tsx); an answer opened
 * there is the request's `question` when it belongs to the request's topic, and the address's own
 * otherwise. Under Send: "We answer you in My requests.".
 *
 * SIGNED OUT: no form at first. One card says to sign in (the one Sign in link, so sign-in returns
 * to this address with its query) and that the answer comes in My requests; "Can't sign in?"
 * opens the signed-out form in place, answered at the e-mail address the person gives, with the
 * same suggestions.
 *
 * THE READ of the Help answers names the topic and feeds the suggestions; the form does not hang
 * on it. While the read of a topic the address names is on its way the form waits, so the choice
 * "What is it about?" never flashes before the topic says it. When the read fails the form stands
 * whole, without the topic and without suggestions, and one line under it says that the answers
 * could not be read, with Retry (DEC-464).
 */
export function ContactStepPage({
  about,
  topic,
  question,
  s,
}: {
  about?: ContactAbout;
  topic?: string;
  question?: string;
  s?: string;
}) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const { user, authLoading } = useShell();
  const page = useHelpAnswers();
  /** The answer opened last in "These may answer it". */
  const [opened, setOpened] = useState<string | null>(null);
  /** "Can't sign in?" was pressed; open at once when the visitor's own words wait. */
  const [byMail, setByMail] = useState(() => hasDraft(null));

  const topics = page.data ?? [];
  const chosen = topic === undefined ? null : (topics.find((one) => one.key === topic) ?? null);
  const inTopic = (key: string | null | undefined): key is string =>
    typeof key === "string" && chosen !== null && chosen.answers.some((one) => one.key === key);
  const asked = inTopic(opened) ? opened : inTopic(question) ? question : null;
  const waiting = authLoading || (topic !== undefined && page.isPending);

  const form = (viewer: "signedIn" | "signedOut", owner: string | null) => (
    <ContactForm
      // A person who signs in or out here starts the form afresh, on their own road.
      key={owner ?? "signedOut"}
      viewer={viewer}
      owner={owner}
      about={about}
      topic={chosen === null ? null : { key: chosen.key, name: chosen.name, kind: chosen.kind }}
      question={asked}
      {...(s === undefined ? {} : { subject: s })}
      onChangeTopic={() => void navigate({ to: "/help" })}
      suggestions={(typed) => (
        <ContactSuggestions topics={topics} typed={typed} onOpened={setOpened} />
      )}
    />
  );

  return (
    <PageShell as="main" width="reading" data-testid="contact-step-page" className="space-y-4">
      <PageHeader
        title={t("nav.contact")}
        guide={<PageGuide spec={GUIDE} title={t("nav.contact")} parts={GUIDE_PARTS} />}
      />
      <Link
        to="/help"
        search={chosen === null ? {} : { topic: chosen.key }}
        data-testid="contact-back"
        className={BACK_LINK}
      >
        {t("contact.back")}
      </Link>
      {waiting ? (
        <Section testid="contact-step">
          <LoadingState label={t("common.loading")} testid="contact-form-loading" />
        </Section>
      ) : user !== null ? (
        <Section testid="contact-step">{form("signedIn", user.id)}</Section>
      ) : (
        <>
          <Section testid="contact-sign-in-card" title={t("contact.signIn.title")}>
            <p className="mt-1 text-sm text-muted-foreground">{t("contact.answerIn")}</p>
            <div className="mt-3 flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2">
              <Button asChild size="touch">
                <SignInLink data-testid="contact-sign-in">{t("auth.signIn")}</SignInLink>
              </Button>
              {byMail ? null : (
                <Button
                  type="button"
                  variant="link"
                  size="touch"
                  data-testid="contact-cannot-sign-in"
                  onClick={() => setByMail(true)}
                >
                  {t("contact.cannotSignIn")}
                </Button>
              )}
            </div>
          </Section>
          {byMail ? (
            <Section testid="contact-step">
              <p data-testid="contact-by-mail" className="mb-3 text-sm text-foreground">
                {t("contact.cannotSignIn.line")}
              </p>
              {form("signedOut", null)}
            </Section>
          ) : null}
        </>
      )}
      {page.isError ? (
        <FailureNotice
          error={page.error}
          size="line"
          testid="contact-answers-failed"
          subject={t("contact.questions.failed")}
          onRetry={() => void page.refetch()}
        />
      ) : null}
    </PageShell>
  );
}

export default ContactStepPage;
