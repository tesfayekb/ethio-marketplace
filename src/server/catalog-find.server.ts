import { createHash } from "node:crypto";

import type { Database } from "@/integrations/supabase/types";
import { DIALS } from "@/lib/dials";
import { isE2E } from "@/lib/env-flags";
import { errorText } from "@/lib/error-text";
import { dialLimit } from "@/server/dials";
import { log } from "@/server/log";
import { standInMode } from "@/server/stand-in";

export const CATALOG_FIND_TTL_MS = 60_000;
export const CATALOG_FIND_MAX_ROWS = 8;
export const CATALOG_FIND_MAX_BYTES = 2_048;

/** `live` (DEC-868): an ad stands in the category now. */
export type CatalogFindRow = Database["public"]["Functions"]["catalog_find"]["Returns"][number] & {
  live?: boolean;
};

export interface CatalogFindTiming {
  version: number;
  find: number;
  rebuild: number;
}

export interface CatalogFindAnswer {
  rows: CatalogFindRow[];
  timing: CatalogFindTiming;
}

export function clientAddress(request: Request): string {
  const testKey = request.headers.get("x-e2e-catalog-find-key")?.trim();
  if (isE2E && testKey) return `e2e:${testKey}`;
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return request.headers.get("cf-connecting-ip")?.trim() || forwarded || "unknown";
}

export function hashAddress(address: string): string {
  return createHash("sha256").update(address).digest("hex");
}

async function adminClient() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

export function withinBudget(rows: CatalogFindRow[]): CatalogFindRow[] {
  const kept = rows.slice(0, CATALOG_FIND_MAX_ROWS);
  const encoder = new TextEncoder();
  while (
    kept.length > 1 &&
    encoder.encode(JSON.stringify(kept)).byteLength > CATALOG_FIND_MAX_BYTES
  ) {
    kept.pop();
  }
  return kept;
}

/**
 * S2 — one round trip per search: `catalog_search` runs the rate check, reads
 * the catalogue version and answers from the CURRENT index in one call. It
 * never rebuilds (INC-273); rebuilds happen after a catalogue commit
 * (`refreshCatalogFindAfterCommit`) or in the hourly sweep.
 */
export async function catalogSearch(
  request: Request,
  query: string,
  lang: string,
  { market, typing = false }: { market?: string; typing?: boolean } = {},
): Promise<CatalogFindAnswer | null> {
  const client = await adminClient();
  // INC-2010: what is read while a buyer types is counted under a key of its own; the counter takes a hash alone.
  const address = clientAddress(request);
  const key = hashAddress(typing ? `typing:${address}` : address);
  const started = performance.now();
  const { data, error } = await client.rpc("catalog_search", {
    q: query,
    lang,
    lim: CATALOG_FIND_MAX_ROWS,
    p_rate_key: key,
    // INC-2007: the tests' low limit is the harness's own, never a development server's.
    p_rate_limit: standInMode("E2E_LOW_DIALS")
      ? 2
      : dialLimit(typing ? DIALS.suggestAddress : DIALS.catalogFind),
    ...(market === undefined ? {} : { p_market: market }),
  });
  if (error) throw new Error(`catalog search: ${error.message}`);
  const searchMs = performance.now() - started;
  const answer = (data ?? {}) as { allowed?: unknown; rows?: unknown };
  if (answer.allowed !== true) return null;
  const rows = withinBudget(Array.isArray(answer.rows) ? (answer.rows as CatalogFindRow[]) : []);
  return { rows, timing: { version: 0, find: searchMs, rebuild: 0 } };
}

/**
 * Called ONCE by a server path after its catalogue commit has returned — never
 * inside that transaction. A failed refresh is logged; the commit stands and
 * the hourly sweep catches the index up.
 */
export async function refreshCatalogFindAfterCommit(path: string): Promise<void> {
  try {
    const client = await adminClient();
    const { error } = await client.rpc("catalog_find_refresh", { p_force: false });
    if (error) log.error(`[ssr-error] ${path} catalog_find_refresh: ${errorText(error)}`);
  } catch (error) {
    log.error(`[ssr-error] ${path} catalog_find_refresh: ${errorText(error)}`);
  }
}

/**
 * INC-432 (bundle 4 step 24, the third way) — the seller-name table
 * `name_folds` is rebuilt ONCE by an import route after its commit or undo has
 * returned, never inside that transaction. Same contract as
 * `refreshCatalogFindAfterCommit`: a failed rebuild is logged and never fails
 * the import; the hourly 'name-folds-rebuild' cron entry catches it up.
 */
export async function refreshNameFoldsAfterCommit(path: string): Promise<void> {
  const started = performance.now();
  try {
    const client = await adminClient();
    const { error } = await client.rpc("name_folds_rebuild");
    if (error) log.error(`[ssr-error] ${path} name_folds_rebuild: ${errorText(error)}`);
  } catch (error) {
    log.error(`[ssr-error] ${path} name_folds_rebuild: ${errorText(error)}`);
  }
  const elapsed = performance.now() - started;
  if (elapsed > 5_000) log.warn(`[slow-rpc] ${path} name_folds_rebuild ${Math.round(elapsed)}ms`);
}
