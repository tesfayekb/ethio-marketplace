import { useI18n } from "@/i18n";

import { checkReasonKey, reviewReasonKey } from "./translation-codes-words";
import type { TranslationReasons, TranslationStatus } from "./translations-service";

/** A text is held when the AI's last verdict did not pass and the text is still machine output. */
function isHeld(reasons: TranslationReasons | null, status: TranslationStatus): boolean {
  return reasons !== null && !reasons.passed && status === "machine";
}

/**
 * Lane LTR-2 — why a text is held, in words: one line per check's code and one for the review word
 * when it is not ok (or when the review gave none). Draws nothing for a text that is not held.
 */
export function TranslationMarkReasons({
  reasons,
  status,
  testid,
}: {
  reasons: TranslationReasons | null;
  status: TranslationStatus;
  testid: string;
}) {
  const { t } = useI18n();
  if (reasons === null || !isHeld(reasons, status)) return null;
  return (
    <span data-testid={testid} className="block basis-full text-xs text-muted-foreground">
      <span className="block font-medium text-foreground">{t("admin.translations.mark.held")}</span>
      <ul className="list-disc ps-4">
        {reasons.codes.map((code, index) => (
          <li key={`${code}-${index}`} data-testid={`${testid}-code`} data-code={code}>
            {t(checkReasonKey(code))}
          </li>
        ))}
        {reasons.review === "ok" ? null : (
          <li data-testid={`${testid}-review`} data-review={reasons.review ?? "none"}>
            {t(
              reasons.review === null
                ? "admin.translations.mark.review.none"
                : reviewReasonKey(reasons.review),
            )}
          </li>
        )}
      </ul>
    </span>
  );
}
