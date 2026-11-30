import { ReaderError } from "@/lib/reader-failure";

/**
 * L5 part 3 — A MARKET'S READINESS, read from `admin_markets()` (Cursor C2b). One element per market
 * row and per active country without one; `status` null means no market. An answer out of shape is
 * a typed `ReaderError` (malformed), never a market dropped or a check drawn as passed.
 */

export const MARKET_STATUSES = ["planned", "open", "paused"] as const;
export type MarketStatus = (typeof MARKET_STATUSES)[number];

/** The reader's checks, in its own order. */
export const MARKET_CHECKS = [
  "market",
  "open",
  "currency",
  "language",
  "timeZone",
  "legalEntity",
  "marketSettings",
  "places",
  "legal",
] as const;
export type MarketCheckKey = (typeof MARKET_CHECKS)[number];

export interface MarketCheck {
  key: MarketCheckKey;
  ok: boolean;
}

export interface MarketRow {
  countryCode: string;
  status: MarketStatus | null;
  legalEntity: string | null;
  defaultLanguage: string | null;
  timeZone: string | null;
  checks: MarketCheck[];
}

/** The three fields Save market sends (status has its own verbs). */
export interface MarketFields {
  legalEntity: string;
  defaultLanguage: string;
  timeZone: string;
}

export type MarketFieldChanges = Partial<
  Record<"legal_entity" | "default_language" | "time_zone", string | null>
>;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const textOrNull = (value: unknown): string | null | undefined =>
  value === null ? null : typeof value === "string" ? value : undefined;

export function parseMarkets(raw: unknown): MarketRow[] {
  const malformed = () =>
    new ReaderError({ class: "malformed", message: "admin_markets: answer out of shape" });
  if (!Array.isArray(raw)) throw malformed();
  return raw.map((element: unknown) => {
    if (!isRecord(element)) throw malformed();
    const code = element["country_code"];
    if (typeof code !== "string" || code === "") throw malformed();
    const status = element["status"];
    if (status !== null && !MARKET_STATUSES.includes(status as MarketStatus)) throw malformed();
    const legalEntity = textOrNull(element["legal_entity"]);
    const defaultLanguage = textOrNull(element["default_language"]);
    const timeZone = textOrNull(element["time_zone"]);
    if (legalEntity === undefined || defaultLanguage === undefined || timeZone === undefined) {
      throw malformed();
    }
    const checks = element["checks"];
    if (!Array.isArray(checks)) throw malformed();
    const parsed = checks.map((check: unknown): MarketCheck => {
      if (!isRecord(check)) throw malformed();
      const key = check["key"];
      const ok = check["ok"];
      if (!MARKET_CHECKS.includes(key as MarketCheckKey) || typeof ok !== "boolean") {
        throw malformed();
      }
      return { key: key as MarketCheckKey, ok };
    });
    return {
      countryCode: code,
      status: status as MarketStatus | null,
      legalEntity,
      defaultLanguage,
      timeZone,
      checks: parsed,
    };
  });
}

/** The column's answer: the status (null = no market) and how many checks pass. */
export function marketSummary(row: MarketRow): {
  status: MarketStatus | null;
  passed: number;
  total: number;
} {
  return {
    status: row.status,
    passed: row.checks.filter((check) => check.ok).length,
    total: row.checks.length,
  };
}

/** The checks that do not pass, in the reader's order. */
export function missingChecks(row: MarketRow): MarketCheckKey[] {
  return row.checks.filter((check) => !check.ok).map((check) => check.key);
}

export function marketFieldsOf(row: MarketRow | undefined): MarketFields {
  return {
    legalEntity: row?.legalEntity ?? "",
    defaultLanguage: row?.defaultLanguage ?? "",
    timeZone: row?.timeZone ?? "",
  };
}

/** Only the changed keys; a cleared field is sent as null. */
export function changedMarketKeys(before: MarketFields, after: MarketFields): MarketFieldChanges {
  const changes: MarketFieldChanges = {};
  const norm = (value: string) => value.trim();
  const put = (key: keyof MarketFieldChanges, was: string, now: string) => {
    if (norm(was) === norm(now)) return;
    changes[key] = norm(now) === "" ? null : norm(now);
  };
  put("legal_entity", before.legalEntity, after.legalEntity);
  put("default_language", before.defaultLanguage, after.defaultLanguage);
  put("time_zone", before.timeZone, after.timeZone);
  return changes;
}

/** The time-zone choices: the browser's list, with the stored value kept when the list lacks it. */
export function timeZoneChoices(stored: string, supported: readonly string[]): string[] {
  return stored !== "" && !supported.includes(stored) ? [stored, ...supported] : [...supported];
}
