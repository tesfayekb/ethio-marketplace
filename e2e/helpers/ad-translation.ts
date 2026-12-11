import { createHash } from "node:crypto";
import { SCRATCH_PREFIXES } from "./scratch";
import { homeIn, pipelineMove, type PipelineMarket } from "./screening-moves";
import { seedAd, type ScreeningReap, type ScreeningSeller } from "./screening-paths";
import { adminClient } from "./users";

/**
 * CURSOR STAGE 2 B8 (DEC-149, DEC-565) — THE FIXTURES OF THE AD TRANSLATION'S QUEUE AND DOORS
 * (ATJ-1 to ATJ-6, e2e/ad-translation-jobs.spec.ts). One place for what the tests need beside
 * the screening helpers (K1): a scratch TARGET language (public, with the AI approval and its
 * stamps, so the enqueue and the claim read it as a language to translate into), an ad moved into
 * `active` by the pipeline's own doors (the state machine, never a status write), and the reads
 * and the claim of one job.
 *
 * Every row made here is a scratch row. A scratch language is written only by a `@global-state`
 * test (it joins the public list every page reads, CF-LANES-4), is registered in the caller's list
 * BEFORE the step that can fail, and is removed by `reapTargets` AFTER the ads: a language that
 * holds a translation cannot be removed first.
 */

const LETTERS = "abcdefghijklmnopqrstuvwxyz";

function fail(step: string, message: string): never {
  throw new Error(`[e2e:ad-translation] ${step} failed: ${message}`);
}

/** A value as an object, or null (an array is not one). */
export function objectOf(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? Object.fromEntries(Object.entries(value))
    : null;
}

/** The hex sha256 of a text: the hash the doors keep of each field a translation was made from. */
export function sha256Hex(text: string): string {
  return createHash("sha256").update(text, "utf8").digest("hex");
}

/**
 * What a scratch language is, as far as the queue reads it: a `target` is public and holds the AI
 * approval (the enqueue's targets), `unapproved` is public without it, `unpublished` holds the
 * approval and is not public.
 */
export type TargetKind = "target" | "unapproved" | "unpublished";

/**
 * A scratch language of the kind, its code made of letters alone (the verdict's `language` takes
 * `^[a-z]{2,8}$`): a `q` and seven random letters. Registered in `codes` first.
 */
export async function scratchTarget(codes: string[], kind: TargetKind = "target"): Promise<string> {
  let code = "q";
  for (let place = 0; place < 7; place += 1)
    code += LETTERS.charAt(Math.floor(Math.random() * LETTERS.length));
  codes.push(code);
  const approved = kind !== "unapproved";
  const stamp = { task: "translation", version: 1, model: `${SCRATCH_PREFIXES.dash}scratch` };
  const made = await adminClient()
    .from("languages")
    .insert({
      code,
      name_en: `E2E ad translation ${code}`,
      name_native: "E2E",
      enabled_admin: false,
      enabled_public: kind !== "unpublished",
      ai_approval: approved,
      ai_approval_tasks: approved ? [stamp] : null,
    });
  if (made.error) fail(`the scratch language ${code}`, made.error.message);
  return code;
}

/** Removes the scratch languages (the ads that hold a translation in one are removed first). */
export async function reapTargets(codes: string[]): Promise<void> {
  for (const code of codes.splice(0)) {
    const gone = await adminClient().from("languages").delete().eq("code", code);
    if (gone.error) fail(`removing the scratch language ${code}`, gone.error.message);
  }
}

/**
 * A verdict that names the ad's language, as the screening judge leaves it, written before the ad
 * moves: the enqueue leaves that language out of the ad's targets. Its fingerprint is no ad's own, so
 * no job of the ad reads it as a standing decision.
 */
