import { Link } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n";
import { cn } from "@/lib/utils";

import { contactAddress, type ContactFrom } from "./contact-address";

/**
 * lovable-lx8 (DEC-747) — "CONTACT US", AFTER THE ANSWERS: the line "Didn't find your answer?" and
 * the one button, a link to the form's own page (/help/contact) that carries what the person did
 * (`from`). Help draws it at the foot of the topics and of an open topic and, without the line, with
 * "No answer found."; Help itself never draws the form. lovable-lx9 — under an opened answer it is
 * the link "Ask about this" (`about`), which carries that very question.
 */
export function ContactAsk({
  from,
  testid,
  line = true,
  about = false,
  className,
}: {
  from: ContactFrom;
  testid: string;
  /** "No answer found." says it already. */
  line?: boolean;
  /** Under one answer: a link about that question, without the line; the button is Help's foot's. */
  about?: boolean;
  className?: string;
}) {
  const { t } = useI18n();
  if (about)
    return (
      <div>
        <Button asChild size="touch" variant="link" className="px-0">
          <Link to="/help/contact" search={contactAddress(from)} data-testid={testid}>
            {t("contact.write.about")}
          </Link>
        </Button>
      </div>
    );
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
