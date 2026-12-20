import { expect } from "../fixtures";
import { destroyCountry, scratchCountryCode, seedCountry } from "./countries";
import { userAssignedCodes } from "./country-slot";
import type { DoorCall } from "./door-callers";
import { doorAnswer } from "./door-answer";
import { SCRATCH_PREFIXES } from "./scratch";
import { asStaff } from "./staff-factor";
import { adminClient, grantScratchRole, leaseUser } from "./users";

/**
 * CURSOR STAGE 2 A1 (DEC-553) — THE TWO WAYS A TEST MOVES AN AD OUT OF REVIEW.
 *
 * Since the state law (`screening_gate`), the service role moves an ad out of `screening` only with a
 * verdict for exactly that content, while its market's `auto_decide.listing` switch is on. A test that
 * used to move a scratch ad as the service therefore takes one of two moves, and this file is the one
 * place that holds both (K1):
 *
 * - THE REVIEWER'S MOVE — what a person does. A scratch person holds `listings:review` through
 *   `grantScratchRole`, signs in with a session that used its second factor (`asStaff`) and calls
 *   `admin_review_listing` as that person. The door writes the person's verdict itself.
 * - THE PIPELINE'S MOVE — what the worker does, with no session. The service client walks one job
 *   through `screening_claim`, `screening_record` and `screening_apply`, in a SCRATCH market (a
 *   user-assigned code, `seedCountry`) whose `auto_decide.listing` row this file writes and removes.
 *   No row of a real market's dial is ever written, and the site's dial is never touched.
 *
 * `pass` is the one decision the worker's routing cannot reach while the pass marks are sealed at 0 (a
 * judged answer passes only under its mark, and a market row may not sit outside the site's limits), so
 * a `pass` is the verdict row the table accepts from the service role (an insert; the table is
 * append-only), recorded under this file's own rules version and then applied by the same door. `refuse`
 * and `hold` are driven through the doors' own answers.
 *
 * Every row made here is a scratch row: the caller reaps it (`reapRoles`, `PipelineMarket.remove`).
 */

/** The code half of the rules version this file claims under; the claim door adds the market's policy half. */
const RULES_VERSION = `${SCRATCH_PREFIXES.dash}moves`;

/** The decisions of the pipeline's move. */
export type PipelineDecision = "pass" | "refuse" | "hold";

/** A scratch person who may review, signed in at aal2. */
export type Reviewer = Awaited<ReturnType<typeof asStaff>>;

/** A scratch market whose `auto_decide.listing` switch is on, and the means to remove it. */
export type PipelineMarket = { code: string; remove: () => Promise<void> };

function fail(step: string, message: string): never {
  throw new Error(`[e2e:moves] ${step} failed: ${message}`);
}

function objectOf(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? Object.fromEntries(Object.entries(value))
    : null;
}

/**
 * A scratch policy code of a scratch market: its name starts `e2e_`, so the reaper reads it too. A code
 * that `refuses` something has a meaning, so the worker's claim lists it for the judges; one with none
 * (the default) is only a code.
 */
export async function plantPolicyCode(
  market: Pick<PipelineMarket, "code">,
  kind: "severe" | "rule" | "fixable",
  active = true,
  refuses = "",
): Promise<string> {
  const code = `${SCRATCH_PREFIXES.underscore}${kind}_${Math.random().toString(36).slice(2, 8)}`;
  const planted = await adminClient()
    .from("screening_policy")
    .insert({ code, kind, country_code: market.code, active, refuses });
  if (planted.error) fail(`the policy code ${code}`, planted.error.message);
  return code;
}

/**
 * INC-1642 (DEC-642 (4)): a refusal names the rule it rests on. The refusal walk with no flagged codes refuses
 * at the second pass on one of the ad's market's own scratch `rule` codes: the first such active code, or one
 * planted now. Only a scratch market takes a planted code (a real market's rulebook is never a fixture, G27);
 * an ad homed in a real market fails here, named.
 */
