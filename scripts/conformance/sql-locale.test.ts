import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { TREE_SCAN_MS } from "./kit";
import { DEFINERS, literalsOf, localeFindings, localeProblems } from "./sql-locale";

/**
 * Cursor bundle C2b, Part D (INC-954, its database half) — THE COUNTRY CODE'S SHAPE AND THE LANGUAGE
 * CODES IN DATABASE FUNCTIONS. No function body outside is_country_code and language_code holds the
 * country code's shape or a quoted language, country or currency code, but the allowlist's lines. Each
 * rule is proven on a planted body through the same functions.
 */

describe("the locale codes in SQL (Cursor bundle C2b, Part D)", () => {
  it(
    "CF-SQL-LOCALE-1 the tree: no body outside the two definers writes the shape or a code by literal",
    () => {
      expect(
        localeProblems(
          process.cwd(),
          join(process.cwd(), "scripts/conformance/sql-locale-allowlist.txt"),
        ),
      ).toEqual([]);
      expect(DEFINERS).toEqual(["is_country_code", "language_code"]);
    },
    TREE_SCAN_MS,
  );

  it("CF-SQL-LOCALE-2 a body with '^[A-Z]{2}$' and one with 'am' are named; the definers and a body of neither are not", () => {
    const bodies = new Map([
      ["bad_shape", "BEGIN IF p_code !~ '^[A-Z]{2}$' THEN RETURN false; END IF; END"],
      ["bad_language", "SELECT CASE WHEN p_lang = 'am' THEN 1 ELSE 2 END"],
      ["bad_dynamic", "EXECUTE E'WHERE t.lang_code = ''en'' AND t.status = ''approved'''"],
      ["bad_currency", "SELECT 'ETB'::text, 'ET'"],
      ["is_country_code", "SELECT p_code ~ '^[A-Z]{2}$'"],
      ["language_code", "SELECT CASE p_which WHEN 'base' THEN 'en' ELSE 'am' END"],
      ["clean", "SELECT 'amount', 'english', 'status', ' am ' || p_text"],
    ]);
    expect(localeFindings(bodies)).toEqual([
      "bad_currency#'ET'",
      "bad_currency#'ETB'",
      "bad_dynamic#'en'",
      "bad_language#'am'",
      "bad_shape#[A-Z]{2}",
    ]);
    expect(literalsOf("SELECT 'xam', 'enx', ''am''")).toEqual(["'am'"]);
  });
});
