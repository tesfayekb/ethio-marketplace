import { describe, expect, it } from "vitest";

import { exportColumns, exportFilename, exportRefusal, toCsv } from "./csv";
import { isFormulaCell, parseCsvGrid, unneutralize } from "./gate";
import { familyOf, fileOf } from "./registry";

/**
 * Foundations turn 11 (DEC-237) — THE ONE CSV WRITER (CSV-1…4). CSV-4's lists
 * are the literal column lists the categories and attributes exports carried
 * at 126fbb4c, copied character for character before they were deleted.
 */

const file = (family: string, id: string) => fileOf(familyOf(family)!, id)!;
const one = [{ name: "a", header: "a" }];

describe("toCsv", () => {
  it("CSV-1 BOM, CRLF rows and a trailing CRLF", () => {
    const text = toCsv(
      [
        { name: "a", header: "a" },
        { name: "b", header: "b (read-only)" },
      ],
      [
        { a: "1", b: null },
        { a: undefined, b: 2 },
      ],
    );
    expect(text).toBe("\ufeffa,b (read-only)\r\n1,\r\n,2\r\n");
  });

  it('CSV-2 RFC 4180 quoting of ", comma, LF and CR', () => {
    expect(toCsv(one, [{ a: 'say "hi"' }])).toBe('\ufeffa\r\n"say ""hi"""\r\n');
    expect(toCsv(one, [{ a: "x,y" }])).toBe('\ufeffa\r\n"x,y"\r\n');
    expect(toCsv(one, [{ a: "x\ny" }])).toBe('\ufeffa\r\n"x\ny"\r\n');
    expect(toCsv(one, [{ a: "x\ry" }])).toBe('\ufeffa\r\n"x\ry"\r\n');
  });

  it("CSV-3 formula leaders are neutralised exactly where the reader refuses them", () => {
    for (const leader of ["=", "+", "-", "@", "\t"]) {
      const cell = `${leader}1`;
      expect(toCsv(one, [{ a: cell }])).toBe(`\ufeffa\r\n'${cell}\r\n`);
      expect(isFormulaCell(cell)).toBe(true);
      expect(unneutralize(`'${cell}`)).toBe(cell);
    }
    // Foundations turn 12 (CHANGE 7) — a CR-led cell is prefixed AND quoted.
    expect(toCsv(one, [{ a: "\rx" }])).toBe('\ufeffa\r\n"\'\rx"\r\n');
    expect(isFormulaCell("\rx")).toBe(true);
    expect(unneutralize("'\rx")).toBe("\rx");
  });

  it("CSV-6 a tab- or CR-led cell survives export → the gate's reader unchanged", () => {
    for (const cell of ["\tWide", "\rWide", "=Wide", "plain"]) {
      const grid = parseCsvGrid(toCsv(one, [{ a: cell }]));
      const exported = grid[1]?.[0] ?? "";
      expect(isFormulaCell(exported)).toBe(false);
      expect(unneutralize(exported)).toBe(cell);
    }
  });

  it("CSV-7 an export reader's gate code is forbidden, with or without its scope; no sentence is; the scope code answers itself", () => {
    const scope = "unknownCategory" as const;
    expect(exportRefusal({ message: "permissionDenied" }, scope)).toBe("forbidden");
    expect(exportRefusal({ message: "permissionDenied:scope" }, "unknownCountry")).toBe(
      "forbidden",
    );
    expect(exportRefusal({ message: "permission denied" }, "unknownCountry")).toBeNull();
    expect(exportRefusal({ message: "unknownCategory" }, scope)).toBe(scope);
    expect(exportRefusal({ message: "unknownCountry" }, "unknownCountry")).toBe("unknownCountry");
    expect(exportRefusal({ message: "rateLimited" }, scope)).toBeNull();
    expect(exportRefusal({ message: "relation x does not exist" }, scope)).toBeNull();
  });

  it("CSV-8 a scope code is read by its head, whole: the other family's code, the old sentences and a longer word are not it", () => {
    expect(exportRefusal({ message: " unknownCountry " }, "unknownCountry")).toBe("unknownCountry");
    expect(exportRefusal({ message: "unknownCountry:ET" }, "unknownCountry")).toBe(
      "unknownCountry",
    );
    expect(exportRefusal({ message: "unknownCountry" }, "unknownCategory")).toBeNull();
    expect(exportRefusal({ message: "unknownCategory" }, "unknownCountry")).toBeNull();
    expect(exportRefusal({ message: "unknownCategoryScope" }, "unknownCategory")).toBeNull();
    expect(exportRefusal({ message: "unknown category scope" }, "unknownCategory")).toBeNull();
    expect(exportRefusal({ message: "unknown country scope" }, "unknownCountry")).toBeNull();
    expect(exportRefusal({ message: "x: unknownCountry" }, "unknownCountry")).toBeNull();
  });

  it("CSV-4 exportColumns equals the literal lists the exports carried", () => {
    const headers = (family: string, id: string) =>
      exportColumns(file(family, id)).map((column) => column.header);
    expect(headers("categories", "categories")).toEqual([
      "category_path (read-only)",
      "category_slug",
      "parent_slug",
      "name_en",
      "name_am",
      "display_order",
      "is_active",
      "allow_listings",
      "is_catchall (read-only)",
      "price_enabled",
      "capabilities",
      "default_price_period",
      "price_period_locked",
      "expiry_days",
      "icon",
      "visible_from",
      "visible_until",
      "excluded_country_codes (read-only)",
      "secondary_parents",
      "listing_count (read-only)",
      "origin_scope (read-only)",
      "markets",
    ]);
    expect(headers("attributes", "definitions")).toEqual([
      "attribute_key",
      "label_en",
      "label_am",
      "type",
      "options",
      "depends_on",
      "unit",
      "min",
      "max",
      "decimals",
      "format",
      "preset",
      "max_length",
      "help_text_en",
      "help_text_am",
      "is_per_variant (read-only)",
      "direct_link_count (read-only)",
      "unit_am",
      "markets",
    ]);
    expect(headers("attributes", "links")).toEqual([
      "category_path (read-only)",
      "category_slug",
      "attribute_key",
      "is_required",
      "is_filterable",
      "card_rank",
      "origin (read-only)",
      "allowed_options",
      "default_value",
      "visible_when",
      "display_order",
      "fact_rank",
      "filter_rank",
      "markets",
      "example_use",
    ]);
    for (const [family, id] of [
      ["locations", "countries"],
      ["locations", "locations"],
    ]) {
      expect(headers(family, id)).not.toContain("action");
    }
  });

  it("CSV-5 the filename rule: ethio-<scope->-<file id>-YYYY-MM-DD.csv, UTC day", () => {
    const at = new Date("2026-10-24T23:30:00-05:00");
    expect(exportFilename("categories", null, at)).toBe("ethio-categories-2026-10-25.csv");
    expect(exportFilename("links", "vehicles", at)).toBe("ethio-vehicles-links-2026-10-25.csv");
  });
});
