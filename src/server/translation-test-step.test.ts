import { beforeEach, describe, expect, it, vi } from "vitest";

import { errorText } from "@/lib/error-text";

import type { Kit } from "./translation-pipeline";
import type { TestChunkItem } from "./translation-test-hand";

/**
 * Stage 2, part 4 (DEC-582) — the step of a language's test. The pipeline and the step are real; the
 * gateway's model call and the log are fakes that record every ask, so each failure proves what did
 * NOT happen: no further call, no item reported.
 */

type Ask = { task: string; material: Record<string, unknown> };

const state = vi.hoisted(() => ({
  asks: [] as Ask[],
  logs: [] as string[],
  models: {
    site_translation: "model-a",
    translation_review: "model-b",
    translation_back: "model-b",
    translation_same: "model-a",
    translation_versus: "model-b",
  } as Record<string, string>,
  /** The tasks that fail as the provider does. */
  failing: new Set<string>(),
  /** The translator's answer is unusable: no text for any item of the chunk. */
  translatorNoText: false,
  /** The round trip leaves out its last entry. */
  shortBack: false,
  /** The review word of a candidate, by its model text. */
  reviewWords: new Map<string, string>(),
  /** The comparison's word for the original, by the item's place among the clean ones. */
  sameWords: new Map<number, string>(),
  /** The comparison with a person's text: its word by the item's place among those compared. */
  versusWords: new Map<number, string>(),
}));

vi.mock("@/server/supabase/user-client", () => ({
  logRouteError: (_path: string, error: unknown) => {
    state.logs.push(errorText(error));
  },
}));
vi.mock("@/server/ai/gateway", () => ({
  taskStamp: (task: string) => ({ task, version: 1, model: state.models[task] ?? "model-x" }),
  aiCall: async (task: string, material: Record<string, unknown>) => {
    state.asks.push({ task, material });
    if (state.failing.has(task)) return { ok: false, reason: "providerError", status: 503 };
    const list = (name: string): string[] => {
      const value = material[name];
      return Array.isArray(value) ? value.map(String) : [];
    };
    if (task === "site_translation") {
      if (state.translatorNoText) return { ok: false, reason: "unusableAnswer" };
      const items = list("texts").map((text, index) => ({ n: index + 1, text: `\u1200${text}` }));
      return { ok: true, fake: false, latencyMs: 1, value: { items } };
    }
    if (task === "translation_review") {
      const items = list("candidates").map((candidate, index) => ({
        n: index + 1,
        code: state.reviewWords.get(candidate) ?? "ok",
      }));
      return { ok: true, fake: false, latencyMs: 1, value: { items } };
    }
    if (task === "translation_back") {
      // The round trip answers the English back.
      const items = list("texts").map((text, index) => ({
        n: index + 1,
        text: text.replace(/^\u1200/, ""),
      }));
      if (state.shortBack) items.pop();
      return { ok: true, fake: false, latencyMs: 1, value: { items } };
    }
    if (task === "translation_same") {
      const originals = list("originals");
      const returns = list("returns");
      const items = originals.map((original, index) => ({
        n: index + 1,
        code:
          state.sameWords.get(index + 1) ?? (original === returns[index] ? "same" : "different"),
      }));
      return { ok: true, fake: false, latencyMs: 1, value: { items } };
    }
    const items = list("sources").map((_, index) => ({
      n: index + 1,
      code: state.versusWords.get(index + 1) ?? "same",
    }));
    return { ok: true, fake: false, latencyMs: 1, value: { items } };
  },
}));

const { runTestStep } = await import("./translation-test-step");

const KIT: Kit = {
  nameEn: "Amharic",
  nameNative: "Native",
  guide: "Be plain.",
  terms: [{ source: "Cars", target: "Vehicles" }],
  keep: ["ethio.com"],
  examples: [],
};

const item = (n: number, extra?: Partial<TestChunkItem>): TestChunkItem => ({
  n,
  key: `e2e.tts.${n}`,
  source: `Text ${n}`,
  context: null,
  person: null,
  ...extra,
});

const run = (chunk: TestChunkItem[]) =>
  runTestStep({
    target: "am",
    kit: KIT,
    actorId: "e2e-manager",
    path: "/api/translate-test",
    chunk,
  });

