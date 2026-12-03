import { act, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { enBase } from "./locales/en-base";
import type { Language, MessageKey, Messages } from "./types";

/**
 * INC-872 — `<html lang>` follows the APPLIED catalog (`appliedLanguage`),
 * never the selection. The compiled loaders are mocked with promises resolved
 * by hand, so the moment between "language chosen" and "catalog applied" is
 * observable.
 */

const KEY = Object.keys(enBase)[0] as MessageKey;
const EN_TEXT = (enBase as unknown as Messages)[KEY];
const AM_TEXT = "ILA-amharic-text";

const loaders = vi.hoisted(() => ({
  pending: new Map<string, { resolve: (value: Record<string, string>) => void }>(),
  accountReads: [] as string[],
}));

// INC-1268 — the provider subscribes to no auth event (the shell writes who is signed in): the door's
// mock holds none, so a subscription would throw.
vi.mock("@/lib/supabase-door", () => ({
  // Turn 34c-2 — the language list reads the project through the door (its fetch never answers here).
  projectEnv: () => ({ url: "https://abcdefghijklmnop.supabase.co", key: "publishable" }),
}));
vi.mock("@/features/auth/preferred-language", () => ({
  fetchPreferredLanguage: () => {
    loaders.accountReads.push("read");
    return new Promise(() => undefined);
  },
  savePreferredLanguage: () => Promise.resolve({ ok: true }),
}));
vi.mock("./bundle", () => ({
  fetchUiBundle: () => Promise.resolve({ bundle: null, reason: "test" }),
  fetchEntityBundle: () => Promise.resolve({ bundle: null, reason: "test" }),
}));
vi.mock("./compiled-catalog", async (importOriginal) => {
  const real = await importOriginal<typeof import("./compiled-catalog")>();
  return {
    ...real,
    compiledCatalogLoader: (code: string) =>
      code === "am"
        ? () =>
            new Promise<Record<string, string>>((resolve) => {
              loaders.pending.set(code, { resolve });
            })
        : undefined,
  };
});

const { I18nProvider } = await import("./provider");
const { useI18n, useAuthIdentityWriter } = await import("./i18n-context");

function Probe() {
  const { t, setStar } = useI18n();
  return (
    <div>
      <p data-testid="text">{t(KEY)}</p>
      <button type="button" onClick={() => setStar("am" as Language)}>
        am
      </button>
      <button type="button" onClick={() => setStar("en" as Language)}>
        en
      </button>
      <button type="button" onClick={() => setStar("ti" as Language)}>
        ti
      </button>
    </div>
  );
}

beforeEach(() => {
  loaders.pending.clear();
  loaders.accountReads.length = 0;
  window.localStorage.clear();
  document.documentElement.lang = "";
  vi.stubGlobal(
    "fetch",
    vi.fn(() => new Promise(() => undefined)),
  );
  vi.spyOn(console, "warn").mockImplementation(() => undefined);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function mount() {
  render(
    <I18nProvider>
      <Probe />
    </I18nProvider>,
  );
}

describe("declared page language (INC-872)", () => {
  it("ILA-1 the language is am but its catalog has not resolved: lang is still en over English", async () => {
    mount();
    await waitFor(() => expect(document.documentElement.lang).toBe("en"));
    act(() => screen.getByRole("button", { name: "am" }).click());
    await waitFor(() => expect(loaders.pending.has("am")).toBe(true));
    expect(document.documentElement.lang).toBe("en");
    expect(screen.getByTestId("text").textContent).toBe(EN_TEXT);
  });

  it("ILA-2 once the am catalog resolves, lang and text change together", async () => {
    mount();
    act(() => screen.getByRole("button", { name: "am" }).click());
    await waitFor(() => expect(loaders.pending.has("am")).toBe(true));
    await act(async () => loaders.pending.get("am")?.resolve({ [KEY]: AM_TEXT }));
    await waitFor(() => {
      expect(document.documentElement.lang).toBe("am");
      expect(screen.getByTestId("text").textContent).toBe(AM_TEXT);
    });
  });

  it("ILA-3 a language with no compiled catalog (DB-only) is declared only when its base layer applies", async () => {
    const seen: string[] = [];
    mount();
    await waitFor(() => expect(document.documentElement.lang).toBe("en"));
    const observer = new MutationObserver(() => seen.push(document.documentElement.lang));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    act(() => screen.getByRole("button", { name: "ti" }).click());
    await waitFor(() => expect(document.documentElement.lang).toBe("ti"));
    observer.disconnect();
    // The base layer is what applied: English text, declared as the applied language.
    expect(screen.getByTestId("text").textContent).toBe(EN_TEXT);
    expect(seen).toEqual(["ti"]);
  });

  it("ILA-4 switching back to en declares en with the English messages", async () => {
    mount();
    act(() => screen.getByRole("button", { name: "am" }).click());
    await waitFor(() => expect(loaders.pending.has("am")).toBe(true));
    await act(async () => loaders.pending.get("am")?.resolve({ [KEY]: AM_TEXT }));
    await waitFor(() => expect(document.documentElement.lang).toBe("am"));
    act(() => screen.getByRole("button", { name: "en" }).click());
    await waitFor(() => {
      expect(document.documentElement.lang).toBe("en");
      expect(screen.getByTestId("text").textContent).toBe(EN_TEXT);
    });
  });

  /**
   * INC-1268 (ILA-6) — the provider follows the identity the shell writes and subscribes to no auth event:
   * the account's language read starts only for a settled, signed-in write (loading included), once.
   */
  it("ILA-6 the provider follows the identity the shell writes: nothing is read while the session is unknown, the settled write reads once", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() =>
        Promise.resolve(
          new Response(
            JSON.stringify([
              { code: "en", name_en: "English", name_native: "English", rtl: false, sort: 0 },
            ]),
            { status: 200 },
          ),
        ),
      ),
    );
    let write: ReturnType<typeof useAuthIdentityWriter> | null = null;
    function Shell() {
      write = useAuthIdentityWriter();
      return null;
    }
    render(
      <I18nProvider>
        <Shell />
        <Probe />
      </I18nProvider>,
    );
    await waitFor(() => expect(globalThis.fetch).toHaveBeenCalled());
    // The shell has written nothing, then a user while the session is still loading: no read.
    act(() => write?.({ settled: false, userId: "user-1" }));
    await act(() => new Promise((resolve) => setTimeout(resolve, 30)));
    expect(loaders.accountReads).toEqual([]);
    act(() => write?.({ settled: true, userId: "user-1" }));
    await waitFor(() => expect(loaders.accountReads).toEqual(["read"]));
    // The same identity written again (a token refresh) reads nothing more.
    act(() => write?.({ settled: true, userId: "user-1" }));
    await act(() => new Promise((resolve) => setTimeout(resolve, 30)));
    expect(loaders.accountReads).toEqual(["read"]);
  });
});

