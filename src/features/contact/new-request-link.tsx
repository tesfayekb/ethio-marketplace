import { Link } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n";

/** DEC-736 — "New request": Help's one way to a new letter, through the common answers (/contact). */
export function NewRequestLink({ testid = "new-request" }: { testid?: string }) {
  const { t } = useI18n();
  return (
    <Button asChild size="touch">
      <Link to="/contact" data-testid={testid}>
        {t("nav.newRequest")}
      </Link>
    </Button>
  );
}

export default NewRequestLink;
