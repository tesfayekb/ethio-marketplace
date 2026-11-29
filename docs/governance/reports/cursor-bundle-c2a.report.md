# CURSOR BUNDLE C2a — report
Base: 5763308b2 · Final commit: 9bf706c6f · Brief: docs/governance/briefs/cursor-bundle-c2a.md (sha256 051378b80ed8aa9a9befd647e66b9f62f15c1c0962f0f7b08f9ef6b952772b37)
Review: READY · 0 BLOCKER · 2 MAJOR · 3 MINOR · on 9bf706c

CI on the base: `5763308b2` — SUCCESS (run 46240488503, read from `origin/ci-evidence`, `docs/tracking/ci-status.md` at the commit that names it).
CI on this pull request: NOT RUN on `9bf706c6f` — the pull request is `CONFLICTING` with `origin/dev` (`f450a9ed0`), so GitHub starts no `pull_request` CI for it (see §11). This report is therefore written before any green; "every check green" is not claimed.

## 1. Done / not done, by part and step

| Part / step | State |
|---|---|
| STEP 0, 1, 2, 3, 4 | done in the first session (hook, census, five migrations, migration stop 1, draft PR #134) |
| Ruling 1 | applied: types patch (sha256 checked), STEP 5 onward |
| A — the hook | done (`fc3ed0a7e`): `.cursor/hooks.json`, `.cursor/hooks/refuse-env-print.ts`, `env-print-hook.test.ts`, `wired.test.ts` |
| B — jobs registry, `job_run`, `overdue`, `admin_jobs_health()` | done: migrations 1–2; `scheduled-jobs` census (`836d0f955`, `f298facb8`, `649c1f33d`) |
| C — pause switches | done: migration 3; words in `en-base`/`am-base`, the three refusal maps, `auth-error-key.ts`; `pause-switches` census (`7f5aaeb2a`) |
| D — feed refusals, translator eligibility | done: migration 4; `feed.ts`, `seller.ts`, `seller-page.ts` read `refusalCode`; `function-refusal.ts` deleted; judge rule `permission-join-off-core` (`cd4e59709`) |
| E — the ads' sitemap | done: migration 5; `sitemap-ads[.]xml` route, index names the ads' files (`b0c43d4dc`) |
| F — browser hosts against the policy | done (`8c48846ac`) |
| G — real-row allowances judged | done (`2d5005340`) |
| STEP 6 — checks | done on the tree before the ceilings commit; bundle check and budget tests rerun after it (§5) |
| STEP 7 — browser tests | none run: the turn adds or changes no `e2e/` test id (the one `e2e/` file is `pool-reset-map.ts`, a migration's EXEMPT line) |
| STEP 8 — push, report, CI green | pushed; report written; **CI green not reached** (§11) |
| Operator line "turn on Before User Created" | not needed: the hook was already on both projects (ruling 1, item 1) |

The walk line that proves the pause (for the operator's walk; the pause screens arrive with Lovable L5, so until then the switch is set through the staff door itself): on ethio-staging, as a staff member holding `services:manage` with a fresh second factor, call `admin_set_pause('signups', true)`; open a new account with a fresh address — the form shows "Opening new accounts is closed for now. Try again a little later."; call `admin_set_pause('signups', false)` and the same sign-up goes through. The same two calls with `'posting'` prove publish and renew (the post refusal word), with `'reveals'` the contact reveal (see §6: that word does not reach the visitor).

## 2. Files changed

`git diff --name-only 5763308b2` (69 files; `69 files changed, 5371 insertions(+), 202 deletions(-)`):

```
.cursor/hooks.json
.cursor/hooks/refuse-env-print.ts
docs/features/ci-guards.md
docs/features/doors.md
docs/features/executor.md
docs/features/feed-engine.md
docs/features/routes.md
docs/features/scheduled-jobs.md
docs/governance/briefs/cursor-bundle-c2a-ruling-1.md
docs/governance/briefs/cursor-bundle-c2a-types.patch
docs/governance/briefs/cursor-bundle-c2a.md
docs/governance/reports/cursor-bundle-c2a.stop-1.md
docs/tracking/intentional-deletions.txt
e2e/helpers/pool-reset-map.ts
roadmap.md
scripts/check-migrations.sh
scripts/conformance/browser-hosts-allowlist.txt
scripts/conformance/browser-hosts.test.ts
scripts/conformance/browser-hosts.ts
scripts/conformance/door-words-allowlist.txt
scripts/conformance/env-print-hook.test.ts
scripts/conformance/migration-guards.test.ts
scripts/conformance/migration-guards.ts
scripts/conformance/migration-reader.ts
scripts/conformance/pause-switches.test.ts
scripts/conformance/pause-switches.ts
scripts/conformance/refusal-classes.txt
scripts/conformance/scheduled-jobs.test.ts
scripts/conformance/scheduled-jobs.ts
scripts/conformance/wired.test.ts
scripts/doors/check-doors-allowlist.txt
scripts/doors/check-doors.test.ts
scripts/doors/check-doors.ts
scripts/doors/judge.ts
scripts/doors/manifest.txt
scripts/migration-real-row-allowlist.txt
scripts/public-surface-allowlist.txt
scripts/route-budgets.mjs
src/features/ad-page/ad-page-refusals.test.ts
src/features/ad-page/ad-page-refusals.ts
src/features/auth/auth-error-key.test.ts
src/features/auth/auth-error-key.ts
src/features/my-listings/my-listing.test.ts
src/features/my-listings/my-listing.ts
src/features/permissions/door-permissions.generated.ts
src/features/posting/refusal-text.test.ts
src/features/posting/refusal-text.ts
src/i18n/locales/am-base.ts
src/i18n/locales/en-base.ts
src/integrations/supabase/types.ts
src/lib/door-codes.generated.ts
src/routeTree.gen.ts
src/routes/api/feed.test.ts
src/routes/api/feed.ts
src/routes/api/seller.test.ts
src/routes/api/seller.ts
src/routes/sitemap-ads[.]xml.ts
src/routes/sitemap.test.ts
src/routes/sitemap[.]xml.ts
src/server/function-refusal.test.ts
src/server/function-refusal.ts
src/server/seller-page.test.ts
src/server/seller-page.ts
src/server/sitemap.ts
supabase/migrations/20261129081000_b228fec7-0b7a-4146-9fc2-ce2ca6d32a15.sql
supabase/migrations/20261129081100_8680e0d2-2d3a-4a3c-9f0d-6c1b1b8d5e41.sql
supabase/migrations/20261129081200_6eec6ddd-7a1c-4e0b-8b6e-2f3b9c1d0a52.sql
supabase/migrations/20261129081300_dbd6ac0b-3f7e-4e51-a9c4-7d1e6b2a8f90.sql
supabase/migrations/20261129081400_5b0e8c3a-6f21-4d7b-9a14-c3e2d0b7f815.sql
```

New files (the `A` lines of `git diff --name-status 5763308b2`): the hook and its test, the three new censuses (`browser-hosts`, `pause-switches`, `scheduled-jobs`) with tests and the browser-hosts allowlist, `seller-page.test.ts`, `sitemap-ads[.]xml.ts`, the five migrations, the brief, ruling and types patch, stop report 1. Deleted: `src/server/function-refusal.ts` and its test (declared: `[intentional-delete]` in `cd4e59709` and two lines in `docs/tracking/intentional-deletions.txt`).

## 3. Behaviour contract

**`/api/feed` and `/api/seller`** (the server reads the door's refusal with `refusalCode(error)`; `functionRefusalCode` is gone):

| Request | Before | After |
|---|---|---|
| good request | 200 | 200, unchanged |
| unknown category / place (feed), unknown seller (seller) | 404 | 404 (the routes keep their own map; the table row stays 400, ruling 4) |
| bad cursor / bad size | 400 | 400 |
| anything else (an unrecognised error) | mapped from `<function>: <code>` text | `readFailure` (one envelope) |

**`feed_page` / `seller_feed_page` (SQL)**: before, `RAISE EXCEPTION '<fn>: <code>'` with no `door_context`; after, `PERFORM public.door_context('public')` first and `PERFORM public.door_refuse('<code>')`. Ruling 5: a signed-in deactivated caller now answers `accountDeactivated` (403). Both servers call as the anonymous client, so no screen changes.

**`admin_get_translator_scope(uuid)`**: `eligible` read through `has_permission_scoped_core(target, 'translations', <action>, NULL, 'filter')` for the five actions (ruling 2); a permission held through a parent role now counts. Answer shape `{eligible, languages}` unchanged.

**Pauses** (all new; default off, so every existing answer is unchanged):

| Door | Switch off | Switch on |
|---|---|---|
| `publish_listing`, `renew_listing` | as before | refuses `paused:posting`, after the gate, before any read or write |
| `reveal_listing_contact` | as before | refuses `paused:reveals` |
| `hook_before_user_created` | as before | `{"error":{"http_code":403,"message":"signupsPaused"}}`; the form shows `auth.errorSignupsPaused` |
| `pause_state()` | three booleans | three booleans |
| `admin_set_pause(text, boolean)` | staff only (`services:manage`, step-up), audited `pause.set` old→new; an unchanged call writes nothing | |

**`admin_jobs_health()`** (new, `services:view`): every scheduled job's last run, unanswered dispatch, pause and `overdue` (newest run older than `every_seconds * 2 + 300` s, or none).

**Sitemap**: `/sitemap.xml` before named C1's files; now also `/sitemap-ads.xml?page=n` for `n` in `1…ceil(count / 50000)`. `/sitemap-ads.xml`: `?page` absent = 1; `page` past the last → 404 `noSuchPage`; malformed `page` → 400 `badPage`; a read failure → `readFailure`; a body of `<url><loc><lastmod>` entries (escaped), ETag, `Cache-Control: public, max-age=3600`.

## 4. Censuses

The STEP 1 census with its file:line answers is in `docs/governance/reports/cursor-bundle-c2a.stop-1.md` (§ STEP 1); it is part of this report by reference. Greps run in this part of the turn:

- `rg -l "functionRefusalCode|function-refusal" src scripts e2e docs/features` after the deletion — `src`, `scripts`, `e2e`: none found; `docs/features/doors.md:329` (says the file is gone) and `docs/features/routes.md:171` (history line, an earlier turn's word).
- The browser-hosts census (`scripts/conformance/browser-hosts.ts`) enumerates the host literals of the browser files; its result is the 12 `browser-hosts-allowlist.txt` lines plus the hosts the policy names.
- The door judge's new rule on the real tree finds **four** bodies (not the ruling's seven): `admin_delete_role(uuid)`, `admin_get_role(uuid)`, `admin_list_roles_detailed()`, `get_my_permissions()`. The other three are not browser-callable bodies that join: `user_has_translation_permission` is revoked from browser roles (`20261114114600`); `admin_commit_attribute_import` and `admin_undo_attribute_import` join only inside their proof blocks, not in their bodies. See §10 and §14 (slip).

## 5. Tests

- `bun run typecheck` — green. `bun run lint` — green.
- `bunx vitest run scripts --maxWorkers=2` — 162 files, 924 passed, 1 skipped.
- `src` unit tests of the touched areas — 226 files, 1606 passed.
- `bun run checks` — fast line `checks (fast): 25 PASS · 0 FAIL · 763s`; last line:
  `checks: 36 PASS · 0 FAIL · 26 NOT RUN · 847s`
  NOT RUN: the e2e artifact lanes, promote, the bundle-budget install, the semgrep SARIF upload (they need a backend, a browser or GitHub). It ran before the ceilings-only commit `9bf706c6f`; after it `node scripts/check-bundle-size.mjs` and the budget tests were rerun and pass.
- `bash scripts/check-migrations.sh` — green, "Real-row proof guard OK".
- `bun scripts/brief/check-go.ts` at `aee70260b` — "no finding".
- Test ids added: `env-print-hook.test.ts` (hook self-test and positive control); `scheduled-jobs.test.ts`; `pause-switches.test.ts`; `browser-hosts.test.ts` CF-HOSTS-1…4; `check-doors.test.ts` DOORS-24; `migration-guards.test.ts` MGR-14 (MGR-13 changed to expect `problems: []`); `seller-page.test.ts` SPE-1, SPE-2; `sitemap.test.ts` SMP-6…SMP-9 (SMP-1 and SMP-5 re-pointed to the three files); `feed.test.ts`/`seller.test.ts` re-pointed to `refusalCode`; the word tests of the three refusal maps and `auth-error-key.test.ts`.
- Red-first / planted evidence: FD-6 and SLR-6 were red on the old readers and green on the new ones; the hook's self-test refuses the process-listing form and allows `ps aux`; CF-HOSTS-1 refuses a planted tile host the policy lacks and passes the three hosts C1 allows; DOORS-24's planted case is flagged and its clean case is not; the migration guard's self-test refuses a stale line, a new file, a line with no reason and a wrong end.
- `bun run db:proof` on the final tree, last line: `db:proof PASS — applied 570/570, CLI 2.120.0, warm, 4 s` (warm: the stack was up from this chat's earlier runs, no new file; the cold run at the stop was `applied 570/570, CLI 2.120.0, cold, 58 s`).
- Browser tests: none added or changed → none run. E2E env values are set by name; CI would be the proof, and it has not run (§11). `[ssr-error]` counts: not read (no browser run). J-audit line: `e2e/**` changed only by `pool-reset-map.ts` (an EXEMPT line); no test id added.
- One transient failure: `route-budgets.test.ts` RBL-2 failed once right after the ceiling edit and then passed three runs in a row. Cause unknown (§12).

## 6. K2 — siblings that bypass the mechanism

- `src/features/posting/preview/listing-detail.tsx:1555` and `src/features/ad-page/contact.ts` (out of scope) map no `paused` reason, so a paused reveal draws `adPage.contact.failed`; `contactRefusal()` in `ad-page-refusals.ts` returns "failed" for it. The new `adPage.contact.paused` word is therefore unreachable for the visitor until that reader joins the map (§13).
- The four permission-join bodies in `check-doors-allowlist.txt` (until INC-1387): `20261106051800…:57` (`get_my_permissions`), `20261114070800…:140,165` (`admin_list_roles_detailed`, `admin_get_role`), `20261114070500…:124` (`admin_delete_role`). Also outside the judge's reach but the same family: `user_has_translation_permission(uuid)` (`20260830034154…:7`), `admin_commit_attribute_import` (`20261115022900…:39`), `admin_undo_attribute_import` (`20261115023000…:40`).
- The four copies of the visible-ad rule (policy `listings_public_read`, `public_listing`, `sitemap_listing_page`, `sitemap_listing_count`) — INC-1388.
- Census basis: STEP 1's reading of every last declaration joining `user_roles` to `role_permissions` (the list above, stop report 1), and the door census's refusal reading; the door judge's rule now enforces the first on the real tree.
- Grep run for this report: `rg -il "raise exception '[a-z_]+: " supabase/migrations` still lists older migration files (history; the last declarations of `feed_page` and `seller_feed_page` no longer raise that form — migration 4's proof (a) checks no old raise remains).

## 7. Allowlists and guards

| File | Before → after | Lines |
|---|---|---|
| `scripts/migration-real-row-allowlist.txt` | 52 → 51 | every line ends `permanent (landed file)`; one stale line removed (`20261029092611…` `UPDATE public.alias_history`), found by the new judge |
| `scripts/doors/check-doors-allowlist.txt` | 35 → 41 | +4 `permission-join-off-core …` (until INC-1387); +2 `grant-without-caller admin_jobs_health()` and `admin_set_pause(text,boolean)` (until 2026-12-31, their callers are L5's screens); two `grant-without-caller sitemap_listing_*` lines were added by the stop and removed with the route |
| `scripts/conformance/door-words-allowlist.txt` | 30 → 32 | `door feed_page`, `door seller_feed_page` (permanent: the servers read the door's code through `refusalCode`, no typed family) |
| `scripts/conformance/browser-hosts-allowlist.txt` | new, 12 | `file#host \| reason \| permanent`: t.me, wa.me, schema.org, google.com, facebook.com, the youtube placeholders, lovable.dev, localhost, ethio.invalid |
| `scripts/public-surface-allowlist.txt` | 240 → 246 | `admin_jobs_health`, `admin_set_pause`, `pause_state`, `admin_get_translator_scope`, `sitemap_listing_count`, `sitemap_listing_page` |
| `scripts/conformance/refusal-classes.txt` | 126 → 129 | `paused`, `unknownPlace`, `unknownSeller` |

Guards added or changed with their self-tests run: `env-print-hook`, `scheduled-jobs`, `pause-switches`, `browser-hosts` (each with `wired.test.ts` naming its caller), the door judge's `permission-join-off-core` ("24 finding kinds" in `check-doors`' self-test), the migration guard's real-row judge (`check-migrations.sh` self-test).

## 8. Strings

Copied by key from `c2a-strings.txt` (verified against the diff of `src/i18n/locales`); `bun run i18n:usage` was run and the maps need no change (no `t(` literal key moved).

| Key | EN | AM |
|---|---|---|
| `auth.errorSignupsPaused` | Opening new accounts is closed for now. Try again a little later. | አዲስ አካውንት መክፈት ለጊዜው ተዘግቷል። ትንሽ ቆይተው እንደገና ይሞክሩ። |
| `adPage.contact.paused` | Showing contacts is closed for now — try again a little later. | ግንኙነቶችን ማሳየት ለጊዜው ተዘግቷል — ትንሽ ቆይተው እንደገና ይሞክሩ። |
| `post.refusal.postingPaused` | Posting new ads is closed for now. Try again a little later. | አዲስ ማስታወቂያ መለጠፍ ለጊዜው ተዘግቷል። ትንሽ ቆይተው እንደገና ይሞክሩ። |

No Amharic written by me. No migration registers a permission action, so no `admin.roles.perm.*` keys.

## 9. Migrations

The supervisor applied the five files on ethio-staging and read them back (ruling 1); nothing was applied by this lane.

| File | sha256 | Mark | Pairing line |
|---|---|---|---|
| `20261129081000_b228fec7-0b7a-4146-9fc2-ce2ca6d32a15.sql` | `82a651648e29299df05a978c1ee2ffe7640d8d6efaf2c59b9cf67355482582fd` | `20261129100000` | `apply b228fec7 → expect mark 20261129100000` |
| `20261129081100_8680e0d2-2d3a-4a3c-9f0d-6c1b1b8d5e41.sql` | `01e34b198718562b35f88351ddcfa31b46b67f7a570c5644aaab6fddfed72d77` | `20261129100100` | `apply 8680e0d2 → expect mark 20261129100100` |
| `20261129081200_6eec6ddd-7a1c-4e0b-8b6e-2f3b9c1d0a52.sql` | `4464b62ef864e07e8536999a862b1afbd97c282f448c0b5f1f4cf706e494341e` | `20261129100200` | `apply 6eec6ddd → expect mark 20261129100200` |
| `20261129081300_dbd6ac0b-3f7e-4e51-a9c4-7d1e6b2a8f90.sql` | `625b9ce2df50a6f20d3fc80efc4b3aeb28bf4b33c37c90a57e5f6e61caa3a7d0` | `20261129100300` | `apply dbd6ac0b → expect mark 20261129100300` |
| `20261129081400_5b0e8c3a-6f21-4d7b-9a14-c3e2d0b7f815.sql` | `ff4cbc41cbdb83d542052edb62812b3ec92b30043f7fb7edd723ce2d40a9411f` | `20261129100400` | `apply 5b0e8c3a → expect mark 20261129100400` |

(sha256 recomputed from the files in this tree; they equal the stop report's.) `db:proof` last line from the final tree: `db:proof PASS — applied 570/570, CLI 2.120.0, warm, 4 s`. Deploy order (ruling 7): after the merge the operator applies the five files on ethio-prod and Publishes in the same sitting.

## 10. Departures

- **Ruling 1, item 1 (the types patch)** applied by `git apply` (never retyped).
- **Three `paused` word-map fixes**: `ad-page-refusals.ts`, `refusal-text.ts` and `my-listing.ts` each gained a `paused` entry to close the three typecheck errors the regenerated door codes cause (INC-1389). `my-listing.ts` and `auth-error-key.ts` (`SIGNUPS_PAUSED`) are outside the brief's named files; the ruling named the three maps and told me to name this here.
- **The stop commit `4f4a3438f` does not typecheck** (the same three maps; ruling 1 says so). My stop report named DW-2 only. This report's gate, `bun run checks`, ran on the later tree.
- **Intermediate commit `f298facb8` does not typecheck either**: converting `pause-switches.ts` and `scheduled-jobs.ts` to the `pattern` helper put the cron expression's string alternation into a standalone regex (TS1533, an invalid backreference); `649c1f33d` inlines it and typechecks. No pushed commit between them carries a claim of green.
- **The judge lists four, not seven** (§4). The ruling's "seven" premise is wrong on the real tree for three bodies; the allowlist has four lines and INC-1387 still names seven for the before-launch list.
- **Feed and seller servers: `door-words` allowlist lines instead of typed `DoorFamily` entries** (two permanent lines), because the servers read the code only to choose 404/400 and hand the rest to `readFailure`.
- **`PLAN_FILES` of the browser-hosts census includes `src/routes/api/map/tiles.ts`**, the one server file that names the tile origins.
- **The sitemap readers are SECURITY DEFINER** (ruling decision 3), and translator eligibility uses `has_permission_scoped_core(…, 'filter')`, not `has_permission_core` (ruling decision 2).
- **The ads route uses `as never` for `p_after`** (the argument is `uuid | undefined`; the generated type is `string`) with the precedent in `src/routes/api/feed.ts`; a MINOR in the review.
- **Ruling decision 5** (a deactivated signed-in caller now refused by the feed functions) accepted and described in §3.
- **Five page ceilings raised** by DEC-296's form (`ceilingForLocal`), in `9bf706c6f`, cause on each line: `/$name` 227→228, `/account_/legal_/$versionId` 213→214, `/admin/roles_/$roleId` 285→286, `/admin/users_/$userId` 304→305, `/legal/$kind` 214→215. Measured against a base build (a copy under `/tmp/ethio-scratch/cursor-bundle-c2a/base`, the operator's to remove): all 52 pages grew +0.1 to +0.2 KiB. The cause is one chunk: `shared-shell`, 98,682 → 98,959 raw bytes (+277 B), which carries the three English base words. The entry `index` chunk is the same raw size (497,287 B); its hash changed only because the shell chunk's hash is an import. Entry JS 209.3 → 209.4 KiB of its 210 ceiling.
- **`origin/dev` moved** to `f450a9ed0` (Lovable L3, merge #135). Of the 40 files that changed on `dev` since the base, one is also in this diff: `scripts/route-budgets.mjs`. `git merge-tree` reports a content conflict there. Per rule 00 I did not merge or rebase. The supervisor rules (§11).

## 11. CI

- Base `5763308b2`: SUCCESS, run 46240488503 (`docs/tracking/ci-status.md` on `origin/ci-evidence` at `8895afdca`: "Commit `5763308b2934e902072a0ea299441fc66f3f333f` … Conclusion **SUCCESS** … Lanes: skipped — the code tree was proven by run 46238498075 (pull_request, cursor/bundle-c1, head e3c5037)"). Two-step SHA check: the file's commit line equals the base sha.
- Reds of an earlier turn: none (the base was green).
- This pull request's own runs: the only CI run on the branch is run 46245980582 on the stop commit `4f4a3438f` — FAILURE, "skipped: draft pull request" lanes (`branches/cursor/bundle-c2a/ci-status.md`). I did not read its log; ruling 1 names its cause (the three missing `paused` words, DW-2), which `7f5aaeb2a` and `cd4e59709` fix. That run is not this tree's proof.
- `9bf706c6f` (pushed, PR #134 ready): `gh pr view 134` reports `mergeable: CONFLICTING`; the checks that exist are CodeQL's three analyses and the Lovable branch guard (skipped). No CI run was created for the head, because GitHub does not run `pull_request` workflows on a pull request that cannot merge. I re-ran nothing and pushed nothing to obtain a run.
- **The fix is the supervisor's RE-LAND ruling (rule 00 §Git)**: the conflict is `scripts/route-budgets.mjs` only (the five ceilings). Because `dev` also gained L3's code (shared files such as the door and i18n lists could interact), the ceilings must be re-measured on the re-landed tree (rule 10 §Speed) — my numbers in §10 are against the old base.

## 12. Limits

- No CI result for `9bf706c6f` (§11). Nothing here claims "every check green".
- No browser test ran: the turn adds no test id; CI would run the lanes.
- The pause is proven by the migrations' own proofs (`db:proof`, 570/570) and by unit tests, not by a walk on ethio-staging or ethio-prod; the walk line is in §1.
- `route-budgets.test.ts` RBL-2 failed once and then passed three times; I did not find the cause.
- `bun run checks` ran before the ceilings commit; only the bundle check and the budget tests were rerun after it (the rest cannot be affected by a ceiling line).
- All numbers and ceilings in §10 were measured against the base build at `5763308b2`, not against a tree merged with `dev`.
- Logs read: the local runs named above, `gh pr view` / `gh pr checks`, the ci-evidence status files. Not read: the failing run 46245980582's log.

## 13. Findings

- **The reveal-pause word is unreachable** — `src/features/posting/preview/listing-detail.tsx:1555` and `src/features/ad-page/contact.ts` map no `paused` reason, so a paused reveal shows `adPage.contact.failed`; `adPage.contact.paused` is shipped and unused (outside this lane's scope; one line each).
- **The ads' sitemap database work is not version-cached** — `src/routes/sitemap-ads[.]xml.ts`: no listings version key exists; it relies on `Cache-Control: public, max-age=3600`; page `n` walks `n` keyset reads of 5000 rows. Fine at launch size; a listings version key would make it `versionCache`d (rule 10, "public-path database work is version-cached").
- **INC-1387** (the three bodies the judge does not see) and **INC-1388** (the visibility rule written four times) — recorded in §14 as assigned.
- The hook's one-time dashboard step is not needed (ruling 1); nothing else met.

## 14. Records

DEC — the pause switches and the jobs registry are incident controls: three staff-set switches (`signups`, `posting`, `reveals`) read by the governed doors, and a registry of scheduled jobs (`scheduled_jobs`) whose runs `job_run` records, so a late job (`overdue`) is visible to staff through `admin_jobs_health()`; the sign-up pause is the existing `hook_before_user_created`, redeclared whole, because Auth holds one function per hook slot.

INC — "INC-1387 (the supervisor's record) — seven function bodies decide a permission by joining user_roles to role_permissions directly instead of through the role cores (Cursor bundle C2a, STEP 1's list: get_my_permissions, admin_list_roles_detailed, admin_get_role, user_has_translation_permission, admin_commit_attribute_import, admin_undo_attribute_import, admin_delete_role), so a permission a role inherits from a parent role is missed — INC-1298's class. No role has a parent today, so none answers wrongly yet. Class: a permission question answered outside the role cores (mechanism: has_permission_core and has_permission_scoped_core; guard: the door judge's rule from C2a Part D). Owner: the before-launch list (G71)."

INC — "INC-1388 (the supervisor's record) — the rule for an ad a signed-out visitor may open is written four times: the policy listings_public_read, public_listing, sitemap_listing_page and sitemap_listing_count (Cursor bundle C2a, file 5). Class: one visibility rule (mechanism: NONE YET — one SQL predicate the four call). Owner: the before-launch list (G71)."

INC — "INC-1389 (the supervisor's record) — the C2a migration stop was pushed without `bun run checks`, and its commit does not typecheck: three refusal-word maps lack a word for the new `paused` code, which the regenerated door codes require. Its report named only DW-2 as red. Class: a push that skips the gate (AGENTS.md, DEC-374). Owner: lane C3, a check in Cursor's shell hook that refuses `git push` without a passing `bun run checks` for the tree."

changelog — C2a — jobs registry and runs, incident pauses, feed refusals in the shell's shape, translator eligibility through the role cores, the ads' sitemap, the browser-hosts census, the env-print hook, the real-row allowances judged.

register row — an incident pause → `pause_switches` + `pause_state` + `admin_set_pause` → `scripts/conformance/pause-switches.test.ts` → exceptions: none.

register row — a command that prints an environment → `.cursor/hooks/refuse-env-print.ts` → `scripts/conformance/env-print-hook.test.ts` → exceptions: none.

register row — (the row for job runs, `job_runs`, INC-977, widens to "every scheduled job") → `scheduled_jobs` + `job_run` → `scripts/conformance/scheduled-jobs.test.ts`.

register row — (the door shell's row and the role matrix's row, DEC-466, gain these consumers) → `feed_page`, `seller_feed_page` on the gate; `admin_get_translator_scope` through `has_permission_scoped_core`; the door judge's rule `permission-join-off-core` (`scripts/doors/judge.ts`).

register row — (the sitemap's row gains) the ads' file: `/sitemap-ads.xml?page=n` → `src/routes/sitemap-ads[.]xml.ts`, `src/server/sitemap.ts` → `src/routes/sitemap.test.ts` (SMP-6…SMP-9).

register row — (the security headers' row gains) the browser-hosts guard → `scripts/conformance/browser-hosts.ts` → `scripts/conformance/browser-hosts.test.ts` (CF-HOSTS-1…4), allowlist `scripts/conformance/browser-hosts-allowlist.txt`.

register row — (the real-row guard's row, DEC-151, records the floor) every allowance line ends `permanent (landed file)`; a line for a file stamped after `20261129081400`, a line with no reason, a stale line or a wrong end fails (`scripts/conformance/migration-guards.ts`, `splitByAllowlist`; MGR-13, MGR-14).

roadmap — tick C2a: the env-print hook, the jobs registry and runs, the pause switches, the feed refusals and translator eligibility, the ads' sitemap, the browser-hosts census, the real-row judge.

slip — the ruling named seven permission-join bodies for the judge's allowlist; the judge finds four on the real tree (three of the seven are not browser-callable bodies that join); the four are allowlisted until INC-1387.
