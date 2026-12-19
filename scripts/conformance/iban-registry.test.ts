import { describe, expect, it } from "vitest";

import { IBAN_LENGTHS } from "../../src/server/messages/rules";

/**
 * Stage 3 b2 (contract 8, INC-1671) — THE IBAN TABLE FOLLOWS THE REGISTRY (IBR-1, IBR-2). The send
 * rules (src/server/messages/rules.ts) refuse a bank account written in a message by its country's
 * IBAN length and check digits; a country the table lacks is an account the rule cannot see (INC-1671:
 * Honduras was missing). This census holds a pinned copy of SWIFT's IBAN Registry, release 103
 * (September 2026), its country codes and total lengths, as its OWN constant, and fails when the rules
 * module's table differs from it in a country or a length. The copy is typed from the registry's list
 * and never read from the module it judges.
 *
 * To follow a new release: write its list below, with the release named, and the module's table in the
 * same commit.
 */

/** SWIFT IBAN Registry, release 103 (September 2026): 89 countries, each IBAN's total length. */
const REGISTRY_RELEASE_103: Readonly<Record<string, number>> = {
  AD: 24,
  AE: 23,
  AL: 28,
  AT: 20,
  AZ: 28,
  BA: 20,
  BE: 16,
  BG: 22,
  BH: 22,
  BI: 27,
  BR: 29,
  BY: 28,
  CH: 21,
  CR: 22,
  CY: 28,
  CZ: 24,
  DE: 22,
  DJ: 27,
  DK: 18,
  DO: 28,
  EE: 20,
  EG: 29,
  ES: 24,
  FI: 18,
  FK: 18,
  FO: 18,
  FR: 27,
  GB: 22,
  GE: 22,
  GI: 23,
  GL: 18,
  GR: 27,
  GT: 28,
  HN: 28,
  HR: 21,
  HU: 28,
  IE: 22,
  IL: 23,
  IQ: 23,
  IS: 26,
  IT: 27,
  JO: 30,
  KW: 30,
  KZ: 20,
  LB: 28,
  LC: 32,
  LI: 21,
  LT: 20,
  LU: 20,
  LV: 21,
  LY: 25,
  MC: 27,
  MD: 24,
  ME: 22,
  MK: 19,
  MN: 20,
  MR: 27,
  MT: 31,
  MU: 30,
  NI: 28,
  NL: 18,
  NO: 15,
  OM: 23,
  PK: 24,
  PL: 28,
  PS: 29,
  PT: 25,
  QA: 29,
  RO: 24,
  RS: 22,
  RU: 33,
  SA: 24,
  SC: 31,
  SD: 18,
  SE: 24,
  SI: 19,
  SK: 24,
  SM: 27,
  SO: 23,
  ST: 25,
  SV: 28,
  TL: 23,
  TN: 24,
  TR: 26,
  UA: 29,
  VA: 22,
  VG: 24,
  XK: 20,
  YE: 30,
};

/** What a table and the registry disagree on, each named; empty when they agree. */
export function ibanFindings(
  table: Readonly<Record<string, number>>,
  registry: Readonly<Record<string, number>>,
): string[] {
  const found: string[] = [];
  for (const [country, length] of Object.entries(registry)) {
    const held = Object.hasOwn(table, country) ? table[country] : undefined;
    if (held === undefined)
      found.push(`${country}: the registry lists ${length}, the table has none`);
    else if (held !== length)
      found.push(`${country}: the registry says ${length}, the table says ${held}`);
  }
  for (const country of Object.keys(table)) {
    if (!Object.hasOwn(registry, country))
      found.push(`${country}: in the table, not in the registry`);
  }
  return found.sort();
}

describe("the IBAN table follows the registry (INC-1671)", () => {
  it("IBR-1 the rules module's table holds every country of the registry's release 103, each with its length, and no other", () => {
    expect(Object.keys(REGISTRY_RELEASE_103)).toHaveLength(89);
    const findings = ibanFindings(IBAN_LENGTHS, REGISTRY_RELEASE_103);
    expect(findings, findings.join("\n")).toEqual([]);
  });

  it("IBR-2 planted: a missing country, a wrong length and an extra country are each named, and a table that matches is quiet", () => {
    expect(ibanFindings(REGISTRY_RELEASE_103, REGISTRY_RELEASE_103)).toEqual([]);
    const withoutHonduras = Object.fromEntries(
      Object.entries(REGISTRY_RELEASE_103).filter(([country]) => country !== "HN"),
    );
    expect(ibanFindings(withoutHonduras, REGISTRY_RELEASE_103)).toEqual([
      "HN: the registry lists 28, the table has none",
    ]);
    expect(ibanFindings({ ...REGISTRY_RELEASE_103, NO: 16 }, REGISTRY_RELEASE_103)).toEqual([
      "NO: the registry says 15, the table says 16",
    ]);
    expect(ibanFindings({ ...REGISTRY_RELEASE_103, ZZ: 20 }, REGISTRY_RELEASE_103)).toEqual([
      "ZZ: in the table, not in the registry",
    ]);
  });
});