async function marketRuleOf(listingId: string): Promise<string> {
  const supabase = adminClient();
  const home = await supabase.from("listings").select("home_country_code").eq("id", listingId);
  const country = home.data?.[0]?.home_country_code;
  if (home.error || typeof country !== "string") {
    fail("reading the ad's market", home.error?.message ?? "no home market");
  }
  const found = await supabase
    .from("screening_policy")
    .select("code")
    .eq("country_code", country)
    .eq("kind", "rule")
    .eq("active", true)
    .order("code", { ascending: true });
  if (found.error) fail("reading the market's rule codes", found.error.message);
  const existing = (found.data ?? [])
    .map((row) => row.code)
    .find((code) => code.startsWith(SCRATCH_PREFIXES.underscore));
  if (typeof existing === "string") return existing;
  if (!userAssignedCodes().includes(country)) {
    fail(
      "the refusal walk",
      `the ad's market ${country} is not a scratch market; home the ad in one (homeIn) so a rule code can be planted`,
    );
  }
  return plantPolicyCode({ code: country }, "rule");
}

/** The reviewer's move, part 1: a scratch person with `listings:review`, whose role the caller reaps. */
export async function scratchReviewer(reap: string[]): Promise<Reviewer> {
  const person = await leaseUser();
  await grantScratchRole(person.id, [["listings", "review"]], reap);
  return asStaff(person);
}

/** The reviewer's move, part 2: the door, as that person. */
export async function reviewMove(
  reviewer: Reviewer,
  listingId: string,
  status: "active" | "rejected" | "held",
): Promise<DoorCall> {
  // A rejection is a removal's decision (DEC-469): it names a reason from the remove list.
  return reviewer.rpc("admin_review_listing", {
    p_listing_id: listingId,
    p_new_status: status,
    ...(status === "rejected" ? { p_reason: "rules" } : {}),
  });
}

/** Removes the scratch roles `scratchReviewer` made (their permissions and assignments first). */
export async function reapRoles(roleIds: string[]): Promise<void> {
  const supabase = adminClient();
  for (const roleId of roleIds.splice(0)) {
    const permissions = await supabase.from("role_permissions").delete().eq("role_id", roleId);
    if (permissions.error) fail("role_permissions reap", permissions.error.message);
    const assigned = await supabase.from("user_roles").delete().eq("role_id", roleId);
    if (assigned.error) fail("user_roles reap", assigned.error.message);
    const role = await supabase.from("roles").delete().eq("id", roleId);
    if (role.error) fail("role reap", role.error.message);
  }
}

/**
 * A scratch market with its own `auto_decide.listing` row switched on. The row goes with the market on
 * removal: the one remover takes a market's dial rows before its country (INC-1535).
 */
export async function openPipelineMarket(): Promise<PipelineMarket> {
  const code = await scratchCountryCode();
  await seedCountry(code);
  const dial = await adminClient().from("screening_dials").insert({
    dial: "auto_decide.listing",
    country_code: code,
    value: 1,
    floor: 0,
    ceiling: 1,
    is_switch: true,
    sealed: true,
  });
  if (dial.error) {
    await destroyCountry(code);
    fail(`the switch of ${code}`, dial.error.message);
  }
  return {
    code,
    // The market's dial rows go with it, by the one remover (INC-1535).
    remove: async () => {
      await destroyCountry(code);
    },
  };
}

/** An ad seeded elsewhere is judged under the market's switch once its home is that market. */
export async function homeIn(listingId: string, market: PipelineMarket): Promise<void> {
  const moved = await adminClient()
    .from("listings")
    .update({ home_country_code: market.code })
    .eq("id", listingId);
  if (moved.error) fail(`homing ${listingId} in ${market.code}`, moved.error.message);
}

