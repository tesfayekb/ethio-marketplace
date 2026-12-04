import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "../../src/integrations/supabase/types";

/**
 * INC-1475 (cursor stage 2 A4, Part F) — A SCRATCH MARKET'S SCREENING ROWS GO BEFORE THE MARKET.
 *
 * A market's rows of `screening_dials` and `screening_policy` hold its registry row in place
 * (`ON DELETE RESTRICT`), and an appeal names the market its ad was homed in, so a sweep that deletes
 * a scratch country with one of them standing fails on the delete. Every remover of a scratch market
 * reads this one function, before the market's own rows: `destroyCountry`
 * (e2e/helpers/countries.ts, which `PipelineMarket.remove` and every spec's `afterEach` call) and the
 * stale scratch-market reaper (e2e/global-setup.ts). It takes the client of its caller (the reaper's
 * is built from the service key before any helper module has a client), reads no row, and answers
 * the first failure as a thrown error naming the step (J3: a destroy that throws on failure).
 *
 * Only ever called on a USER-ASSIGNED code: the callers' own guards hold, and every row removed here
 * names that code.
 */
export async function removeScreeningRowsOf(
  supabase: SupabaseClient<Database>,
  code: string,
): Promise<void> {
  const appeals = await supabase.from("screening_appeals").delete().eq("home_country_code", code);
  if (appeals.error)
    throw new Error(`[e2e:l2b] removing the appeals of ${code}: ${appeals.error.message}`);
  const policy = await supabase.from("screening_policy").delete().eq("country_code", code);
  if (policy.error)
    throw new Error(`[e2e:l2b] removing the policy codes of ${code}: ${policy.error.message}`);
  const dials = await supabase.from("screening_dials").delete().eq("country_code", code);
  if (dials.error)
    throw new Error(`[e2e:l2b] removing the dial rows of ${code}: ${dials.error.message}`);
}
