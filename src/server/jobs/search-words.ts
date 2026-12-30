import { z } from "zod";

import type { Json } from "@/integrations/supabase/types";
import { errorText } from "@/lib/error-text";
import { readAllPages } from "@/lib/read-all-pages";
import { aiCall } from "@/server/ai/gateway";
import { runLeasedJob, type Admin, type LeasedJob } from "@/server/jobs/job-core";
import type { RunResult } from "@/server/jobs/name-check-catchup";
import { categoryLine, NONE, WORDS_MAX } from "@/server/search/words-task";

/**
 * Stage 5 (C5W2, DEC-861) — THE NIGHTLY READING OF THE WORDS A SEARCH FOUND NOTHING BY. One run, one AI
 * call at most: `search_miss_claim` hands over the words that two addresses or more asked for, the most
 * asked first; the AI says which category each means (src/server/search/words-task.ts); what it is sure
 * of becomes an everyday word of that category through `search_miss_record`, which staff see and can
 * remove. A word the AI left out of its answer, and every word of an answer that could not be used, is
 * recorded as `unread`: the third such night ends it (`search_miss_record`). A provider that was not
 * reached is no word's doing and counts for none. The gateway's switch and budget answer before anything
 * is spent, and an answer out of shape files nothing.
 *
 * The run's four figures: `asked` the words handed over, `clean` the words filed, `imitates` none,
 * `unavailable` the words that mean no category.
 */
export const JOB = "search-words";
const PATH = "/api/public/jobs/search-words";
const Claimed = z.array(z.object({ word: z.string(), asks: z.number() }));
const Recorded = z.object({ filed: z.number(), none: z.number() });

/** The two failures the words themselves can cause. */
const SPOILED: readonly string[] = ["providerBlocked", "unusableAnswer"];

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
    let categories: { slug: string; name_en: string }[];
    try {
      categories = await readAllPages(
        (after, limit) => {
          const page = admin
            .from("categories")
            .select("slug, name_en")
            .eq("is_active", true)
            .order("slug", { ascending: true })
            .limit(limit);
          return after === null ? page : page.gt("slug", after);
        },
        (row) => row.slug,
      );
    } catch (error) {
      log(`categories: ${errorText(error)}`);
      return { outcome: "failed", reason: "read_failed" };
    }
    const record = async (rows: Json[]) => {
      const kept = await admin.rpc("search_miss_record", { p_rows: rows });
      const figures = Recorded.safeParse(kept.data);
      if (!kept.error && figures.success) return figures.data;
      log(`search_miss_record: ${kept.error?.message ?? "answer out of shape"}`);
      return null;
    };
    const unread = (word: string) => ({ word, unread: true });

    counts.asked = words.length;
    const answer = await aiCall(
      "search_words",
      { words, categories: categories.map((row) => categoryLine(row.slug, row.name_en)) },
      { actorId: null, path: PATH },
    );
    if (!answer.ok) {
      if (answer.reason === "featureOff") return { outcome: "switch_off", reason: null };
      if (answer.reason === "budget") return { outcome: "budget_spent", reason: null };
      if (SPOILED.includes(answer.reason)) {
        const kept = await record(words.map(unread));
        if (kept === null) return { outcome: "failed", reason: "store_failed" };
        counts.unavailable = kept.none;
      }
      return { outcome: "failed", reason: answer.reason };
    }
    const said = new Map(answer.value.rows.map((row) => [row.n - 1, row]));
    const figures = await record(
      words.map((word, at) => {
        const row = said.get(at);
        if (row === undefined) return unread(word);
        return {
          word,
          slug: row.category === NONE ? null : row.category,
          language: row.language,
        };
      }),
    );
    if (figures === null) return { outcome: "failed", reason: "store_failed" };
    counts.clean = figures.filed;
    counts.unavailable = figures.none;
    return { outcome: "ok", reason: null };
  },
};
