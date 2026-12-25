import { Link } from "@tanstack/react-router";
import { useI18n } from "@/i18n";

/** INC-1751 — a held posting has one next step, Account; trying again cannot lift the hold. */
export function PostingHeldLink({ held, testid }: { held: boolean; testid: string }) {
  const { t } = useI18n();
  return held ? (
    <Link
      to="/account"
      data-testid={testid}
      className="inline-flex min-h-11 items-center text-sm font-medium text-primary underline underline-offset-4"
    >
      {t("notices.link.account")}
    </Link>
  ) : null;
}
