# cursor-stage2-b8 — the design (the supervisor's, 11 Dec 2026; binds as the brief does)

Read on dev f3f134e43 and on ethio-staging (reads only) on 11 Dec 00:3xZ to 00:5xZ. Every body named with an md5 is `md5(replace(prosrc, chr(13), ''))` read live on ethio-staging.

## 1. The rules version's invariant (A1 of the Stage 2 plan; INC-1573 closed as no defect)

`screening_policy_version(p_country)` (live md5 2e0b957fd550d627473717dc03748532) digests a market's active rulebook (code, kind, refuses, allows) and, through the secret hash, its word list (INC-1538). The claim's cache by rules version is therefore keyed by everything it holds. This task adds its standing proof, in the file "tables" (section 3.1), on scratch markets only:
- two scratch markets with the same active policies and different scratch word lists answer different versions;
- one scratch market's version changes when one of its policy rows' `refuses` changes, and changes back when the change is undone;
- no real market's row is read or written (G27; the scratch words in the form `e2e-mig-…`, MGR-27).
INC-1573's record becomes: CLOSED — no defect (the version digests the word list); the proof is the prevention.

## 2. INC-1505: the appeal row carries its ad's title

`admin_screening_exceptions(p_kind text, p_limit integer, p_offset integer)` (live md5 ea0b377778da43675d6462d9dcd3b855) answers a held row with its ad's `title` and an appeal row without it (supabase/migrations/20261204060400_7b3c1e52-90a4-4d68-8f2e-6a1d5c0b9e41.sql :238 and :261). Redeclared whole (DEC-383), md5 pre-checked and post-checked in its file; the one change: the appeal row's object gains `'title', l.title` read from the same listing row the appeal row already joins. The file's proof calls the door as a scratch staff member on one scratch held ad and one scratch appealed ad and asserts EVERY key of each kind of row (the held row's keys as today; the appeal row's keys as today plus `title`). The readers of the answer (`rg -n "admin_screening_exceptions" src e2e scripts`) are named in the census; a parser that refuses an unknown key is changed in this lane (S783).

## 3. The ad translation's database half

### 3.1 File "tables"
- The AI feature list's CHECK gains `ad_translation`; its row: `('ad_translation', 'character', 20, 200, false, 'staff', now())` (unit character, 20 micro-dollars a character as `translations`, a day budget of 200 cents, shipped OFF). The switch is the translation switch of DEC-149 for ads: with it off nothing is asked and readers see the original (section 4.1 of b9's read).
- `listing_translations` gains `sources jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(sources) = 'object')`: for each field the hex sha256 of the text the translation was made from (`title`, `description`, `answers.<key>`). Additive; the table has no row on either database.
- `ad_translation_jobs`, born closed (four deny policies; every privilege revoked from PUBLIC, anon and authenticated; service_role ALL):
  `id uuid NOT NULL DEFAULT gen_random_uuid() UNIQUE`, `listing_id uuid NOT NULL REFERENCES listings(id) ON DELETE CASCADE`, `language text NOT NULL REFERENCES languages(code) ON DELETE CASCADE`,
  `state text NOT NULL DEFAULT 'queued' CHECK (state IN ('queued','claimed','done','same','stale','failed'))`,
  `tries smallint NOT NULL DEFAULT 0 CHECK (tries BETWEEN 0 AND 3)`,
  `last_failure text CHECK (last_failure IS NULL OR last_failure IN ('unavailable','timeout','unusableAnswer','providerBlocked','checks'))`,
  `last_codes jsonb CHECK (last_codes IS NULL OR jsonb_typeof(last_codes) = 'array')`,
  `run_after timestamptz NOT NULL DEFAULT now()`, `claim_token uuid`, `claimed_at timestamptz`, `lease_until timestamptz`,
  `created_at`, `updated_at` (the shared trigger), PRIMARY KEY (listing_id, language), an index on (state, run_after).
  The list `scripts/conformance/` keeps of closed tables and the reaper and pool maps take it as their censuses demand (named in the census).
