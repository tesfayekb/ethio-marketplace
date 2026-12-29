/**
 * INC-265 — THE OPTION RECORD BOUNDARY IS `}|{`, NEVER A BARE PIPE.
 *
 * D28/M-SWATCH allows a two-tone swatch written as two hexes separated by a pipe,
 * and the options cell separates its RECORDS with a pipe. The reader separates only
 * at a pipe that sits OUTSIDE every record, so a two-tone swatch and a piped label
 * stay whole, while a legacy `value=label` segment separates exactly as before.
 */
import { describe, expect, it } from "vitest";

import {
  checkCell,
  normalizeOptionsCell,
  optionShapeFault,
  parseFamilyFile,
  splitOptionSegments,
} from "./gate";

import { exportColumns } from "./csv";
import { familyOf, fileOf, MAX_SCOPE, type FileSpec } from "./registry";

const twoTone =
  '{"value":"black_tan","label_en":"Black | Tan","swatch":"#000000|#8B5A2B"}|{"value":"white","label_en":"White","swatch":"#FFFFFF"}';

describe("splitOptionSegments", () => {
  it("separates records at the JSON boundary, not inside a two-tone swatch", () => {
    expect(splitOptionSegments(twoTone)).toEqual([
      '{"value":"black_tan","label_en":"Black | Tan","swatch":"#000000|#8B5A2B"}',
      '{"value":"white","label_en":"White","swatch":"#FFFFFF"}',
    ]);
  });

  it("keeps a pipe that lives inside a label", () => {
    const cell = '{"value":"a","label_en":"A|B"}';
    expect(splitOptionSegments(cell)).toEqual([cell]);
  });

  it("respects an escaped quote inside a string", () => {
    const cell = '{"value":"a","label_en":"say \\"a|b\\""}|{"value":"b"}';
    expect(splitOptionSegments(cell)).toEqual([
      '{"value":"a","label_en":"say \\"a|b\\""}',
      '{"value":"b"}',
    ]);
  });

  it("separates legacy value=label segments exactly as before", () => {
    expect(splitOptionSegments("a=A|b=B|c=C")).toEqual(["a=A", "b=B", "c=C"]);
  });
});

describe("the options cell reads and round-trips", () => {
  it("accepts a two-tone swatch and a piped label", () => {
    expect(optionShapeFault(twoTone)).toBeNull();
  });

  it("normalises a two-tone cell to itself (byte-identical round-trip)", () => {
    expect(normalizeOptionsCell(twoTone)).toBe(twoTone);
  });

  it("still refuses a swatch that is not text", () => {
    expect(optionShapeFault('{"value":"a","swatch":123}|{"value":"b"}')).not.toBeNull();
  });
});

describe("INC-316 — the icon column is judged against the allowlist", () => {
  const rule = { name: "icon", klass: "editable", type: "icon" } as const;
  it("passes a listed name", () => {
    expect(checkCell(rule, "Warehouse")).toBeNull();
  });
  it("refuses a name off the list", () => {
    expect(checkCell(rule, "NotAnIcon")).toBe("unknownIcon");
  });
  it("passes a blank cell (no change)", () => {
    expect(checkCell(rule, "")).toBeNull();
  });
});

describe("INC-582 — an option named Other has the value other", () => {
  const rule = { name: "options", klass: "editable", type: "options" } as const;
  it("passes Other under the value other", () => {
    expect(
      checkCell(rule, '{"value":"a","label_en":"A"}|{"value":"other","label_en":"Other"}'),
    ).toBeNull();
  });
  it("refuses Other or Others under another value as optionOtherValue", () => {
    expect(checkCell(rule, '{"value":"alcatel-other","label_en":"Other"}')).toBe(
      "optionOtherValue",
    );
    expect(checkCell(rule, '{"value":"others","label_en":"Others"}')).toBe("optionOtherValue");
    expect(checkCell(rule, '[{"value":"x","label_en":" other (say which)"}]')).toBe(
      "optionOtherValue",
    );
  });
  it("passes a switched-off Other under another value (the ads that hold it keep its words)", () => {
    expect(
      checkCell(
        rule,
        '{"value":"toyota_other","label_en":"Other","active":false}|{"value":"other","label_en":"Other"}',
      ),
    ).toBeNull();
    expect(checkCell(rule, '{"value":"toyota_other","label_en":"Other","active":true}')).toBe(
      "optionOtherValue",
    );
  });
  it("passes a label that only starts with the letters (Otherwise, Otterbox)", () => {
    expect(
      checkCell(
        rule,
        '{"value":"otherwise","label_en":"Otherwise"}|{"value":"otterbox","label_en":"Otterbox"}',
      ),
    ).toBeNull();
  });
});

describe("DEC-103 — the option ceiling is 1,500", () => {
  const rule = { name: "options", klass: "editable", type: "options" } as const;
  const cell = (n: number) =>
    Array.from({ length: n }, (_, i) => `{"value":"m${i}","label_en":"Model ${i}"}`).join("|");
  it("accepts a cell of 1,500 options", () => {
    expect(checkCell(rule, cell(1500))).toBeNull();
  });
  it("refuses a cell of 1,501 options as tooManyOptions", () => {
    expect(checkCell(rule, cell(1501))).toBe("tooManyOptions");
  });
});

