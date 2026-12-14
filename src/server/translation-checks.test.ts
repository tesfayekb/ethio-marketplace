import { describe, expect, it } from "vitest";
import {
  AD_CHECK_CODES,
  HANDLE_RE,
  ROUTE_CHECK_CODES,
  SITE_CHECK_CODES,
  TRANSLATION_CHECK_CODES,
  checkAdText,
  checkSiteText,
  standsIn,
  type AdTextInput,
  type SiteTextInput,
  type TranslationCheckCode,
} from "./translation-checks";

/**
 * The patterns the module runs over a person's text, and the bound that keeps each linear (TXC-14 feeds
 * every one a 5000-character text built to defeat it):
 *  - MARKER_RE `⟦\d+⟧`, WORD_RE `[\p{L}\p{Nd}]+`, TOKEN_RE `\{[^{}]*\}`: one pass, nothing to give back;
 *  - NUMBER_RE: every character is consumed once, the mark and the next digit cannot split two ways;
 *  - PHONE_RE: each repetition takes at least one digit and at most three marks, a failing group holds
 *    at most six digits;
 *  - TAG_RE, ENTITY_RE: one character after `<`; a name of at most 32 characters or a number of 8;
 *  - WEB_RE: at most 2048 characters after the scheme; EMAIL_RE: at most 64 before and 255 after the `@`;
 *    HANDLE_RE: a name of at most 32 characters; MARKUP_LINK_RE: text at most 200, address at most 2048;
 *  - digit values: at most 60 steps back from a digit; whole-word search: one `indexOf` pass per entry.
 */

/** A neutral run of Ethiopic letters (the first three syllables of the alphabet): script tests only. */
const ETHIOPIC = "\u1200\u1201\u1202";

const site = (over: Partial<SiteTextInput> & Pick<SiteTextInput, "source" | "translation">) => ({
  sourceLang: "en",
  targetLang: "sw",
  terms: [],
  keep: [],
  ...over,
});
const ad = (over: Partial<AdTextInput> & Pick<AdTextInput, "original" | "translation">) => ({
  sourceLang: "en",
  targetLang: "sw",
  keep: [],
  ...over,
});

/** One planted failure for every code of level one: it answers exactly that code. */
const SITE_FAILURES: Record<(typeof SITE_CHECK_CODES)[number], SiteTextInput> = {
  empty: site({ source: "Save", translation: "  " }),
  placeholders: site({ source: "Hello {name}", translation: "Habari" }),
  unchanged: site({ source: "Cancel", translation: "Cancel" }),
  length: site({ source: "Save all of the changes now", translation: "Ok" }),
  markup: site({ source: "Save", translation: "<b>Hifadhi</b>" }),
  link: site({ source: "Open", translation: "Fungua https://example.org/x" }),
  numbers: site({ source: "Page 1000", translation: "Ukurasa 100" }),
  script: site({ source: "Save", translation: "Hifadhi", targetLang: "am" }),
  termMissing: site({
    source: "Post a listing now",
    translation: "Weka kitu sasa",
    terms: [{ source: "listing", target: "tangazo" }],
  }),
  keepChanged: site({
    source: "Visit ethio.com now",
    translation: "Tembelea ethio com sasa",
    keep: ["ethio.com"],
  }),
  edges: site({ source: "Name:", translation: "Jina" }),
};

/** One planted failure for every code of level two. */
const AD_FAILURES: Record<(typeof AD_CHECK_CODES)[number], AdTextInput> = {
  empty: ad({ original: "Sofa", translation: " " }),
  numbers: ad({
    original: "Call 0911223344 about the sofa",
    translation: "Piga 0911223355 kuhusu sofa",
  }),
  added: ad({ original: "Sofa for sale", translation: "Sofa inauzwa @seller" }),
  keepChanged: ad({
    original: "A Toyota car for sale",
    translation: "Gari la Tayota linauzwa",
    keep: ["Toyota"],
  }),
  link: ad({ original: "Sofa for sale", translation: "Sofa inauzwa www.example.org" }),
  markup: ad({ original: "Sofa for sale", translation: "Sofa <b>inauzwa</b> hapa" }),
  length: ad({ original: "A very comfortable sofa for sale", translation: "Sofa" }),
  script: ad({ original: "Sofa for sale", translation: "Sofa inauzwa", targetLang: "am" }),
};

