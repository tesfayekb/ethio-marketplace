import { z } from "zod";

import { aiCall } from "@/server/ai/gateway";
import { runLeasedJob, type Admin, type LeasedJob } from "@/server/jobs/job-core";
import type { RunResult } from "@/server/jobs/name-check-catchup";
import { categoryLine, NONE, WORDS_MAX } from "@/server/search/words-task";

/**
 * Stage 5 (C5W2, DEC-861) — THE NIGHTLY READING OF THE WORDS A SEARCH FOUND NOTHING BY. One run, one AI
 * call at most: `search_miss_claim` hands over the words that two addresses or more asked for, the most
 * asked first; the AI says which category each means (src/server/search/words-task.ts); what it is sure
 * of becomes an everyday word of that category through `search_miss_record`, which staff see and can
 * remove. A word the AI left out of its answer waits for the next night. The gateway's switch and budget
 * answer before anything is spent, and an answer out of shape files nothing.
 *
 * The run's four figures: `asked` the words handed over, `clean` the words filed, `imitates` none,
 * `unavailable` the words that mean no category.
 */
export const JOB = "search-words";
const PATH = "/api/public/jobs/search-words";
const Claimed = z.array(z.object({ word: z.string(), asks: z.number() }));
const Recorded = z.object({ filed: z.number(), none: z.number() });

export async function runSearchWords(
  admin: Admin,
  run: string,
  deps: { now?: () => number; holder?: string } = {},
): Promise<RunResult> {
  return runLeasedJob(WORDS, admin, run, deps);
}

const WORDS: LeasedJob = {
  job: JOB,
  path: PATH,
  work: async ({ admin, log, counts }) => {
    const claim = await admin.rpc("search_miss_claim", { p_limit: WORDS_MAX });
    const claimed = Claimed.safeParse(claim.data);
    if (claim.error || !claimed.success) {
      log(`search_miss_claim: ${claim.error?.message ?? "answer out of shape"}`);
      return { outcome: "failed", reason: "read_failed" };
    }
    const words = claimed.data.map((row) => row.word);
    if (words.length === 0) return { outcome: "ok", reason: null };
    const categories = await admin
      .from("categories")
      .select("slug, name_en")
      .eq("is_active", true)
      .order("slug");
    if (categories.error) {
      log(`categories: ${categories.error.message}`);
      return { outcome: "failed", reason: "read_failed" };
    }

    counts.asked = words.length;
    const answer = await aiCall(
      "search_words",
      { words, categories: categories.data.map((row) => categoryLine(row.slug, row.name_en)) },
      { actorId: null, path: PATH },
    );
    if (!answer.ok) {
      if (answer.reason === "featureOff") return { outcome: "switch_off", reason: null };
      if (answer.reason === "budget") return { outcome: "budget_spent", reason: null };
      return { outcome: "failed", reason: answer.reason };
    }
    const kept = await admin.rpc("search_miss_record", {
      p_rows: answer.value.rows.map((row) => ({
        word: words[row.n - 1] ?? "",
        slug: row.category === NONE ? null : row.category,
        language: row.language,
      })),
    });
    const figures = Recorded.safeParse(kept.data);
    if (kept.error || !figures.success) {
      log(`search_miss_record: ${kept.error?.message ?? "answer out of shape"}`);
      return { outcome: "failed", reason: "store_failed" };
    }
    counts.clean = figures.data.filed;
    counts.unavailable = figures.data.none;
    return { outcome: "ok", reason: null };
  },
};