async function plantLanguageVerdict(listingId: string, language: string): Promise<void> {
  const planted = await adminClient()
    .from("screening_verdicts")
    .insert({
      item_kind: "listing",
      item_id: listingId,
      listing_id: listingId,
      pass: "first",
      fingerprint: "d".repeat(64),
      risk: 0.1,
      decision: "pass",
      model: `${SCRATCH_PREFIXES.dash}scratch`,
      rules_version: `${SCRATCH_PREFIXES.dash}scratch`,
      language,
    });
  if (planted.error) fail(`the verdict naming ${language}`, planted.error.message);
}

/**
 * An ad of the seller, homed in the market, moved into `active` by the pipeline's own doors (a
 * planted second-judge pass, applied by `screening_apply`): the move the trigger `ad_translation_entry`
 * reads. `language` plants a verdict that names the ad's language first; `description` is the ad's
 * description when it is not the seed's.
 */
export async function liveAd(
  reap: ScreeningReap,
  seller: ScreeningSeller,
  market: PipelineMarket,
  options: { language?: string; description?: string } = {},
): Promise<string> {
  const ad = await seedAd(
    reap,
    seller,
    "screening",
    options.description === undefined ? {} : { description: options.description },
  );
  await homeIn(ad, market);
  if (options.language !== undefined) await plantLanguageVerdict(ad, options.language);
  const moved = await pipelineMove(ad, "pass");
  if (!moved.applied)
    fail("moving the ad into active", moved.error ?? moved.reason ?? "not applied");
  return ad;
}

/** The ad's jobs of the queue, as the tests read them. */
export async function jobRows(listingId: string) {
  const { data, error } = await adminClient()
    .from("ad_translation_jobs")
    .select(
      "id, language, state, tries, last_failure, last_codes, run_after, claim_token, claimed_at, lease_until",
    )
    .eq("listing_id", listingId);
  if (error) fail("reading the ad's jobs", error.message);
  return data ?? [];
}

/** The ad's job for one language; a missing job is a failure naming it. */
export async function jobOf(listingId: string, language: string) {
  const job = (await jobRows(listingId)).find((row) => row.language === language);
  if (job === undefined) fail("reading the ad's job", `no job for ${language}`);
  return job;
}

/** The translation the ad holds in one language, or null. */
export async function translationOf(listingId: string, language: string) {
  const { data, error } = await adminClient()
    .from("listing_translations")
    .select("fingerprint, title, description, answers, sources, checked")
    .eq("listing_id", listingId)
    .eq("language", language);
  if (error) fail("reading the ad's translation", error.message);
  return data?.[0] ?? null;
}

/**
 * The job made the first of the table's due jobs (a queued job whose time has come), so that a claim
 * of one takes it and no other.
 */
export async function dueFirst(jobId: string): Promise<void> {
  const moved = await adminClient()
    .from("ad_translation_jobs")
    .update({ run_after: "2000-01-01T00:00:00Z" })
    .eq("id", jobId)
    .eq("state", "queued")
    .select("id");
  if (moved.error) fail("moving the job to the front", moved.error.message);
  if (moved.data?.length !== 1) fail("moving the job to the front", "the job is not queued");
}

/**
 * The claim door's one object for the job: the job is made first in line, `ad_translation_claim(1)`
 * is called, and its one answer must be this job's. The object is answered whole, as the door
 * wrote it.
 */
export async function claimOne(jobId: string): Promise<Record<string, unknown>> {
  await dueFirst(jobId);
  const answer = await adminClient().rpc("ad_translation_claim", { p_limit: 1 });
  if (answer.error) fail("ad_translation_claim", answer.error.message);
  const list = Array.isArray(answer.data) ? answer.data : [];
  const claimed = objectOf(list[0]);
  if (list.length !== 1 || claimed === null || claimed["job"] !== jobId)
    fail("ad_translation_claim", `answered ${list.length} object(s), not the job ${jobId}`);
  return claimed;
}

/** A claimed job's token, narrowed. */
export function claimOf(claimed: Record<string, unknown>): string {
  const token = claimed["claim"];
  if (typeof token !== "string") fail("the claimed job", "it holds no token");
  return token;
}
