/**
 * LWM part 3 (the operator's rule of 23 Dec 2026) — THE SITE'S OWN ENGLISH FITS EVERY MARKET.
 * Over every English layer file of this folder (found by reading it, never a typed list):
 *  (a) no value holds a letter outside the Latin script;
 *  (b) no value names a country (its name at a word's start, so a word built on the name is caught
 *      too), a currency (its ISO code as a whole word, or its name) or a time-zone city.
 * The names are the runtime's own (`Intl`), so this file types no country, capital or currency
 * (Knowledge K4). Two limits, said here: two-letter country codes are NOT matched (as whole words
 * they are English and unit words, "AI" and "GB" among them); and `Intl` holds no list of
 * capitals, so the cities are those the time zones are named after, which misses a capital no
 * zone carries. The same goes for a word built on a name the runtime spells differently.
 * A key that must stay is listed below with its reason; a listed key with no finding, or past its
 * date, fails (ENS-3).
 */
import { describe, expect, it } from "vitest";

type Listed = { key: string; reason: string; until?: string };

/** (a) — a language's own name in its own letters. */
const LISTED_SCRIPT: readonly Listed[] = [
  {
    key: "language.amharic",
    reason: "a language's own name in its own letters; the operator, 22 Dec 2026",
  },
  {
    key: "language.amShort",
    reason: "a language's own name in its own letters; the operator, 22 Dec 2026",
  },
];

/** (b) — a statement that is a product fact, or a dated wait for the market's own data. */
const LISTED_MARKET: readonly Listed[] = [
  {
    key: "admin.attributes.preset.plateEt",
    reason:
      "a preset that is one country's plate format; DEC-094: a product fact is no market statement",
  },
  {
    key: "admin.users.legal.consent",
    reason:
      "states where the data is kept today; the sentence takes the place from the market's data, lane LWM item S7",
    until: "2027-01-31",
  },
  {
    key: "myLegal.consent",
    reason:
      "states where the data is kept today; the sentence takes the place from the market's data, lane LWM item S7",
    until: "2027-01-31",
  },
];

const modules = import.meta.glob<Record<string, unknown>>(["./en-*.ts", "!./*.test.ts"], {
  eager: true,
});

function layerEntries(): Array<[string, string]> {
  const entries: Array<[string, string]> = [];
  for (const module of Object.values(modules))
    for (const exported of Object.values(module)) {
      if (exported === null || typeof exported !== "object") continue;
      for (const [key, value] of Object.entries(exported))
        if (typeof value === "string") entries.push([key, value]);
    }
  return entries;
}

const NOT_LATIN = /(?!\p{Script=Latin})\p{L}/u;
const WORD_CHARACTER = /[\p{L}\p{N}]/u;
const SLOT = /\{[^}]*\}/g;

/** `word` in `text`, starting a word; `whole` also ends the word there. */
function holds(text: string, word: string, whole: boolean): boolean {
  let at = text.indexOf(word);
  while (at !== -1) {
    const before = text.slice(at - 1 < 0 ? 0 : at - 1, at);
    const after = text.slice(at + word.length, at + word.length + 1);
    const starts = at === 0 || !WORD_CHARACTER.test(before);
    const ends = !whole || after === "" || !WORD_CHARACTER.test(after);
    if (starts && ends) return true;
    at = text.indexOf(word, at + 1);
  }
  return false;
}

type Words = { countries: string[]; codes: string[]; currencies: string[]; cities: string[] };

function runtimeWords(): Words {
  const letters = Array.from({ length: 26 }, (_, index) => String.fromCharCode(65 + index));
  const region = new Intl.DisplayNames(["en"], { type: "region", fallback: "none" });
  const countries: string[] = [];
  for (const first of letters)
    for (const second of letters) {
      const name = region.of(first + second);
      if (typeof name === "string" && name !== "") countries.push(name);
    }
  const intl = Intl as typeof Intl & {
    supportedValuesOf?: (key: "currency" | "timeZone") => string[];
  };
  const list = (key: "currency" | "timeZone") =>
    typeof intl.supportedValuesOf === "function" ? intl.supportedValuesOf(key) : [];
  const codes = list("currency");
  const currency = new Intl.DisplayNames(["en"], { type: "currency", fallback: "none" });
  const currencies: string[] = [];
  for (const code of codes) {
    const name = currency.of(code);
    if (typeof name === "string" && name !== "") currencies.push(name);
  }
  // A zone with no area ("UTC") names no city.
  const cities = new Set<string>();
  for (const zone of list("timeZone")) {
    const parts = zone.split("/");
    const city = parts[parts.length - 1];
    if (parts.length > 1 && city !== undefined) cities.add(city.replaceAll("_", " "));
  }
  return { countries, codes, currencies, cities: [...cities] };
}

