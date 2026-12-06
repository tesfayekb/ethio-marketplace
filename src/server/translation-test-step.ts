import { aiCall, taskStamp } from "@/server/ai/gateway";
import type { TranslationReviewCode } from "@/server/ai/tasks";
import { maskByTable, maskTokens } from "@/server/ai/translate-tokens";
import { logRouteError } from "@/server/supabase/user-client";
import { standsIn } from "@/server/translation-checks";
import type { TestChunkItem, TestItemRecord, TestStamp } from "@/server/translation-test-hand";
import { noteOf, translateItems, type Kit, type PipelineItem } from "@/server/translation-pipeline";

/**
 * Stage 2, part 4 (DEC-575, DEC-582) — THE STEP OF A LANGUAGE'S TEST: what is asked of the models for
 * one chunk of 25 texts, and what the code checks and the comparisons found. The route owns the
 * authority and the dial and the hand records what this answers; this module asks, checks and
 * reports, and it writes nothing, as the pipeline module does. The route is its only importer.
 *
 *   1  the stamps: the translator's, the reviewer's and the three test tasks'; one model for both
 *      refuses before any call (`sameModel`)
 *   2  the chunk's items go through `translateItems` exactly as a press's items do (interface texts:
 *      the note is the kind and the key's context; no `usedOn`: the test has no screen map)
 *   3  a refused answer is the step's refusal; an item the translator gave no usable text for is
 *      reported with the one code `empty`; an item that carries `reviewUnavailable`, or that failed
 *      as unavailable, fails the whole step as `unavailable`: nothing is reported and the same chunk
 *      is asked again by the next call
 *   4  for the items with no code, together: ONE `translation_back` call (each translation masked by
 *      its English text's table) beside ONE `translation_versus` call for those that have a person's
 *      text (the AI's text is the first translation for an odd number, the second for an even one, so
 *      the place tells the model nothing); then ONE `translation_same` call (each English text masked
 *      and what came back as it came back); a failed call fails the step as `unavailable`
 *   5  the answer, per item: its codes, its review word, `same` and `versus`
 *
 * A model's words are compared and never kept: each answer reaches the database as a code of a
 * closed list. The bar's numbers are not here: the database applies them.
 */

export type TestVersus = "aiBetter" | "same" | "personBetter";

export type TestStamps = {
  translator: TestStamp;
  reviewer: TestStamp;
  tasks: TestStamp[];
};

export type TestStepAnswer =
  | { kind: "refused"; reason: "featureOff" | "budget" | "unavailable" }
  | { kind: "sameModel" }
  | { kind: "unavailable" }
  | { kind: "reported"; items: TestItemRecord[]; stamps: TestStamps };

export type TestStepInput = {
  /** The language's code. */
  target: string;
  kit: Kit;
  /** The staff member who started the run. */
  actorId: string;
  path: string;
  /** One chunk as the database answered it. */
  chunk: readonly TestChunkItem[];
};

/** An item the checks hold nothing against: its masks, the text and what a person wrote. */
type Clean = {
  item: TestChunkItem;
  review: TranslationReviewCode | null;
  /** The English text with its placeholders as markers. */
  english: string;
  /** The AI's text, masked by the English text's table. */
  ai: string;
  /** The person's approved text, masked by the same table, when one stands. */
  person: string | null;
  pipelineItem: PipelineItem;
};

/** The language as the models are told it: its English name, with its own when it differs. */
function languageOf(kit: Kit): string {
  return kit.nameNative !== "" && kit.nameNative !== kit.nameEn
    ? `${kit.nameEn} (${kit.nameNative})`
    : kit.nameEn;
}

/** The comparison's verdict as the person's side and the AI's: by the place the code names. */
function versusOf(code: string, n: number): TestVersus | null {
  if (code === "same") return "same";
  const aiIsFirst = n % 2 === 1;
  if (code === "first") return aiIsFirst ? "aiBetter" : "personBetter";
  if (code === "second") return aiIsFirst ? "personBetter" : "aiBetter";
  return null;
}

