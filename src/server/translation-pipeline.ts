import { FALLBACK_LANGUAGE } from "@/lib/locale";
import type { TranslateEntityType, TranslateReason } from "@/lib/schemas/translate";
import { aiCall, taskStamp } from "@/server/ai/gateway";
import {
  TRANSLATION_BATCH,
  TRANSLATION_REVIEW_CODES,
  type TranslationReviewCode,
} from "@/server/ai/tasks";
import { maskTokens, restoreTokens } from "@/server/ai/translate-tokens";
import { logRouteError } from "@/server/supabase/user-client";
import { checkSiteText, standsIn, type TranslationCheckCode } from "@/server/translation-checks";
import { termsLeftToJudge } from "@/server/translation-word-forms";

/**
 * Stage 2, part 3 (DEC-575, DEC-580) — THE TRANSLATION PIPELINE, steps 4 to 6 of `POST /api/translate`:
 * what is asked of the two models for the items of one press, and what the code checks say about the
 * answers. The route owns the authority (the boundary, the scope, the kit's door, the press dial), the
 * writes and the verdicts; this module asks, checks and reports, and it writes nothing.
 *
 *   4  the texts are prepared by code: the white space at both ends is set aside and put back, the
 *      placeholders travel as markers, an item over the ceiling is not sent, each item's note is built
 *   5  chunks of `TRANSLATION_BATCH` items, at most `CHUNKS_AT_ONCE` asked together; for each chunk the
 *      translator, the markers restored, level one's checks against the kit's whole term and keep lists,
 *      then ONE review call for the chunk's items that carry no code
 *   6  a failed translator call fails its chunk's items (the first chunk's gate answer refuses the
 *      request); a failed review fails nothing: its items carry `reviewUnavailable`
 *
 * A model's words are material that code checks before a verdict speaks; they never leave this module
 * as anything but the item's text, a code of the closed list, or one of the seven review words.
 */

/** The longest text one item may be: a longer one is not sent (code `tooLong` in the log). */
export const TRANSLATE_ITEM_MAX = 5000;
/** How many chunks of one press are asked together. */
export const CHUNKS_AT_ONCE = 4;

/** One item of the request, as the route's body gives it. */
export type PipelineItem = {
  key: string;
  source: string;
  context?: string;
  usedOn?: readonly string[];
  entity: { type: TranslateEntityType; id: string; field: string } | null;
};

/** A language's kit as the pipeline reads it (`admin_translation_pipeline_kit`). */
export type Kit = {
  nameEn: string;
  nameNative: string;
  guide: string;
  terms: { source: string; target: string }[];
  keep: string[];
  /** `English = approved translation` lines. */
  examples: string[];
};

/** What the pipeline made of one item. */
export type ItemResult =
  | { state: "failed"; reason: TranslateReason }
  | {
      state: "ready";
      /** The text exactly as the caller's door is to be handed it. */
      text: string;
      codes: TranslationCheckCode[];
      review: TranslationReviewCode | null;
      stamps: ReturnType<typeof taskStamp>[];
    };

export type PipelineAnswer =
  | { kind: "refused"; reason: "featureOff" | "budget" | "unavailable" }
  | { kind: "results"; results: ItemResult[] };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function textOf(value: unknown): string {
  return typeof value === "string" ? value : "";
}

/** The kit's JSON, read by shape; null when it is not the shape part 2's reader answers. */
export function kitOf(data: unknown): Kit | null {
  if (!isRecord(data)) return null;
  const { name_en, name_native, guide, terms, keep, examples } = data;
  if (typeof name_en !== "string" || !Array.isArray(terms) || !Array.isArray(keep)) return null;
  if (!Array.isArray(examples)) return null;
  const pairs = (rows: unknown[]) =>
    rows.flatMap((row) => {
      if (!isRecord(row)) return [];
      const source = textOf(row["source"]);
      const target = textOf(row["target"]);
      return source !== "" && target !== "" ? [{ source, target }] : [];
    });
  return {
    nameEn: name_en,
    nameNative: textOf(name_native),
    guide: textOf(guide),
    terms: pairs(terms),
    keep: keep.flatMap((row) => {
      const source = isRecord(row) ? textOf(row["source"]) : "";
      return source === "" ? [] : [source];
    }),
    examples: pairs(examples).map((pair) => `${pair.source} = ${pair.target}`),
  };
}

