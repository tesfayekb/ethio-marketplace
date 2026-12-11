import { useI18n } from "@/i18n";
import { ownValue } from "@/lib/own-key";

import { POLICY_WORDS } from "./policy-words";

/**
 * INC-1567 (a) — the one cell that draws a model code to staff: its word from the closed list (or the list's
 * unknown word), with the code itself as a quiet second part. A staff screen never draws a code alone (MCC-1).
 * `inline` keeps the two parts on one line (a list entry, a dialog's line); otherwise the code takes its own line.
 */
export function SafetyCodeCell({ code, inline = false }: { code: string; inline?: boolean }) {
  const { t } = useI18n();
  const key = ownValue(POLICY_WORDS, code) ?? "admin.safety.policy.code.unknown";
  return inline ? (
    <span className="min-w-0 break-words">
      <span className="font-medium">{t(key)}</span>{" "}
      <code className="font-mono text-xs text-muted-foreground">{code}</code>
    </span>
  ) : (
    <>
      <span className="block break-words font-medium">{t(key)}</span>
      <code className="block break-words text-xs text-muted-foreground">{code}</code>
    </>
  );
}
