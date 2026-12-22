import { describe, expect, it } from "vitest";

import { am } from "@/i18n/locales/am";
import { en } from "@/i18n/locales/en";
import { EMPTY_ENTITY_BUNDLE, type EntityBundle } from "@/i18n/entity";
import { STARTER_KEYS } from "@/lib/schemas/messages";

import { ANSWER_WORD, composeAnswer, type AnswerFacts } from "./auto-answer";

/**
 * cursor-stage3-x1b (contract 3, INC-1698) — the starter's answer as words,
 * AUA-1 to AUA-4. The words are the app's own compiled ones, never typed here.
 */

const CITY = { id: "00000000-0000-4000-8000-000000000001", nameEn: "Addis Ababa", nameAm: null };
const AREA = { id: "00000000-0000-4000-8000-000000000002", nameEn: "Bole", nameAm: null };

const facts = (over: Partial<AnswerFacts> = {}): AnswerFacts => ({
  status: "active",
  soldWord: null,
  reserved: false,
  negotiable: true,
  city: CITY,
  area: AREA,
  ...over,
});

const say = (
  starter: (typeof STARTER_KEYS)[number],
  over: Partial<AnswerFacts> = {},
  words: Record<string, string> = en,
  entities: EntityBundle = EMPTY_ENTITY_BUNDLE,
) => composeAnswer(starter, facts(over), words, entities);

describe("the starter's answer (contract 3)", () => {
  it("AUA-1 still_available answers from the ad's live status and its reserved mark", () => {
    expect(say("still_available")).toBe(en["post.review.yes"]);
    expect(say("still_available", { status: "reduced" })).toBe(en["post.review.yes"]);
    expect(say("still_available", { reserved: true })).toBe(en["feed.reserved"]);
    for (const soldWord of ["sold", "rented", "filled"] as const) {
      expect(say("still_available", { status: "sold", soldWord })).toBe(
        en[`feed.ribbon.${soldWord}`],
      );
    }
    expect(say("still_available", { status: "sold" })).toBe(en["feed.ribbon.sold"]);
    expect(say("still_available", { status: "paused" })).toBe(en["feed.ribbon.closed"]);
    expect(say("still_available", {}, am)).toBe(am["post.review.yes"]);
  });

  it("AUA-2 is_negotiable answers from the ad's negotiable switch", () => {
    expect(say("is_negotiable")).toBe(en["post.review.yes"]);
    expect(say("is_negotiable", { negotiable: false })).toBe(en["post.review.no"]);
    expect(say("is_negotiable", { negotiable: false }, am)).toBe(am["post.review.no"]);
  });

  it("AUA-3 where_is_it names the area and the city, translated, and nothing when there is no place", () => {
    expect(say("where_is_it")).toBe("Bole, Addis Ababa");
    expect(say("where_is_it", { area: null })).toBe("Addis Ababa");
    const bundle: EntityBundle = {
      lang: "am",
      map: { location: { [CITY.id]: { name: "city-in-the-language" } } },
    };
    expect(say("where_is_it", {}, am, bundle)).toBe("Bole, city-in-the-language");
    expect(say("where_is_it", { city: null, area: null })).toBeNull();
  });

  it("AUA-4 the pin is never in an answer, and every word comes from a key the reader keeps", () => {
    const pinned = {
      ...facts(),
      pin: { lat: 9.0101, lng: 38.7613 },
      street_address: "Bole Road 12",
      directions: "behind the blue gate",
    };
    for (const starter of STARTER_KEYS) {
      const text = composeAnswer(starter, pinned, en, EMPTY_ENTITY_BUNDLE);
      expect(text, starter).not.toBeNull();
      expect(text, starter).not.toMatch(/9\.01|38\.76|Road|gate/);
    }
    // only the kept keys are needed: the reader's filtered words answer every starter
    const kept = Object.fromEntries(Object.entries(en).filter(([key]) => ANSWER_WORD.test(key)));
    expect(Object.keys(kept).sort()).toEqual([
      "feed.reserved",
      "feed.ribbon.closed",
      "feed.ribbon.filled",
      "feed.ribbon.rented",
      "feed.ribbon.sold",
      "post.review.no",
      "post.review.yes",
    ]);
    expect(say("still_available", {}, kept)).toBe(en["post.review.yes"]);
    expect(say("still_available", {}, {})).toBeNull();
  });
});
