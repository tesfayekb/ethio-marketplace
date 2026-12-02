/**
 * L11a — THE ONE FILLER of a message's `{name}` placeholders (moved from src/lib/refusal.ts, which
 * re-exports it). Every occurrence of each placeholder is replaced; a number is drawn in the
 * reader's language by `Intl.NumberFormat(locale)` when a locale is passed, else `String(value)`.
 * The answer is plain text, never markup: React draws it as text. No imports: it rides on every
 * page's first download.
 */
export function fill(
  template: string,
  values: Record<string, string | number>,
  locale?: string,
): string {
  let out = template;
  for (const [name, value] of Object.entries(values)) {
    const drawn =
      typeof value === "number" && locale !== undefined
        ? new Intl.NumberFormat(locale).format(value)
        : String(value);
    out = out.split(`{${name}}`).join(drawn);
  }
  return out;
}
