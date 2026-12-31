import { useQuery } from "@tanstack/react-query";

import type { MessageKey } from "@/i18n";
import { ReaderError } from "@/lib/reader-failure";
import { callRoute, routeFailure } from "@/lib/route-client";

import { OPERATIONS_KEY } from "./pauses-service";

/**
 * Stage 5 (lane L5R, DEC-880) — THE OPERATIONS PAGE'S READ OF THE LIMITS REACHED:
 * `GET /api/admin/operations/limits` (staff with `operations:view`). For each limit the site
 * counted in the last hours: how many visitors or accounts were counted, how many used all of it,
 * and the highest count. Counts only: the route answers no key, address or account.
 *
 * INC-2050 — the page leads with `reached`. A limit a database door keeps loses a refused call's
 * count with the refusal, so the route's `over` stays 0 there; this read does not carry it.
 * An answer out of shape is a typed failed read (`malformed`), never an empty table.
 */
export const LIMITS_HOURS = 24;
export const LIMITS_ROUTE = "/api/admin/operations/limits";
export const LIMITS_KEY = [...OPERATIONS_KEY, "limits", LIMITS_HOURS] as const;

export type LimitReached = {
  action: string;
  limit: number;
  window: number;
  keys: number;
  reached: number;
  busiest: number;
};

/** A window's length in its largest whole unit: [the unit's message key, how many]. */
const WINDOW_UNITS: ReadonlyArray<readonly [number, MessageKey]> = [
  [86400, "admin.operations.limits.window.days"],
  [3600, "admin.operations.limits.window.hours"],
  [60, "admin.operations.limits.window.minutes"],
];
export function windowUnit(seconds: number): readonly [MessageKey, number] {
  for (const [size, key] of WINDOW_UNITS) {
    if (seconds >= size && seconds % size === 0) return [key, seconds / size];
  }
  return ["admin.operations.limits.window.seconds", seconds];
}

function malformed(): ReaderError {
  return new ReaderError({ class: "malformed", message: `${LIMITS_ROUTE}: answer out of shape` });
}

function whole(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0;
}

function limitOf(raw: unknown): LimitReached | null {
  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) return null;
  const row = raw as Record<string, unknown>;
  const { action, limit, window, keys, reached, busiest } = row;
  if (typeof action !== "string" || action === "") return null;
  if (!whole(limit) || !whole(window) || !whole(keys) || !whole(reached) || !whole(busiest))
    return null;
  return { action, limit, window, keys, reached, busiest };
}

export async function fetchLimitsReached(): Promise<LimitReached[]> {
  const answer = await callRoute(LIMITS_ROUTE, { method: "GET", auth: "required" });
  if (answer.kind !== "answered" || !answer.ok) throw await routeFailure(answer);
  const limits = answer.payload?.limits;
  if (!Array.isArray(limits)) throw malformed();
  return limits.map((raw) => {
    const row = limitOf(raw);
    if (row === null) throw malformed();
    return row;
  });
}

export function useLimitsReached(enabled: boolean) {
  return useQuery({ queryKey: LIMITS_KEY, queryFn: fetchLimitsReached, enabled });
}
