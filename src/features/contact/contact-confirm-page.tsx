import { useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";

import { PageShell } from "@/components/layout/page-shell";
import { Section } from "@/components/layout/section";
import { FailureNotice } from "@/components/shell/failure-notice";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n";

import { confirmAddress } from "./contact-service";

/**
 * lovable-lx2 part 2b (INC-1734) — THE PAGE A CONFIRMATION LINK OPENS. Opening it changes nothing
 * (a mail scanner opens links): the token is read once from the address, kept in the page's state
 * and taken out of the address bar, and only the one button, Confirm, sends it. The route answers
 * every token alike, so the page says the same sentence after every answer. A call that did not
 * arrive keeps the token with Try again. With no token there is nothing to confirm, and the page
 * says so. It carries no link of its own.
 */
export function ContactConfirmPage({ token: fromAddress }: { token?: string }) {
  const { t } = useI18n();
  const navigate = useNavigate();
  // Read once: the address bar loses the token, the page keeps it until it is sent.
  const [token] = useState<string | null>(fromAddress ?? null);
  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState<unknown>(undefined);
  const [done, setDone] = useState(false);
  const busy = useRef(false);
  useEffect(() => {
    if (fromAddress !== undefined)
      void navigate({ to: "/contact/confirm", search: {}, replace: true });
  }, [fromAddress, navigate]);

  const confirm = async () => {
    if (token === null || busy.current) return;
    busy.current = true;
    setSending(true);
    setFailure(undefined);
    try {
      await confirmAddress(token);
      setDone(true);
    } catch (error) {
      setFailure(error);
    } finally {
      busy.current = false;
      setSending(false);
    }
  };

  return (
    <PageShell as="main" width="narrow" data-testid="contact-confirm-page" className="space-y-4">
      <h1 className="text-xl font-semibold text-foreground">{t("contact.confirm.title")}</h1>
      <Section className="space-y-4">
        {done ? (
          <p role="status" data-testid="contact-confirm-done" className="text-sm text-foreground">
            {t("contact.confirm.done")}
          </p>
        ) : token === null ? (
          <p data-testid="contact-confirm-none" className="text-sm text-muted-foreground">
            {t("contact.confirm.none")}
          </p>
        ) : (
          <>
            <p className="text-sm text-muted-foreground">{t("contact.confirm.body")}</p>
            {failure === undefined ? null : (
              <FailureNotice
                error={failure}
                size="line"
                testid="contact-confirm-failed"
                subject={t("contact.confirm.failed")}
                onRetry={() => void confirm()}
              />
            )}
            <Button
              type="button"
              size="touch"
              data-testid="contact-confirm-go"
              disabled={sending}
              onClick={() => void confirm()}
            >
              {t(sending ? "contact.confirm.sending" : "contact.confirm.go")}
            </Button>
          </>
        )}
      </Section>
    </PageShell>
  );
}

export default ContactConfirmPage;
