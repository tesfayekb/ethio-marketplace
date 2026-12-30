import { z } from "zod";

/**
 * INC-1959 (a) — WHAT ONE CALL USED, in the provider's own token counts (Gemini's `usageMetadata`,
 * generateContent): `input` the prompt's tokens, images included, of which `cached` were read from the
 * provider's cache; `output` the answer's; `thought` the tokens the model spent thinking, billed at the
 * output's price. `null` where the provider gave no count, or one that is not a count: the call is then
 * priced at its feature's unit price, never at zero.
 */
export type AiUsage = { input: number; cached: number; output: number; thought: number };

const count = z.number().int().min(0).max(2_000_000_000);

/** The provider's counts as its envelope carries them; a broken count never breaks the answer beside it. */
export const usageField = {
  usageMetadata: z
    .object({
      promptTokenCount: count,
      cachedContentTokenCount: count.optional(),
      candidatesTokenCount: count.optional(),
      thoughtsTokenCount: count.optional(),
    })
    .optional()
    .catch(undefined),
};

/** The counts of one answer's envelope, or null when it carries none that can be read. */
export function usageOf(envelope: {
  usageMetadata?:
    | {
        promptTokenCount: number;
        cachedContentTokenCount?: number | undefined;
        candidatesTokenCount?: number | undefined;
        thoughtsTokenCount?: number | undefined;
      }
    | undefined;
}): AiUsage | null {
  const used = envelope.usageMetadata;
  if (used === undefined) return null;
  return {
    input: used.promptTokenCount,
    cached: Math.min(used.cachedContentTokenCount ?? 0, used.promptTokenCount),
    output: used.candidatesTokenCount ?? 0,
    thought: used.thoughtsTokenCount ?? 0,
  };
}

/** The model that answered and what the provider says it used; the door prices the call from both. */
export type AiSpent = { model: string; usage: AiUsage };

/** The two doors' token arguments: what the model was given, of that from its cache, and what it gave back. */
export function tokenArgs(spent: AiSpent) {
  return {
    p_input_tokens: spent.usage.input,
    p_cached_tokens: spent.usage.cached,
    p_output_tokens: spent.usage.output,
    p_thought_tokens: spent.usage.thought,
  };
}
