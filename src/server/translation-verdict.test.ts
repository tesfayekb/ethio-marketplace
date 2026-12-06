import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  calls: [] as { name: string; args: Record<string, unknown> }[],
  answer: { data: "approved" as unknown, error: null as { message: string } | null },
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

import { recordTranslationVerdict, type VerdictInput } from "./translation-verdict";

const STAMPS = [
  { task: "site_translation", version: 1, model: "gemini-4-carbon" },
  { task: "translation_review", version: 1, model: "gemini-3.8-flash" },
];
const UI: VerdictInput = {
  address: { scope: "ui", key: "post.title", lang: "sw" },
  value: " Weka tangazo ",
  source: "Post a listing",
  codes: ["length"],
  review: "ok",
  tasks: STAMPS,
  actor: "0f0e0d0c-0b0a-4090-8000-000000000001",
};

beforeEach(() => {
  state.calls = [];
  state.answer = { data: "approved", error: null };
  state.throws = false;
});

describe("the translation verdict hand", () => {
  it("TXV-1 an interface text's verdict is one call of ui_translation_verdict with the exact text, the source, the codes, the review, the stamps and the actor", async () => {
    expect(await recordTranslationVerdict(UI)).toEqual({ ok: true, outcome: "approved" });
    expect(state.calls).toEqual([
      {
        name: "ui_translation_verdict",
        args: {
          p_key: "post.title",
          p_lang: "sw",
          p_value: " Weka tangazo ",
          p_source: "Post a listing",
          p_codes: ["length"],
          p_review: "ok",
          p_tasks: STAMPS,
          p_actor: UI.actor,
        },
      },
    ]);
  });

  it("TXV-2 a catalogue name's verdict is one call of entity_translation_verdict, and no review answered is null", async () => {
    const entity: VerdictInput = {
      ...UI,
      address: {
        scope: "entity",
        type: "category",
        id: "0f0e0d0c-0b0a-4090-8000-000000000002",
        field: "name",
        lang: "sw",
      },
      review: null,
      tasks: STAMPS.slice(0, 1),
    };
    state.answer = { data: "held", error: null };
    expect(await recordTranslationVerdict(entity)).toEqual({ ok: true, outcome: "held" });
    expect(state.calls).toHaveLength(1);
    expect(state.calls[0]?.name).toBe("entity_translation_verdict");
    expect(state.calls[0]?.args).toEqual({
      p_type: "category",
      p_id: "0f0e0d0c-0b0a-4090-8000-000000000002",
      p_field: "name",
      p_lang: "sw",
      p_value: " Weka tangazo ",
      p_source: "Post a listing",
      p_codes: ["length"],
      p_review: null,
      p_tasks: STAMPS.slice(0, 1),
      p_actor: UI.actor,
    });
  });

  it("TXV-3 each of the five outcomes is read, and any other answer is a typed failure, never an outcome", async () => {
    for (const outcome of ["approved", "passed", "held", "stale", "gone"]) {
      state.answer = { data: outcome, error: null };
      expect(await recordTranslationVerdict(UI)).toEqual({ ok: true, outcome });
    }
    for (const data of ["approve", "", null, 1, { outcome: "approved" }, "constructor"]) {
      state.answer = { data, error: null };
      expect(await recordTranslationVerdict(UI)).toEqual({
        ok: false,
        message: "unreadable verdict answer",
      });
    }
  });

  // the database's own refusal, quoted with its SQL line (PROVERR-1)
  const REFUSAL = "ui_translation_verdict: the service side alone runs a verdict"; // raised: supabase/migrations/20261205140822_9522fcc0-ae29-461e-a8b9-d85ac1d75b33.sql:74

  it("TXV-4 the database's refusal and a thrown client are typed failures that carry their words for the log", async () => {
    state.answer = {
      data: null,
      error: { message: REFUSAL },
    };
    expect(await recordTranslationVerdict(UI)).toEqual({
      ok: false,
      message: REFUSAL,
    });
    state.throws = true;
    expect(await recordTranslationVerdict(UI)).toEqual({
      ok: false,
      message: expect.stringContaining("client unreachable"),
    });
  });
});
