import { errorText } from "@/lib/error-text";

/**
 * Stage 2, part 3 (DEC-575, DEC-580, DEC-581) — THE ONE HAND THAT HOLDS THE SERVER'S KEY FOR A VERDICT.
 *
 * Part 2's two verdict functions (`ui_translation_verdict`, `entity_translation_verdict`) answer only
 * the service role: they record what the checks said about ONE text that a staff member's own door has
 * just written, bind that verdict to the row's exact text, its writer and — since part 3 — the English
 * text it was checked against, and decide whether the text goes live without a person. This module is
 * the only code that calls them, loaded as `src/server/ai/meter.ts` loads the service client; the
 * translate route is its only importer (GWC-12).
 *
 * It takes the row's address, the text, the source, the codes, the review word, the stamps and the
 * actor, and nothing else. It reads no text back and writes nothing else. A model's sentence never
 * reaches it: the codes and the review word are closed lists, the stamps are labels.
 */

/** What the database answered about the text (the functions' own outcomes). */
export const VERDICT_OUTCOMES = ["approved", "passed", "held", "stale", "gone"] as const;
export type VerdictOutcome = (typeof VERDICT_OUTCOMES)[number];

/** The row a verdict speaks about: an interface text by its key, or a catalogue name by its address. */
export type VerdictAddress =
  | { scope: "ui"; key: string; lang: string }
  | { scope: "entity"; type: string; id: string; field: string; lang: string };

/** A task that answered for the text: its id, its version and the model it ran on. */
export type VerdictStamp = { task: string; version: number; model: string };

export type VerdictInput = {
  address: VerdictAddress;
  /** The EXACT text the caller's own door wrote. */
  value: string;
  /** The English text the checks read, as the request gave it: the database answers `stale` unless it is its own. */
  source: string;
  codes: readonly string[];
  /** One of the seven review words, or null when no review answered for the text. */
  review: string | null;
  tasks: readonly VerdictStamp[];
  /** The staff member whose door wrote the text. */
  actor: string;
};

export type VerdictResult = { ok: true; outcome: VerdictOutcome } | { ok: false; message: string };

async function admin() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

function outcomeOf(data: unknown): VerdictOutcome | null {
  return VERDICT_OUTCOMES.find((outcome) => outcome === data) ?? null;
}

/**
 * Tell the database what the checks said about a text a staff member's door just wrote. A failure is
 * a typed answer carrying the database's own words for the caller's log — never thrown, never an
 * outcome: the text is written and waits for a person.
 */
export async function recordTranslationVerdict(input: VerdictInput): Promise<VerdictResult> {
  try {
    const client = await admin();
    const shared = {
      p_value: input.value,
      p_source: input.source,
      p_codes: [...input.codes],
      // The generated argument type has no null (it is `string` for an argument with no default); the
      // function takes null here and reads it as "no review answered" (translation_verdict_note).
      p_review: input.review as string,
      p_tasks: input.tasks.map((stamp) => ({
        task: stamp.task,
        version: stamp.version,
        model: stamp.model,
      })),
      p_actor: input.actor,
    };
    const { address } = input;
    const { data, error } =
      address.scope === "ui"
        ? await client.rpc("ui_translation_verdict", {
            p_key: address.key,
            p_lang: address.lang,
            ...shared,
          })
        : await client.rpc("entity_translation_verdict", {
            p_type: address.type,
            p_id: address.id,
            p_field: address.field,
            p_lang: address.lang,
            ...shared,
          });
    if (error) return { ok: false, message: error.message };
    const outcome = outcomeOf(data);
    return outcome === null
      ? { ok: false, message: "unreadable verdict answer" }
      : { ok: true, outcome };
  } catch (error) {
    return { ok: false, message: errorText(error) };
  }
}
