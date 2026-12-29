import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";

import {
  AGAIN_LEFT_WHYS,
  CONSOLE_CHECK_CODES,
  CONSOLE_LEFT_WHYS,
  CONSOLE_REVIEW_CODES,
  CONSOLE_PRESS_OUTCOMES,
  OUTSIDE,
  UNRECORDED,
  checkReasonOf,
  leftWhyOf,
  pressOutcomeOf,
  reviewReasonOf,
} from "./translation-codes";
import {
  checkReasonKey,
  leftWhyKey,
  pressOutcomeKey,
  reviewReasonKey,
} from "./translation-codes-words";

/** The members of a server module's `export const <name> = [ … ] as const;`, read as text. */
function serverList(path: string, name: string): string[] {
  const text = readFileSync(path, "utf8");
  const body = new RegExp(`export const ${name} = \\[([^\\]]*)\\] as const;`).exec(text)?.[1];
  if (body === undefined) throw new Error(`${path} declares no ${name}`);
  return [...body.matchAll(/"([^"]+)"/g)].map((match) => match[1] ?? "");
}

describe("the console's closed lists (lane LTR-2, DEC-580)", () => {
  it("TCD-1 the checks' codes equal the server's TRANSLATION_CHECK_CODES, in its order", () => {
    const server = serverList("src/server/translation-checks.ts", "TRANSLATION_CHECK_CODES");
    expect(server.length).toBeGreaterThan(0);
    expect([...CONSOLE_CHECK_CODES]).toEqual(server);
  });

  it("TCD-2 the review words equal the server's TRANSLATION_REVIEW_CODES, in its order", () => {
    const server = serverList("src/server/ai/tasks.ts", "TRANSLATION_REVIEW_CODES");
    expect(server.length).toBeGreaterThan(0);
    expect([...CONSOLE_REVIEW_CODES]).toEqual(server);
  });

  it("TCD-3 a code or word outside the lists reads as the one fixed line, and every entry has words", () => {
    expect(checkReasonOf("madeUp")).toBe(OUTSIDE);
    expect(reviewReasonOf("madeUp")).toBe(OUTSIDE);
    expect(checkReasonOf("markup")).toBe("markup");
    expect(reviewReasonOf("tone")).toBe("tone");
    for (const code of [...CONSOLE_CHECK_CODES, OUTSIDE])
      expect(ownValue(en, checkReasonKey(code)), code).toBeTruthy();
    for (const code of [...CONSOLE_REVIEW_CODES, OUTSIDE])
      expect(ownValue(en, reviewReasonKey(code)), code).toBeTruthy();
  });

  it("TCD-6 why a translate again press left a text equals the route's TRANSLATE_LEFT_WHYS, in its order; another word reads as the fixed line, and every entry has words", () => {
    const route = serverList("src/lib/schemas/translate.ts", "TRANSLATE_LEFT_WHYS");
    expect(route.length).toBeGreaterThan(0);
    expect([...CONSOLE_LEFT_WHYS]).toEqual(route);
    expect(leftWhyOf("madeUp")).toBe(OUTSIDE);
    expect(leftWhyOf("kept")).toBe("kept");
    for (const why of AGAIN_LEFT_WHYS) expect(ownValue(en, leftWhyKey(why)), why).toBeTruthy();
  });

  it("TCD-4 the console's modules read nothing of the server, and the lists carry no words", () => {
    for (const file of ["translation-codes.ts", "translation-codes-words.ts"]) {
      const text = readFileSync(`src/features/admin/translations/${file}`, "utf8");
      expect(text, file).not.toMatch(/from\s+["']@\/server|from\s+["'][./]*server\//);
    }
    const lists = readFileSync("src/features/admin/translations/translation-codes.ts", "utf8");
    expect(lists).not.toMatch(/admin\.translations\./);
  });

  it("TCD-5 the press's outcomes equal the server's VERDICT_OUTCOMES with unrecorded added; one outside reads as unrecorded", () => {
    const server = serverList("src/server/translation-verdict.ts", "VERDICT_OUTCOMES");
    expect(server.length).toBeGreaterThan(0);
    expect([...CONSOLE_PRESS_OUTCOMES]).toEqual([...server, UNRECORDED]);
    expect(pressOutcomeOf("approvedish")).toBe(UNRECORDED);
    expect(pressOutcomeOf("held")).toBe("held");
    for (const outcome of CONSOLE_PRESS_OUTCOMES)
      expect(ownValue(en, pressOutcomeKey(outcome)), outcome).toBeTruthy();
  });
});