const CLEAN_SITE: SiteTextInput = site({
  source: "{name} has 1,000 items in the listing:",
  translation: "{name} ana vitu 1.000 katika tangazo:",
  terms: [{ source: "listing", target: "tangazo" }],
  keep: ["ethio.com"],
});
const CLEAN_AD: AdTextInput = ad({
  original: "Toyota Corolla A12 for sale, call +251 911 223 344, price 1,500",
  translation: "Toyota Corolla A12 inauzwa, piga +251 911 223 344, bei 1.500",
  keep: ["Toyota"],
});

describe("the translation checks", () => {
  it("TXC-1 every code of level one answers exactly itself for its planted failure, and a clean text answers none", () => {
    for (const code of SITE_CHECK_CODES) {
      expect({ code, answer: checkSiteText(SITE_FAILURES[code]) }).toEqual({
        code,
        answer: [code],
      });
    }
    expect(checkSiteText(CLEAN_SITE)).toEqual([]);
  });

  it("TXC-2 every code of level two answers exactly itself for its planted failure, and a clean ad answers none", () => {
    for (const code of AD_CHECK_CODES) {
      expect({ code, answer: checkAdText(AD_FAILURES[code]) }).toEqual({ code, answer: [code] });
    }
    expect(checkAdText(CLEAN_AD)).toEqual([]);
  });

  it("TXC-3 the exported list is the codes planted here and the route's two, each in the database's form, and the levels' orders are the spec's", () => {
    const planted = new Set<string>([
      ...Object.keys(SITE_FAILURES),
      ...Object.keys(AD_FAILURES),
      ...ROUTE_CHECK_CODES,
    ]);
    expect([...TRANSLATION_CHECK_CODES].sort()).toEqual([...planted].sort());
    expect(new Set(TRANSLATION_CHECK_CODES).size).toBe(TRANSLATION_CHECK_CODES.length);
    for (const code of TRANSLATION_CHECK_CODES) expect(code).toMatch(/^[a-z][A-Za-z0-9]{0,39}$/);
    for (const code of [...SITE_CHECK_CODES, ...AD_CHECK_CODES]) {
      expect(TRANSLATION_CHECK_CODES).toContain(code);
    }
    expect([...SITE_CHECK_CODES]).toEqual([
      "empty",
      "placeholders",
      "unchanged",
      "length",
      "markup",
      "link",
      "numbers",
      "script",
      "termMissing",
      "keepChanged",
      "edges",
    ]);
    expect([...AD_CHECK_CODES]).toEqual([
      "empty",
      "numbers",
      "added",
      "keepChanged",
      "link",
      "markup",
      "length",
      "script",
    ]);
    expect([...ROUTE_CHECK_CODES]).toEqual(["reviewUnavailable", "tooLong"]);
  });

  it("TXC-4 a language the runtime cannot read has no script and throws nothing", () => {
    const bad = site({ source: "Save", translation: "Hifadhi", targetLang: "zxx-m" });
    expect(checkSiteText(bad)).toEqual([]);
    expect(checkSiteText({ ...bad, sourceLang: "zxx-m", targetLang: "am" })).toEqual([]);
    expect(checkSiteText({ ...bad, targetLang: "" })).toEqual([]);
    expect(checkAdText(ad({ original: "Sofa", translation: "Sofa", targetLang: "zxx-m" }))).toEqual(
      [],
    );
  });

  it("TXC-5 Amharic for an English text passes the script check and English returned for it fails", () => {
    const am = (translation: string, source = "Save") =>
      checkSiteText(site({ source, translation, targetLang: "am" }));
    expect(am(ETHIOPIC)).toEqual([]);
    expect(am(`${ETHIOPIC} Save`)).toEqual([]);
    expect(am("Hifadhi")).toEqual(["script"]);
    // Ethiopic punctuation alone is no letter of the script.
    expect(am("\u1361\u1361")).toEqual(["script"]);
    // An English text whose only letters stand in a keep entry owes the target no letter.
    expect(
      checkSiteText(
        site({
          source: "ethio.com",
          translation: "ethio.com",
          targetLang: "am",
          keep: ["ethio.com"],
        }),
      ),
    ).toEqual([]);
    // The other way: Amharic source, English target.
    expect(
      checkSiteText(
        site({ source: ETHIOPIC, translation: "Save", sourceLang: "am", targetLang: "en" }),
      ),
    ).toEqual([]);
    expect(
      checkSiteText(
        site({ source: ETHIOPIC, translation: ETHIOPIC, sourceLang: "am", targetLang: "en" }),
      ),
    ).toEqual(["unchanged", "script"]);
  });

  it("TXC-6 numbers are compared by their digits alone, in any script, each as often as the other text", () => {
    const numbers = (source: string, translation: string) =>
      checkSiteText(site({ source, translation })).filter((code) => code === "numbers");
    expect(numbers("Total 1,000", "Jumla 1.000")).toEqual([]);
    expect(numbers("Total 1,000", "Jumla \u0661\u0660\u0660\u0660")).toEqual([]);
    expect(numbers("Total 1,000", "Jumla \u0967\u0966\u0966\u0966")).toEqual([]);
    expect(numbers("Total 1,000", "Jumla \u0e51\u0e50\u0e50\u0e50")).toEqual([]);
    expect(numbers("Total 1,000", "Jumla \u06f1\u06f0\u06f0\u06f0")).toEqual([]);
    expect(numbers("Total 1,000", "Jumla \uff11\uff10\uff10\uff10")).toEqual([]);
    expect(numbers("Total 1,000", "Jumla 100")).toEqual(["numbers"]);
    expect(numbers("Total 1,000", "Jumla 1.000 na 1.000")).toEqual(["numbers"]);
    expect(numbers("Pages 3 of 12", "Kurasa 12 ya 3")).toEqual([]);
    expect(numbers("Pages 3 of 12", "Kurasa 3")).toEqual(["numbers"]);
    // A placeholder or a marker holds no number.
    expect(numbers("Item {count1}", "Kipengee {count1}")).toEqual([]);
    expect(numbers("Item ⟦0⟧", "Kipengee 5")).toEqual(["numbers"]);
  });

  it("TXC-7 placeholders must match each as often as in the English text, and no marker may be left", () => {
    const placeholders = (source: string, translation: string) =>
      checkSiteText(site({ source, translation })).filter((code) => code === "placeholders");
    expect(placeholders("{a} and {b}", "{b} na {a}")).toEqual([]);
    expect(placeholders("{a} and {a}", "{a} na")).toEqual(["placeholders"]);
    expect(placeholders("{a}", "{a} {a}")).toEqual(["placeholders"]);
    expect(placeholders("{a}", "{b}")).toEqual(["placeholders"]);
    expect(placeholders("Hello", "Habari ⟦0⟧")).toEqual(["placeholders"]);
  });

  it("TXC-8 an empty translation answers empty alone at both levels", () => {
    expect(
      checkSiteText(site({ source: "Hello {name} 5", translation: "", targetLang: "am" })),
    ).toEqual(["empty"]);
    expect(
      checkAdText(ad({ original: "Call 0911223344", translation: "\n\t", targetLang: "am" })),
    ).toEqual(["empty"]);
  });

  it("TXC-9 a term or a keep entry counts only as a whole word, a term by case folding and a keep entry as written", () => {
    const run = (over: Partial<SiteTextInput> & Pick<SiteTextInput, "source" | "translation">) =>
      checkSiteText(site(over));
    const terms = [{ source: "listing", target: "tangazo" }];
    expect(run({ source: "Listings", translation: "Mengine", terms })).toEqual([]);
    expect(run({ source: "My LISTING", translation: "Tangazo langu", terms })).toEqual([]);
    expect(run({ source: "My LISTING", translation: "Langu", terms })).toEqual(["termMissing"]);
    expect(run({ source: "My listing.", translation: "Langu", terms })).toEqual(["termMissing"]);
    expect(
      run({
        source: "My listing",
        translation: "Langu",
        terms: [{ source: "listing", target: "" }],
      }),
    ).toEqual([]);
    const keep = ["Telebirr"];
    expect(run({ source: "Pay by Telebirrs", translation: "Lipa", keep })).toEqual([]);
    expect(run({ source: "Pay by Telebirr", translation: "Lipa kwa Telebirr", keep })).toEqual([]);
    expect(run({ source: "Pay by Telebirr", translation: "Lipa kwa telebirr", keep })).toEqual([
      "keepChanged",
    ]);
    expect(run({ source: "Pay by TELEBIRR", translation: "Lipa kwa TELEBIRR", keep })).toEqual([]);
    expect(run({ source: "Pay by TELEBIRR", translation: "Lipa kwa Telebirr", keep })).toEqual([
      "keepChanged",
    ]);
    expect(run({ source: "Pay by Telebirr", translation: "Lipa", keep: [""] })).toEqual([]);
  });

  it("TXC-10 a closing colon or ellipsis is kept in its own kind", () => {
    const edges = (source: string, translation: string) =>
      checkSiteText(site({ source, translation })).filter((code) => code === "edges");
    expect(edges("Name:", "Jina:")).toEqual([]);
    expect(edges("Name:", "Jina\u1361")).toEqual([]);
    expect(edges("Name:", "Jina\u1366")).toEqual([]);
    expect(edges("Name:", "Jina...")).toEqual(["edges"]);
    expect(edges("Loading…", "Inapakia...")).toEqual([]);
    expect(edges("Loading...", "Inapakia…")).toEqual([]);
    expect(edges("Loading…", "Inapakia:")).toEqual(["edges"]);
    expect(edges("Loading…  ", "Inapakia  ")).toEqual(["edges"]);
    expect(edges("Name", "Jina:")).toEqual([]);
  });

  it("TXC-11 length: a short English text owes at most 60 characters, a long one a quarter to three times plus 20", () => {
    const length = (source: string, translation: string) =>
      checkSiteText(site({ source, translation })).filter((code) => code === "length");
    expect(length("Save", "x".repeat(60))).toEqual([]);
    expect(length("Save", "x".repeat(61))).toEqual(["length"]);
    expect(length("Save changes", "x".repeat(2))).toEqual(["length"]);
    expect(length("Save changes", "x".repeat(3))).toEqual([]);
    expect(length("Save changes", "x".repeat(56))).toEqual([]);
    expect(length("Save changes", "x".repeat(57))).toEqual(["length"]);
    // Placeholders count for nothing on either side.
    expect(
      length("Save {a_very_long_placeholder_name}", "Hifadhi {a_very_long_placeholder_name}"),
    ).toEqual([]);
  });

  it("TXC-12 markup and links count only what the English text does not hold", () => {
    const only = (code: TranslationCheckCode, source: string, translation: string) =>
      checkSiteText(site({ source, translation })).filter((found) => found === code);
    expect(only("markup", "Use <b>bold</b>", "Tumia <b>nzito</b>")).toEqual([]);
    expect(only("markup", "Terms & conditions", "Masharti &amp; hali")).toEqual(["markup"]);
    expect(only("markup", "Terms", "Masharti &#169;")).toEqual(["markup"]);
    expect(only("markup", "a < b", "a < b")).toEqual([]);
    expect(only("link", "See www.ethio.com", "Tazama www.ethio.com")).toEqual([]);
    expect(only("link", "See us", "Tazama www.ethio.com")).toEqual(["link"]);
    expect(only("link", "See us", "Tazama me@example.org")).toEqual(["link"]);
    expect(only("link", "Write to me@example.org", "Andika me@example.org")).toEqual([]);
  });

  it("TXC-13 level two reads phone-like strings, model codes, handles, addresses and markup links", () => {
    const only = (code: TranslationCheckCode, original: string, translation: string) =>
      checkAdText(ad({ original, translation })).filter((found) => found === code);
    // A phone string is compared by its digits, whatever the marks between them.
    expect(only("numbers", "Call 0911 22 33 44", "Piga 0911-223-344")).toEqual([]);
    expect(only("numbers", "Call 0911 22 33 44", "Piga 0911-223-355")).toEqual(["numbers"]);
    // A model code is compared by its letters and digits, case folded.
    expect(only("numbers", "Model X200", "Mfano x200")).toEqual([]);
    expect(only("numbers", "Model X200", "Mfano X300")).toEqual(["numbers"]);
    expect(only("numbers", "Model X200", "Mfano")).toEqual(["numbers"]);
    expect(only("numbers", "Sofa", "Sofa 12")).toEqual(["numbers"]);
    // A handle or an address the original does not hold is added; one it holds is not.
    expect(only("added", "Ask @abebe", "Uliza @abebe")).toEqual([]);
    expect(only("added", "Ask me", "Uliza abebe@example.org")).toEqual(["added"]);
    expect(only("added", "Ask me", "Uliza @abebe")).toEqual(["added"]);
    // A web address the original does not hold, and any markup link, is a link.
    expect(only("link", "See www.ethio.com", "Tazama www.ethio.com")).toEqual([]);
    expect(only("link", "See", "Tazama [hapa](x)")).toEqual(["link"]);
    expect(only("link", "See", 'Tazama <a href="x">hapa</a>')).toEqual(["link"]);
    // Level two has no term list, no unchanged and no edges.
    expect(checkAdText(ad({ original: "Cancel:", translation: "Cancel" }))).toEqual([]);
  });

  it("TXC-15 an entry stands in a text only as a whole word, case folded", () => {
    expect(standsIn("Post a listing", "listing")).toBe(true);
    expect(standsIn("Post a LISTING.", "listing")).toBe(true);
    expect(standsIn("Post listings", "listing")).toBe(false);
    expect(standsIn("Post a listing", "")).toBe(false);
    expect(standsIn("", "listing")).toBe(false);
  });

  it("TXC-16 a handle is an at sign, a letter or an underscore, then letters, digits, underscores or dots, two to thirty-two characters after the at sign (INC-1617)", () => {
    const found = (text: string) => text.match(HANDLE_RE) ?? [];
    expect(found("ask @fake_handle now")).toEqual(["@fake_handle"]);
    expect(found("@_fake")).toEqual(["@_fake"]);
    expect(found("@ab")).toEqual(["@ab"]);
    expect(found("@ab1.c_d")).toEqual(["@ab1.c_d"]);
    // a dotted name is one handle
    expect(found("@addis.dress.house")).toEqual(["@addis.dress.house"]);
    expect(found("@\u1200\u1201\u1202")).toEqual(["@\u1200\u1201\u1202"]);
    // two handles stay two
    expect(found("@one and @two")).toEqual(["@one", "@two"]);
    // a number after the at sign, a name of one character and a name that opens with a dot are none
    for (const text of ["@5000", "price @5000", "@1abc", "@a", "@.ab", "@ ab", "@", "a @ b"]) {
      expect(found(text), text).toEqual([]);
    }
    // thirty-two characters after the at sign at most: a longer name is read in pieces of thirty-two
    expect(found(`@${"a".repeat(32)}`)).toEqual([`@${"a".repeat(32)}`]);
    expect(found(`@${"a".repeat(40)}`)).toEqual([`@${"a".repeat(32)}`]);
    // level two reads the same pattern: an added handle is added, a number after an at sign is not
    const only = (original: string, translation: string) =>
      checkAdText(ad({ original, translation })).filter((code) => code === "added");
    expect(only("Ask me", "Uliza @addis.dress.house")).toEqual(["added"]);
    expect(only("Ask @addis.dress.house", "Uliza @addis.dress.house")).toEqual([]);
    expect(only("Ask me", "Uliza @5000")).toEqual([]);
  });

  it("TXC-14 a check never throws and never runs long: empty texts, lone surrogates and 5000-character texts built against each pattern", () => {
    const hostile = [
      "",
      " ",
      "\ud800",
      "\udc00a\ud800",
      "a\ud83d",
      "1 ".repeat(2500),
      "1".repeat(5000),
      "1.".repeat(2500),
      "a1".repeat(2500),
      "a@".repeat(2500),
      "a".repeat(4990) + "@b.c",
      "<".repeat(5000),
      "&".repeat(5000),
      "&a".repeat(2500),
      "https://" + "a".repeat(5000),
      "www.".repeat(1250),
      "[".repeat(5000),
      "[a](".repeat(1250),
      "{".repeat(5000),
      "{a}".repeat(1666),
      "⟦".repeat(5000),
      "⟦1⟧".repeat(1666),
      "+(1 ".repeat(1666),
      "@".repeat(5000),
      "@a".repeat(2500),
      "@a.".repeat(1666),
      `@${"a".repeat(5000)}`,
      "x".repeat(5000),
      ETHIOPIC.repeat(1666),
    ];
    const started = performance.now();
    for (const text of hostile) {
      for (const other of ["", "Save", text]) {
        const input = site({
          source: other,
          translation: text,
          targetLang: "am",
          terms: [{ source: "save", target: "x" }],
          keep: ["Save", "{", "ethio.com"],
        });
        expect(Array.isArray(checkSiteText(input))).toBe(true);
        expect(Array.isArray(checkSiteText({ ...input, source: text, translation: other }))).toBe(
          true,
        );
        expect(
          Array.isArray(
            checkAdText(
              ad({ original: other, translation: text, targetLang: "am", keep: ["Save"] }),
            ),
          ),
        ).toBe(true);
      }
    }
    expect(performance.now() - started).toBeLessThan(5000);
  });
});
