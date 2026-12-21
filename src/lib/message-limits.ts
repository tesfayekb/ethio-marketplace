/**
 * LX1 part 3 — THE LONGEST MESSAGE TEXT, in a module that imports nothing. A screen that needs only
 * the number (the composer, Seller settings' saved replies) reads it here, so it never brings the
 * schema library into its first download: Seller settings grew by the whole of zod when its saved
 * replies read this number from the send route's schema. The schema (src/lib/schemas/messages.ts)
 * reads it from here, so the screens and the route share one value. Guard:
 * src/lib/schemas/schema-imports.census.test.ts.
 */
export const SEND_TEXT_HARD_MAX = 4_000;
