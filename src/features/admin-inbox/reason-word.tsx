import { SafetyCodeCell } from "@/features/admin-safety/code-cell";
import { useI18n } from "@/i18n";
import { ownValue } from "@/lib/own-key";

import { REPORT_REASON_WORDS } from "./inbox-words";

/**
 * A reason's word: a reporter's reason by its own word, any other code as the screening rules'
 * one cell draws it (its word, or the list's unknown word, with the code beside it).
 */
export function ReasonWord({ code }: { code: string | null }) {
  const { t } = useI18n();
  if (code === null) return <>{t("admin.inbox.none")}</>;
  const reported = ownValue(REPORT_REASON_WORDS, code);
  return reported === undefined ? <SafetyCodeCell code={code} inline /> : <>{t(reported)}</>;
}

export default ReasonWord;
