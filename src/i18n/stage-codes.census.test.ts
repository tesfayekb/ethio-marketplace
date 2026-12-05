import { describe, expect, it } from "vitest";

import { amAdmin } from "./locales/am-admin";
import { amBase } from "./locales/am-base";
import { amGuide } from "./locales/am-guide";
import { amMember } from "./locales/am-member";
import { enAdmin } from "./locales/en-admin";
import { enBase } from "./locales/en-base";
import { enGuide } from "./locales/en-guide";
import { enMember } from "./locales/en-member";

/**
 * INC-1499 — NO WORDS A PERSON READS NAME AN INTERNAL BUILD STAGE. Five admin home cards said
 * "arrives in U1" … "U8", and two hints named a decision ("DEC-032", "DEC-021"): codes of the
 * build's own ledger that mean nothing to a staff member. Every value of every locale file,
 * English and Amharic, is read; a code glued to an Amharic word ("በU1") is found too, since only
 * a Latin letter or a digit beside the code makes it part of another word. No allowance list:
 * a hit is rewritten, or, when it is not a build stage, the pattern narrows.
 */
const STAGE_CODE =
  /(?<![A-Za-z0-9-])(?:DEC-\d+|INC-\d+|P-\d+[a-z]?|U\d+[a-z]?|L\d+[a-z]?|D\d{2,}|S\d+)(?![A-Za-z0-9])/;

const CATALOGS: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  "en-base": enBase,
  "en-admin": enAdmin,
  "en-guide": enGuide,
  "en-member": enMember,
  "am-base": amBase,
  "am-admin": amAdmin,
  "am-guide": amGuide,
  "am-member": amMember,
};

/** `<file>:<key>` of every value that names a stage code. */
function stageHits(catalogs: Readonly<Record<string, Readonly<Record<string, string>>>>): string[] {
  return Object.entries(catalogs).flatMap(([file, catalog]) =>
    Object.entries(catalog)
      .filter(([, value]) => STAGE_CODE.test(value))
      .map(([key]) => `${file}:${key}`),
  );
}

describe("SC — no locale value names an internal build stage (INC-1499)", () => {
  it("SCC-1 no value of any locale file, English or Amharic, names a stage code", () => {
    expect(stageHits(CATALOGS)).toEqual([]);
  });

  it("SCC-2 a planted stage code is found, glued to an Amharic word too (the planted bypass)", () => {
    expect(
      stageHits({
        planted: {
          card: "User management arrives in U1.",
          glued: "በU1 ይመጣል",
          decision: "As decided (DEC-032).",
          stage: "Arrives in P-2.",
          clean: "Generates OG images for up to 25 categories; 4G and H264 stay.",
        },
      }),
    ).toEqual(["planted:card", "planted:glued", "planted:decision", "planted:stage"]);
  });
});
