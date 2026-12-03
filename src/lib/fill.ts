/**
 * L11a — THE ONE FILLER of a message's `{name}` placeholders (moved from src/lib/refusal.ts, which
 * re-exports it). Every occurrence of each placeholder is replaced by its value as written
 * (`String(value)`); numbers are formatted before they reach it, by the reader with values
 * (src/i18n/read-with-values.ts) through `formatNumber` (src/lib/format.ts, the one number
 * formatter). The answer is plain text, never markup: React draws it as text. No imports: it rides
 * on every page's first download.
 */
export function fill(template: string, values: Record<string, string | number>): string {
  let out = template;
  for (const [name, value] of Object.entries(values))
    out = out.split(`{${name}}`).join(String(value));
  return out;
}
