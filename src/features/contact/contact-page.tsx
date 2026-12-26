import { useState } from "react";

import { ContentGrid } from "@/components/layout/content-grid";
import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { Section } from "@/components/layout/section";
import { useShell } from "@/components/shell-context";
import { PageGuide, type BlockGuideSpec, type GuidePart } from "@/components/shell/page-guide";
import { Button } from "@/components/ui/button";
import { LoadingState } from "@/components/ui/loading-state";
import { useI18n } from "@/i18n";
import type { ContactAbout } from "@/lib/contact-search";

import { CommonQuestions } from "./common-questions";
import { ContactForm } from "./contact-form";
import { useHelpAnswers } from "./use-help-answers";

/** The page's Guide: the common questions, then the form; texts under `contact.guide.*`. */
const GUIDE: BlockGuideSpec = { prefix: "contact", next: { to: "/" } };
const GUIDE_PARTS: readonly GuidePart[] = [{ key: "questions" }, { key: "form" }];

/**
 * lovable-lx2 part 2b — CONTACT, public: the common questions first, then "Write to us". The page is
 * the route's own chunk (the route file's component is split from the entry), and the form with it:
 * a part fetched after the first paint would need a box held for it (INC-940), and the form's height
 * differs by reader. It is drawn once the page knows who reads it: a signed-in person writes a request
 * and reads the answer in My requests; a visitor leaves the address we answer to.
 *
 * DEC-735, DEC-736 — ANSWERS FIRST, THE LETTER LAST: "Write to us" opens the form on a press. It is
 * open at once when there is no answer to read (none, or a failed read) and when the link says what
 * to write about (`?about=`). For a signed-in person this page is Help's New request.
 */
export function ContactPage({ about }: { about?: ContactAbout }) {
  const { t } = useI18n();
  const { user, authLoading } = useShell();
  const answers = useHelpAnswers();
  const [asked, setAsked] = useState(false);
  // INC-1759 — the sentence names the answers only while there are some, or they are on their way.
  const answered = answers.isPending || (answers.data ?? []).length > 0;
  const writing = asked || about !== undefined || !answered;
  const waiting = <LoadingState label={t("common.loading")} testid="contact-form-loading" />;
  return (
    <PageShell as="main" width="wide" data-testid="contact-page" className="space-y-6">
      <PageHeader
        title={t(user === null ? "nav.help" : "nav.newRequest")}
        description={t(answered ? "contact.intro" : "contact.introNone")}
        guide={<PageGuide spec={GUIDE} title={t("contact.title")} parts={GUIDE_PARTS} />}
      />
      <ContentGrid className="items-start">
        <CommonQuestions query={answers} />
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
                about={about}
              />
            )}
          </div>
        </Section>
      </ContentGrid>
    </PageShell>
  );
}

export default ContactPage;