const asked = (task: string) => state.asks.filter((ask) => ask.task === task);

beforeEach(() => {
  state.asks = [];
  state.logs = [];
  state.models = {
    site_translation: "model-a",
    translation_review: "model-b",
    translation_back: "model-b",
    translation_same: "model-a",
    translation_versus: "model-b",
  };
  state.failing = new Set();
  state.translatorNoText = false;
  state.shortBack = false;
  state.reviewWords = new Map();
  state.sameWords = new Map();
  state.versusWords = new Map();
});

describe("the step of a language's test", () => {
  it("TTS-1 a clean chunk: every item with no code, its review word, same true and no versus", async () => {
    const answer = await run([item(1), item(2, { source: "Text {count}" }), item(3)]);
    expect(answer).toMatchObject({ kind: "reported" });
    if (answer.kind !== "reported") return;
    expect(answer.items).toEqual([
      { n: 1, codes: [], review: "ok", same: true, versus: null },
      { n: 2, codes: [], review: "ok", same: true, versus: null },
      { n: 3, codes: [], review: "ok", same: true, versus: null },
    ]);
    // The translator, the review, then ONE back-translation and ONE comparison, and no versus call.
    expect(state.asks.map((ask) => ask.task)).toEqual([
      "site_translation",
      "translation_review",
      "translation_back",
      "translation_same",
    ]);
    // The back-translation gets each text masked by its English text's table; the comparison, the
    // English texts masked and what came back as it came back.
    expect(asked("translation_back")[0]?.material.texts).toEqual([
      "\u1200Text 1",
      "\u1200Text \u27e60\u27e7",
      "\u1200Text 3",
    ]);
    expect(asked("translation_same")[0]?.material).toEqual({
      originals: ["Text 1", "Text \u27e60\u27e7", "Text 3"],
      returns: ["Text 1", "Text \u27e60\u27e7", "Text 3"],
    });
    // A comparison that finds a difference is a false, never a missing answer.
    state.sameWords.set(2, "different");
    state.asks = [];
    const different = await run([item(1), item(2)]);
    expect(different).toMatchObject({ kind: "reported" });
    if (different.kind === "reported") {
      expect(different.items.map((entry) => entry.same)).toEqual([true, false]);
    }
  });

  it("TTS-2 an item with a code is not sent back, compared or set against a person's text", async () => {
    // A review word of the translator's second judgement is a review word, not a code; a code is a
    // check's: here a text that keeps a term of the kit out of its translation.
    const withTerm = item(2, { source: "Cars here", person: "A person's text" });
    const answer = await run([item(1, { person: "A person's text" }), withTerm]);
    expect(answer).toMatchObject({ kind: "reported" });
    if (answer.kind !== "reported") return;
    const [first, second] = answer.items;
    expect(first).toEqual({ n: 1, codes: [], review: "ok", same: true, versus: "same" });
    expect(second?.codes).toEqual(["termMissing"]);
    expect(second).toMatchObject({ n: 2, same: null, versus: null });
    // Only the clean item went on.
    expect(asked("translation_back")[0]?.material.texts).toEqual(["\u1200Text 1"]);
    expect(asked("translation_same")[0]?.material.originals).toEqual(["Text 1"]);
    expect(asked("translation_versus")[0]?.material.sources).toEqual(["Text 1"]);
  });

  it("TTS-3 the AI's text is first for an odd number and second for an even one, and the code is read back to aiBetter and personBetter by that place", async () => {
    const chunk = [1, 2, 3, 4].map((n) => item(n, { person: `Person ${n}` }));
    state.versusWords = new Map([
      [1, "first"],
      [2, "first"],
      [3, "second"],
      [4, "second"],
    ]);
    const answer = await run(chunk);
    expect(answer).toMatchObject({ kind: "reported" });
    if (answer.kind !== "reported") return;
    // 1: AI first, first wins; 2: person first, first wins; 3: AI first, second wins; 4: person
    // first, second wins (the AI's text is second).
    expect(answer.items.map((entry) => entry.versus)).toEqual([
      "aiBetter",
      "personBetter",
      "personBetter",
      "aiBetter",
    ]);
    const versus = asked("translation_versus")[0]?.material;
    expect(versus?.first).toEqual(["\u1200Text 1", "Person 2", "\u1200Text 3", "Person 4"]);
    expect(versus?.second).toEqual(["Person 1", "\u1200Text 2", "Person 3", "\u1200Text 4"]);
    expect(versus?.sources).toEqual(["Text 1", "Text 2", "Text 3", "Text 4"]);
    // Together: the back-translation and the comparison with a person are asked before the
    // comparison with the original.
    expect(state.asks.map((ask) => ask.task).slice(-3)).toEqual([
      "translation_back",
      "translation_versus",
      "translation_same",
    ]);
  });

  it("TTS-4 no usable text reports empty; an unavailable translator, a failed review, back-translation, comparison and versus each fail the step; one model for both stamps refuses before any call", async () => {
    state.translatorNoText = true;
    const empty = await run([item(1), item(2)]);
    expect(empty).toMatchObject({ kind: "reported" });
    if (empty.kind === "reported") {
      expect(empty.items).toEqual([
        { n: 1, codes: ["empty"], review: null, same: null, versus: null },
        { n: 2, codes: ["empty"], review: null, same: null, versus: null },
      ]);
    }
    expect(asked("translation_back")).toEqual([]);

    state.translatorNoText = false;
    for (const task of [
      "site_translation",
      "translation_review",
      "translation_back",
      "translation_same",
      "translation_versus",
    ]) {
      state.failing = new Set([task]);
      state.asks = [];
      state.logs = [];
      expect(await run([item(1, { person: "A person's text" })])).toEqual({ kind: "unavailable" });
      expect(asked(task).length).toBeGreaterThan(0);
    }
    // The comparison with the original is never asked when the back-translation failed.
    state.failing = new Set(["translation_back"]);
    state.asks = [];
    await run([item(1)]);
    expect(asked("translation_same")).toEqual([]);

    // A round trip that leaves an entry out is no round trip: the step fails and asks no comparison.
    state.failing = new Set();
    state.shortBack = true;
    state.asks = [];
    expect(await run([item(1), item(2)])).toEqual({ kind: "unavailable" });
    expect(asked("translation_same")).toEqual([]);
    state.shortBack = false;

    state.asks = [];
    state.models = { ...state.models, translation_review: "model-a" };
    expect(await run([item(1)])).toEqual({ kind: "sameModel" });
    expect(state.asks).toEqual([]);
  });

  it("TTS-5 the stamps are the translator's, the reviewer's and the five tasks'; a marker means one placeholder in the four texts of an item whose translation moved its placeholders", async () => {
    const answer = await run([
      item(1, { source: "Hi {name}, {count} left", person: "ሰላም {count} {name}" }),
    ]);
    expect(answer).toMatchObject({ kind: "reported" });
    if (answer.kind !== "reported") return;
    const stamp = (task: string, model: string) => ({ task, version: 1, model });
    expect(answer.stamps).toEqual({
      translator: stamp("site_translation", "model-a"),
      reviewer: stamp("translation_review", "model-b"),
      tasks: [
        stamp("site_translation", "model-a"),
        stamp("translation_review", "model-b"),
        stamp("translation_back", "model-b"),
        stamp("translation_same", "model-a"),
        stamp("translation_versus", "model-b"),
      ],
    });
    // The person's text puts the placeholders the other way round: each is the marker the English
    // text gave it, in the English text, the translation and the person's text alike.
    expect(asked("translation_versus")[0]?.material.sources).toEqual([
      "Hi \u27e60\u27e7, \u27e61\u27e7 left",
    ]);
    expect(asked("translation_versus")[0]?.material.second).toEqual([
      "ሰላም \u27e61\u27e7 \u27e60\u27e7",
    ]);
    expect(asked("translation_versus")[0]?.material.first).toEqual([
      "\u1200Hi \u27e60\u27e7, \u27e61\u27e7 left",
    ]);
    expect(asked("translation_same")[0]?.material.returns).toEqual([
      "Hi \u27e60\u27e7, \u27e61\u27e7 left",
    ]);
  });
});
