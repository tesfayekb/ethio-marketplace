# CURSOR BUNDLE C2a — report
Base: 5763308b2 · Final commit: e44c5b7ef · Brief: docs/governance/briefs/cursor-bundle-c2a.md (sha256 051378b80ed8aa9a9befd647e66b9f62f15c1c0962f0f7b08f9ef6b952772b37)
Review: READY · 0 BLOCKER · 0 MAJOR · 2 MINOR · on e44c5b7
(The full-lane review, run on `d6fef552a` before ruling 3: `Review: READY · 0 BLOCKER · 2 MAJOR · 20 MINOR · on d6fef55`; its findings are in §10 and stand, because ruling 3's commit is two lines and the reviewer of `e44c5b7` read only that diff.)

CI on the base: `5763308b2` — SUCCESS (run 46240488503, read from `origin/ci-evidence`, `docs/tracking/ci-status.md` at the commit that names it).
CI on this pull request: every check green on `e44c5b7ef`'s code tree — run 46269172825 on `02e99c16d` SUCCESS (§11); the one earlier red, run 46267383259's `UFA-71` timeout, is INC-1394, not this lane.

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
| Ruling 2 | PART 1 `89a5876b0` (page budget file written back to dev), the operator's Update branch (`d169b71a8`, merge of dev `f450a9ed0`), PART 2 `d6fef552a` (three ceilings measured on the merge; the judge's four reasons corrected) |
| Ruling 3 | `e44c5b7ef`: the allowance line for `admin_set_pause` and AP-34's three assertions (the two files joined SCOPE for those edits only) |
| STEP 6 — checks | done on the final tree `e44c5b7ef` (§5) |
| STEP 7 — browser tests | AP-34 only, by `--grep`, in `mobile-360` and `desktop-1280` (§5); no test id added |
| STEP 8 — push, report, CI green | pushed; report written; CI result in §11 |
| Operator line "turn on Before User Created" | not needed: the hook was already on both projects (ruling 1, item 1) |