/** The first market word a value holds, or null; a `{slot}` is no word. */
function marketWord(value: string, words: Words): string | null {
  const text = value.replace(SLOT, " ");
  return (
    words.countries.find((word) => holds(text, word, false)) ??
    words.codes.find((word) => holds(text, word, true)) ??
    words.currencies.find((word) => holds(text, word, true)) ??
    words.cities.find((word) => holds(text, word, true)) ??
    null
  );
}

function scriptFindings(entries: Array<[string, string]>): Map<string, string> {
  const found = new Map<string, string>();
  for (const [key, value] of entries) {
    const letter = NOT_LATIN.exec(value);
    if (letter !== null) found.set(key, `${key}: a letter outside Latin in "${value}"`);
  }
  return found;
}

function marketFindings(entries: Array<[string, string]>, words: Words): Map<string, string> {
  const found = new Map<string, string>();
  for (const [key, value] of entries) {
    const word = marketWord(value, words);
    if (word !== null) found.set(key, `${key}: [${word}] in "${value}"`);
  }
  return found;
}

function judge(found: Map<string, string>, listed: readonly Listed[], today: string) {
  const keys = new Set(listed.map((line) => line.key));
  return {
    unlisted: [...found].filter(([key]) => !keys.has(key)).map(([, said]) => said),
    stale: listed.filter((line) => !found.has(line.key)).map((line) => line.key),
    expired: listed
      .filter((line) => line.until !== undefined && today > line.until)
      .map((line) => line.key),
  };
}

describe("the English catalogue fits every market (LWM part 3)", () => {
  const entries = layerEntries();
  const words = runtimeWords();
  const today = new Date().toISOString().slice(0, 10);

  it("ENS-1 no value holds a letter outside the Latin script, but a language's own name", () => {
    expect(Object.keys(modules).length).toBeGreaterThan(1);
    expect(entries.length).toBeGreaterThan(1000);
    expect(judge(scriptFindings(entries), LISTED_SCRIPT, today).unlisted).toEqual([]);
  });

  it("ENS-2 no value names a country, a currency or a time-zone city, but a listed key", () => {
    expect(words.countries.length).toBeGreaterThan(200);
    expect(words.codes.length).toBeGreaterThan(100);
    expect(words.currencies.length).toBeGreaterThan(100);
    expect(words.cities.length).toBeGreaterThan(200);
    expect(judge(marketFindings(entries, words), LISTED_MARKET, today).unlisted).toEqual([]);
  });

  it("ENS-3 a listed key with no finding fails, and a listed line past its date fails", () => {
    const script = judge(scriptFindings(entries), LISTED_SCRIPT, today);
    const market = judge(marketFindings(entries, words), LISTED_MARKET, today);
    expect([...script.stale, ...market.stale]).toEqual([]);
    expect([...script.expired, ...market.expired]).toEqual([]);
    for (const line of [...LISTED_SCRIPT, ...LISTED_MARKET]) expect(line.reason).not.toBe("");

    const found = new Map([["kept", "kept: found"]]);
    const lines: Listed[] = [
      { key: "kept", reason: "planted", until: "2027-01-31" },
      { key: "gone", reason: "planted" },
    ];
    expect(judge(found, lines, "2027-01-31")).toEqual({
      unlisted: [],
      stale: ["gone"],
      expired: [],
    });
    expect(judge(found, lines, "2027-02-01").expired).toEqual(["kept"]);
    expect(judge(found, [], today).unlisted).toEqual(["kept: found"]);
  });

  it("ENS-4 planted: another script's letter, a country, a word built on it and a currency code are refused; a slot is no word", () => {
    const country = words.countries.find((name) => /^[A-Z][a-z]+a$/.test(name)) ?? "";
    const code = words.codes[0] ?? "";
    expect(country).not.toBe("");
    expect(code).not.toBe("");
    const planted: Array<[string, string]> = [
      ["planted.letter", `A name ${String.fromCodePoint(0x12a0)} here`],
      ["planted.country", `The market of ${country}.`],
      ["planted.builtOn", `${country}n plate`],
      ["planted.code", `The price, e.g. 10 ${code}.`],
      ["planted.slot", `Ads in {${country}} cost {${code}}.`],
      ["planted.inside", `x${code}x and a${country.toLowerCase()}`],
      ["planted.clean", "Buy and sell near you."],
    ];
    expect([...scriptFindings(planted).keys()]).toEqual(["planted.letter"]);
    expect([...marketFindings(planted, words).keys()]).toEqual([
      "planted.country",
      "planted.builtOn",
      "planted.code",
    ]);
  });
});
