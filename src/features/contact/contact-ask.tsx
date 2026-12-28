import { Link } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n";
import { cn } from "@/lib/utils";

import { contactAddress, type ContactFrom } from "./contact-address";

/**
 * lovable-lx8 (DEC-747) — "CONTACT US", AFTER THE ANSWERS: the line "Didn't find your answer?" and
 * the one button, a link to the form's own page (/help/contact) that carries what the person did
 * (`from`). Help draws it at the foot of the topics and of an open topic, under every opened
 * answer, and, without the line, with "No answer found."; Help itself never draws the form.
 */
export function ContactAsk({
  from,
  testid,
  line = true,
  className,
}: {
  from: ContactFrom;
  testid: string;
  /** "No answer found." says it already. */
  line?: boolean;
  className?: string;
}) {
  const { t } = useI18n();
  return (
    <div className={cn("space-y-3", className)}>
      {line ? <p className="text-sm text-muted-foreground">{t("contact.write.ask")}</p> : null}
      <Button asChild size="touch">
        <Link to="/help/contact" search={contactAddress(from)} data-testid={testid}>
          {t("contact.write.title")}
        </Link>
      </Button>
    </div>
  );
}

export default ContactAsk;
