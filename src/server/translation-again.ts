import type { TranslateLeftWhy } from "@/lib/schemas/translate";
import { aiCall, taskStamp } from "@/server/ai/gateway";
import { TRANSLATION_BATCH } from "@/server/ai/tasks";
import { maskByTable, maskTokens } from "@/server/ai/translate-tokens";
import { logRouteError } from "@/server/supabase/user-client";
import type { ApprovalStamp, Standing, StandingAnswer } from "@/server/translation-standing";
import {
  CHUNKS_AT_ONCE,
  kitMaterialOf,
  noteOf,
  runTogether,
  type ItemResult,
  type Kit,
  type PipelineItem,
} from "@/server/translation-pipeline";

/**
 * Lane CTA (DEC-978, DEC-979) — TRANSLATE AGAIN: A TEXT THAT STANDS IS REPLACED ONLY BY A BETTER ONE.
 *
 * The route owns the authority, the reads and the writes; this module decides and asks, and it writes
 * nothing. The translator is never shown the standing text (its kit carries no examples and its note
 * never names it): a translator that sees the old wording polishes it instead of reading the English.
 *
 *   1  `choose`   before any model call: which items a press may take, and why it leaves the others
 *   2  the pipeline, unchanged, for the taken items
 *   3  `compare`  for every new text that passed the checks and the review and has a text standing: ONE
 *                 `translation_versus` call per 25, blind (the new text is the first translation for an
 *                 odd place and the second for an even one, so the place tells the model nothing). The
 *                 standing text stays unless the new one is the better one
 *   4  `moved`    after the models and before the first write: whether what stood still stands
 */

/** One text left as it stands. */
export type Left = {
  key: string;
  why: TranslateLeftWhy;
  codes: string[];
  review: string | null;
};

/** Whether a text stands for the item: a row with words in it. */
export function stands(standing: Standing): boolean {
  return standing.value !== null && standing.value.trim() !== "";
}

/**
 * Whether the language's AI approval would approve what the models in use write: it is on, and every
 * stamp it was opened under is one of the pair's stamps now. The database asks the same question at the
 * verdict and SHUTS the switch when the answer is no, so it is asked here first.
 */
export function approvalHolds(approval: readonly ApprovalStamp[] | null): boolean {
  if (approval === null || approval.length === 0) return false;
  const now: ApprovalStamp[] = [taskStamp("site_translation"), taskStamp("translation_review")];
  return approval.every((opened) =>
    now.some(
      (stamp) =>
        stamp.task === opened.task &&
        stamp.version === opened.version &&
        stamp.model === opened.model,
    ),
  );
}

/** Why a press may not take one item, or null when it may. */
export function whyLeft(
  item: PipelineItem,
  standing: Standing,
  press: { person: boolean; approval: boolean; catalogueLanguage: boolean },
): TranslateLeftWhy | null {
  if (item.entity !== null && press.catalogueLanguage) return "catalogue";
  if (standing.source !== item.source) return "changed";
  if (!stands(standing)) return null;
  if (standing.person && !press.person) return "person";
  if (standing.status === "approved" && !press.approval) return "approvalOff";
  return null;
}

/** Step 1: the items a press takes, by their places, and those it leaves. */
export function choose(
  items: readonly PipelineItem[],
  answer: StandingAnswer,
  person: boolean,
): { taken: number[]; left: Left[] } {
  const press = {
    person,
    approval: approvalHolds(answer.approval),
    catalogueLanguage: answer.catalogueLanguage,
  };
  const taken: number[] = [];
  const left: Left[] = [];
  items.forEach((item, index) => {
    const standing = answer.items[index];
    const why = standing === undefined ? "changed" : whyLeft(item, standing, press);
    if (why === null) taken.push(index);
    else left.push({ key: item.key, why, codes: [], review: null });
  });
  return { taken, left };
}

/** Step 4: whether the English, the text or the row moved since the press read it. */
export function moved(before: Standing, after: Standing | undefined): boolean {
  return (
    after === undefined ||
    after.source !== before.source ||
    after.value !== before.value ||
    after.status !== before.status ||
    after.updatedAt !== before.updatedAt
  );
}

export type Comparison = "write" | "held" | "kept" | "unread";

/**
 * Step 3: what becomes of each taken item. `write`: nothing stands, or the new text is the better one.
 * `held`: a text stands and the new one did not pass. `kept`: the standing text is as good or better.
 * `unread`: the comparison did not answer, so the standing text stays and the item has failed.
 */
export async function compare(input: {
  kit: Kit;
  items: readonly PipelineItem[];
  results: readonly (ItemResult | undefined)[];
  standing: readonly Standing[];
  actorId: string;
  path: string;
}): Promise<(Comparison | null)[]> {
  const { kit, items, results, standing, actorId, path } = input;
  const answers: (Comparison | null)[] = items.map(() => null);
  type Pair = { index: number; item: PipelineItem; english: string; fresh: string; old: string };
  const pairs: Pair[] = [];
  items.forEach((item, index) => {
    const result = results[index];
    const now = standing[index];
    if (result === undefined || result.state !== "ready" || now === undefined) return;
    if (now.value === null || !stands(now)) {
      answers[index] = "write";
    } else if (result.codes.length > 0 || result.review !== "ok") {
      answers[index] = "held";
    } else if (result.text.trim() === now.value.trim()) {
      answers[index] = "kept";
    } else {
      const { text: english, tokens } = maskTokens(item.source.trim());
      pairs.push({
        index,
        item,
        english,
        fresh: maskByTable(result.text.trim(), tokens),
        old: maskByTable(now.value.trim(), tokens),
      });
    }
  });

  const batches: Pair[][] = [];
  for (let at = 0; at < pairs.length; at += TRANSLATION_BATCH) {
    batches.push(pairs.slice(at, at + TRANSLATION_BATCH));
  }
  await runTogether(
    batches.map((batch, number) => async () => {
      // The new text's place by the pair's place in its batch: first, second, first, …
      const freshFirst = (position: number) => position % 2 === 0;
      const answer = await aiCall(
        "translation_versus",
        {
          ...kitMaterialOf(kit, batch.map((pair) => pair.item.source).join("\n")),
          sources: batch.map((pair) => pair.english),
          first: batch.map((pair, position) => (freshFirst(position) ? pair.fresh : pair.old)),
          second: batch.map((pair, position) => (freshFirst(position) ? pair.old : pair.fresh)),
          notes: batch.map((pair) => noteOf(pair.item)),
        },
        { actorId, path },
      );
      if (!answer.ok) {
        logRouteError(path, `translation comparison ${number + 1}: ${answer.reason}`);
        for (const pair of batch) answers[pair.index] = "unread";
        return;
      }
      const words = new Map(answer.value.items.map((entry) => [entry.n, entry.code]));
      batch.forEach((pair, position) => {
        const better = freshFirst(position) ? "first" : "second";
        answers[pair.index] = words.get(position + 1) === better ? "write" : "kept";
      });
    }),
    CHUNKS_AT_ONCE,
  );
  return answers;
}
