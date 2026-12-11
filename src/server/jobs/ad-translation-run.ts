import { z } from "zod";
import { splitRefusal } from "@/lib/refusal-split";
import { aiCall } from "@/server/ai/gateway";
import { aiGate } from "@/server/ai/meter";
import { runLeasedJob, type Admin, type JobRun, type LeasedJob } from "@/server/jobs/job-core";
import type { RunOutcome, RunResult } from "@/server/jobs/name-check-catchup";
import { checkAdText, type TranslationCheckCode } from "@/server/translation-checks";
import { kitMaterialOf, kitOf, type Kit } from "@/server/translation-pipeline";

/**
 * Stage 2 B8 (DEC-149, DEC-565; work pack Part 2, laws 6, 7, 14 and 19) — THE AD TRANSLATION RUN, the
 * scheduled job that puts a live ad's own words into the other site languages. A job of the one job
 * core (`runLeasedJob`, src/server/jobs/job-core.ts); runs only after the jobs route verified the
 * signature and claimed the run (src/server/jobs/route.ts).
 *
 *   1  the gate of the feature `ad_translation` answers before any claim: switched off or spent, the
 *      run claims nothing (the jobs wait in their table; a translation is never a moderation event)
 *   2  `ad_translation_claim` hands at most BATCH jobs: the ad's text (title, description, the written
 *      answers), the fingerprint it was read with, the target language's kit, the ad's language when a
 *      verdict named it, and the language's earlier translation of the same ad with the hash of each
 *      field it was made from
 *   3  a field whose text is unchanged since the earlier translation keeps its translation (DEC-149: on
 *      an edit only the changed fields are translated again); the others go to the model in one call
 *   4  law 6 in code (`checkAdText`) on every field before anything is stored: a failed check stores
 *      nothing and the reader keeps seeing the original
 *   5  `ad_translation_record` stores one language's text with the fingerprint and the field hashes, or
 *      the failed try (three, then the job closes failed), or `same` when the ad is already written in
 *      that language; the door refuses a translation of content the ad no longer has
 *
 * The run's figures: `asked` the jobs claimed, `clean` the jobs closed translated or same,
 * `unavailable` the failed tries, `imitates` none. No line carries an ad's text (INC-981).
 */
export const JOB = "ad-translation-run";
const PATH = "/api/public/jobs/ad-translation-run";
export const BATCH = 10;
/** No new job starts after this, so a run ends inside pg_net's minute (M6). */
export const STOP_NEW_AFTER_MS = 40_000;

/** Why a try failed, as the record door takes it (its closed list). */
export const AD_TRANSLATION_FAILURES = [
  "unavailable",
  "timeout",
  "unusableAnswer",
  "providerBlocked",
  "checks",
] as const;
export type AdTranslationFailure = (typeof AD_TRANSLATION_FAILURES)[number];

const TEXT = z.string().max(10_000);
const claimedJob = z
  .object({
    job: z.string().uuid(),
    claim: z.string().uuid(),
    listing: z.string().uuid(),
    target: z.string().min(2).max(40),
    source_language: z.string().min(2).max(40).nullable(),
    fingerprint: z.string().regex(/^[0-9a-f]{64}$/),
    texts: z.object({ title: TEXT, description: TEXT, answers: z.record(z.string(), TEXT) }),
    previous: z
      .object({
        sources: z.record(z.string(), z.string()),
        title: TEXT,
        description: TEXT,
        answers: z.record(z.string(), TEXT),
      })
      .nullable(),
    kit: z.unknown(),
  })
  .strict();
const claimAnswer = z.array(claimedJob).max(BATCH);
export type ClaimedTranslation = z.infer<typeof claimedJob>;

const recordAnswer = z.object({ ok: z.literal(true) }).passthrough();

/** One field of an ad: `title`, `description` or `answers.<key>`. */
type Field = { key: string; text: string };

export function fieldsOf(texts: ClaimedTranslation["texts"]): Field[] {
  return [
    { key: "title", text: texts.title },
    { key: "description", text: texts.description },
    ...Object.keys(texts.answers)
      .sort()
      .map((key) => ({ key: `answers.${key}`, text: texts.answers[key] ?? "" })),
  ].filter((field) => field.text.trim() !== "");
}

