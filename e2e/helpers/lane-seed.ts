import { adminClient } from "./users";

/**
 * CURSOR STAGE 2 B12, PART B (DEC-627) — WHETHER THIS BACKEND CARRIES THE LANE SEED. CI's temporary
 * backends apply the lane seed (`screening-gates.sql`) after the migrations (it opens the site band
 * of `second.pass_mark`, the judges' switches and the ad translation's switch); ethio-staging never
 * does. A test that needs the gates open (SJA-13, SST-12, PLT-7) reads this and skips where they are
 * shut, and a precondition that names a gate shut (SJA-9, SST-5, SPT-4, PLT-1) reads it to know which
 * state it is judging. The answer comes from the rows themselves, never from the environment, and a
 * backend that is half seeded is a failure that names what it found: no test runs on a guess.
 *
 * Nothing here writes: no test turns a real switch or band (SEEDED GATES, CF-E2E-AI-1).
 */

/** The ceiling the seed gives the site's `second.pass_mark` (its band is [0, SEEDED_CEILING]). */
export const SEEDED_CEILING = 1;

/** The switches the seed turns on. */
const SEEDED_SWITCHES = ["ad_translation", "screening_first", "screening_second"] as const;

function fail(step: string, message: string): never {
  throw new Error(`[e2e:lane-seed] ${step} failed: ${message}`);
}

/** True on a backend that carries the seed, false on one that does not; a half-seeded one throws. */
export async function laneSeeded(): Promise<boolean> {
  const db = adminClient();
  const mark = await db
    .from("screening_dials")
    .select("value, floor, ceiling, sealed")
    .eq("dial", "second.pass_mark")
    .is("country_code", null);
  if (mark.error) fail("reading the site's second.pass_mark", mark.error.message);
  const switches = await db
    .from("ai_features")
    .select("feature, enabled")
    .in("feature", [...SEEDED_SWITCHES])
    .order("feature");
  if (switches.error) fail("reading the lane's switches", switches.error.message);
  const row = mark.data?.[0];
  if (mark.data?.length !== 1 || row === undefined)
    fail("reading the site's second.pass_mark", `${mark.data?.length ?? 0} rows, expected one`);
  const on = (switches.data ?? []).filter((feature) => feature.enabled).length;
  if ((switches.data ?? []).length !== SEEDED_SWITCHES.length)
    fail(
      "reading the lane's switches",
      `${switches.data?.length ?? 0} rows, expected ${SEEDED_SWITCHES.length}`,
    );
  const open = row.sealed === true && row.ceiling === SEEDED_CEILING;
  const shut = !row.sealed && row.ceiling === 0;
  if (open && on === SEEDED_SWITCHES.length) return true;
  if (shut && on === 0) return false;
  return fail(
    "judging the backend",
    `half seeded: band ${row.floor}..${row.ceiling} sealed ${String(row.sealed)}, ${on} of ${SEEDED_SWITCHES.length} switches on`,
  );
}
