import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import { amMember } from "@/i18n/locales/am-member";
import { enMember } from "@/i18n/locales/en-member";

import { SELLER_WORDS } from "./seller-words";

/**
 * Stage 2 part C, ruling 1 correction C1 — THE SELLER'S WORDS CENSUS. The policy list's
 * seed (the migration that inserts it, read as a file, never changed) names every code of
 * kind `rule` or `fixable`; each must have `screening.reason.<code>` and `screening.fix.<code>`
 * in the layer's English and Amharic files the strings-layer census names (member, while only the seller's ad page shows them; base once the public page does), and no such key may name a code the seed lacks.
 */
const SEED = "supabase/migrations/20261206150243_72338c26-0636-4c94-bbf6-74f2620cefc0.sql";
const PREFIXES = ["screening.reason.", "screening.fix."] as const;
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

  it("SSW-2 every seed code has its two keys in English and Amharic, and no key names a code the seed lacks", () => {
    expect(wordsCensus(codes, { en: enMember, am: amMember })).toEqual({ missing: [], stale: [] });
  });

  it("SSW-3 the map names exactly the seed's codes", () => {
    expect(Object.keys(SELLER_WORDS).sort()).toEqual([...codes].sort());
  });

  it("SSW-4 a planted missing key fails", () => {
    const en: Record<string, string> = { ...enMember };
    delete en["screening.fix.weapons"];
    expect(wordsCensus(codes, { en }).missing).toEqual(["en: screening.fix.weapons"]);
  });

  it("SSW-5 a planted stale key fails", () => {
    const am: Record<string, string> = { ...amMember, "screening.reason.not_a_code": "x" };
    expect(wordsCensus(codes, { am }).stale).toEqual(["am: screening.reason.not_a_code"]);
  });
});