/**
 * The kit as a translator is given it (Stage 2 B8: one builder for the screens' and the ads'
 * translators): the language by its names, the style guide, and only the terms and keep entries that
 * stand in the texts being sent.
 */
export function kitMaterialOf(
  kit: Kit,
  sources: string,
): { language: string; guide: string; terms: string[]; keep: string[] } {
  const language =
    kit.nameNative !== "" && kit.nameNative !== kit.nameEn
      ? `${kit.nameEn} (${kit.nameNative})`
      : kit.nameEn;
  return {
    language,
    guide: kit.guide,
    terms: kit.terms
      .filter((term) => standsIn(sources, term.source))
      .map((term) => `${term.source} = ${term.target}`),
    keep: kit.keep.filter((entry) => standsIn(sources, entry)),
  };
}

const ENTITY_KINDS: Record<TranslateEntityType, string> = {
  category: "category name",
  location: "place name",
  attribute: "attribute or option name",
};

/**
 * The note of one item, built by code: its kind (an interface text, or by the item's type a category,
 * place, attribute or option name with its field), the screens it shows on, then the translator's note.
 */
export function noteOf(item: PipelineItem): string {
  const parts = [
    item.entity === null
      ? "interface text"
      : `${ENTITY_KINDS[item.entity.type]} (field ${item.entity.field})`,
  ];
  const screens = (item.usedOn ?? []).filter((name) => name.trim() !== "");
  if (screens.length > 0) parts.push(`shows on: ${screens.join(", ")}`);
  const context = (item.context ?? "").trim();
  if (context !== "") parts.push(`note: ${context}`);
  return parts.join("; ");
}

type Prepared = {
  index: number;
  item: PipelineItem;
  lead: string;
  trail: string;
  masked: string;
  tokens: string[];
  note: string;
};

/** Step 4 for one item: its white space set aside and its placeholders masked as markers. */
function prepare(item: PipelineItem, index: number): Prepared {
  const core = item.source.trim();
  const lead = item.source.slice(0, item.source.length - item.source.trimStart().length);
  const trail = item.source.slice(item.source.trimEnd().length);
  const { text, tokens } = maskTokens(core);
  return { index, item, lead, trail, masked: text, tokens, note: noteOf(item) };
}

/** At most `limit` jobs run together; the answers keep the jobs' order. */
export async function runTogether<T>(
  jobs: readonly (() => Promise<T>)[],
  limit: number,
): Promise<T[]> {
  const answers: T[] = new Array<T>(jobs.length);
  let next = 0;
  const worker = async () => {
    for (;;) {
      const at = next;
      next += 1;
      const job = jobs[at];
      if (job === undefined) return;
      answers[at] = await job();
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, jobs.length) }, worker));
  return answers;
}

type ChunkOutcome =
  | { kind: "gate"; reason: "featureOff" | "budget" | "unavailable" }
  | { kind: "answered"; results: Map<number, ItemResult> };

function failureReason(reason: string): TranslateReason {
  return reason === "providerBlocked" || reason === "unusableAnswer"
    ? "providerNoText"
    : "providerUnavailable";
}

function reviewWord(code: string): TranslationReviewCode | null {
  return TRANSLATION_REVIEW_CODES.find((word) => word === code) ?? null;
}

