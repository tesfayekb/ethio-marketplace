import { describe, expect, it } from "vitest";

import { ReaderError } from "@/lib/reader-failure";

import {
  MARKET_CHECKS,
  changedMarketKeys,
  marketSummary,
  missingChecks,
  parseMarkets,
  timeZoneChoices,
} from "./market-readiness";

const element = (over: Record<string, unknown> = {}) => ({
  country_code: "ET",
  name_en: "Ethiopia",
  is_active: true,
  status: "open",
  data_region: null,
  storage_partition: null,
  legal_entity: "Ethio PLC",
  default_language: "am",
  time_zone: "Africa/Addis_Ababa",
  opened_at: null,
  updated_at: null,
  checks: MARKET_CHECKS.map((key) => ({ key, ok: true })),
  ...over,
});

describe("a market's readiness (L5 part 3)", () => {
  it("MKR-1 reads each element; a country with no market has status null", () => {
    const rows = parseMarkets([element(), element({ country_code: "KE", status: null })]);
    expect(rows.map((row) => [row.countryCode, row.status])).toEqual([
      ["ET", "open"],
      ["KE", null],
    ]);
  });

  it("MKR-2 an answer out of shape is a typed malformed failure, never a dropped market", () => {
    for (const bad of [
      null,
      {},
      [element({ status: "closed" })],
      [element({ country_code: "" })],
      [element({ checks: [{ key: "market", ok: "yes" }] })],
      [element({ checks: [{ key: "unknown", ok: true }] })],
      [element({ time_zone: 3 })],
    ]) {
      expect(() => parseMarkets(bad)).toThrow(ReaderError);
    }
  });

  it("MKR-3 the summary counts passing checks; missing lists the rest in the reader's order", () => {
    const [row] = parseMarkets([
      element({
        status: "planned",
        checks: MARKET_CHECKS.map((key) => ({
          key,
          ok: !["open", "timeZone", "legal"].includes(key),
        })),
      }),
    ]);
    expect(row && marketSummary(row)).toEqual({ status: "planned", passed: 6, total: 9 });
    expect(row && missingChecks(row)).toEqual(["open", "timeZone", "legal"]);
  });

  it("MKR-4 only changed keys are sent, trimmed; a cleared field is null; nothing changed is empty", () => {
    const before = { legalEntity: "Ethio PLC", defaultLanguage: "am", timeZone: "" };
    expect(changedMarketKeys(before, { ...before })).toEqual({});
    expect(changedMarketKeys(before, { ...before, legalEntity: "  New PLC " })).toEqual({
      legal_entity: "New PLC",
    });
    expect(
      changedMarketKeys(before, { legalEntity: "", defaultLanguage: "am", timeZone: "UTC" }),
    ).toEqual({ legal_entity: null, time_zone: "UTC" });
  });

  it("MKR-5 the stored time zone stays a choice when the browser's list lacks it", () => {
    expect(timeZoneChoices("Old/Zone", ["UTC"])).toEqual(["Old/Zone", "UTC"]);
    expect(timeZoneChoices("UTC", ["UTC"])).toEqual(["UTC"]);
    expect(timeZoneChoices("", ["UTC"])).toEqual(["UTC"]);
  });
});
