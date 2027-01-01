import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import FIXTURE from "@/server/age/age-quote-fixture.json";
import { statesOwnAge, type AgePhrase } from "@/server/age/age-words";

/**
 * Cursor stage 3 x2 (contract 11; ruling 1 point 5) — THE WORD CHECK, MPA-1 to MPA-6, over the
 * rows the migrations seed (read from their own text, so no phrase is copied here) and the ruling's
 * table.
 */
const MIGRATIONS = join(process.cwd(), "supabase/migrations");
const SEED_FILES = [
  "20261223231000_2fd7a841-c95b-4036-b1ea-7e48c0d63511.sql",
  "20261223231200_6a0c94f2-5d17-4b83-9e2a-c83f51d7b213.sql",
];
const SEEDS = SEED_FILES.map((name) => readFileSync(join(MIGRATIONS, name), "utf8"))
  .flatMap((text) =>
    [...text.matchAll(/INSERT INTO public\.age_phrases \(language, kind, form\)\n[\s\S]*?;/g)].map(
      (match) => match[0],
    ),
  )
  .join("\n");

const form = (text: string) => text.replaceAll("''", "'");
function seeded(role: "base" | "pair"): AgePhrase[] {
  const rows: AgePhrase[] = [
    ...SEEDS.matchAll(/\('(base|pair)', '(age|school)', '((?:[^']|'')*)'\)/g),
  ]
    .filter((match) => match[1] === role)
    .map((match) => ({ kind: match[2] as AgePhrase["kind"], form: form(match[3] ?? "") }));
  // file 13's eight unit phrases: the base language's ages, listed without their role
  if (role === "base")
    for (const block of SEEDS.matchAll(/'age', x\.form\s+FROM \(VALUES (.*?)\) x \(form\)/g))
      for (const value of (block[1] ?? "").matchAll(/\('((?:[^']|'')*)'\)/g))
        rows.push({ kind: "age", form: form(value[1] ?? "") });
  return rows;
}
const BASE = seeded("base");
const PAIR = seeded("pair");
const ALL = [...BASE, ...PAIR];
const ADULT = 18;
const filled = (phrase: AgePhrase, n: number) => phrase.form.replace("{n}", String(n));

describe("MPA — the word check", () => {
  it("MPA-1 finds a first-person age under the adult age and a school grade, from the seeded rows of both languages", () => {
    expect(BASE.length).toBeGreaterThanOrEqual(24);
    expect(PAIR.length).toBeGreaterThanOrEqual(11);
    for (const phrase of ALL) {
      const n = phrase.kind === "school" ? 9 : 15;
      expect(statesOwnAge(filled(phrase, n), ALL, ADULT), phrase.form).toBe(true);
      expect(statesOwnAge(`${filled(phrase, n)}.`, [phrase], ADULT), phrase.form).toBe(true);
    }
    // a prefix joined to the number
    for (const phrase of PAIR.filter((row) => row.form.startsWith("{n}")))
      expect(statesOwnAge(`\u12E8${filled(phrase, 15)}`, PAIR, ADULT), phrase.form).toBe(true);
    for (const words of [
      "I'm 15.",
      "I\u2019m 15.",
      "im 15 yo",
      "i am 15, can i buy it?",
      "I'm 15 years old",
      "I'm in grade 9",
      "I  AM   15!",
      "Hello, I am 15\nThank you",
      "(I am 15)",
      "i am 15 \u{1F642}",
    ])
      expect(statesOwnAge(words, ALL, ADULT), words).toBe(true);
  });

  it("MPA-2 passes a child's age, a size, a price, a year, a time, a distance, a count and an adult's age", () => {
    for (const words of [
      "I'm 10 minutes away",
      "I'm 5.5 km from you",
      "I'm 10-15 min late",
      "I'm 90% sure",
      "I'm 15 years in this trade",
      "I'm 35",
      "my son is 15",
      "ages 12 to 15",
      "grade 9 textbook",
      "I am 15,000 birr short",
      "I am 15 - 20 minutes out",
      "size 12, price 1500, year 2015",
      "Swim 15.",
    ])
      expect(statesOwnAge(words, ALL, ADULT), words).toBe(false);
  });

  it("MPA-3 with no row it finds nothing", () => {
    expect(statesOwnAge("I am 15. I'm in grade 9.", [], ADULT)).toBe(false);
  });

  it("MPA-4 a row added for a language with none is found, so no phrase lives in the code", () => {
    const row: AgePhrase = { kind: "age", form: "qqx {n} qqy" };
    expect(statesOwnAge("qqx 15 qqy", ALL, ADULT)).toBe(false);
    expect(statesOwnAge("qqx 15 qqy", [row], ADULT)).toBe(true);
  });

  it("MPA-5 a school word is found where its row is read and not where it is not", () => {
    const market: AgePhrase = { kind: "school", form: "i am in form {n}" };
    expect(statesOwnAge("I am in form 3", ALL, ADULT)).toBe(false);
    expect(statesOwnAge("I am in form 3", [...ALL, market], ADULT)).toBe(true);
  });

  it("MPA-6 the adult age is the number handed: at 19 a person of 18 is found, at 18 not", () => {
    expect(statesOwnAge("I am 18.", ALL, 19)).toBe(true);
    expect(statesOwnAge("I am 18.", ALL, ADULT)).toBe(false);
  });

  // The database asks the same question of a quote and of the words it was
  // taken from (minor_quote_states, minor_quote_said); its migrations' proofs
  // read this file's rows and expect these answers. A row with `words` is
  // judged over them: a quote cut from a sentence states no more than it does.
  it("SEC3-Q1 the word check answers the quote fixture the database is asked", () => {
    const kinds = { ownAge: "age", ownGrade: "school" } as const;
    expect(FIXTURE.cases.length).toBeGreaterThan(40);
    expect(FIXTURE.cases.filter((row) => "words" in row).length).toBeGreaterThan(4);
    for (const row of FIXTURE.cases) {
      const phrases = FIXTURE.phrases.filter(
        (phrase) => phrase.kind === kinds[row.reason as keyof typeof kinds],
      ) as AgePhrase[];
      const words = "words" in row ? String(row.words) : row.quote;
      expect(words, row.quote).toContain(row.quote);
      expect(statesOwnAge(words, phrases, FIXTURE.min_age), words).toBe(row.holds);
    }
  });
});