The walk line that proves the pause (for the operator's walk; the pause screens arrive with Lovable L5, so until then the switch is set through the staff door itself): on ethio-staging, as a staff member holding `services:manage` with a fresh second factor, call `admin_set_pause('signups', true)`; open a new account with a fresh address — the form shows "Opening new accounts is closed for now. Try again a little later."; call `admin_set_pause('signups', false)` and the same sign-up goes through. The same two calls with `'posting'` prove publish and renew (the post refusal word), with `'reveals'` the contact reveal (see §6: that word does not reach the visitor).

## 2. Files changed

Base of this section: dev `f450a9ed0`, not the brief's `5763308b2`. After ruling 2 the operator's Update branch merged dev into this pull request, so the lane's own diff is read against the merge's dev parent (the 40 files L3 changed on dev are no longer part of it). `git diff --name-only f450a9ed0` (76 files):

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
docs/governance/briefs/cursor-bundle-c2a-ruling-2.md
docs/governance/briefs/cursor-bundle-c2a-ruling-3.md
docs/governance/briefs/cursor-bundle-c2a-types.patch
docs/governance/briefs/cursor-bundle-c2a.md
docs/governance/reports/cursor-bundle-c2a.report.md
docs/governance/reports/cursor-bundle-c2a.stop-1.md
docs/governance/reports/cursor-bundle-c2a.stop-2.md
docs/governance/reports/cursor-bundle-c2a.stop-3.md
docs/tracking/intentional-deletions.txt
e2e/ad-page-doors.spec.ts
e2e/helpers/pool-reset-map.ts
roadmap.md
scripts/acceptance-doors-allowlist.txt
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

New files (the `A` lines of `git diff --name-status f450a9ed0`): the hook and its test, the three new censuses (`browser-hosts`, `pause-switches`, `scheduled-jobs`) with tests and the browser-hosts allowlist, `seller-page.test.ts`, `sitemap-ads[.]xml.ts`, the five migrations, the brief, rulings 1 and 2, the types patch, stop reports 1 and 2 and this report. Deleted: `src/server/function-refusal.ts` and its test (declared: `[intentional-delete]` in `cd4e59709` and two lines in `docs/tracking/intentional-deletions.txt`).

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
- `bun run checks` on the final code tree `e44c5b7ef` (the lane merged with dev `f450a9ed0`, ruling 2's ceilings, ruling 3's two edits) — fast line `checks (fast): 25 PASS · 0 FAIL · 801s`; last line:
  `checks: 36 PASS · 0 FAIL · 26 NOT RUN · 878s`
  (on `d6fef552a`: `36 PASS · 0 FAIL · 26 NOT RUN · 881s`.) `SELF_TEST=1 bun scripts/check-acceptance-doors.ts` prints "Acceptance-doors self-test OK: the real allowance is well formed"; the guard's live half runs only on CI's temporary backend (INC-1393).
  NOT RUN, by name: the scope lane-decision steps, actionlint and gitleaks (pinned linux/x64 binaries; this machine is darwin/arm64), the four "Install dependencies" steps (already installed), dependency-audit's Audit (the advisory service is not reachable), e2e-preflight (compares migrations with ethio-staging), the e2e artifact steps, promote, the semgrep SARIF upload and its warning. (The earlier run on the pre-merge tree: `36 PASS · 0 FAIL · 26 NOT RUN · 847s`.)
- First-download ceilings, ruling 2 item 6 (measured by the supervisor on `b780a2e45` merged with dev `f450a9ed0`, against dev's own build; `bun run checks` above includes the page-budget check with and without the local allowance, and passes on these lines):

  | page | dev | merge | growth | ceiling |
  |---|---|---|---|---|
  | /admin | 218.540 | 218.649 | +0.109 | 219 → 220 |
  | /admin/listings_/$listingId_/edit | 424.588 | 424.760 | +0.172 | 425 → 426 |
  | /dev/style | 268.584 | 268.703 | +0.119 | 269 → 270 |

  Cause by chunk (from the ruling): `shared-shell.js` +84 B gzipped on every page (the three pause words in `en-base.ts`); `index.js` +18 B (the ads' sitemap route in `routeTree.gen.ts`); `use-may-call.js` +12 B on the staff pages (the new doors in `door-permissions.generated.ts`); on the edit page `my-listing.js` +16 B and `posting-service.js` +13 B (the `paused` words); the rest renamed chunk addresses, under ten bytes each. My five ceilings of `9bf706c6f` are gone: L3's ceilings on dev already hold those pages on the merged tree. I did not re-measure the three pages myself; the numbers are the supervisor's.
- `bash scripts/check-migrations.sh` — green, "Real-row proof guard OK".
- `bun scripts/brief/check-go.ts` at `aee70260b` — "no finding".
- Test ids added: `env-print-hook.test.ts` (hook self-test and positive control); `scheduled-jobs.test.ts`; `pause-switches.test.ts`; `browser-hosts.test.ts` CF-HOSTS-1…4; `check-doors.test.ts` DOORS-24; `migration-guards.test.ts` MGR-14 (MGR-13 changed to expect `problems: []`); `seller-page.test.ts` SPE-1, SPE-2; `sitemap.test.ts` SMP-6…SMP-9 (SMP-1 and SMP-5 re-pointed to the three files); `feed.test.ts`/`seller.test.ts` re-pointed to `refusalCode`; the word tests of the three refusal maps and `auth-error-key.test.ts`.
- Red-first / planted evidence: FD-6 and SLR-6 were red on the old readers and green on the new ones; the hook's self-test refuses the process-listing form and allows `ps aux`; CF-HOSTS-1 refuses a planted tile host the policy lacks and passes the three hosts C1 allows; DOORS-24's planted case is flagged and its clean case is not; the migration guard's self-test refuses a stale line, a new file, a line with no reason and a wrong end.
- `bun run db:proof` on the final tree, last line: `db:proof PASS — applied 570/570, CLI 2.120.0, warm, 4 s` (warm: the stack was up from this chat's earlier runs, no new file; the cold run at the stop was `applied 570/570, CLI 2.120.0, cold, 58 s`).
- Browser test, by id: `bun run e2e:local -- e2e/ad-page-doors.spec.ts --grep "AP-34" --retries=0` (E2E values set, tested by name; target ethio-staging, which holds this lane's five migrations), in `mobile-360` and `desktop-1280`, run twice on `e44c5b7ef` because the first run's machine was busy with `bun run checks`:
  - run 1: `desktop-1280` passed; `mobile-360` failed with "Test timeout of 60000ms exceeded" — not an assertion (no `Expected`/`Received` text in the log); the machine was running `bun run checks` at the time.
  - run 2 (machine quiet, same command): `2 passed (21.5m)` — `✓ [desktop-1280]`, `✓ [mobile-360]`; the harness reported one transport retry (`GET`, `EADDRNOTAVAIL`), so the run was slow, and the assertion lines were exercised and equal to `"unknownSeller"` in both projects. Red-first: CI's run 46258356137 (and 46259876655) is the red — AP-34 received `"unknownSeller"` against the old expected substring in both projects. `PLAYWRIGHT_BROWSERS_PATH` was pointed at `~/Library/Caches/ms-playwright` (the sandbox's cache path held no browser); no browser was installed by me (the `playwright install chromium` I started was stopped, and the browser it needed already existed in that cache).
  - `[ssr-error]` counts: not read. J-audit line: `e2e/ad-page-doors.spec.ts` changed in three assertion lines only (`toContain("seller_feed_page: unknownSeller")` → `toBe("unknownSeller")`, :1102, :1108, :1124): no test id added or removed, no `.first()`, no `waitForTimeout`, no `test.only`; `e2e/helpers/pool-reset-map.ts` also changed (an EXEMPT line).
  - Every other test is CI's: it runs the full lanes.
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
| `scripts/acceptance-doors-allowlist.txt` | 120 → 121 | +1: `admin_set_pause(text,boolean) \| staff \| Writes pause_switches, audit_log; rejects callers lacking services:manage before its mutations` (ruling 3 item 2; no `until`, the form of its `admin_*` neighbours; the door calls `door_context('staff', 'services', 'manage', 'staff_config', NULL, 'global')` before its first write, migration 3 line 105; file sha256 `4bcbe52c…7940` as the ruling states) |
| `scripts/doors/check-doors-allowlist.txt` | 35 → 41 | +4 `permission-join-off-core …` (until INC-1387; the block's two comment lines and four lines were replaced whole by ruling 2 item 7, keeping the keys and `until`: `admin_delete_role` refuses a role that still has rows in `user_roles`, `admin_get_role` and `admin_list_roles_detailed` read a role's own member count and grants for the role editor, `get_my_permissions` walks the hierarchy itself through `get_role_hierarchy` — the four "decide by the join itself" reasons were wrong); +2 `grant-without-caller admin_jobs_health()` and `admin_set_pause(text,boolean)` (until 2026-12-31, their callers are L5's screens); two `grant-without-caller sitemap_listing_*` lines were added by the stop and removed with the route |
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
- **The judge lists four, not seven** (§4). The ruling's "seven" premise is wrong on the real tree for three bodies; the allowlist has four lines. Ruling 2 then corrected the premise itself: the supervisor's INC-1387 text of ruling 1 was written from my STEP 1 list without reading the bodies; the corrected INC-1387 (§14) names only `get_my_permissions` as a repeated walk.
- **Feed and seller servers: `door-words` allowlist lines instead of typed `DoorFamily` entries** (two permanent lines), because the servers read the code only to choose 404/400 and hand the rest to `readFailure`.
- **`PLAN_FILES` of the browser-hosts census includes `src/routes/api/map/tiles.ts`**, the one server file that names the tile origins.
- **The sitemap readers are SECURITY DEFINER** (ruling decision 3), and translator eligibility uses `has_permission_scoped_core(…, 'filter')`, not `has_permission_core` (ruling decision 2).
- **The ads route uses `as never` for `p_after`** (the argument is `uuid | undefined`; the generated type is `string`) with the precedent in `src/routes/api/feed.ts`; a MINOR in the review.
- **Ruling decision 5** (a deactivated signed-in caller now refused by the feed functions) accepted and described in §3.
- **Ruling 2 (stop 2).** No re-land and no new branch: PART 1 wrote `scripts/route-budgets.mjs` back to dev's version (`git show origin/dev:…`, sha256 `44f13a0c…` checked, `origin/dev` = `f450a9ed0` checked) in `89a5876b0`, together with the ruling's scripted copy (sha256 `b3ec091d…` and the folder's four sums checked); the operator's Update branch merged dev (`d169b71a8`, taken by `merge --ff-only`; `merge-base --is-ancestor f450a9ed0 HEAD` succeeds; `scripts/route-budgets.mjs` still `44f13a0c…`). PART 2: `node apply-ruling-2.mjs` printed the two expected sums (`f43b69ae…` for `scripts/route-budgets.mjs`, `73209c95…` for `scripts/doors/check-doors-allowlist.txt`); those two files alone are `d6fef552a`, the last code commit.
- **Ruling 3 (stop 3).** SCOPE gained two files for these edits only: `scripts/acceptance-doors-allowlist.txt` (one line) and `e2e/ad-page-doors.spec.ts` (AP-34's three assertions). Saved as `docs/governance/briefs/cursor-bundle-c2a-ruling-3.md` by scripted copy; its sha256 `a51c4d48fe9e028486092753f1556b8e3a478b75629af4978b7459746c31a915` equals the value in the ruling's folder `expected.txt` (the supervisor's carrier file, `shasum -a 256 -c` OK). The two files' sums after the edits equal the ruling's (`4bcbe52c…7940`, `7ad26061…26ba`); prettier clean on the spec. Commit `e44c5b7ef`, the last code commit.
- **The two misses (ruling 3 item 1), recorded as the ruling words them**: the brief's census items named the readers of `functionRefusalCode` by name, not the readers of the folded message across `e2e/` (my STEP 1 census of the old `<function>: <code>` form covered `src/`, `scripts/` and the migrations, not `e2e/`); and the brief's lists item did not name the acceptance allowance a new write door joins (my census of lists did not include `scripts/acceptance-doors-allowlist.txt`, a guard that has no local half, INC-1393). Both reached CI as reds (§11).
- **The reviewer of `e44c5b7`** named 2 MINORs, both about this report: its header review line (updated here) and the ruling file's sha256 provenance (stated above). The `e44c5b7` review read only the two-file diff; the full-lane review's findings (M1, M2 and m1–m20 above) are unchanged and still open.
- **Ruling 4 (stop 4).** Saved as `docs/governance/briefs/cursor-bundle-c2a-ruling-4.md` by scripted copy; its sha256 `201ecf2906025f8a3859c765b7b8eb9150880eb05442bb0c6578e7cca043cb61` equals the folder's `expected.txt`. The ruling changes no code: run 46267383259's one red (UFA-71) is INC-1394, not re-run; the run my stop-4 push started (46269172825) is the second reading and is green (§11).
- **My five ceilings of `9bf706c6f` no longer exist** (the write-back removed them; on the merged tree L3's ceilings on dev already hold those pages). Three other pages got new ceilings from the supervisor's measurements (§5). Entry JS 209.5 against its 210 ceiling, outside the band (the ruling's number; mine on the pre-merge tree was 209.4).
- **The judge's four reasons corrected** (§7). INC-1387's text is replaced by ruling 2's (§14).
- **Commit subjects over 72 characters** (rule 00 step 4): `d6fef552a` and `89a5876b0` carry the subjects ruling 2 dictates; earlier ones are listed by the reviewer (m7). I do not rewrite pushed history.
- **The reviewer's findings** (run in the foreground on `d6fef552a`, reading `git diff f450a9ed0..HEAD`; I verified M1 and M2 against the migration texts, the rest is the reviewer's reading, not re-run by me). Ruling 2 says `d6fef552a` is the last code commit, so each is raised, none fixed in this turn:

  | # | Severity | Finding | Disposition |
  |---|---|---|---|
  | M1 | MAJOR | `edit_my_listing` (`supabase/migrations/20261115204100_67fc3a41-…sql:210`, `status = CASE WHEN v_review THEN 'screening' …`) can put an ad into screening while posting is paused; it is not in the posting pause (`GOVERNED` in `scripts/conformance/pause-switches.ts`). Stop report 1 (line 6 of its census) said it "does not create or renew a public ad": the census was incomplete. | Raised for the supervisor: a follow-up migration (a stop; I apply nothing) adding the check and the census row, or a ruling that edits stay outside the pause. |
  | M2 | MAJOR | The paused refusal comes after `door_context`, which spends the caller's rate dial (e.g. `contact_reveal`); the brief says "before any write or dial". Disclosed only in migration 3's header (lines 19–20), not in my report, and no proof asserts the dial after a paused call. | Raised as a departure: a retried paused reveal counts against the dial. Fix needs a migration (door order or a dial that skips a paused refusal) and a sentinel proof; for the supervisor. |
  | m1 | MINOR | The reveal-pause word is unreachable (`ad-page-refusals.ts` maps `paused` to `failed`; `listing-detail.tsx:1555`). | INC-1390 (lane L5). |
  | m2 | MINOR | The ads' sitemap is not version-cached; page `n` walks `10·n` reads of 5000 rows (not `n`, as my §13 said earlier). | INC-1392; the correction is in §13. |
  | m3 | MINOR | `as never` on `p_after` in `src/routes/sitemap-ads[.]xml.ts` (generated type non-nullable). | Raised; precedent in `feed.ts`. |
  | m4 | MINOR | Commits `4f4a3438f` and `f298facb8` do not typecheck. | Named above; INC-1389. |
  | m5 | MINOR | One transient RBL-2 failure. | §12: it passed three runs in a row, and the final tree's `bun run checks` passes. Cause unknown. |
  | m6 | MINOR | The judge lists four bodies, not seven. | Departure above; INC-1387 corrected. |
  | m7 | MINOR | Seven commit subjects over 72 characters. | Not rewritten (published history). |
  | m8 | MINOR | The browser-hosts census treats every `LOADING` directive alike and hard-codes `PLAN_FILES`. | Raised. |
  | m9 | MINOR | `GOVERNED` in the pause census is hand-written, and `doorProblems` checks the position after `door_context(`, not before the first write (how M1 passed). | Raised with M1. |
  | m10 | MINOR | SMP-7's invisible-ad assertion is weak; ADRF-2 proves a path with no consumer yet (m1). | Raised. |
  | m11 | MINOR | The sitemap readers are granted to `authenticated` as well as anon (brief: anon). | Raised; the public-surface line names both. |
  | m12 | MINOR | The `unknownPlace`/`unknownSeller` reasons in `refusal-classes.txt` sit beside `unknownCategory`/`unknownCountry`, which `REFUSAL_STATUS` treats as 404. | Raised; ruling 1 accepted the 400 table. |
  | m13 | MINOR | The comment above `NOT_FOUND` in `src/routes/api/feed.ts` still names the old `<function>: <code>` form. | Raised (a comment). |
  | m14 | MINOR | Migration 3 holds four concerns in one file over 25 KB. | Noted. |
  | m15 | MINOR | The `signupsPaused` fixture is authored, not in `PROVIDER_ERRORS`; the OAuth path never reaches `toErrorKey`. | Raised. |
  | m16 | MINOR | `door_context('public')` inside the two feed functions: cost unmeasured. | Raised. |
  | m17 | MINOR | `scripts/conformance/migration-reader.ts` is in no scope list (it carries the `--real-row-split` mode Part G needs). | Named here as a departure. |
  | m18 | MINOR | `ALLOWANCE_CEILING = "20261129081400"` is hard-coded in the migration guard. | Raised (a new late file needs a ruling by design). |
  | m19 | MINOR | The env-print hook does not refuse `~/.config/gh` reads or `gh auth token`, `launchctl getenv`, `python -c`/`node -e` forms. | Raised for lane C3 beside INC-1389. |
  | m20 | MINOR | Evidence gaps: no run of the root-route check was shown to the reviewer; i18n usage maps not shown; assertion-shape changes not all listed. | Covered here: `bun run checks` includes the root-route-names and i18n-usage-map jobs (PASS, §5), and `bun run i18n:usage` changed no file. |

## 11. CI

- Base `5763308b2`: SUCCESS, run 46240488503 (`docs/tracking/ci-status.md` on `origin/ci-evidence` at `8895afdca`: "Commit `5763308b2934e902072a0ea299441fc66f3f333f` … Conclusion **SUCCESS** … Lanes: skipped — the code tree was proven by run 46238498075 (pull_request, cursor/bundle-c1, head e3c5037)"). Two-step SHA check: the file's commit line equals the base sha.
- Reds of an earlier turn: none (the base was green).
- The stop commit `4f4a3438f`: run 46245980582 — FAILURE, "skipped: draft pull request" lanes. I did not read its log; ruling 1 names its cause (three missing `paused` words, DW-2), fixed by `7f5aaeb2a` and `cd4e59709`. Not this tree's proof.
- Ruling 2 PART 1's push `89a5876b0`: its run 46258317966 is CANCELLED ("Lanes: ran — no proven code tree"), superseded by the Update branch's push; the ruling says its page-budget red is expected and nobody re-runs it.
- `d6fef552a` and its report commit `8b7c353ff` (PR `MERGEABLE`): run 46259876655 — FAILURE, class: this lane's own code (rule 40). Passed: everything except `Lane smoke on temporary Supabase`, `Lane 12 on temporary Supabase` and the `E2E (Playwright, ethio-staging)` verdict; the first-paint bundle budget PASSED (ruling 2's three ceilings hold). Cause 1 (smoke): the acceptance-doors guard, `Acceptance-doors guard FAIL: admin_set_pause(text,boolean): missing acceptance check and allowance` — fixed by the allowance line in `e44c5b7ef`. Cause 2 (Lane 12): AP-34 expected `"seller_feed_page: unknownSeller"` and received `"unknownSeller"` (`e2e/ad-page-doors.spec.ts:1102`), in both projects — fixed by the three assertions in `e44c5b7ef`. Both were stopped at (stop report 3) and ruled (ruling 3). The smoke lane stops at the first failing guard, so the guards after it had not run on this tree; ruling 3 item 4 read three of them on ethio-staging (the supervisor's reading: public-surface and security lints, the performance advisor, outbound calls), and the live door guard and the live seller-name judge are for this push's CI.
- The earlier run 46258356137 on `d169b71a8` (the Update branch merge, before ruling 2's ceilings): FAILURE — the page budget (expected, the ruling said so) and Lane 12 (the same AP-34 cause). Not re-run.
- Run 46267383259 on `cad2a3fc7` (code tree `e44c5b7ef`): FAILURE with one red job of 43, `Component tests` — `UFA-71` in `src/features/admin-monetisation/monetisation-page-states.test.tsx` "Test timed out in 5000ms" (`Test Files 1 failed | 785 passed (786)`); the smoke lane (9m34s), Lane 12, the E2E verdict, the bundle budget and every other job passed. Class: not this lane and not infrastructure — a timing margin dev already has (ruling 4 item 1: UFA-71 alone takes 2.5–2.8 s at `e44c5b7ef` and 2.6–2.7 s at dev's `f450a9ed0`; in dev's own green run 46251683127 its file took 5,697 ms; this lane's `src/` changes touch nothing it draws). Recorded as INC-1394 (§14). Not re-run (ruling 4 item 2).
- The second reading, run 46269172825 on `02e99c16d` (my stop-4 report's push; its code is `e44c5b7ef`'s; every job ran because no green run proved the tree): SUCCESS. `ci-status.md` on `origin/ci-evidence` for `branches/cursor/bundle-c2a`, first six lines, with the two-step check (the file's commit `02e99c16d9b16f28ac6086ef552e477467837dc8` equals `origin/cursor/bundle-c2a`'s head; the conclusion is SUCCESS):
  - `# CI Status (auto-generated — do not edit by hand)`
  - `- Commit: 02e99c16d9b16f28ac6086ef552e477467837dc8 (short 02e99c1)`
  - `- Conclusion: **SUCCESS**`
  - `- Completed (UTC): 2026-11-29T14:02:25Z`
  - `- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46269172825`
  - `- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-b9ce2fc848e0… (1 read: 46267383259 not green)`
  `gh pr checks 134` at the same time: 43 pass, 2 skipping (the Lovable branch guard and Promote), 0 fail; its `Component tests` job passed (8m31s).
- Every check is green on the last code commit `e44c5b7ef` (judged by run 46269172825 on `02e99c16d`, whose tree differs from it by the reports only). The report commit that follows changes records only and runs no lane.

## 12. Limits

- Browser tests: only AP-34, by id (§5); the first local run of `mobile-360` timed out (machine busy), the second passed both projects after 21.5 minutes with one transport retry — a slow run on a congested connection, not a repeat proof; CI runs every lane and the repeat lane (DEC-283).
- The pause is proven by the migrations' own proofs (`db:proof`, 570/570) and by unit tests, not by a walk; the walk line is in §1.
- `route-budgets.test.ts` RBL-2 failed once (pre-merge tree) and then passed three times; I did not find the cause. It passes in `bun run checks` on the final tree.
- The three new ceilings' numbers are the supervisor's measurements; I did not rebuild the merge to re-measure them. `bun run checks` on the final tree passes the page-budget check on them.
- The reviewer's findings other than M1 and M2 are its reading of the diff; I did not re-run each.
- The two MAJORs need migrations; I apply none, so they are open.
- UFA-71 timed out once in CI (run 46267383259) and passed in the next run (46269172825); I did not cause or re-run either reading. It is a timing margin dev already has (INC-1394), not proven fixed.
- Logs read: the local runs named above, `gh pr view` / `gh pr checks`, the ci-evidence status files. Not read: run 46245980582's log. Read in part: run 46259876655 (the failed smoke job and Lane 12 evidence).

## 13. Findings

- **M1 — `edit_my_listing` is outside the posting pause** (`supabase/migrations/20261115204100_67fc3a41-…sql:210`; `scripts/conformance/pause-switches.ts` `GOVERNED`); needs a migration. Raised, open.
- **M2 — a paused refusal still spends the caller's dial** (migration 3, `publish_listing`/`renew_listing`/`reveal_listing_contact` after `door_context`); needs a migration. Raised, open.
- **The reveal-pause word is unreachable** — INC-1390: `src/features/posting/preview/listing-detail.tsx:1555`, `src/features/ad-page/contact.ts`, `ad-page-refusals.ts:54,109`.
- **The ads' sitemap reads the database on every request** — INC-1392: `src/routes/sitemap-ads[.]xml.ts:34,53`. Correction to my earlier report: page `n` walks `10·n` reads of 5000 rows, not `n`; a late page may need many subrequests, and a conditional GET pays the full walk.
- **INC-1387 and INC-1388** — in §14 as ruling 2 words them (INC-1387's earlier text was wrong).
- The hook's one-time dashboard step is not needed (ruling 1); the hook's gaps are the reviewer's m19.

## 14. Records

DEC — the pause switches and the jobs registry are incident controls: three staff-set switches (`signups`, `posting`, `reveals`) read by the governed doors, and a registry of scheduled jobs (`scheduled_jobs`) whose runs `job_run` records, so a late job (`overdue`) is visible to staff through `admin_jobs_health()`; the sign-up pause is the existing `hook_before_user_created`, redeclared whole, because Auth holds one function per hook slot.

INC — "INC-1387 (the supervisor's record; corrected by ruling 2) — the role cores' grant walk, user_roles joined to role_permissions through get_role_hierarchy (read: supabase/migrations/20261125151400_ecbd4912-36c3-445a-8e87-fdd9be29801a.sql:62), is written again in get_my_permissions, which lists the caller's grants for the menus (read: supabase/migrations/20261106051800_f3b8d2a1-6c4e-4d7b-9a1f-5e2c8b0d4a04.sql:76); it walks the hierarchy too, so it answers the same today, but a rule the core gains reaches it only if it is changed beside it. The door judge's rule permission-join-off-core (C2a Part D) flags any browser-callable body whose last declaration names both tables, so it also flags admin_list_roles_detailed, admin_get_role and admin_delete_role, which read a role's own members and grants and decide no person's permission (read: supabase/migrations/20261114070800_d66e79e1-b11c-44ab-9310-f43c84d86d67.sql:157, :195; supabase/migrations/20261114070500_49f4b94e-d1ee-4c15-ba74-e341ec6dd872.sql:136). user_has_translation_permission joins without the hierarchy, but no body calls it and no browser role executes it (read: supabase/migrations/20261114114600_c82190dd-d206-4a98-91c8-0d4d71d5a953.sql:242); the two attribute-import functions join the tables only in their proofs (read: supabase/migrations/20261115022900_05efbf28-d8b4-444f-a835-65083f5302df.sql:467). Class: one permission rule written in more than one body (mechanism: has_permission_core and has_permission_scoped_core; guard: the judge's rule, which reads 'names both tables' and so carries the role-editor readers as exceptions). Owner: the before-launch list (G71): get_my_permissions onto the cores, the rule narrowed to a body that decides the caller's permission, the unused function dropped."

INC — "INC-1388 (the supervisor's record) — the rule for an ad a signed-out visitor may open is written four times: the policy listings_public_read (read: supabase/migrations/20261019223105_fee22f72-e321-4aa2-9f6a-9c2a066e9e7a.sql:22), public_listing (read: supabase/migrations/20261117040800_ffe4d0a8-1079-418d-ae51-f4bf552fd0e9.sql:43), sitemap_listing_page and sitemap_listing_count (read: supabase/migrations/20261129081400_5b0e8c3a-6f21-4d7b-9a14-c3e2d0b7f815.sql:42, :59). Class: one visibility rule (mechanism: NONE YET — one SQL predicate the four call). Owner: the before-launch list (G71)."

INC — "INC-1389 (the supervisor's record) — the C2a migration stop was pushed without `bun run checks` (read: AGENTS.md:26), and its commit does not typecheck: three refusal-word maps lack a word for the new `paused` code, which the regenerated door codes require. Its report named only DW-2 as red. Nothing on Cursor's side refuses such a push: its one shell hook judges only environment-printing commands (read: .cursor/hooks.json:6). Class: a push that skips the gate (AGENTS.md, DEC-374). Owner: lane C3, a check in Cursor's shell hook that refuses `git push` without a passing `bun run checks` for the tree."

INC — "INC-1390 (the supervisor's record) — a paused contact reveal shows 'failed', not its own words: contactRefusal answers failed for every code but its four (read: src/features/ad-page/ad-page-refusals.ts:109), and the buyer page's contact block has no paused branch (read: src/features/posting/preview/listing-detail.tsx:1555), so adPage.contact.paused (read: src/features/ad-page/ad-page-refusals.ts:54) ships unread (Cursor bundle C2a, report §13). Class: a refusal word its reader cannot reach. Owner: lane L5, with the pause screens."

INC — "INC-1392 (the supervisor's record) — the ads' sitemap reads the database on every request (read: src/routes/sitemap-ads[.]xml.ts:53), behind only an HTTP cache header (read: src/routes/sitemap-ads[.]xml.ts:34): public-path database work is version-cached by the code laws, and versionCache needs a version source (read: src/server/version-cache.ts:7) that listings do not have yet (Cursor bundle C2a, report §13). Class: public-path database work outside versionCache. Owner: the before-launch list (G71)."

INC — "INC-1393 (the supervisor's record) — the acceptance-doors guard runs only on CI's temporary backend, against the live catalogue (read: .github/workflows/local-backend-proof.yml:616), so a new write door without its allowance line passes every local check and is first refused by the smoke lane (Cursor bundle C2a, admin_set_pause). Class: a guard with no local half (mechanism: scripts/check-acceptance-doors.ts). Owner: lane C3's test-and-CI part — the guard's static half over the migrations' last declarations, run by bun run checks."

INC — "INC-1394 (the supervisor's record) — UFA-71 (product prices: paging, search and the Columns panel on a two-page price table) takes about 2.6 s alone and about 5 s in CI's full run, at vitest's 5 s default, and timed out once in run 46267383259 on Cursor bundle C2a, whose diff does not touch it (read: src/features/admin-monetisation/monetisation-page-states.test.tsx:160). Class: a component test with no time budget of its own near the default timeout (mechanism: none yet). Owner: Lovable L5 for the test; lane C3's test-and-CI part for a duration census in CI."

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