- `ad_translation_source(p_listing uuid) RETURNS jsonb` (STABLE, SECURITY DEFINER, service role only): `{title, description, answers}` of the listing, where `answers` holds each key of `listings.attributes` whose value is a JSON string and whose attribute (`attributes.attr_key`) has `attr_type = 'text'` and no `preset`; NULL when the listing is gone. The census confirms `attributes.attr_key` is unique; if it is not, STOP.
- `ad_translation_fingerprint(p_listing uuid) RETURNS text`: `encode(sha256(convert_to(ad_translation_source(p_listing)::text, 'UTF8')), 'hex')`, NULL when the source is NULL. ONE function defines the text that is translated and its fingerprint (the form of `screening_fingerprint_of`). It is not the screening fingerprint: a photo's check or a price changes the judge's material and not the words a reader reads.

### 3.2 File "enqueue"
- `ad_translation_enqueue(p_listing uuid) RETURNS integer` (VOLATILE, SECURITY DEFINER, service role only): the target languages are every row of `languages` with `enabled_public AND ai_approval`, minus the ad's language when a verdict named it (the newest `screening_verdicts.language` of the listing that is not NULL, by `created_at`). For each target, the job row is upserted to `queued`, `tries 0`, `last_failure` and `last_codes` NULL, `run_after now()`, no token, no lease. Answers the number of rows written. A language without AI approval gets no job (the plan's rule). `ai_approval` is READ, never taken or shut: the approval is bound to the console's task versions (`translation_ai_approval_take`, scripts/conformance/ai-task-versions.txt's header), and the ad task's own stamp must never close a language's switch.
- Trigger `ad_translation_entry` AFTER UPDATE OF status ON listings FOR EACH ROW WHEN `new.status IN ('active','reduced') AND old.status NOT IN ('active','reduced')`, calling the enqueue: an ad is translated when it becomes live, in the transaction of the move, whichever function moved it (law 14: never publish's own answer). An edit of a live ad goes back through screening and enters live again, so the trigger covers it; on that pass the worker keeps the translation of every unchanged field (section 4).

### 3.3 File "doors" (service role only; the lock order of DEC-566: the ad's row before its job's row)
`ad_translation_claim(p_limit integer) RETURNS jsonb` — `p_limit` 1 to 20, else `badValue:limit`. Candidates: `state = 'queued' AND run_after <= now()`, or `state = 'claimed' AND lease_until < now()`, by `run_after`. For each, in order, until `p_limit` are claimed: the listing row `FOR UPDATE SKIP LOCKED`, then the job row `FOR UPDATE SKIP LOCKED` (either locked: skip it). Then:
- the ad not live (`status NOT IN ('active','reduced')` or `deleted_at IS NOT NULL`), or the target no longer `enabled_public AND ai_approval` → the job closes `stale`, nothing claimed;
- a `listing_translations` row for (ad, target) whose `fingerprint` is the ad's present one → the job closes `done`, nothing claimed;
- else the job becomes `claimed` with a new `claim_token`, `claimed_at now()`, `lease_until now() + interval '5 minutes'`, and one object joins the answer:
  `{job, claim, listing, target, source_language, fingerprint, texts, previous, kit}` — `job` is the job's `id`, `claim` its new token, `source_language` the verdict's language or null, `fingerprint` the present one, `texts` the source, `previous` the target's existing row as `{sources, title, description, answers}` or null, `kit` the answer of `translation_kit_core(target, NULL)` with `terms` replaced by `[]` unless the ad's language is the base language (the term list is base-language words).
The answer is an array of at most `p_limit` objects (the worker's parser takes nothing else: `src/server/jobs/ad-translation-run.ts`, `claimedJob`).

`ad_translation_record(p_job uuid, p_claim uuid, p_fingerprint text, p_outcome text, p_title text DEFAULT NULL, p_description text DEFAULT NULL, p_answers jsonb DEFAULT NULL, p_sources jsonb DEFAULT NULL, p_failure text DEFAULT NULL, p_codes jsonb DEFAULT NULL) RETURNS jsonb` — the ad's row `FOR UPDATE`, then the job's. Refusals (`door_refuse`): `staleJob` when the job is not `claimed` under `p_claim` or its lease has ended; `badValue:outcome` when `p_outcome` is not `translated`, `same` or `failed`; `badValue:failure` when a failed outcome's `p_failure` is not of the closed list; `badValue:texts` when a translated outcome lacks a non-empty title or description, or `p_answers` or `p_sources` is not an object; `stale` when the ad is not live or its present fingerprint is not `p_fingerprint` — and then the job closes `stale` (an edit re-enqueues through the trigger). On success, answers `{"ok": true}`:
- `translated` → `listing_translations` upserted for (ad, target) with the fingerprint, the three texts, `sources`, `checked = true`; the job `done`. Law 6 ran in code before this call; a failed check never calls `translated`.
- `same` → the (ad, target) row of `listing_translations` is deleted; the job `same`.
- `failed` → `tries + 1`, `last_failure`, `last_codes`; at 3 tries the job closes `failed` (the Quality page's count, read by b9's reader), else `queued` with `run_after now() + (tries * interval '2 minutes')`. No staff alarm: a missing translation is not a moderation event.

### 3.4 File "job"
`scheduled_jobs` row `('ad-translation-run', 'route', NULL, 60)` and its cron line `SELECT public.job_call('ad-translation-run')` every minute, in the form of `screening-test-run` (supabase/migrations/20261210064900_d1dd1537-31b4-433c-9018-9f409d9f5b4f.sql :26 to :31), with the same proof form.

### 3.5 Proofs (each file's own, on scratch rows under a sentinel rollback)
Scratch languages (`e2e-mig-…` codes, `enabled_public`, `ai_approval` with a non-empty tasks array), a scratch market, a scratch seller and category as the repository's proof helpers make them. Proven: an ad moved into `active` gets one queued job per scratch target and none for a target without AI approval or for the verdict's language; the claim's answer shape key by key; a second claim of a claimed job inside its lease answers nothing; `translated` writes the row with `checked` and `sources`; a record after the ad's title changed refuses `stale` and closes the job; three failed tries close it `failed`; `same` deletes the row; `staleJob` on a wrong token; the claim closes a job whose ad left live `stale`; anon and authenticated execute neither door and read neither table.

## 4. The app side (prototyped; two patches in the package)
- ONE JOB CORE (INC-1574): `runLeasedJob` in `src/server/jobs/job-core.ts` holds the pause read, the lease, the release and the one heartbeat for every route job; the screening queues, the name-check catch-up, the storage purge and the ad translation are `LeasedJob`s. JCC-1 refuses any other caller of the three doors under src/; JCC-2 proves it on a plant. The storage purge's lease answer is now shape-checked (INC-1383's class; its allowance line in `scripts/conformance/answer-shapes-allowlist.txt` is removed; SPG-9).
- ONE READER OF A CAUGHT ERROR'S NAME (INC-1572): `errorName` in `src/lib/error-text.ts`; `storage.ts` calls it; the caught-error census gains the form `"name" in x ? x.name` (ERRT-8's plant), ERRT-10 its test.
- THE AD TRANSLATION RUN: `src/server/jobs/ad-translation-run.ts` with ADT-1 to ADT-8; the task `ad_translation` (`src/server/ai/tasks.ts`, its version line); the one kit builder `kitMaterialOf` (`src/server/translation-pipeline.ts`) shared with the screens' translator; the job's name in `src/lib/schemas/jobs.ts` and the route registry.
- The lists the feature joins: `AI_FEATURES`, AIM-4, AIG-14, AIRS-1, `REAL.size` (twelve), AID-5, the AI page's service maps and two strings in each admin layer, `LISTED_FEATURES` in e2e/admin-services.spec.ts, CF-JOBS-1's registry list.

## 5. What this task does not do
The ad page's read and its screen (b9, then Lovable's close-out); the Quality page's count reader (b9); a backfill of live ads when a language's AI approval is turned on (before-launch list); the end-to-end run of the worker through the real switch on CI (A3's lane-only seed, b12). Moved to b12 with the other test findings: INC-1564, INC-1557, INC-1575, INC-1566.
