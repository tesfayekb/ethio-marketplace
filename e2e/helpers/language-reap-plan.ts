import { SCRATCH_PREFIXES } from "./scratch";

/**
 * INC-1584 (Stage 2 b9) — HOW A SCRATCH TARGET LANGUAGE IS MADE, AND WHICH ONES THE SETUP REAPS.
 *
 * A scratch target language (`scratchTarget`, e2e/helpers/ad-translation.ts) is a `languages` row
 * with TWO marks: its code is `q` and seven letters (the verdict's `language` takes `^[a-z]{2,8}$`,
 * so no digit), and its English name is the scratch list's `languageName` and the code. The maker
 * and this plan read the one form below, so they cannot drift apart.
 *
 * Pure (imports only the scratch list, INC-1104). A row is stale when it holds BOTH marks and was
 * made before the cutoff; any other row is never returned, whatever its age: a real code that
 * begins with `q`, an eight-letter code under a real name, a scratch-shaped name over a real-shaped
 * code, and a row whose date cannot be read are all kept.
 */
export const SCRATCH_LANGUAGE_CODE = /^q[a-z]{7}$/;

const LETTERS = "abcdefghijklmnopqrstuvwxyz";
const STEM = "q";
const DRAWS = 7;

/** A scratch language's code: `q` and seven letters; `draw` answers a number in [0, 1). */
export function drawScratchLanguageCode(draw: () => number = Math.random): string {
  let code = STEM;
  for (let place = 0; place < DRAWS; place += 1)
    code += LETTERS.charAt(Math.min(LETTERS.length - 1, Math.floor(draw() * LETTERS.length)));
  return code;
}

/**
 * INC-1588 — codes the verdict's `language` shape (`^[a-z]{2,8}$`) must read as none, each made from one
 * scratch code so that no spec writes a language code as a literal: a blank, a space, one letter, two
 * parts joined by an underscore, the code five times over (forty letters), a quote and a comment, and
 * capitals joined by hyphens. `draw` answers a number in [0, 1), as for the code itself.
 */
export function malformedLanguageCodes(draw: () => number = Math.random): string[] {
  const code = drawScratchLanguageCode(draw);
  const head = code.slice(0, 2);
  const middle = code.slice(2, 4);
  return [
    "",
    " ",
    code.slice(0, 1),
    `${head}_${middle.toUpperCase()}`,
    code.repeat(5),
    `${head}'--`,
    `${head}-${middle}-${code.slice(4, 5)}`.toUpperCase(),
  ];
}

/**
 * INC-1588 — a language the guided picker offers that no roster row holds, drawn: of `offered` (the
 * picker's own list, `GET /api/translate`) the entries whose code `held` does not name, one chosen by
 * `draw` (a number in [0, 1), as for the code itself); null when the roster holds every one. A test
 * that creates a language THROUGH the picker takes its code here and never writes it as a literal
 * (TR-25 wrote `sw`, a code a real row can come to hold, and deleted that row first).
 */
export function drawFreePickerLanguage<T extends { code: string }>(
  offered: readonly T[],
  held: ReadonlySet<string>,
  draw: () => number = Math.random,
): T | null {
  const free = offered.filter((language) => !held.has(language.code));
  if (free.length === 0) return null;
  return free[Math.min(free.length - 1, Math.floor(draw() * free.length))] ?? null;
}

/** A scratch language's English name, from the list and its code. */
export function scratchLanguageName(code: string): string {
  return `${SCRATCH_PREFIXES.languageName}${code}`;
}

export interface LanguageReapRow {
  code: string;
  name_en: string;
  created_at: string;
}

/** The codes of the languages to remove, in the order the rows came. */
export function planLanguageReap(rows: readonly LanguageReapRow[], cutoff: string): string[] {
  const cut = Date.parse(cutoff);
  return rows
    .filter(
      (row) =>
        SCRATCH_LANGUAGE_CODE.test(row.code) &&
        row.name_en === scratchLanguageName(row.code) &&
        Date.parse(row.created_at) < cut,
    )
    .map((row) => row.code);
}
