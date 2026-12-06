import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  calls: [] as { name: string; args: Record<string, unknown> }[],
  answer: { data: null as unknown, error: null as { message: string } | null },
  throws: false,
}));
vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: {
    rpc: async (name: string, args: Record<string, unknown>) => {
      if (state.throws) throw new Error("client unreachable");
      state.calls.push({ name, args });
      return state.answer;
    },
  },
}));

import {
  readTestChunk,
  readTestKit,
  recordTestChunk,
  type TestStamp,
} from "./translation-test-hand";

const RUN = "0f0e0d0c-0b0a-4090-8000-000000000001";
const ACTOR = "0f0e0d0c-0b0a-4090-8000-000000000002";
const STAMP = (task: string, model: string): TestStamp => ({ task, version: 1, model });

const CHUNK_ANSWER = {
  state: "running",
  lang: "sw",
  done: 0,
  total: 50,
  counts: null,
  chunk: [
    { n: 1, key: "post.title", source: "Post a listing", context: null, person: null },
    { n: 2, key: "post.save", source: "Save", context: "A button", person: "Hifadhi" },
  ],
};

beforeEach(() => {
  state.calls = [];
  state.answer = { data: null, error: null };
  state.throws = false;
});

describe("the translation test hand", () => {
  it("TTH-1 a chunk read is one call of translation_test_chunk with the run and the actor, and its answer is read by shape", async () => {
    state.answer = { data: CHUNK_ANSWER, error: null };
    expect(await readTestChunk({ run: RUN, actor: ACTOR })).toEqual({
      ok: true,
      value: CHUNK_ANSWER,
    });
    expect(state.calls).toEqual([
      { name: "translation_test_chunk", args: { p_run: RUN, p_actor: ACTOR } },
    ]);
    // A closed run answers its counts and no chunk; a run that is not the actor's answers gone.
    state.answer = {
      data: { state: "passed", lang: "sw", done: 50, total: 50, counts: { total: 50 } },
      error: null,
    };
    expect(await readTestChunk({ run: RUN, actor: ACTOR })).toEqual({
      ok: true,
      value: {
        state: "passed",
        lang: "sw",
        done: 50,
        total: 50,
        counts: { total: 50 },
        chunk: null,
      },
    });
    state.answer = { data: { state: "gone" }, error: null };
    expect(await readTestChunk({ run: RUN, actor: ACTOR })).toEqual({
      ok: true,
      value: { state: "gone" },
    });
  });

  it("TTH-2 a chunk answer that is not the shape is a typed failure, never a default", async () => {
    for (const data of [
      null,
      "running",
      { state: "paused", lang: "sw", done: 0, total: 50, counts: null },
      { state: "running", lang: "sw", done: -1, total: 50, counts: null },
      { state: "running", lang: "sw", done: 0, total: 50, counts: null, chunk: [{ n: 1 }] },
      { state: "running", lang: "sw", done: 0, total: 50, counts: null, chunk: "none" },
    ]) {
      state.answer = { data, error: null };
      expect(await readTestChunk({ run: RUN, actor: ACTOR })).toEqual({
        ok: false,
        message: "unreadable chunk answer",
      });
    }
  });

  it("TTH-3 the kit is one call of translation_kit_core with the language and the chunk's keys, its answer handed on as it stands", async () => {
    const kit = { name_en: "Swahili", terms: [] };
    state.answer = { data: kit, error: null };
    expect(await readTestKit({ lang: "sw", keys: ["post.title", "post.save"] })).toEqual({
      ok: true,
      value: kit,
    });
    expect(state.calls).toEqual([
      {
        name: "translation_kit_core",
        args: { p_lang: "sw", p_keys: ["post.title", "post.save"] },
      },
    ]);
  });

  it("TTH-4 a record is one call of translation_test_record with exactly the stamps and the items' closed fields, and its answer is read by shape", async () => {
    const tasks = [
      STAMP("site_translation", "model-a"),
      STAMP("translation_review", "model-b"),
      STAMP("translation_back", "model-b"),
      STAMP("translation_same", "model-a"),
      STAMP("translation_versus", "model-b"),
    ];
    const items = [
      { n: 1, codes: [], review: "ok", same: true, versus: "aiBetter" },
      { n: 2, codes: ["termMissing"], review: null, same: null, versus: null },
    ];
    state.answer = {
      data: { state: "running", done: 2, total: 50, counts: null },
      error: null,
    };
    const input = {
      run: RUN,
      actor: ACTOR,
      translator: tasks[0] ?? STAMP("", ""),
      reviewer: tasks[1] ?? STAMP("", ""),
      tasks,
      items,
    };
    expect(await recordTestChunk(input)).toEqual({
      ok: true,
      value: { state: "running", done: 2, total: 50, counts: null },
    });
    expect(state.calls).toEqual([
      {
        name: "translation_test_record",
        args: {
          p_run: RUN,
          p_actor: ACTOR,
          p_translator: tasks[0],
          p_reviewer: tasks[1],
          p_tasks: tasks,
          p_items: items,
        },
      },
    ]);
    state.answer = { data: { state: "gone" }, error: null };
    expect(await recordTestChunk(input)).toEqual({ ok: true, value: { state: "gone" } });
    state.answer = { data: { state: "running" }, error: null };
    expect(await recordTestChunk(input)).toEqual({
      ok: false,
      message: "unreadable record answer",
    });
  });

  it("TTH-5 a database error and a client that throws are typed failures carrying their words, for each of the three", async () => {
    // raised: supabase/migrations/20261206020200_8f53b1d5-f0ec-400c-a3e6-5b5bda4a1362.sql:57
    const raised = "translation_test_chunk: the service side alone reads a chunk";
    state.answer = { data: null, error: { message: raised } };
    const stamp = STAMP("site_translation", "model-a");
    const record = {
      run: RUN,
      actor: ACTOR,
      translator: stamp,
      reviewer: stamp,
      tasks: [stamp],
      items: [],
    };
    const database = { ok: false, message: raised };
    expect(await readTestChunk({ run: RUN, actor: ACTOR })).toEqual(database);
    expect(await readTestKit({ lang: "sw", keys: [] })).toEqual(database);
    expect(await recordTestChunk(record)).toEqual(database);
    state.throws = true;
    const thrown = { ok: false, message: "client unreachable" };
    expect(await readTestChunk({ run: RUN, actor: ACTOR })).toEqual(thrown);
    expect(await readTestKit({ lang: "sw", keys: [] })).toEqual(thrown);
    expect(await recordTestChunk(record)).toEqual(thrown);
  });
});
