import { useI18n } from "@/i18n";
import { ownValue } from "@/lib/own-key";

import { POLICY_WORDS } from "./policy-words";
import type { SafetyCode } from "./safety-service";

/** Verdict codes keep their raw identity, field and evidence beside any catalogue name. */
export function CodeList({ codes }: { codes: readonly SafetyCode[] }) {
  const { t } = useI18n();
  return (
    <ul className="min-w-0 space-y-2">
      {codes.map((entry, index) => {
        const key = ownValue(POLICY_WORDS, entry.code);
        return (
          <li key={`${entry.code}|${index}`} className="break-words text-sm">
            {key === undefined ? (
              <span className="font-mono text-xs">{entry.code}</span>
            ) : (
              <>
                {t(key)}{" "}
                <span className="font-mono text-xs text-muted-foreground">({entry.code})</span>
              </>
            )}
            {entry.box === null ? null : <p className="font-mono text-xs">{entry.box}</p>}
            {entry.evidence === null ? null : (
              <p className="whitespace-pre-wrap text-muted-foreground">{entry.evidence}</p>
            )}
          </li>
        );
      })}
    </ul>
  );
}
