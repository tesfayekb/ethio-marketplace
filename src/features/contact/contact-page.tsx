import { ContentGrid } from "@/components/layout/content-grid";
import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { Section } from "@/components/layout/section";
import { useShell } from "@/components/shell-context";
import { PageGuide, type BlockGuideSpec, type GuidePart } from "@/components/shell/page-guide";
import { LoadingState } from "@/components/ui/loading-state";
import { useI18n } from "@/i18n";
import type { ContactAbout } from "@/lib/contact-search";

import { CommonQuestions } from "./common-questions";
import { ContactForm } from "./contact-form";
import { HelpTabs } from "./help-tabs";

/** The page's Guide: the common questions, then the form; texts under `contact.guide.*`. */
const GUIDE: BlockGuideSpec = { prefix: "contact", next: { to: "/" } };
const GUIDE_PARTS: readonly GuidePart[] = [{ key: "questions" }, { key: "form" }];

/**
 * lovable-lx2 part 2b — CONTACT, public: the common questions first, then "Write to us". The page is
 * the route's own chunk (the route file's component is split from the entry), and the form with it:
 * a part fetched after the first paint would need a box held for it (INC-940), and the form's height
 * differs by reader. It is drawn once the page knows who reads it: a signed-in person writes a request
 * and reads the answer in My requests; a visitor leaves the address we answer to.
 */
export function ContactPage({ about }: { about?: ContactAbout }) {
  const { t } = useI18n();
  const { user, authLoading } = useShell();
  const waiting = <LoadingState label={t("common.loading")} testid="contact-form-loading" />;
  return (
    <PageShell as="main" width="wide" data-testid="contact-page" className="space-y-6">
      <PageHeader
        title={t("nav.help")}
        description={t("contact.intro")}
        guide={<PageGuide spec={GUIDE} title={t("contact.title")} parts={GUIDE_PARTS} />}
      />
      {user === null ? null : <HelpTabs active="help" />}
      <ContentGrid className="items-start">
        <CommonQuestions />
        <Section testid="contact-write" title={t("contact.write.title")}>
          <div className="mt-3">
            {authLoading ? (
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
