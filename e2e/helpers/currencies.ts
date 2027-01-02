import { isUserAssigned, releaseCountryCode, scratchCountryCode } from "./countries";
import { RUN } from "./locations";
import { SCRATCH_PREFIXES } from "./scratch";
import { adminClient } from "./users";

/**
 * Stage 5 (C5T) — A SCRATCH CURRENCY, ONE WAY. Its code is a user-assigned country code (the ranges
 * ISO 3166-1 never gives a country, `scratchCountryCode`) and a letter, so it is no real currency; a
 * test never writes a real currency's rate (G27). `seedCurrency` returns the code; the caller's
 * afterEach removes it with `destroyCurrency`, after the ads priced in it: its service, hand and
 * applied rates go with the row (ON DELETE CASCADE). The code stays handed out until
 * `destroyCurrency` gives it back, so one test's two currencies never draw the same code. A run that
 * died before its afterEach leaves its currency behind; the next test that draws the code removes
 * it before it seeds (INC-2055).
 */
export async function seedCurrency(perUsd?: number): Promise<string> {
  const db = adminClient();
  const code = `${await scratchCountryCode()}N`;
  // INC-2055: the code is this test's now (the country draw handed it out), so a currency under it
  // with the scratch name is a dead run's and is removed first; its rates go with it. Any other row
  // under the code is left, and the insert below says so.
  const stale = await db
    .from("currencies")
    .delete()
    .eq("code", code)
    .like("name_en", `${SCRATCH_PREFIXES.dash}currency-%`);
  if (stale.error) throw new Error(`[e2e:currency] ${code} stale reap: ${stale.error.message}`);
  const made = await db
    .from("currencies")
    .insert({ code, name_en: `${SCRATCH_PREFIXES.dash}currency-${RUN}-${code}`, minor_units: 2 });
  if (made.error) throw new Error(`[e2e:currency] ${code}: ${made.error.message}`);
  if (perUsd === undefined) return code;
  // The service's rate of today, applied at once, as the two jobs would.
  const stored = await db.rpc("fx_store", {
    p_day: new Date().toISOString().slice(0, 10),
    p_rates: { [code]: perUsd },
  });
  if (stored.error) throw new Error(`[e2e:currency] fx_store: ${stored.error.message}`);
  const applied = await db.rpc("fx_apply", { p_only: [code] });
  if (applied.error) throw new Error(`[e2e:currency] fx_apply: ${applied.error.message}`);
  return code;
}

/** Removes a scratch currency; refuses any other. */
export async function destroyCurrency(code: string): Promise<void> {
  if (!isUserAssigned(code.slice(0, 2)))
    throw new Error(`[e2e:currency] refusing to remove ${code}: not a scratch currency`);
  const removed = await adminClient().from("currencies").delete().eq("code", code);
  if (removed.error) throw new Error(`[e2e:currency] ${code} reap: ${removed.error.message}`);
  releaseCountryCode(code.slice(0, 2));
}