function previousText(previous: NonNullable<ClaimedTranslation["previous"]>, key: string) {
  if (key === "title") return previous.title;
  if (key === "description") return previous.description;
  return previous.answers[key.slice("answers.".length)];
}

export async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

export type TranslationDoors = {
  claim: (limit: number) => Promise<ClaimedTranslation[]>;
  record: (args: {
    p_job: string;
    p_claim: string;
    p_fingerprint: string;
    p_outcome: "translated" | "same" | "failed";
    p_title: string | null;
    p_description: string | null;
    p_answers: Record<string, string> | null;
    p_sources: Record<string, string> | null;
    p_failure: AdTranslationFailure | null;
    p_codes: TranslationCheckCode[] | null;
  }) => Promise<{ ok: true } | { ok: false; code: string }>;
};

/** The two service-only doors over the run's client; an answer out of shape throws (the run fails). */
export function translationDoors(admin: Admin): TranslationDoors {
  return {
    claim: async (limit) => {
      const { data, error } = await admin.rpc("ad_translation_claim", { p_limit: limit });
      if (error) throw new Error(`ad_translation_claim: ${error.message}`);
      const parsed = claimAnswer.safeParse(data);
      if (!parsed.success) throw new Error("ad_translation_claim: answer out of shape");
      return parsed.data;
    },
    record: async (args) => {
      // A null argument is left out: the door's defaulted parameters read it as none.
      const { data, error } = await admin.rpc("ad_translation_record", {
        p_job: args.p_job,
        p_claim: args.p_claim,
        p_fingerprint: args.p_fingerprint,
        p_outcome: args.p_outcome,
        ...(args.p_title === null ? {} : { p_title: args.p_title }),
        ...(args.p_description === null ? {} : { p_description: args.p_description }),
        ...(args.p_answers === null ? {} : { p_answers: args.p_answers }),
        ...(args.p_sources === null ? {} : { p_sources: args.p_sources }),
        ...(args.p_failure === null ? {} : { p_failure: args.p_failure }),
        ...(args.p_codes === null ? {} : { p_codes: args.p_codes }),
      });
      if (error) return { ok: false, code: splitRefusal(error.message).key };
      if (!recordAnswer.safeParse(data).success)
        throw new Error("ad_translation_record: answer out of shape");
      return { ok: true };
    },
  };
}

type Translated =
  | { kind: "gate"; outcome: RunOutcome; reason: string }
  | { kind: "same" }
  | { kind: "failed"; failure: AdTranslationFailure; codes: TranslationCheckCode[] | null }
  | { kind: "translated"; texts: Map<string, string> };

/** One job: what is reused, what is asked, and what law 6 says of the answer. */
export async function translateJob(
  job: ClaimedTranslation,
  kit: Kit,
  call: typeof aiCall<"ad_translation"> = aiCall,
): Promise<{ result: Translated; sources: Record<string, string> }> {
  const fields = fieldsOf(job.texts);
  const sources: Record<string, string> = {};
  for (const field of fields) sources[field.key] = await sha256Hex(field.text);
  const texts = new Map<string, string>();
  const ask: Field[] = [];
  for (const field of fields) {
    const kept =
      job.previous !== null && job.previous.sources[field.key] === sources[field.key]
        ? previousText(job.previous, field.key)
        : undefined;
    if (kept !== undefined && kept.trim() !== "") texts.set(field.key, kept);
    else ask.push(field);
  }
  if (ask.length === 0) return { result: { kind: "translated", texts }, sources };

  const answer = await call(
    "ad_translation",
    {
      ...kitMaterialOf(kit, ask.map((field) => field.text).join("\n")),
      target: job.target,
      texts: ask.map((field) => field.text),
    },
    { actorId: null, path: PATH },
  );
  if (!answer.ok) {
    if (answer.reason === "reserved")
      return { result: { kind: "failed", failure: "unavailable", codes: null }, sources };
    if (answer.gate === true) {
      const outcome: RunOutcome =
        answer.reason === "featureOff"
          ? "switch_off"
          : answer.reason === "budget"
            ? "budget_spent"
            : "failed";
      return {
        result: {
          kind: "gate",
          outcome,
          reason: outcome === "failed" ? "gate_unreadable" : "mid_run",
        },
        sources,
      };
    }
    const failure: AdTranslationFailure =
      answer.reason === "timeout" ||
      answer.reason === "unusableAnswer" ||
      answer.reason === "providerBlocked"
        ? answer.reason
        : "unavailable";
    return { result: { kind: "failed", failure, codes: null }, sources };
  }
  const source = answer.value.source;
  if (source === job.target) return { result: { kind: "same" }, sources };
  const codes = new Set<TranslationCheckCode>();
  ask.forEach((field, index) => {
    const translation = answer.value.items.find((item) => item.n === index + 1)?.text ?? "";
    for (const code of checkAdText({
      original: field.text,
      translation,
      sourceLang: job.source_language ?? source,
      targetLang: job.target,
      keep: kit.keep,
    }))
      codes.add(code);
    texts.set(field.key, translation);
  });
  if (codes.size > 0)
    return { result: { kind: "failed", failure: "checks", codes: [...codes] }, sources };
  return { result: { kind: "translated", texts }, sources };
}

