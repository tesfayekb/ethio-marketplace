import { readFileSync } from "node:fs";
import { expect, it, vi } from "vitest";

import { codeOf, TREE_SCAN_MS, walkFiles } from "../../../scripts/conformance/kit";

vi.setConfig({ testTimeout: TREE_SCAN_MS });

/**
 * lovable-lset5 — A STAFF PAGE THAT LISTS OR NAMES A COUNTRY DRAWS ITS NAME IN THE READER'S
 * LANGUAGE (INC-1805). Judged: every file under src that reads the staff list of countries
 * (`useCountries` of use-admin-users): the name is `formatCountryName`'s, never the row's English one.
 */
const READS = /\buseCountries\b[^;]*from "[^"]*use-admin-users"/;
export const drawsEnglishName = (text: string): boolean => {
  const code = codeOf(text);
  return READS.test(code) && /\.nameEn\b/.test(code);
};

it("CNC-1 no file that reads the staff list of countries draws a country by its English name", () => {
  const files = walkFiles(["src"], { ext: ["ts", "tsx"], skipTests: true });
  const readers = files.filter((file) => READS.test(readFileSync(file, "utf8")));
  expect(readers.length).toBeGreaterThan(0);
  expect(files.filter((file) => drawsEnglishName(readFileSync(file, "utf8")))).toEqual([]);
});

it("CNC-2 planted: the English name beside the list's read is found; the reader's own name passes", () => {
  const read = 'import { useCountries } from "@/features/admin/users/use-admin-users";\n';
  expect(drawsEnglishName(`${read}const a = rows.map((c) => c.nameEn);`)).toBe(true);
  expect(drawsEnglishName(`${read}const a = formatCountryName(code, language);`)).toBe(false);
  expect(drawsEnglishName("const a = row.nameEn;")).toBe(false);
});
