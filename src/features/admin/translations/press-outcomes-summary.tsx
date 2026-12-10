import { useI18n } from "@/i18n";
import { offered } from "@/i18n/read-with-values";
import { formatNumber } from "@/lib/format";

import type { PressTally } from "./press-outcomes";
import { CONSOLE_PRESS_OUTCOMES } from "./translation-codes";
import { pressOutcomeKey } from "./translation-codes-words";
import { TranslationMarkReasons } from "./translation-mark-reasons";

/** The held texts drawn by key, as the failed list draws ten; the rest are counted. */
const HELD_SHOWN = 10;

/**
 * Lane LTR-4 — under a press's summary line: one line per outcome that happened, with its count,
 * and under the held count each held text by key with why, through the one reasons piece.
 */
export function PressOutcomesSummary({ tally }: { tally: PressTally }) {
  const { tv, language } = useI18n();
  const num = (value: number) => formatNumber(value, language);
  const rest = tally.held.length - HELD_SHOWN;
  return (
    <div data-testid="ai-bulk-outcomes" className="min-w-0 space-y-1">
      {CONSOLE_PRESS_OUTCOMES.map((outcome) => {
        const count = tally.counts[outcome];
        if (count === 0) return null;
        return (
          <div key={outcome} className="min-w-0">
            <p data-testid="ai-bulk-outcome" data-outcome={outcome}>
              {tv(pressOutcomeKey(outcome), offered({ count: num(count) }))}
            </p>
            {outcome === "held" && tally.held.length > 0 ? (
              <ul data-testid="ai-bulk-held" className="min-w-0 space-y-1 ps-4">
                {tally.held.slice(0, HELD_SHOWN).map((text, index) => (
                  <li
                    key={`${text.key}-${index}`}
                    data-testid="ai-bulk-held-text"
                    data-key={text.key}
                    className="min-w-0 break-words"
                  >
                    <span className="font-mono text-xs">{text.key}</span>
                    <TranslationMarkReasons
                      reasons={text.reasons}
                      status="machine"
                      testid="ai-bulk-held-reasons"
                    />
                  </li>
                ))}
                {rest > 0 ? (
                  <li data-testid="ai-bulk-held-rest">
                    {tv("admin.translations.ai.heldRest", { count: num(rest) })}
                  </li>
                ) : null}
              </ul>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