function answersOf(texts: Map<string, string>): Record<string, string> {
  const answers: Record<string, string> = {};
  for (const [key, text] of texts) if (key.startsWith("answers.")) answers[key.slice(8)] = text;
  return answers;
}

export async function translationWork(
  run: JobRun,
  doors: TranslationDoors,
  call: typeof aiCall<"ad_translation"> = aiCall,
  gate: typeof aiGate = aiGate,
): Promise<{ outcome: RunOutcome; reason: string | null }> {
  const started = run.now();
  const open = await gate("ad_translation", run.log);
  if (!open.on) {
    if (open.reason === "staff") return { outcome: "switch_off", reason: "ad_translation" };
    if (open.reason === "budget") return { outcome: "budget_spent", reason: "ad_translation" };
    return { outcome: "failed", reason: "ad_translation_unreadable" };
  }
  const jobs = await doors.claim(BATCH);
  for (const job of jobs) {
    if (run.now() - started > STOP_NEW_AFTER_MS) return { outcome: "ok", reason: "time_cap" };
    run.counts.asked += 1;
    const kit = kitOf(job.kit);
    const { result, sources } =
      kit === null
        ? {
            result: { kind: "failed", failure: "unavailable", codes: null } as Translated,
            sources: {},
          }
        : await translateJob(job, kit, call);
    if (result.kind === "gate") return { outcome: result.outcome, reason: result.reason };
    const base = { p_job: job.job, p_claim: job.claim, p_fingerprint: job.fingerprint };
    const recorded =
      result.kind === "translated"
        ? await doors.record({
            ...base,
            p_outcome: "translated",
            p_title: result.texts.get("title") ?? "",
            p_description: result.texts.get("description") ?? "",
            p_answers: answersOf(result.texts),
            p_sources: sources,
            p_failure: null,
            p_codes: null,
          })
        : await doors.record({
            ...base,
            p_outcome: result.kind,
            p_title: null,
            p_description: null,
            p_answers: null,
            p_sources: null,
            p_failure: result.kind === "failed" ? result.failure : null,
            p_codes: result.kind === "failed" ? result.codes : null,
          });
    if (!recorded.ok) {
      run.counts.unavailable += 1;
      run.log(`ad_translation_record ${job.job}: ${recorded.code}`);
    } else if (result.kind === "failed") run.counts.unavailable += 1;
    else run.counts.clean += 1;
  }
  return { outcome: "ok", reason: null };
}

const TRANSLATION: LeasedJob = {
  job: JOB,
  path: PATH,
  work: (run) => translationWork(run, translationDoors(run.admin)),
};

export async function runAdTranslationJob(
  admin: Admin,
  run: string,
  deps: { now?: () => number; holder?: string } = {},
): Promise<RunResult> {
  return runLeasedJob(TRANSLATION, admin, run, deps);
}
