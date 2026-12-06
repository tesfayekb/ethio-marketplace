import { errorText } from "@/lib/error-text";

/**
 * Stage 2, part 4 (DEC-575, DEC-582) — THE ONE HAND THAT HOLDS THE SERVER'S KEY FOR A LANGUAGE'S TEST.
 *
 * The database draws a language's test and judges it; its three readers and writers that only the
 * service role may call (`translation_test_chunk`, `translation_test_record` and the kit's core
 * `translation_kit_core`) are reached here and nowhere else, loaded as `translation-verdict.ts` loads
 * the service client. `POST /api/translate-test` is this module's only importer (GWC-15).
 *
 * It reads a chunk, reads the kit and records what the step answered, and nothing else. A run is the
 * business of the staff member who started it: every call names that actor, and the database answers
 * `gone` for another's. The kit is read here and not by the caller's own reader: that reader asks
 * `translations:machine` and a translator's language scope, which a manager need not hold. A failure
 * is a typed answer carrying the database's own words for the caller's log, never thrown. A model's
 * sentence never reaches this module: it records codes of closed lists and stamps.
 */

/** The four states a run is in once the database has it (`translation_test_runs.state`). */
export const TEST_STATES = ["running", "passed", "failed", "abandoned"] as const;
export type TestState = (typeof TEST_STATES)[number];

/** A stamp of a task that answered: its id, its version and the model it ran on. */
export type TestStamp = { task: string; version: number; model: string };

/** One item of a chunk, as the database answers it. `person` is a person's approved text, else null. */
export type TestChunkItem = {
  n: number;
  key: string;
  source: string;
  context: string | null;
  person: string | null;
};

/** What the step found of one item: closed lists only. */
export type TestItemRecord = {
  n: number;
  codes: string[];
  review: string | null;
  same: boolean | null;
  versus: string | null;
};

export type TestCounts = Record<string, unknown>;

/** The chunk answer: `gone`, or the run's state with its progress and, while running, the next items. */
export type TestChunk =
  | { state: "gone" }
  | {
      state: TestState;
      lang: string;
      done: number;
      total: number;
      counts: TestCounts | null;
      chunk: TestChunkItem[] | null;
    };

/** The record answer: `gone`, or the run's state, its progress and its counts once closed. */
export type TestRecorded =
  | { state: "gone" }
  | { state: TestState; done: number; total: number; counts: TestCounts | null };

export type HandResult<T> = { ok: true; value: T } | { ok: false; message: string };

async function admin() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function stateOf(value: unknown): TestState | null {
  return TEST_STATES.find((state) => state === value) ?? null;
}

function countOf(value: unknown): number | null {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 ? value : null;
}

function countsOf(value: unknown): TestCounts | null | undefined {
  if (value === null) return null;
  return isRecord(value) ? value : undefined;
}

function chunkItemOf(value: unknown): TestChunkItem | null {
  if (!isRecord(value)) return null;
  const n = value["n"];
  const key = value["key"];
  const source = value["source"];
  const context = value["context"];
  const person = value["person"];
  if (typeof n !== "number" || !Number.isInteger(n) || typeof key !== "string") return null;
  if (typeof source !== "string") return null;
  if (context !== null && typeof context !== "string") return null;
  if (person !== null && typeof person !== "string") return null;
  return { n, key, source, context, person };
}

function chunkOf(data: unknown): TestChunk | null {
  if (!isRecord(data)) return null;
  if (data["state"] === "gone") return { state: "gone" };
  const state = stateOf(data["state"]);
  const lang = data["lang"];
  const done = countOf(data["done"]);
  const total = countOf(data["total"]);
  const counts = countsOf(data["counts"]);
  if (state === null || typeof lang !== "string" || done === null || total === null) return null;
  if (counts === undefined) return null;
  const raw = data["chunk"];
  if (raw === undefined) return { state, lang, done, total, counts, chunk: null };
  if (!Array.isArray(raw)) return null;
  const items = raw.map(chunkItemOf);
  const read: TestChunkItem[] = [];
  for (const item of items) {
    if (item === null) return null;
    read.push(item);
  }
  return { state, lang, done, total, counts, chunk: read };
}

function recordedOf(data: unknown): TestRecorded | null {
  if (!isRecord(data)) return null;
  if (data["state"] === "gone") return { state: "gone" };
  const state = stateOf(data["state"]);
  const done = countOf(data["done"]);
  const total = countOf(data["total"]);
  const counts = countsOf(data["counts"]);
  if (state === null || done === null || total === null || counts === undefined) return null;
  return { state, done, total, counts };
}

/** The run's state, its progress and, while it is running, the next 25 items: for the run's own starter. */
export async function readTestChunk(input: {
  run: string;
  actor: string;
}): Promise<HandResult<TestChunk>> {
  try {
    const client = await admin();
    const { data, error } = await client.rpc("translation_test_chunk", {
      p_run: input.run,
      p_actor: input.actor,
    });
    if (error) return { ok: false, message: error.message };
    const chunk = chunkOf(data);
    return chunk === null
      ? { ok: false, message: "unreadable chunk answer" }
      : { ok: true, value: chunk };
  } catch (error) {
    return { ok: false, message: errorText(error) };
  }
}

/**
 * The language's kit as the database's core answers it, read with the keys of the chunk (so no
 * example is one of the texts asked). The answer is the core's JSON as it stands: the route reads its
 * shape with the pipeline's own reader.
 */
export async function readTestKit(input: {
  lang: string;
  keys: readonly string[];
}): Promise<HandResult<unknown>> {
  try {
    const client = await admin();
    const { data, error } = await client.rpc("translation_kit_core", {
      p_lang: input.lang,
      p_keys: [...input.keys],
    });
    if (error) return { ok: false, message: error.message };
    return { ok: true, value: data };
  } catch (error) {
    return { ok: false, message: errorText(error) };
  }
}

/**
 * Tell the database what the step found of a chunk. The database refuses malformed input before it
 * reads or writes, counts and judges the run itself, and answers its state; it takes the stamps on the
 * first record and abandons a run whose stamps changed.
 */
export async function recordTestChunk(input: {
  run: string;
  actor: string;
  translator: TestStamp;
  reviewer: TestStamp;
  tasks: readonly TestStamp[];
  items: readonly TestItemRecord[];
}): Promise<HandResult<TestRecorded>> {
  try {
    const client = await admin();
    const stamp = (value: TestStamp) => ({
      task: value.task,
      version: value.version,
      model: value.model,
    });
    const { data, error } = await client.rpc("translation_test_record", {
      p_run: input.run,
      p_actor: input.actor,
      p_translator: stamp(input.translator),
      p_reviewer: stamp(input.reviewer),
      p_tasks: input.tasks.map(stamp),
      p_items: input.items.map((item) => ({
        n: item.n,
        codes: [...item.codes],
        review: item.review,
        same: item.same,
        versus: item.versus,
      })),
    });
    if (error) return { ok: false, message: error.message };
    const recorded = recordedOf(data);
    return recorded === null
      ? { ok: false, message: "unreadable record answer" }
      : { ok: true, value: recorded };
  } catch (error) {
    return { ok: false, message: errorText(error) };
  }
}
