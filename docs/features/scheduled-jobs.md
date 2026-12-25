# Scheduled server jobs (INC-977, Foundations N1b-1)

One mechanism for a server task that runs on a schedule (register row 72).

## The path

1. pg_cron runs `SELECT public.job_call('<job>')` (`name-check-catchup`: every 15 minutes).
2. `job_call` (service-only) reads `job_secret` and `job_base_url` from Vault. When either is missing, it writes a `not_configured` heartbeat and calls nothing. This is how staging and CI's temporary backends run, always. Otherwise it writes a `dispatched` row and posts to `<base>/api/public/jobs/<job>` through pg_net, with a 60 s timeout. The request carries `X-Job-Timestamp` and `X-Job-Signature` = hex(HMAC-SHA256(`job.ts`, secret)); the secret never travels.
3. `POST /api/public/jobs/$job` (`jobHandler`, src/server/jobs/route.ts):
   - The signature and the window come first (300 s old to 60 s ahead). Both hex strings are hashed with SHA-256 and the digests compared with timingSafeEqual. A missing `JOB_SECRET` refuses like a bad signature.
   - `job_run_claim` then refuses a used or never-dispatched `(job, ts)`, before the lease.
   - Every refusal is the same `401 {"error":"unauthorized"}`. Nothing is read, spent, leased or called before it.
   - The answer holds counts only. pg_net's response table is readable at the SQL level (INC-981).
4. The job's core runs, from the `JOBS` registry.

## The seller-name catch-up (`src/server/jobs/name-check-catchup.ts`)

- **Order of checks:** the pause comes first, then the lease (120 s, longer than a run).
- **The batch:** at most 20 `unchecked` names, least recently tried first (never tried first), then the oldest `since`.
- **Asking:** each name goes through `aiCall("name_check")`. A switch that is off, or a spent budget, ends the run with that reason and marks nothing.
- **Marking:** each answer is marked through `name_check_mark` for the exact text asked. A failed call is marked `unavailable`.
- **Pausing:** 403 pauses the job with `policy`, and a second 429 with `rate_limit`. A 402 ends the run with
  `credits` and stores no pause: the provider's own state holds the next runs at the gate and frees them once it is
  paid (INC-1956).
- **Time limit:** no new name starts after 40 s.
- **Finishing:** the lease is released, and `job_run_finish` writes the counts once.

## The screening run (`src/server/jobs/screening-run.ts`; Stage 2, pull request B, part 2)

A `route` job (`screening-run`, in `JOB_NAMES` and `JOBS`) that walks due screening jobs through the three doors with the two judges (`docs/features/screening-judges.md`).

- **Order of checks:** the lease first (120 s, longer than a run; a lease answer that is not a boolean fails the run, INC-1383), then the gates inside the run, before any claim.
- **The batch:** four jobs a claim, until 30 s of the run have passed; no new claim after that.
- **Counts:** `asked`, `clean`, `imitates` (always 0) and `unavailable`; a job that changed under the run counts in none.
- **Ending:** a closed gate ends the run with its reason and uses no try; the lease is released and `job_run_finish` writes the counts once.

## The AI credit review (cursor-stage2-scr)

A `sql` job (`ai-credit-review`, every 15 minutes, core `ai_credit_review`): for each real provider it opens a
probe where the provider is stopped, records an assumed refill where auto-reload is due, tells staff of low
credit and deletes provider events older than 400 days (`docs/features/ai-gateway.md`).

## Retention

`job-runs-prune` runs daily at 04:41 UTC. It keeps 14 days of `job_runs`, plus each job's newest row whatever its age, and writes its own heartbeat to `job_runs_prune_runs`.

## Guards

- **JOBS-1/2:** every route under the jobs prefix is on `jobHandler`, with `auth: "none"` and no declared body or dial.
- **`scripts/check-outbound-calls.ts`** runs in local-backend-proof's smoke lane, with a self-test in ci.yml:
  - only `public.job_call` names a `net.*` function;
  - `[api] schemas` holds neither `net` nor `extensions`;
  - `extra_search_path` does not hold `net`. `extensions` stays there: it is the platform's default and governs lookup, not exposure.
  - It also makes a live request with `Accept-Profile` / `Content-Profile: net`, which must be refused with PGRST106.
  - Its allowlist (`scripts/conformance/outbound-calls-allowlist.txt`) expires with the CLI pin, which it reads through the pin's one reader, `scripts/ci/cli-pin.ts` (INC-1106).

## The registry and the runner (cursor bundle C2a, Part B)

