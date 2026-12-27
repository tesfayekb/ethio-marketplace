import { z } from "zod";

import { langCode, uuid } from "./primitives";

/**
 * Cursor stage 3 x2 (contract 5) — THE SHAPES OF THE CONTACT INTAKE. The subject and the text are
 * measured as the database keeps them (trimmed; a subject holds no control character, a text may
 * hold lines), so a shape the route accepts is one `case_contact_open` accepts. `email` is read
 * for a signed-out person alone; `client` is the browser's own id of this send, so a retry never
 * opens a second case. `topic` and `question` name what of the Help page the letter is written
 * from; the database judges whether the page shows them.
 */

/** The route's byte ceiling: 4,000 characters of any script, escaped, fit in 32 KiB. */
export const CONTACT_BYTES = 32_768;

const NO_CONTROL = /^[^\p{Cc}]*$/u;
const NO_CONTROL_BUT_LINES = /^(?:[^\p{Cc}]|[\t\n\r])*$/u;

const trimmed = (max: number, allowed: RegExp) => z.string().trim().min(1).max(max).regex(allowed);

export const ContactBody = z
  .object({
    subject: trimmed(120, NO_CONTROL),
    text: trimmed(4000, NO_CONTROL_BUT_LINES),
    email: z.string().trim().toLowerCase().pipe(z.string().email().max(254)).optional(),
    // the shape a case keeps its language in
    language: langCode.regex(/^[a-z]{2,3}(-[a-z0-9]{2,8})?$/),
    client: uuid,
    topic: z.string().min(1).max(64).optional(),
    question: z.string().min(1).max(64).optional(),
  })
  .strict();

export const ContactConfirmQuery = z.object({ token: z.string().min(1).max(128) }).strict();