it("links accepts a file that stops at display_order, at fact_rank or at filter_rank, never reversed", () => {
  const family = familyOf("attributes");
  if (!family) throw new Error("attributes family missing");
  const spec = fileOf(family, "links");
  if (!spec) throw new Error("links spec missing");
  const header =
    "category_path,category_slug,attribute_key,is_required,is_filterable,card_rank,origin,allowed_options,default_value,visible_when,display_order";
  expect(parseFamilyFile(spec, header + "\n").error).toBeNull();
  expect(parseFamilyFile(spec, header + ",fact_rank\n").error).toBeNull();
  expect(parseFamilyFile(spec, header + ",fact_rank,filter_rank\n").error).toBeNull();
  // the last column alone does not stand in for the one before it
  expect(parseFamilyFile(spec, header + ",filter_rank\n").error).toBe("badHeader");
  expect(
    parseFamilyFile(spec, header.replace("display_order", "fact_rank,display_order") + "\n").error,
  ).toBe("badHeader");
});

function specOf(familyId: string, fileId: string): FileSpec {
  const family = familyOf(familyId);
  const spec = family === null ? null : fileOf(family, fileId);
  if (spec === null) throw new Error(`no ${familyId}/${fileId} spec`);
  return spec;
}

const DEFINITIONS_BEFORE =
  "attribute_key,label_en,label_am,type,options,depends_on,unit,min,max,decimals,format,preset,max_length,help_text_en,help_text_am,is_per_variant,direct_link_count,unit_am";
const LINKS_BEFORE =
  "category_path,category_slug,attribute_key,is_required,is_filterable,card_rank,origin,allowed_options,default_value,visible_when,display_order,fact_rank,filter_rank";
const CATEGORIES_BEFORE =
  "category_path,category_slug,parent_slug,name_en,name_am,display_order,is_active,allow_listings,is_catchall,price_enabled,capabilities,default_price_period,price_period_locked,expiry_days,icon,visible_from,visible_until,excluded_country_codes,secondary_parents,listing_count,origin_scope";

it("IMK-1 the three files are accepted with the new columns, and as they were before them, never reversed", () => {
  const cases = [
    { spec: specOf("attributes", "definitions"), before: DEFINITIONS_BEFORE, added: ["markets"] },
    {
      spec: specOf("attributes", "links"),
      before: LINKS_BEFORE,
      added: ["markets", "example_use"],
    },
    { spec: specOf("categories", "categories"), before: CATEGORIES_BEFORE, added: ["markets"] },
  ];
  for (const { spec, before, added } of cases) {
    const full = [before, ...added].join(",");
    const names = exportColumns(spec).map((column) => column.name);
    expect(names.join(",")).toBe(full);
    for (const header of [before, full, `${full},action`, `${before},action`]) {
      expect([header, parseFamilyFile(spec, `${header}\n`).error]).toEqual([header, null]);
    }
    // the new cells stand last, in their order: never before an older column
    const columns = full.split(",");
    const last = columns.length - 1;
    const swapped = [...columns.slice(0, last - 1), columns[last], columns[last - 1]].join(",");
    expect([swapped, parseFamilyFile(spec, `${swapped}\n`).error]).toEqual([swapped, "badHeader"]);
  }
});

it("IMK-2 a scope cell of a bad word, a short or long code, a doubled sign or too great a length is refused, a formula as one", () => {
  const spec = specOf("categories", "categories");
  const header = `${CATEGORIES_BEFORE},markets`;
  const blanks = ",".repeat(CATEGORIES_BEFORE.split(",").length - 2);
  const judge = (cell: string) => {
    const row = `,scratch-cat${blanks},"${cell}"`;
    const parsed = parseFamilyFile(spec, `${header}\n${row}\n`);
    return parsed.refusals[0] ? [parsed.refusals[0].reason, parsed.refusals[0].detail] : "passes";
  };
  for (const good of [
    "",
    "only=AA",
    "only=AA|BB&also=CC",
    "except=AA|BB",
    " only = aa | bb & also = cc ",
  ]) {
    expect([good, judge(good)]).toEqual([good, "passes"]);
  }
  for (const bad of [
    "every",
    "ONLY=AA",
    "only=",
    "also=AA",
    "except=AA&also=BB",
    "only=A",
    "only=AAA",
    "only==AA",
    "only=AA||BB",
    "only=AA&&also=BB",
    "only=AA|",
  ]) {
    expect([bad, judge(bad)]).toEqual([bad, ["badValue", "markets"]]);
  }
  const long = `only=${Array.from({ length: MAX_SCOPE / 2 }, () => "AA").join("|")}`;
  expect(judge(long)).toEqual(["tooLong", "markets"]);
  expect(judge("=only=AA")).toEqual(["formula", undefined]);
});

it("IMK-3 an option record with markets as an object passes and any other value is refused by name", () => {
  // The cell is text: the record is written as the file holds it.
  const record = (cell: unknown) =>
    `{"value":"a","label_en":"A","markets":${JSON.stringify(cell)}}`;
  expect(optionShapeFault(record({ only: ["AA"] }))).toBeNull();
  for (const markets of [null, "only=AA", ["AA"], true, 1]) {
    expect([markets, optionShapeFault(record(markets))]).toEqual([
      markets,
      { reason: "optionShape", detail: "a|marketsNotObject" },
    ]);
  }
});
