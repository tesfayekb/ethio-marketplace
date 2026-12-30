import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { TREE_SCAN_MS, walkFiles } from "../../scripts/conformance/kit";

/**
 * LWM part 3 — ONE FUNCTION DECIDES THE LANGUAGE MENU'S ROWS. `menuLanguages`
 * (src/i18n/menu-languages.ts) alone narrows the public languages and alone reads a language's
 * countries; the menu (src/components/language-switcher.tsx) draws its answer and nothing else.
 * The publication gate and every other reader keep the whole list: a `.map` of it is no
 * narrowing (a market's language options map it whole), and a door's `p_country_codes:` argument
 * is a write, not a read. The staff console's service reads them to show and change them on the
 * language's own row (LWM part 2); it draws no menu.
 */
const OWNER = "src/i18n/menu-languages.ts";
const STAFF = "src/features/admin/translations/translations-service.ts";
const MENU = "src/components/language-switcher.tsx";

/** The public list filtered, sorted or copied to be changed. */
const NARROWS = /publicLanguages\)?\]?\s*\.(filter|sort)\(|\[\.\.\.publicLanguages\]/;
/** A language's countries read from a row. */
const READS_COUNTRIES = /\.country_codes\b/;
/** The menu's rows drawn from the public list itself. */
const DRAWS_LIST = /publicLanguages\)?\]?\s*\.map\(/;
const CALLS_OWNER = /\bmenuLanguages\(\s*publicLanguages\b[^)]*\)\s*\.map\(/;

function findings(file: string, text: string): string[] {
  const found: string[] = [];
  if (file === OWNER) return found;
  if (NARROWS.test(text)) found.push(`${file}: narrows the public languages`);
  if (file !== STAFF && READS_COUNTRIES.test(text))
    found.push(`${file}: reads a language's countries`);
  if (file === MENU) {
    if (DRAWS_LIST.test(text)) found.push(`${file}: draws the public list itself`);
    if (!CALLS_OWNER.test(text)) found.push(`${file}: its rows are not menuLanguages' answer`);
  }
  return found;
}

describe("the language menu's rows (LWM part 3)", () => {
  it(
    "MNC-1 the menu draws menuLanguages' answer, and no other file narrows the public list or reads a language's countries",
    () => {
      expect(READS_COUNTRIES.test(readFileSync(OWNER, "utf8"))).toBe(true);
      const files = walkFiles(["src"], { ext: ["ts", "tsx"], skipTests: true }).filter(
        (file) => !file.startsWith("src/integrations/"),
      );
      expect(files).toContain(MENU);
      expect(files).toContain(OWNER);
      expect(READS_COUNTRIES.test(readFileSync(STAFF, "utf8"))).toBe(true);
      expect(files.flatMap((file) => findings(file, readFileSync(file, "utf8")))).toEqual([]);
    },
    TREE_SCAN_MS,
  );

  it("MNC-2 planted: a second narrowing, a second read of the countries and a menu that draws the list itself are each refused", () => {
    const outsider = "src/features/planted/planted-menu.tsx";
    const good =
      "const rows = menuLanguages(publicLanguages, locationCountry, language).map((row) => row);";
    expect(findings(MENU, good)).toEqual([]);
    expect(findings(outsider, "const options = publicLanguages.map((row) => row.code);")).toEqual(
      [],
    );
    expect(findings(outsider, "void rpc({ p_country_codes: input.countryCodes ?? [] });")).toEqual(
      [],
    );
    expect(
      findings(outsider, "const rows = publicLanguages.filter((row) => row.sort > 0);"),
    ).toEqual([`${outsider}: narrows the public languages`]);
    expect(findings(outsider, "const rows = [...publicLanguages].sort(byName);")).toEqual([
      `${outsider}: narrows the public languages`,
    ]);
    expect(
      findings(outsider, "const here = row.country_codes?.includes(country) ?? true;"),
    ).toEqual([`${outsider}: reads a language's countries`]);
    expect(findings(MENU, "const rows = publicLanguages.map((row) => row);")).toEqual([
      `${MENU}: draws the public list itself`,
      `${MENU}: its rows are not menuLanguages' answer`,
    ]);
    expect(findings(MENU, "const rows = [...publicLanguages].sort(bySort).map(draw);")).toEqual([
      `${MENU}: narrows the public languages`,
      `${MENU}: its rows are not menuLanguages' answer`,
    ]);
    // The owner is the one place both are allowed.
    expect(findings(OWNER, "languages.filter((row) => row.country_codes)")).toEqual([]);
  });
});
