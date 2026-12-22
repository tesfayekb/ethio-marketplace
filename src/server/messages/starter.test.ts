import { randomUUID } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * AUA-5 — the starter's answer, read and stored (starter.ts). The public client
 * and the words reader are stand-ins; the composer is the real one.
 */

const CITY = randomUUID();
const state = {
  bundle: {} as unknown,
  stored: [] as unknown[],
};

const AD = {
  status: "active",
  sold_word: null,
  reserved: false,
  price: { negotiable: true },
  places: {
    location_id: CITY,
    list: [{ id: CITY, name_en: "Scratch City", name_am: null, level: "city" }],
  },
};

vi.mock("@/server/supabase/user-client", () => ({
  anonymousClient: () => ({
    rpc: async (name: string) => ({
      data: name === "public_listing" ? AD : state.bundle,
      error: null,
    }),
  }),
}));
vi.mock("@/server/mail/mail-words", () => ({
  wordsReader: () => ({ base: async () => ({ code: "en", words: {} }) }),
}));

const { answerStarter } = await import("./starter");

const rows: Record<string, unknown> = {
  conversations: { country_code: "XX" },
  markets: { default_language: null },
};
const admin = {
  from: (table: string) => {
    const read = {
      select: () => read,
      eq: () => read,
      maybeSingle: async () => ({ data: rows[table], error: null }),
    };
    return read;
  },
  rpc: async (_name: string, args: unknown) => {
    state.stored.push(args);
    return { data: { ok: true }, error: null };
  },
} as never;

const ask = () =>
  answerStarter(admin, {
    conversation: randomUUID(),
    listing: "scratch-ad",
    starter: "where_is_it",
  });

beforeEach(() => {
  state.bundle = {};
  state.stored = [];
});

describe("the starter's answer (contract 3)", () => {
  it("AUA-5 a bundle with no names keeps the places' own, and one out of shape stores no answer", async () => {
    await ask();
    expect(state.stored).toMatchObject([{ p_starter: "where_is_it", p_answer: "Scratch City" }]);

    state.stored = [];
    for (const out of [null, [], "names"]) {
      state.bundle = out;
      await expect(ask()).rejects.toThrow("get_entity_bundle: answer out of shape");
    }
    expect(state.stored).toEqual([]);
  });
});
