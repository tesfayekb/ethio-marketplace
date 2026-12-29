import type { JobName } from "@/lib/schemas/jobs";
import { ownValue } from "@/lib/own-key";
import { splitRefusal } from "@/lib/refusal";
import { clientError, ok, upstreamUnavailable } from "@/server/answer";
import type { RouteContext } from "@/server/route";
import { runAdTranslationJob } from "@/server/jobs/ad-translation-run";
import { runFxFetch } from "@/server/jobs/fx-fetch";
import { runNameCheckCatchup, type RunResult } from "@/server/jobs/name-check-catchup";
import { runNoticeSendJob } from "@/server/jobs/notice-send";
import { runScreeningJob } from "@/server/jobs/screening-run";
import { runScreeningTestJob } from "@/server/jobs/screening-test-run";
import { runSearchWords } from "@/server/jobs/search-words";
import { runStoragePurge } from "@/server/jobs/storage-purge";
import { runChannelPostsJob } from "@/server/jobs/channel-posts";
import { runDeskLearnJob } from "@/server/desk/learn";
import { runTelegramSendJob } from "@/server/jobs/telegram-send";
import { jobSignatureVerdict, type JobRefusal } from "@/server/jobs/signature";
import { log } from "@/server/log";
import { siteOrigin } from "@/server/site-origin";

/**
 * N1b-1 (INC-977, concern A) — THE SCHEDULED JOBS' ONE HANDLER, for every route
 * under /api/public/jobs/ (the jobs guard, scripts/conformance/jobs.test.ts).
 * ONE caller (pg_cron → public.job_call → pg_net), ONE secret (JOB_SECRET here,
 * job_secret in Vault), ONE heartbeat per run (job_runs). OWASP ASVS V13/V7.
 *
 *   1  the signature and the window (signature.ts) — BEFORE anything is read,
 *      spent, leased or called; a person's session never opens it
 *   2  the job's core, looked up in the registry below by its own key — a name
 *      the registry does not hold is refused before anything is claimed (#432)
 *   3  job_run_claim refuses a used, never-dispatched or out-of-window
 *      (job, ts) before the lease — a replay is refused, not just harmless
 *   4  the core runs
 *
 * Every refusal is the same constant 401 body. The answer is counts only
 * (INC-981: pg_net's response table is readable at the SQL level).
 */
/**
 * Stage 3 a2 — a core is also handed the site's origin (`siteOrigin(request)`, as the sitemap's
 * is: the address the database called when its host is one of the site's, else the canonical
 * origin; INC-1440): a job that writes a link to the site uses it; no stored origin exists and
 * none is invented.
 */
type Core = (
  admin: Awaited<ReturnType<RouteContext["service"]>>,
  run: string,
  origin: string,
) => Promise<RunResult>;
export const JOBS: Readonly<Record<JobName, Core>> = {
  "ad-translation-run": (admin, run) => runAdTranslationJob(admin, run),
  "fx-fetch": (admin, run) => runFxFetch(admin, run),
  "name-check-catchup": (admin, run) => runNameCheckCatchup(admin, run),
  "notice-send": (admin, run, origin) => runNoticeSendJob(admin, run, origin),
  "screening-run": (admin, run) => runScreeningJob(admin, run),
  "screening-test-run": (admin, run) => runScreeningTestJob(admin, run),
  "search-words": (admin, run) => runSearchWords(admin, run),
  "storage-purge": (admin, run) => runStoragePurge(admin, run),
  "telegram-send": (admin, run, origin) => runTelegramSendJob(admin, run, origin),
  "channel-posts": (admin, run, origin) => runChannelPostsJob(admin, run, origin),
  "desk-learn": (admin, run) => runDeskLearnJob(admin, run),
};

export const refused = (): Response => clientError("unauthorized", 401);

/**
 * INC-1000 — one typed line per refusal, for the operator's logs; the caller still gets
 * DEC-285's one constant 401. Only the job's name and the reason: never a secret, a
 * signature, a timestamp or a header.
 */
export function logRefusal(job: string, reason: JobRefusal | "replay" | "unknown_job"): void {
  const name = Object.hasOwn(JOBS, job) ? job : "unknown";
  log.warn(`[job-refused] ${name} ${reason}`);
}

export async function jobHandler(
  ctx: RouteContext<unknown, { job: string }, unknown>,
): Promise<Response> {
  const { job } = ctx.params;
  const verdict = jobSignatureVerdict({
    job,
    timestamp: ctx.request.headers.get("x-job-timestamp"),
    signature: ctx.request.headers.get("x-job-signature"),
    secret: process.env["JOB_SECRET"],
    nowSeconds: Math.floor(Date.now() / 1000),
  });
  if (!verdict.ok) {
    logRefusal(job, verdict.reason);
    return refused();
  }
  const ts = verdict.ts;
  const core = ownValue<Core>(JOBS, job);
  if (core === undefined) {
    logRefusal(job, "unknown_job");
    return refused();
  }

  const admin = await ctx.service();
  const claim = await admin.rpc("job_run_claim", { p_job: job, p_ts: ts });
  if (claim.error) {
    // job_run_claim refuses a stale window or a replay as `refused:<why>`, read by its code.
    const claimRefusal = splitRefusal((claim.error.message ?? "").trim());
    if (claimRefusal.key === "refused" && claimRefusal.tail !== undefined) {
      logRefusal(job, "replay");
      return refused();
    }
    return upstreamUnavailable(ctx.path, "job_run_claim", claim.status ?? 0);
  }
  const run = claim.data;
  const result = await core(admin, run, siteOrigin(ctx.request));
  return ok({
    outcome: result.outcome,
    asked: result.asked,
    clean: result.clean,
    imitates: result.imitates,
    unavailable: result.unavailable,
  });
}
