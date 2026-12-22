/**
 * LX1 part 3 — THE LONGEST MESSAGE TEXT, in a module that imports nothing. A screen that needs only
 * the number (the composer, Seller settings' saved replies) reads it here, so it never brings the
 * schema library into its first download: Seller settings grew by the whole of zod when its saved
 * replies read this number from the send route's schema. The schema (src/lib/schemas/messages.ts)
 * reads it from here, so the screens and the route share one value. Guard:
 * src/lib/schemas/schema-imports.census.test.ts.
 */
export const SEND_TEXT_HARD_MAX = 4_000;

/**
 * LX1 part 2 (INC-1717) — the longest text a message's rules let through (src/server/messages/rules.ts,
 * `MESSAGE_BODY_LIMIT`; message-limits.test.ts holds the two equal): the composer, the saved
 * replies and the Away answer bind their boxes by it. `SEND_TEXT_HARD_MAX` stays the route
 * schema's alone.
 */
export const MESSAGE_TEXT_MAX = 1_000;

/** A text's length as the rules count it: trimmed, by character, never by code unit. */
export function messageLength(text: string): number {
  return [...text.trim()].length;
}

/** The longest note a report of "Something else" carries (`conversation_report`, DEC-715). */
export const REPORT_NOTE_MAX = 280;