/** The ad's one open job, made the first in line so that a claim of one takes it and no other. */
export async function jobFirst(listingId: string): Promise<string> {
  const supabase = adminClient();
  const { data, error } = await supabase
    .from("screening_jobs")
    .select("id")
    .eq("item_id", listingId)
    .in("state", ["queued", "claimed"]);
  if (error) fail("reading the job", error.message);
  const rows = data ?? [];
  expect(rows, `[e2e:moves] the ad has one open job`).toHaveLength(1);
  const id = String(rows[0]?.id);
  const expired = await supabase
    .from("screening_jobs")
    .update({ lease_until: "2000-01-01T00:00:00Z" })
    .eq("id", id)
    .eq("state", "claimed");
  if (expired.error) fail("expiring a stranded claim", expired.error.message);
  const first = await supabase
    .from("screening_jobs")
    .update({ run_after: "2000-01-01T00:00:00Z" })
    .eq("id", id)
    .in("state", ["queued", "claimed"]);
  if (first.error) fail("moving the job to the front", first.error.message);
  return id;
}

/**
 * The claim door's one job: its id, its stage, its fingerprint, its claim token and the rules version
 * it was claimed under (the token is what the record and apply doors take, INC-1542). The claim is
 * AIMED at the job (`p_job`, INC-1518): two moves running side by side, each with its own ad's job
 * due, no longer take each other's job. The version is the claim's own answer (the code half and the
 * market's policy half), and every answer recorded for the job carries it.
 */
export async function claimOne(
  jobId: string,
): Promise<{ stage: string; fingerprint: string; rulesVersion: string; claim: string }> {
  const answer = await adminClient().rpc("screening_claim", {
    p_limit: 1,
    p_rules_version: RULES_VERSION,
    p_job: jobId,
  });
  const body = doorAnswer(answer, "screening_claim");
  const jobs = Array.isArray(body["jobs"]) ? body["jobs"] : [];
  const job = objectOf(jobs[0]);
  if (
    job === null ||
    job["job"] !== jobId ||
    typeof job["stage"] !== "string" ||
    typeof job["fingerprint"] !== "string" ||
    typeof job["claim"] !== "string" ||
    typeof job["rules_version"] !== "string"
  ) {
    fail("screening_claim", `answered ${JSON.stringify(body)} for job ${jobId}`);
  }
  return {
    stage: job["stage"],
    fingerprint: job["fingerprint"],
    rulesVersion: job["rules_version"],
    claim: job["claim"],
  };
}

async function record(
  jobId: string,
  claim: string,
  fingerprint: string,
  pass: "rules" | "first" | "second",
  answer: Record<string, unknown>,
  rulesVersion: string,
): Promise<Record<string, unknown>> {
  const done = await adminClient().rpc("screening_record", {
    p_job: jobId,
    p_claim: claim,
    p_fingerprint: fingerprint,
    p_pass: pass,
    p_answer: { ...answer, rules_version: rulesVersion },
  });
  return doorAnswer(done, `screening_record ${pass}`);
}

/**
 * What a planted `pass` verdict records of the second judge's read: its `fit` (the photos word in it
 * is the record that the judge was given the photos, and only a verdict that holds it shows a doubted
 * photo, DEC-611) and its `codes` (a `photos` code names a photo that stays hidden).
 */
export type PlantedRead = {
  fit?: { category: string; photos?: string };
  codes?: ReadonlyArray<{ code: string; box: string; evidence: string }>;
};

/**
 * The pipeline's move: one decision for the ad, recorded and applied by the worker's own doors. The ad's
 * home market must be a `PipelineMarket` (else the apply is a shadow and moves nothing). Answers
 * `{ error }` as a door call does (null when the door answered yes), whether the move `applied`, and
 * the door's `reason` when it did not (`shadow`, `stale`). A `refuse` with `flagged` codes is the
 * rules check's own refusal on those codes (a scratch `fixable` code is a refusal that says what to
 * edit); with none it walks the three passes and the second judge names one of the market's own scratch
 * `rule` codes, so the refusal names its rule (INC-1642). A `pass` is the second judge's planted verdict, which
 * records `read` and, left out, neither a fit nor a code, as before.
 */