export async function runTestStep(input: TestStepInput): Promise<TestStepAnswer> {
  const { target, kit, actorId, path, chunk } = input;
  const ctx = { actorId, path };

  // 1 — THE STAMPS
  const translator = taskStamp("site_translation");
  const reviewer = taskStamp("translation_review");
  const stamps: TestStamps = {
    translator,
    reviewer,
    tasks: [
      translator,
      reviewer,
      taskStamp("translation_back"),
      taskStamp("translation_same"),
      taskStamp("translation_versus"),
    ],
  };
  if (translator.model === reviewer.model) return { kind: "sameModel" };

  // 2 — the chunk's items through the press's own pipeline
  const pipelineItems: PipelineItem[] = chunk.map((item) => ({
    key: item.key,
    source: item.source,
    ...(item.context !== null && item.context.trim() !== "" ? { context: item.context } : {}),
    entity: null,
  }));
  const piped = await translateItems({
    target,
    kit,
    items: pipelineItems,
    actorId,
    path,
  });

  // 3 — a refusal, the items nothing could be made of, and the failures that fail the step
  if (piped.kind === "refused") return { kind: "refused", reason: piped.reason };
  const reports = new Map<number, TestItemRecord>();
  const clean: Clean[] = [];
  for (const [index, item] of chunk.entries()) {
    const result = piped.results[index];
    const pipelineItem = pipelineItems[index];
    if (result === undefined || pipelineItem === undefined) return { kind: "unavailable" };
    if (result.state === "failed") {
      if (result.reason === "providerNoText" || result.reason === "emptyValue") {
        reports.set(item.n, {
          n: item.n,
          codes: ["empty"],
          review: null,
          same: null,
          versus: null,
        });
        continue;
      }
      return { kind: "unavailable" };
    }
    if (result.codes.some((code) => code === "reviewUnavailable")) return { kind: "unavailable" };
    if (result.codes.length > 0) {
      reports.set(item.n, {
        n: item.n,
        codes: [...result.codes],
        review: result.review,
        same: null,
        versus: null,
      });
      continue;
    }
    const { text: english, tokens } = maskTokens(item.source.trim());
    const person = item.person !== null && item.person.trim() !== "" ? item.person : null;
    clean.push({
      item,
      review: result.review,
      english,
      ai: maskByTable(result.text.trim(), tokens),
      person: person === null ? null : maskByTable(person.trim(), tokens),
      pipelineItem,
    });
  }

  // 4 — the round trip and the comparison with a person's text, together; then the comparison
  const sameWords = new Map<number, boolean>();
  const versusWords = new Map<number, TestVersus | null>();
  if (clean.length > 0) {
    const withPerson = clean.flatMap((entry) =>
      entry.person === null ? [] : [{ entry, person: entry.person }],
    );
    const sources = withPerson.map(({ entry }) => entry.item.source).join("\n");
    const [back, versus] = await Promise.all([
      aiCall(
        "translation_back",
        { language: languageOf(kit), texts: clean.map((entry) => entry.ai) },
        ctx,
      ),
      withPerson.length === 0
        ? Promise.resolve(null)
        : aiCall(
            "translation_versus",
            {
              language: languageOf(kit),
              guide: kit.guide,
              terms: kit.terms
                .filter((term) => standsIn(sources, term.source))
                .map((term) => `${term.source} = ${term.target}`),
              keep: kit.keep.filter((entry) => standsIn(sources, entry)),
              sources: withPerson.map(({ entry }) => entry.english),
              first: withPerson.map(({ entry, person }) =>
                entry.item.n % 2 === 1 ? entry.ai : person,
              ),
              second: withPerson.map(({ entry, person }) =>
                entry.item.n % 2 === 1 ? person : entry.ai,
              ),
              notes: withPerson.map(({ entry }) => noteOf(entry.pipelineItem)),
            },
            ctx,
          ),
    ]);
    if (!back.ok) {
      logRouteError(path, `translation test back-translation: ${back.reason}`);
      return { kind: "unavailable" };
    }
    if (versus !== null && !versus.ok) {
      logRouteError(path, `translation test comparison with a person: ${versus.reason}`);
      return { kind: "unavailable" };
    }
    const returned = new Map(back.value.items.map((entry) => [entry.n, entry.text]));
    // The task's check answers one entry for every number; a missing one is not a round trip.
    const returns: string[] = [];
    for (const position of clean.keys()) {
      const roundTrip = returned.get(position + 1);
      if (roundTrip === undefined) return { kind: "unavailable" };
      returns.push(roundTrip);
    }
    const same = await aiCall(
      "translation_same",
      {
        originals: clean.map((entry) => entry.english),
        returns,
      },
      ctx,
    );
    if (!same.ok) {
      logRouteError(path, `translation test comparison of the round trip: ${same.reason}`);
      return { kind: "unavailable" };
    }
    for (const entry of same.value.items) {
      const owner = clean[entry.n - 1];
      if (owner !== undefined) sameWords.set(owner.item.n, entry.code === "same");
    }
    if (versus !== null && versus.ok) {
      for (const entry of versus.value.items) {
        const owner = withPerson[entry.n - 1]?.entry;
        if (owner !== undefined) versusWords.set(owner.item.n, versusOf(entry.code, owner.item.n));
      }
    }
  }
  for (const entry of clean) {
    reports.set(entry.item.n, {
      n: entry.item.n,
      codes: [],
      review: entry.review,
      same: sameWords.get(entry.item.n) ?? null,
      versus: versusWords.get(entry.item.n) ?? null,
    });
  }

  // 5 — the report, in the chunk's order
  const items: TestItemRecord[] = [];
  for (const item of chunk) {
    const report = reports.get(item.n);
    if (report === undefined) return { kind: "unavailable" };
    items.push(report);
  }
  return { kind: "reported", items, stamps };
}