describe("tv — the reader with values (L11a)", async () => {
  const { around, offered, readWithValues } = await import("./read-with-values");
  const english: Record<string, string> = {
    "demo.count.one": "{count} place",
    "demo.count.other": "{count} places",
    "demo.plain": "Version {n}",
    "demo.englishOnly": "Only in English: {n}",
    "demo.hint": "Type {key} to remove {n} rows",
  };
  const amharic: Record<string, string> = {
    "demo.count.one": "AM-one {count}",
    "demo.count.other": "AM-other {count}",
    "demo.plain": "AM-version {n}",
  };
  const from = (table: Record<string, string>) => (key: string) =>
    Object.hasOwn(table, key) ? table[key] : undefined;
  const read = (
    key: string,
    values: Record<string, string | number>,
    language: string,
    own = english,
  ) => readWithValues(key, values, language, from(own), from(english));

  it("TVR-1 English picks one or other at 0, 1, 2 and 1000", () => {
    expect(read("demo.count", { count: 0 }, "en")).toBe("0 places");
    expect(read("demo.count", { count: 1 }, "en")).toBe("1 place");
    expect(read("demo.count", { count: 2 }, "en")).toBe("2 places");
    expect(read("demo.count", { count: 1000 }, "en")).toBe("1,000 places");
  });

  it("TVR-2 Amharic puts 0 and 1 in one, 2 in other", () => {
    expect(read("demo.count", { count: 0 }, "am", amharic)).toBe("AM-one 0");
    expect(read("demo.count", { count: 1 }, "am", amharic)).toBe("AM-one 1");
    expect(read("demo.count", { count: 2 }, "am", amharic)).toBe("AM-other 2");
  });

  it("TVR-3 the reader's own other answers when its one is missing", () => {
    const { "demo.count.one": _dropped, ...withoutOne } = amharic;
    expect(read("demo.count", { count: 1 }, "am", withoutOne)).toBe("AM-other 1");
  });

  it("TVR-4 English answers only when the reader's language lacks the key", () => {
    expect(read("demo.englishOnly", { n: 3 }, "am", amharic)).toBe("Only in English: 3");
    expect(read("demo.count", { count: 1 }, "am", {})).toBe("1 place");
    expect(read("demo.plain", { n: 3 }, "am", amharic)).toBe("AM-version 3");
  });

  it("TVR-5 a key with forms and no number count, a missing value or an extra value throws in tests", () => {
    expect(() => read("demo.count", {}, "en")).toThrow(/needs a number count/);
    expect(() => read("demo.count", { count: "2" }, "en")).toThrow(/needs a number count/);
    expect(() => read("demo.plain", {}, "en")).toThrow(/no value for \{n\}/);
    expect(() => read("demo.plain", { n: 1, extra: 2 }, "en")).toThrow(/has no \{extra\}/);
  });

  it("TVR-6 offered values may go unnamed; a placeholder with no value still throws", () => {
    expect(read("demo.plain", offered({ n: 1, extra: 2 }), "en")).toBe("Version 1");
    expect(() => read("demo.plain", offered({ extra: 2 }), "en")).toThrow(/no value for \{n\}/);
    expect(Object.keys(offered({ n: 1 }))).toEqual(["n"]);
  });

  it("TVR-7 around gives the halves of a text with one placeholder, the reader filling a second value", () => {
    const fillEn = (key: string, values: Record<string, string | number>) =>
      read(key, values, "en");
    expect(around(fillEn, "demo.hint" as never, "key", { n: 1200 })).toEqual([
      "Type ",
      " to remove 1,200 rows",
    ]);
  });
});
