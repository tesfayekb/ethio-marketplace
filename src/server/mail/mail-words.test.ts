import { describe, expect, it } from "vitest";

import { ReaderError } from "@/lib/reader-failure";
import type { ShippedCatalogues } from "@/i18n/compiled-catalog";

import { wordsReader } from "./mail-words";

/**
 * Stage 3 a2 (contract 10) — THE WORDS OF A MAIL for each language a run meets: the compiled
 * layer overlaid with the database bundle by the one merge, the base language's words under every
 * language's own, each read once a run. The shipped catalogues and the service client are stood in.
 */
const SHIPPED: ShippedCatalogues = {
  en: {
    "mail.a": "en a",
    "mail.b": "en b",
    "mail.only.en": "only en",
    "nav.home": "Home",
  },
  am: { "mail.a": "am a", "nav.home": "am home" },
};

type State = {
  languages: Array<{ code: string; rtl: boolean; is_base?: boolean }>;
  bundles: Record<string, unknown>;
  calls: string[];
  languageError: { message: string } | null;
  bundleError: { message: string } | null;
};

function fresh(over: Partial<State> = {}): State {
  return {
    languages: [
      { code: "en", rtl: false, is_base: true },
      { code: "am", rtl: false },
      { code: "ti", rtl: false },
      { code: "xx", rtl: true },
    ],
    bundles: {},
    calls: [],
    languageError: null,
    bundleError: null,
    ...over,
  };
}

function admin(state: State) {
  return {
    rpc: async (name: string, args: { p_lang: string }) => {
      state.calls.push(`${name}:${args.p_lang}`);
      if (state.bundleError) return { data: null, error: state.bundleError, status: 500 };
      return { data: state.bundles[args.p_lang] ?? {}, error: null, status: 200 };
    },
    from: (table: string) => ({
      select: () => {
        const filters: Array<[string, unknown]> = [];
        const chain = {
          eq: (column: string, value: unknown) => {
            filters.push([column, value]);
            return chain;
          },
          limit: async () => {
            state.calls.push(`${table}:${filters.map(([c, v]) => `${c}=${String(v)}`).join(",")}`);
            if (state.languageError) return { data: null, error: state.languageError, status: 500 };
            const data = state.languages
              .filter((row) =>
                filters.every(([column, value]) =>
                  column === "is_base" ? row.is_base === value : row.code === value,
                ),
              )
              .map(({ code, rtl }) => ({ code, rtl }));
            return { data, error: null, status: 200 };
          },
        };
        return chain;
      },
    }),
  };
}

const reader = (state: State) => wordsReader(admin(state) as never, async () => SHIPPED);

describe("the words of a mail (Stage 3 a2)", () => {
  it("MSD-9a the compiled words are kept for the mail's keys alone, and a written row beats them", async () => {
    const state = fresh({
      bundles: {
        am: { written: { "mail.a": "db a", "mail.new": "db new", "nav.home": "x" }, copied: {} },
      },
    });
    const am = await reader(state).language("am");
    expect(am.code).toBe("am");
    expect(am.words).toMatchObject({ "mail.a": "db a", "mail.new": "db new" });
    expect(Object.keys(am.words).every((key) => key.startsWith("mail."))).toBe(true);
    expect(am.words["nav.home"]).toBeUndefined();
  });

  it("MSD-9b a copied row yields to the build's own text, and fills a key the build has none for", async () => {
    const state = fresh({
      bundles: { am: { written: {}, copied: { "mail.a": "copied a", "mail.b": "copied b" } } },
    });
    const am = await reader(state).language("am");
    expect(am.words["mail.a"]).toBe("am a");
    expect(am.words["mail.b"]).toBe("copied b");
  });

  it("MSD-9c the base language's words stand under a language's own, key by key", async () => {
    const state = fresh();
    const am = await reader(state).language("am");
    expect(am.words["mail.a"]).toBe("am a");
    expect(am.words["mail.b"]).toBe("en b");
    expect(am.words["mail.only.en"]).toBe("only en");
  });

  it("MSD-9d a language the build ships nothing for takes its rows from the bundle and the base for the rest", async () => {
    const state = fresh({ bundles: { ti: { written: { "mail.a": "ti a" }, copied: {} } } });
    const ti = await reader(state).language("ti");
    expect(ti.words).toMatchObject({ "mail.a": "ti a", "mail.b": "en b" });
  });

  it("MSD-9e a bundle that is empty or not public leaves the compiled words", async () => {
    const state = fresh({ bundles: { am: {} } });
    expect((await reader(state).language("am")).words["mail.a"]).toBe("am a");
  });

  it("MSD-9f the direction is the language's own, and a code with no row is said in the base language", async () => {
    const state = fresh();
    const words = reader(state);
    expect((await words.language("xx")).dir).toBe("rtl");
    expect((await words.language("am")).dir).toBe("ltr");
    const unknown = await words.language("zz");
    expect(unknown.code).toBe("en");
    expect(unknown.words["mail.a"]).toBe("en a");
  });

  it("MSD-9g each language and the base are read once a run, however many rows meet them", async () => {
    const state = fresh();
    const words = reader(state);
    await Promise.all([words.language("am"), words.language("am"), words.language("ti")]);
    await words.language("en");
    await words.language("am");
    expect(state.calls.filter((call) => call.startsWith("get_ui_bundle_parts")).sort()).toEqual([
      "get_ui_bundle_parts:am",
      "get_ui_bundle_parts:en",
      "get_ui_bundle_parts:ti",
    ]);
    expect(state.calls.filter((call) => call === "languages:is_base=true")).toHaveLength(1);
    expect(state.calls.filter((call) => call === "languages:code=am")).toHaveLength(1);
  });

  it("MSD-9h a failed read throws a typed reader error, and a base language that is missing throws", async () => {
    await expect(
      reader(fresh({ languageError: { message: "down" } })).language("am"),
    ).rejects.toBeInstanceOf(ReaderError);
    await expect(
      reader(fresh({ bundleError: { message: "down" } })).language("am"),
    ).rejects.toBeInstanceOf(ReaderError);
    await expect(
      reader(fresh({ languages: [{ code: "am", rtl: false }] })).language("am"),
    ).rejects.toThrow("no base language");
  });
});
