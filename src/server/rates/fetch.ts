import { z } from "zod";

import { CURRENCY_CODE } from "@/lib/locale";
import { isDeadline, upstream } from "@/server/upstream";

/**
 * Stage 5 (DEC-857, INC-2006) — THE DAY'S EXCHANGE RATES, READ FROM THE SERVICE: the one adapter to the
 * provider (ExchangeRate-API, one keyed call a day). The key travels in a header, so no address holds
 * it. Without a key the answer is `not_configured`, never a rate of our own making. The caller is the
 * job (src/server/jobs/fx-fetch.ts); `fx_store` decides which rates are kept.
 */
const RATES_URL = "https://v6.exchangerate-api.com/v6/latest/USD";
/** The currency every stored rate is counted against (`fx_rates.per_usd`). */
const BASE = "USD";
const DEADLINE_MS = 15_000;

export type DayRates = { day: string; rates: Record<string, number> };
export type RatesAnswer =
  | ({ kind: "rates" } & DayRates)
  | { kind: "not_configured" }
  | { kind: "failed"; why: "timeout" | "unavailable" | "refused" | "unusable_answer" };

const answer = z.object({
  result: z.literal("success"),
  time_last_update_unix: z.number().int().positive().max(4_102_444_800),
  base_code: z.literal(BASE),
  conversion_rates: z.record(z.string().regex(CURRENCY_CODE), z.number().positive().finite()),
});

/** The provider's answer as a day and its rates, or null when it is not what we asked for. */
export function parseRates(body: unknown): DayRates | null {
  const parsed = answer.safeParse(body);
  if (!parsed.success || Object.keys(parsed.data.conversion_rates).length < 2) return null;
  return {
    day: new Date(parsed.data.time_last_update_unix * 1000).toISOString().slice(0, 10),
    rates: parsed.data.conversion_rates,
  };
}

export async function fetchRates(): Promise<RatesAnswer> {
  const key = (process.env["EXCHANGE_RATE_API_KEY"] ?? "").trim();
  if (key === "") return { kind: "not_configured" };
  try {
    const response = await upstream(
      RATES_URL,
      { headers: { Authorization: `Bearer ${key}`, Accept: "application/json" } },
      { timeoutMs: DEADLINE_MS, label: "exchange-rates" },
    );
    if (response.status >= 500) return { kind: "failed", why: "unavailable" };
    if (!response.ok) return { kind: "failed", why: "refused" };
    const day = parseRates(await response.json());
    return day === null ? { kind: "failed", why: "unusable_answer" } : { kind: "rates", ...day };
  } catch (error) {
    if (isDeadline(error)) return { kind: "failed", why: "timeout" };
    return {
      kind: "failed",
      why: error instanceof SyntaxError ? "unusable_answer" : "unavailable",
    };
  }
}
