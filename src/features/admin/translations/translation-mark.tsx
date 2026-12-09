import { Badge } from "@/components/ui/badge";
import { useI18n } from "@/i18n";
import type { MessageKey } from "@/i18n/types";

import type { TranslationMark as Mark, TranslationStatus } from "./translations-service";

const MARK_WORDS = {
  person: "admin.translations.mark.person",
  ai: "admin.translations.mark.ai",
  waiting: "admin.translations.mark.waiting",
  unknown: "admin.translations.mark.unknown",
} as const satisfies Record<string, MessageKey>;

/** What the mark says for a text, or null when there is nothing to say (no approval, no machine output). */
function markShown(mark: Mark, status: TranslationStatus): keyof typeof MARK_WORDS | null {
  if (mark === "person" || mark === "ai" || mark === "unknown") return mark;
  // An approved text with no kind is a mark the console does not know: said, never hidden.
  if (status === "approved") return "unknown";
  return status === "machine" ? "waiting" : null;
}

/**
 * Lane LTR-2 — who approved a text: a person, the AI, or machine output still waiting; a mark the
 * console does not know is said as unknown. Shared by the interface and catalogue pages.
 */
export function TranslationMark({
  mark,
  status,
  testid,
}: {
  mark: Mark;
  status: TranslationStatus;
  testid: string;
}) {
  const { t } = useI18n();
  const shown = markShown(mark, status);
  if (shown === null) return null;
  return (
    <Badge
      variant={shown === "unknown" ? "destructive" : "secondary"}
      data-testid={testid}
      data-mark={shown}
    >
      {t(MARK_WORDS[shown])}
    </Badge>
  );
}
