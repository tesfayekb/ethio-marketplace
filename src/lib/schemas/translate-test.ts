import { z } from "zod";

import { uuid } from "./primitives";
import { TRANSLATE_TARGET } from "./translate";

/**
 * Stage 2, part 4 (DEC-582) — POST /api/translate-test, the body shape: the language a manager's test
 * runs for, in the translate body's form (trimmed and lower-cased before the code check), and, on every
 * call after the first, the run the first call started. Strict: an unknown key is refused.
 */
export const TRANSLATE_TEST_BODY_BYTES = 2048;

export const TranslateTestBody = z
  .object({
    lang: z.string().trim().toLowerCase().pipe(z.string().regex(TRANSLATE_TARGET)),
    run: uuid.optional(),
  })
  .strict();

export type TranslateTestRequest = z.output<typeof TranslateTestBody>;
