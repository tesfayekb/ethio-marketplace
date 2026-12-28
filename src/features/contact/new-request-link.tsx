import { Link } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n";

/** DEC-747 — "New request": My requests' way to a new letter, through the Help answers (/help). */
export function NewRequestLink({ testid = "new-request" }: { testid?: string }) {
  const { t } = useI18n();
  return (
    <Button asChild size="touch">
      <Link to="/help" data-testid={testid}>
        {t("nav.newRequest")}
      </Link>
    </Button>
  );
}

export default NewRequestLink;
