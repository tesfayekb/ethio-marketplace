import { SafetyCodeCell } from "./code-cell";
import type { SafetyCode } from "./safety-service";

/** Verdict codes keep their raw identity, field and evidence beside their word (the one code cell, INC-1567). */
export function CodeList({ codes }: { codes: readonly SafetyCode[] }) {
  return (
    <ul className="min-w-0 space-y-2">
      {codes.map((entry, index) => {
        return (
          <li key={`${entry.code}|${index}`} className="break-words text-sm">
            <SafetyCodeCell code={entry.code} inline />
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