- **`scheduled_jobs`** (service-only) holds one row per scheduled job: its name, its kind (`sql`: pg_cron calls the core through `job_run`; `route`: `job_call` dispatches the job's route), the core a `sql` job calls and its interval in seconds. `job_runs.job`, `job_leases.job` and `job_pauses.job` are foreign keys to it; no function or CHECK lists a job name any more.
- **`job_run(job)`** is the one runner of a `sql` job: it reads the registry row, calls the core by an identifier from the closed table and writes one `job_runs` row at the end (`ok` with `done` or `summary`, or `failed`). Every `sql` cron line is `SELECT public.job_run('<job>')`.
- **`job_health_core`** gains `overdue`: true when the job's newest run started more than `every_seconds * 2 + 300` seconds ago, or when it has none. **`admin_jobs_health()`** (staff, `services:view`) answers one `job_health_core(job, NULL)` per registry row, ordered by job.
- **CF-JOBS-1…4** (scripts/conformance/scheduled-jobs.test.ts): every cron line has a registry row with the same interval and runs the registry's runner (`job_run` for a `sql` job, `job_call` for a `route` job); no function body or CHECK names a job by a literal list.

## Incident pauses (cursor bundle C2a, Part C)

`pause_switches` (service-only) holds three rows: `signups`, `posting`, `reveals`, seeded not paused. `pause_state()` (public reader) answers `{signups, posting, reveals}`. `admin_set_pause(switch, paused)` (staff, `services:manage`, second factor, the `staff_config` dial) flips one and audits `pause.set`; an unknown switch refuses `badValue:switch`; a call that changes nothing writes nothing. The governed doors refuse `paused:<switch>` after their gate and before any read or write: `publish_listing`, `edit_my_listing` (only an edit that needs review) and `renew_listing` (`posting`), `reveal_listing_contact` (`reveals`); the sign-up hook `hook_before_user_created` answers `403 signupsPaused` while `signups` is paused (Auth holds one function per hook, so the existing hook carries the check; `scripts/ci/local-backend-config.toml` turns it on). The words: `post.refusal.postingPaused`, `adPage.contact.paused`, `auth.errorSignupsPaused`. **CF-PAUSE-1…9** (scripts/conformance/pause-switches.test.ts): every switch has its check in every governed door (the posting switch governs every function that writes `'screening'` into a listing's status), `door_refused` counts no dial for `paused`, a seller's own move into screening through `transition_listing` is refused `reviewerOnly`, the hook reads `signups` first and is closed to the browser, the local config names it.

## The photo-file purge (cursor bundle C2b, Part F)

`storage_purges` (service-only) is the queue of stored photo files that no row names any more. An AFTER DELETE trigger on `listing_photos` queues every file the deleted row named (the cover, the sizes, `storage_path`, read as `photo_file_refs` does); the upload route queues the orphans of a rolled-back upload through `queueOrphans` (`src/server/media/purge-queue.ts`). The route job `storage-purge` (`src/server/jobs/storage-purge.ts`, a `route` row of `scheduled_jobs`) takes a lease and deletes queued files through the adapter, the one deleter of photo files; a file already gone counts as done; a failure leaves the row for the next run. No route deletes a file itself (CF-STORAGE-DELETE-1…3).

## Adding a job

Add a row to `scheduled_jobs` in the migration that schedules it, with its kind, its core and its interval (`every_seconds`); schedule it with `cron.schedule('<job>', '<cron>', $$SELECT public.job_run('<job>')$$)` (or `job_call` for a `route` job, whose name is also in `JOB_NAMES` (src/lib/schemas/jobs.ts) and `JOBS`). Changing a schedule is a migration that updates the row in the same file (CF-JOBS-1).

## Refusals and lost calls (J-1, INC-1000)

The route answers every refusal with the one constant 401 (DEC-285), and it logs one line, `[job-refused] <job> secret_missing | bad_signature | stale | replay`, with no secret, signature or timestamp. `job_call` closes the job's older unclaimed `dispatched` rows (past 10 minutes, beyond job_run_claim's window) as `lost`/`never_claimed`, and Admin › Screening's health line shows them as the last outcome.

## The start beside the minute job (cursor-stage2-b3)

The screening job (`screening-run`) claims whatever is due; an ad's own start (`startScreening`, after the
publish answer or the screen route) claims only that ad's job (`p_item`) and marks it `claim_source = 'start'`.
Both run the same `runScreening`; the job's lease keeps them from reading one ad twice.
