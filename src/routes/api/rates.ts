import { createFileRoute } from "@tanstack/react-router";

import { readFailed } from "@/lib/reader-failure";
import { ok, readFailure, serverError } from "@/server/answer";
import { log } from "@/server/log";
import { defineRoute, type RouteContext } from "@/server/route";

/**
 * Cursor stage 5 (C5A, contract 11)
 *
 *   GET /api/rates → { day, rates }
 *
 * The applied exchange rates (`fx_table`), read with the anon client and held an hour: they change
 * once a day.
 */

const PATH = "/api/rates";

async function handler(ctx: RouteContext): Promise<Response> {
  const supabase = ctx.supabase;
  if (supabase === null) throw new Error("anonymous client missing");
  const started = Date.now();
  const { data, error, status } = await supabase.rpc("fx_table");
  const took = Date.now() - started;
  if (took > 5000) log.warn("[slow-rpc]", "fx_table", took);

  if (error) return readFailure(PATH, "rates read", readFailed(error, status));
  const table = data as { day?: unknown; rates?: unknown } | null;
  if (
    table === null ||
    typeof table !== "object" ||
    typeof table.rates !== "object" ||
    table.rates === null
  ) {
    return serverError(PATH, new Error("fx_table returned no table"));
  }
  return ok(
    { day: table.day ?? null, rates: table.rates },
    { cache: "public, max-age=3600", headers: { Vary: "Accept-Encoding" } },
  );
}

export const ratesGet = defineRoute({ path: PATH, auth: "anon", handler });

export const Route = createFileRoute("/api/rates")({
  server: { handlers: { GET: ratesGet } },
});