export async function pipelineMove(
  listingId: string,
  decision: PipelineDecision,
  flagged: ReadonlyArray<{ code: string; box: string }> = [],
  read: PlantedRead = {},
): Promise<{ error: string | null; applied: boolean; reason: string | null }> {
  const supabase = adminClient();
  // The rule a refusal with no flagged codes names, read (or planted) before the claim (INC-1642).
  const secondRule =
    decision === "refuse" && flagged.length === 0 ? await marketRuleOf(listingId) : null;
  const jobId = await jobFirst(listingId);
  // The claim's token: the apply door takes only the holder of the job's live claim.
  let claim: string;
  if (decision === "pass") {
    // The verdict the routing cannot reach under sealed marks: for exactly this content, then applied.
    const fingerprint = await supabase.rpc("screening_fingerprint", {
      p_kind: "listing",
      p_item: listingId,
    });
    if (fingerprint.error || typeof fingerprint.data !== "string") {
      fail("screening_fingerprint", fingerprint.error?.message ?? "no fingerprint");
    }
    // The claim reuses a standing decision only under the version it computes now: the code half and
    // the policy half of the ad's own market, so the verdict is planted under that version.
    const home = await supabase.from("listings").select("home_country_code").eq("id", listingId);
    const country = home.data?.[0]?.home_country_code;
    if (home.error || typeof country !== "string") {
      fail("reading the ad's market", home.error?.message ?? "no home market");
    }
    const version = await supabase.rpc("screening_rules_version", {
      p_code_version: RULES_VERSION,
      p_country: country,
    });
    if (version.error || typeof version.data !== "string") {
      fail("screening_rules_version", version.error?.message ?? "no version");
    }
    const planted = await supabase.from("screening_verdicts").insert({
      item_kind: "listing",
      item_id: listingId,
      listing_id: listingId,
      pass: "second",
      fingerprint: fingerprint.data,
      decision: "pass",
      rules_version: version.data,
      risk: 0,
      ...(read.fit === undefined ? {} : { fit: read.fit }),
      ...(read.codes === undefined ? {} : { codes: read.codes }),
    });
    if (planted.error) fail("planting the verdict", planted.error.message);
    const claimed = await claimOne(jobId);
    expect(claimed.stage, "[e2e:moves] a judged job goes straight to its apply").toBe("apply");
    claim = claimed.claim;
  } else {
    const claimed = await claimOne(jobId);
    expect(claimed.stage, "[e2e:moves] a new job starts at the rules check").toBe("rules");
    claim = claimed.claim;
    if (decision === "hold") {
      await record(
        jobId,
        claimed.claim,
        claimed.fingerprint,
        "rules",
        { codes: [{ code: "child_safety", box: "title", evidence: SCRATCH_PREFIXES.stem }] },
        claimed.rulesVersion,
      );
    } else if (flagged.length > 0) {
      // A flagged rules check decides at once: any code that is not severe is a refusal (screening_route_core).
      await record(
        jobId,
        claimed.claim,
        claimed.fingerprint,
        "rules",
        { codes: flagged.map((code) => ({ ...code, evidence: SCRATCH_PREFIXES.stem })) },
        claimed.rulesVersion,
      );
    } else {
      const version = claimed.rulesVersion;
      await record(jobId, claim, claimed.fingerprint, "rules", { codes: [] }, version);
      await record(jobId, claim, claimed.fingerprint, "first", { codes: [], risk: 1 }, version);
      if (secondRule === null) fail("the refusal walk", "no rule was read for the second pass");
      await record(
        jobId,
        claim,
        claimed.fingerprint,
        "second",
        { codes: [{ code: secondRule, box: "title", evidence: SCRATCH_PREFIXES.stem }], risk: 1 },
        version,
      );
    }
  }
  const applied = await supabase.rpc("screening_apply", {
    p_job: jobId,
    p_claim: claim,
  });
  if (applied.error) return { error: applied.error.message, applied: false, reason: null };
  const body = objectOf(applied.data);
  if (body === null || body["ok"] !== true) {
    return {
      error: `screening_apply refused: ${JSON.stringify(applied.data)}`,
      applied: false,
      reason: null,
    };
  }
  return {
    error: null,
    applied: body["applied"] === true,
    reason: typeof body["reason"] === "string" ? body["reason"] : null,
  };
}