/** Steps 5 and 6 for one chunk: the translator, the checks, then one review. */
async function runChunk(
  chunk: readonly Prepared[],
  chunkNumber: number,
  input: { target: string; kit: Kit; actorId: string; path: string },
): Promise<ChunkOutcome> {
  const { target, kit, actorId, path } = input;
  const ctx = { actorId, path };
  const sources = chunk.map((entry) => entry.item.source).join("\n");
  const kitMaterial = kitMaterialOf(kit, sources);
  const notes = chunk.map((entry) => entry.note);
  const translated = await aiCall(
    "site_translation",
    {
      ...kitMaterial,
      target,
      examples: kit.examples,
      texts: chunk.map((entry) => entry.masked),
      notes,
    },
    ctx,
  );
  if (!translated.ok) {
    if ("gate" in translated && translated.gate === true && chunkNumber === 1) {
      const reason = translated.reason;
      if (reason === "featureOff" || reason === "budget" || reason === "unavailable") {
        return { kind: "gate", reason };
      }
    }
    const status =
      "status" in translated && translated.status !== undefined ? ` ${translated.status}` : "";
    logRouteError(path, `translation chunk ${chunkNumber}: ${translated.reason}${status}`);
    const reason = failureReason(translated.reason);
    return {
      kind: "answered",
      results: new Map(chunk.map((entry) => [entry.index, { state: "failed", reason }])),
    };
  }

  const modelTexts = new Map(translated.value.items.map((entry) => [entry.n, entry.text]));
  const translatorStamp = taskStamp("site_translation");
  const reviewerStamp = taskStamp("translation_review");
  const sameModel = translatorStamp.model === reviewerStamp.model;
  const drafts = chunk.map((entry, position) => {
    const modelText = modelTexts.get(position + 1) ?? "";
    const text = `${entry.lead}${restoreTokens(modelText, entry.tokens).trim()}${entry.trail}`;
    const codes: TranslationCheckCode[] = checkSiteText({
      source: entry.item.source,
      translation: text,
      sourceLang: FALLBACK_LANGUAGE,
      targetLang: target,
      // Lane CTA: an agreed word that stands in a form its script writes is not missing.
      terms: termsLeftToJudge(text, kit.terms),
      keep: kit.keep,
    });
    return { entry, modelText, text, codes };
  });

  // THE REVIEW: one call for the chunk's items no check holds; none when the stamps name one model.
  const reviewed = new Map<number, TranslationReviewCode>();
  let reviewFailed = sameModel;
  const eligible = drafts.filter((draft) => draft.codes.length === 0);
  if (!sameModel && eligible.length > 0) {
    const review = await aiCall(
      "translation_review",
      {
        ...kitMaterial,
        sources: eligible.map((draft) => draft.entry.masked),
        candidates: eligible.map((draft) => draft.modelText),
        notes: eligible.map((draft) => draft.entry.note),
      },
      ctx,
    );
    if (review.ok) {
      for (const entry of review.value.items) {
        const word = reviewWord(entry.code);
        const draft = eligible[entry.n - 1];
        if (word !== null && draft !== undefined) reviewed.set(draft.entry.index, word);
      }
    } else {
      // A review that fails fails nothing: its items are written and carry reviewUnavailable.
      logRouteError(path, `translation review chunk ${chunkNumber}: ${review.reason}`);
      reviewFailed = true;
    }
  }

  const results = new Map<number, ItemResult>();
  for (const draft of drafts) {
    const review = reviewed.get(draft.entry.index) ?? null;
    const unreviewed = reviewFailed && (sameModel || draft.codes.length === 0);
    results.set(draft.entry.index, {
      state: "ready",
      text: draft.text,
      codes: unreviewed ? [...draft.codes, "reviewUnavailable"] : draft.codes,
      review,
      stamps: review === null ? [translatorStamp] : [translatorStamp, reviewerStamp],
    });
  }
  return { kind: "answered", results };
}

/**
 * Steps 4 to 6 for the items of one press. Nothing is written here: every chunk has answered before the
 * caller writes a text. The first chunk's gate answer refuses the whole request.
 */
export async function translateItems(input: {
  target: string;
  kit: Kit;
  items: readonly PipelineItem[];
  actorId: string;
  path: string;
}): Promise<PipelineAnswer> {
  const results: ItemResult[] = new Array<ItemResult>(input.items.length);
  const sendable: Prepared[] = [];
  input.items.forEach((item, index) => {
    const prepared = prepare(item, index);
    if (item.source.trim() === "") {
      // Nothing to translate: today's outcome for an empty text, without a model's call.
      results[index] = { state: "failed", reason: "emptyValue" };
    } else if (item.source.trim().length > TRANSLATE_ITEM_MAX) {
      logRouteError(input.path, `translation item ${item.key}: tooLong`);
      results[index] = { state: "failed", reason: "providerNoText" };
    } else {
      sendable.push(prepared);
    }
  });
  const chunks: Prepared[][] = [];
  for (let at = 0; at < sendable.length; at += TRANSLATION_BATCH) {
    chunks.push(sendable.slice(at, at + TRANSLATION_BATCH));
  }
  const outcomes = await runTogether(
    chunks.map((chunk, position) => () => runChunk(chunk, position + 1, input)),
    CHUNKS_AT_ONCE,
  );
  const first = outcomes[0];
  if (first !== undefined && first.kind === "gate")
    return { kind: "refused", reason: first.reason };
  for (const outcome of outcomes) {
    if (outcome.kind !== "answered") continue;
    for (const [index, result] of outcome.results) results[index] = result;
  }
  return { kind: "results", results };
}
