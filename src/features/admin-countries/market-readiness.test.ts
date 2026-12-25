import { describe, expect, it } from "vitest";

import { ReaderError } from "@/lib/reader-failure";

import {
  MARKET_CHECKS,
  changedMarketKeys,
  featuresOnOpen,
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
  features: [],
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

  it("MKR-6 a market's features are read in the door's order with their state and whether they charge; a feature the site has no name for is kept by its key; a country with no market has none uf:A23.16", () => {
    const features = [
      { feature: "messages", state: "on", charges: false },
      { feature: "shops", state: "off", charges: false },
      { feature: "paid_ads", state: "not_ready", charges: true },
      { feature: "something_new", state: "off", charges: false },
    ];
    const [row, none] = parseMarkets([
      element({ features }),
      element({ country_code: "KE", status: null }),
    ]);
    expect(row?.features).toEqual(features);
    expect(none?.features).toEqual([]);
  });

  it("MKR-7 an unknown state, a feature without its key or its charges word, and an answer without the features list are malformed, never a switch drawn from a guess uf:A23.16", () => {
    const { features: _none, ...withoutList } = element();
    for (const bad of [
      [withoutList],
      [element({ features: null })],
      [element({ features: "none" })],
      [element({ features: [null] })],
      [element({ features: [{ feature: "messages", state: "paused", charges: false }] })],
      [element({ features: [{ feature: "messages", state: "on" }] })],
      [element({ features: [{ feature: "", state: "on", charges: false }] })],
      [element({ features: [{ feature: 3, state: "on", charges: false }] })],
      [element({ features: [{ feature: "messages", state: "on", charges: "no" }] })],
    ]) {
      expect(() => parseMarkets(bad)).toThrow(ReaderError);
    }
  });

  it("MKR-8 opening a market starts every feature that is off and does not charge; one whose checks are not passed and one that charges stay off, each for its reason; one already on is neither uf:A23.20", () => {
    const feature = (name: string, state: "not_ready" | "off" | "on", charges = false) => ({
      feature: name,
      state,
      charges,
    });
    const opened = featuresOnOpen([
      feature("messages", "off"),
      feature("shops", "not_ready"),
      feature("paid_ads", "off", true),
      feature("alerts", "on"),
      feature("credits", "not_ready", true),
    ]);
    expect(opened.start.map((one) => one.feature)).toEqual(["messages"]);
    expect(opened.stayOff.map((one) => [one.feature.feature, one.reason])).toEqual([
      ["shops", "notReady"],
      ["paid_ads", "charges"],
      ["credits", "notReady"],
    ]);
    expect(featuresOnOpen([])).toEqual({ start: [], stayOff: [] });
  });
});
