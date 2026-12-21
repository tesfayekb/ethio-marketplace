import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import { am as amAll } from "@/i18n/locales/am";
import { en as enAll } from "@/i18n/locales/en";

import { policyName, SELLER_WORDS } from "./seller-words";

/**
 * Stage 2 part C, ruling 1 correction C1 — THE SELLER'S WORDS CENSUS. The policy list's
 * seed (the migration that inserts it, read as a file, never changed) names every code of
 * kind `rule` or `fixable`; each must have `screening.reason.<code>`, `screening.fix.<code>` and
 * (LX1 part 3) its short name `screening.policy.<code>` in the whole English and Amharic catalogues, which both the seller's ad page and the public
 * reasons page read, and no such key may name a code the seed lacks.
 */
const SEED = "supabase/migrations/20261206150243_72338c26-0636-4c94-bbf6-74f2620cefc0.sql";
const PREFIXES = ["screening.reason.", "screening.fix.", "screening.policy."] as const;
const GENERAL = "screening.reason.general";

function seedCodes(sql: string): string[] {
  const start = sql.indexOf("INSERT INTO public.screening_policy");
  if (start < 0) return [];
  const body = sql.slice(start, sql.indexOf(") AS v(", start));
  const codes: string[] = [];
  for (const match of body.matchAll(/\(\s*'([a-z0-9_]+)',\s*'(rule|fixable)'/g)) {
    const code = match[1];
    if (code !== undefined) codes.push(code);
  }
  return codes;
}

function wordsCensus(
  codes: readonly string[],
  files: Readonly<Record<string, Readonly<Record<string, string>>>>,
): { missing: string[]; stale: string[] } {
  const missing: string[] = [];
  const stale: string[] = [];
  const known = new Set(codes);
  for (const [name, file] of Object.entries(files)) {
    for (const code of codes)
      for (const prefix of PREFIXES)
        if (!Object.prototype.hasOwnProperty.call(file, prefix + code))
          missing.push(`${name}: ${prefix}${code}`);
    for (const key of Object.keys(file)) {
      if (key === GENERAL) continue;
      const prefix = PREFIXES.find((entry) => key.startsWith(entry));
      if (prefix !== undefined && !known.has(key.slice(prefix.length)))
        stale.push(`${name}: ${key}`);
    }
  }
  return { missing, stale };
}

const codes = seedCodes(readFileSync(resolve(process.cwd(), SEED), "utf8"));

describe("seller words census", () => {
  it("SSW-1 reads the seed's rule and fixable codes", () => {
    expect(codes.length).toBeGreaterThan(0);
    expect(codes).toContain("weapons");
    expect(codes).toContain("not_an_ad");
    expect(new Set(codes).size).toBe(codes.length);
  });

  it("SSW-2 every seed code has its three keys (reason, fix, name) in English and Amharic, and no key names a code the seed lacks", () => {
    expect(wordsCensus(codes, { en: enAll, am: amAll })).toEqual({ missing: [], stale: [] });
  });

  it("SSW-3 the map names exactly the seed's codes", () => {
    expect(Object.keys(SELLER_WORDS).sort()).toEqual([...codes].sort());
  });

  it("SSW-6 a policy's name is its own key, and a code with no words (a severe code, a later one) has none", () => {
    for (const code of codes) expect(policyName(code)).toBe(`screening.policy.${code}`);
    expect(policyName("child_safety")).toBeNull();
    expect(policyName("toString")).toBeNull();
    const en: Record<string, string> = { ...enAll };
    delete en["screening.policy.weapons"];
    expect(wordsCensus(codes, { en }).missing).toEqual(["en: screening.policy.weapons"]);
  });

  it("SSW-4 a planted missing key fails", () => {
    const en: Record<string, string> = { ...enAll };
    delete en["screening.fix.weapons"];
    expect(wordsCensus(codes, { en }).missing).toEqual(["en: screening.fix.weapons"]);
  });

  it("SSW-5 a planted stale key fails", () => {
    const am: Record<string, string> = { ...amAll, "screening.reason.not_a_code": "x" };
    expect(wordsCensus(codes, { am }).stale).toEqual(["am: screening.reason.not_a_code"]);
  });
});
