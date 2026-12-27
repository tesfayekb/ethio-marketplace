# Stage 3, Cursor's task x4: help that answers itself, and five repairs of the tests and CI — report

Base: 609ebbace · Final commit: 6f72628784840c1bccf0409c4cfafe6b591dc332 · Brief: docs/governance/briefs/cursor-stage3-x4.md (sha256 5b89a197493535a18953bd69304e7f21e84b47c8d974ce59743ea4e8357ab3e8); ruling 1 (66a69861cbd9a973fc033d20236ceff11079858ffe030483eec6b8896107c61f); ruling 2 (a0cd5251af941e4d27f1be3c0a2412370ae1d23b62243694c69cd10a1676bec2)

Review: READY · 0 BLOCKER · 0 MAJOR · 2 MINOR · on 6f72628 · tree 69a03db19a63dbb2335575ecf7b8a361449b40ea

## 1. Done / not done, by part and step

Contracts 1 to 13: done. STEPS 0 to 7: done; the CI half of STEP 7 is section 11. No screen: none was asked.

| contract | where it stands |
|---|---|
| 1 sources | `src/server/desk/writer-sources.ts` |
| 2 notes | migration file 1 |
| 3 two tasks | `src/server/desk/desk-tasks.ts`, `src/server/ai/tasks.ts` |
| 4 draft and job | files 1 and 4; `src/server/desk/writer.ts`; `case-minute.ts` |
| 5 level and bar | file 2 |
| 6 facts | file 3 |
| 7 proposals | files 1 and 6; `src/server/desk/learn.ts` |
| 8 trials | file 4 |
| 9 staff's view | file 5 |
| 10 guards | `scripts/conformance/desk-writer.ts`, CF-DWR-1 to 4 |
| 11 (a) to (e) | section 3 |
| 12 lists | section 7 |
| 13 document | `docs/features/staff-desks.md` |

Not reached by a browser test, and where each is proven instead:
- an automatic send at `alone` (it needs the bar met): file 4's proof (d), file 2's proofs (b) and (c);
- the sources' content and the checks on a model's answer: `writer-sources.test.ts`, `writer.test.ts`;
- the minute job's dispatch (the harness holds no job secret): `CMW-1`, `HLE-1`, `DWR-7` to `DWR-16`;
- the daily job: `DLN-1` to `DLN-5`, file 6's proofs.

## 2. Files changed

`git diff --name-only 609ebbace`, 143 files at 6f72628 (this report adds one). 76 are this lane's
(`git diff --name-only origin/dev...HEAD`); the other 67 came with ruling 2's merge of `dev` (b9ebf34df, Lovable's
Stage 5 work) and are not edited by this lane. The lane's list is the full list less those in the second block.

```
.github/workflows/ci-status-report.yml
docs/features/ci-guards.md
docs/features/doors.md
docs/features/feed-engine.md
docs/features/search.md
docs/features/staff-desks.md
docs/governance/briefs/cursor-stage3-x4-ruling-1.md
docs/governance/briefs/cursor-stage3-x4-ruling-2.md
docs/governance/briefs/cursor-stage3-x4.md
docs/governance/briefs/lovable-l5h.records.sha256
docs/governance/reports/cursor-stage3-x4.stop-1.md
docs/governance/reports/cursor-stage3-x4.stop-2.md
docs/tracking/intentional-deletions.txt
e2e/desk-writer.spec.ts
e2e/find.spec.ts
e2e/help-page.spec.ts
e2e/helpers/crawl-pages.ts
e2e/helpers/messages-scene.ts
e2e/helpers/pool-reset-map.ts
e2e/helpers/users.ts
e2e/search-rules.spec.ts
e2e/site-channels.spec.ts
eslint.config.js
roadmap.md
scripts/acceptance-doors-allowlist.txt
scripts/ci/allowance-expiry.test.ts
scripts/ci/job-time.test.ts
scripts/ci/job-times.ts
scripts/ci/lovable-branch-guard.sh
scripts/ci/lovable-branch-guard.test.ts
scripts/ci/turn-checks-allowlist.txt
scripts/ci/turn-checks.test.ts
scripts/conformance/address-requests.test.ts
scripts/conformance/address-requests.ts
scripts/conformance/admin-guides.test.ts
scripts/conformance/ai-task-versions.txt
scripts/conformance/desk-writer.test.ts
scripts/conformance/desk-writer.ts
scripts/conformance/lint-rules.test.ts
scripts/conformance/market-columns.txt
scripts/conformance/refusal-classes.txt
scripts/conformance/scheduled-jobs.test.ts
scripts/conformance/user-facing-browser.txt
scripts/conformance/user-facing-manifest.txt
scripts/conformance/wired.test.ts
scripts/doors/allowances/cursor-stage3-x4-allowlist.txt
scripts/doors/allowances/standing-allowlist.txt
scripts/doors/check-doors.test.ts
scripts/doors/check-doors.ts
scripts/doors/manifest.txt
scripts/doors/permission-register.txt
scripts/e2e-select.test.ts
scripts/e2e-select.ts
scripts/public-surface-allowlist.txt
scripts/route-budgets.mjs
src/components/marketplace/feed-find-bar.test.tsx
src/components/marketplace/feed-find.test.tsx
src/components/marketplace/feed-find.tsx
src/components/marketplace/feed-states.test.tsx
src/components/marketplace/feed.tsx
src/components/marketplace/filter-sheet.test.tsx
src/components/marketplace/find-parts.test.tsx
src/components/shell/filter-draft.test.tsx
src/components/shell/filter-draft.ts
src/components/shell/filter-kinds.test.ts
src/components/shell/filter-price.test.tsx
src/components/shell/filter-price.tsx
src/components/shell/table-filters.test.tsx
src/components/shell/table-filters.ts
src/features/admin-operations/job-names.ts
src/features/admin-search/languages-section.tsx
src/features/admin-search/letter-dialogs.tsx
src/features/admin-search/letter-script.test.ts
src/features/admin-search/letter-script.ts
src/features/admin-search/letters-section.tsx
src/features/admin-search/names-section.tsx
src/features/admin-search/number-names.census.test.ts
src/features/admin-search/number-names.ts
src/features/admin-search/numbers-section.tsx
src/features/admin-search/search-anchors.ts
src/features/admin-search/search-answers.fixture.ts
src/features/admin-search/search-dialog.tsx
src/features/admin-search/search-page-states.test.tsx
src/features/admin-search/search-page.tsx
src/features/admin-search/search-refusals.ts
src/features/admin-search/search-service.test.ts
src/features/admin-search/search-service.ts
src/features/admin-search/table-parts.ts
src/features/admin-search/use-search-console.ts
src/features/admin/rail-items.test.ts
src/features/admin/rail-items.ts
src/features/admin/sections.ts
src/features/feed/find-dependence.test.ts
src/features/feed/find-reads.test.ts
src/features/feed/find-reads.ts
src/features/feed/find-rows.test.ts
src/features/feed/find-rows.ts
src/features/feed/find-spec.test.ts
src/features/feed/find-spec.ts
src/features/permissions/door-permissions.generated.ts
src/i18n/language-name.ts
src/i18n/locales/am-admin.ts
src/i18n/locales/am-base.ts
src/i18n/locales/am-guide.ts
src/i18n/locales/am-member.ts
src/i18n/locales/en-admin.ts
src/i18n/locales/en-base.ts
src/i18n/locales/en-guide.ts
src/i18n/locales/en-member.ts
src/integrations/supabase/types.ts
src/lib/door-codes.generated.ts
src/lib/language-names.test.ts
src/lib/language-names.ts
src/lib/schemas/find-reads.ts
src/lib/schemas/jobs.ts
src/routeTree.gen.ts
src/routes/admin.search.tsx
src/routes/dev.style.tsx
src/server/ai/gateway.test.ts
src/server/ai/response-schema.test.ts
src/server/ai/tasks.ts
src/server/desk/assistant.test.ts
src/server/desk/assistant.ts
src/server/desk/desk-tasks.ts
src/server/desk/learn.test.ts
src/server/desk/learn.ts
src/server/desk/writer-fixture.ts
src/server/desk/writer-sources.test.ts
src/server/desk/writer-sources.ts
src/server/desk/writer.test.ts
src/server/desk/writer.ts
src/server/jobs/case-minute-lease.test.ts
src/server/jobs/case-minute.test.ts
src/server/jobs/case-minute.ts
src/server/jobs/job-core.ts
src/server/jobs/route.ts
supabase/migrations/20261227130000_7d3f0a52-84c6-4b1e-9f27-3e6a51c8d094.sql
supabase/migrations/20261227130100_0fd4fb15-6e96-4f71-b11b-4abc95abec58.sql
supabase/migrations/20261227130200_31251cfa-f53c-46d2-80bc-9c733924abc8.sql
supabase/migrations/20261227130300_fd137776-e8ed-4673-9c1a-16c69e0559d2.sql
supabase/migrations/20261227130400_3d9ac726-b6f6-42e7-994e-3c4f1bee1747.sql
supabase/migrations/20261227130500_f798135f-e070-404d-9a0f-2ffbad7a1f34.sql
supabase/migrations/20261227130600_393474e9-8113-46ad-ae54-625b7f868025.sql
```

`dev`'s alone (in the list above, not this lane's):

```
docs/features/feed-engine.md
docs/features/search.md
docs/governance/briefs/lovable-l5h.records.sha256
e2e/find.spec.ts
e2e/helpers/crawl-pages.ts
e2e/search-rules.spec.ts
scripts/conformance/admin-guides.test.ts
scripts/conformance/user-facing-browser.txt
scripts/conformance/user-facing-manifest.txt
scripts/route-budgets.mjs
src/components/marketplace/feed-find-bar.test.tsx
src/components/marketplace/feed-find.test.tsx
src/components/marketplace/feed-find.tsx
src/components/marketplace/feed-states.test.tsx
src/components/marketplace/feed.tsx
src/components/marketplace/filter-sheet.test.tsx
src/components/marketplace/find-parts.test.tsx
src/components/shell/filter-draft.test.tsx
src/components/shell/filter-draft.ts
src/components/shell/filter-kinds.test.ts
src/components/shell/filter-price.test.tsx
src/components/shell/filter-price.tsx
src/components/shell/table-filters.test.tsx
src/components/shell/table-filters.ts
src/features/admin-search/languages-section.tsx
src/features/admin-search/letter-dialogs.tsx
src/features/admin-search/letter-script.test.ts
src/features/admin-search/letter-script.ts
src/features/admin-search/letters-section.tsx
src/features/admin-search/names-section.tsx
src/features/admin-search/number-names.census.test.ts
src/features/admin-search/number-names.ts
src/features/admin-search/numbers-section.tsx
src/features/admin-search/search-anchors.ts
src/features/admin-search/search-answers.fixture.ts
src/features/admin-search/search-dialog.tsx
src/features/admin-search/search-page-states.test.tsx
src/features/admin-search/search-page.tsx
src/features/admin-search/search-refusals.ts
src/features/admin-search/search-service.test.ts
src/features/admin-search/search-service.ts
src/features/admin-search/table-parts.ts
src/features/admin-search/use-search-console.ts
src/features/admin/rail-items.test.ts
src/features/admin/rail-items.ts
src/features/admin/sections.ts
src/features/feed/find-dependence.test.ts
src/features/feed/find-reads.test.ts
src/features/feed/find-reads.ts
src/features/feed/find-rows.test.ts
src/features/feed/find-rows.ts
src/features/feed/find-spec.test.ts
src/features/feed/find-spec.ts
src/i18n/language-name.ts
src/i18n/locales/am-base.ts
src/i18n/locales/am-guide.ts
src/i18n/locales/am-member.ts
src/i18n/locales/en-base.ts
src/i18n/locales/en-guide.ts
src/i18n/locales/en-member.ts
src/lib/language-names.test.ts
src/lib/language-names.ts
src/lib/schemas/find-reads.ts
src/routeTree.gen.ts
src/routes/admin.search.tsx
src/routes/dev.style.tsx
supabase/migrations/20261227130000_7d3f0a52-84c6-4b1e-9f27-3e6a51c8d094.sql
```

New files of the lane, `git ls-files` over `--diff-filter=A`:

```
docs/governance/briefs/cursor-stage3-x4-ruling-1.md
docs/governance/briefs/cursor-stage3-x4-ruling-2.md
docs/governance/briefs/cursor-stage3-x4.md
docs/governance/reports/cursor-stage3-x4.stop-1.md
docs/governance/reports/cursor-stage3-x4.stop-2.md
e2e/desk-writer.spec.ts
scripts/conformance/address-requests.test.ts
scripts/conformance/address-requests.ts
scripts/conformance/desk-writer.test.ts
scripts/conformance/desk-writer.ts
scripts/doors/allowances/cursor-stage3-x4-allowlist.txt
src/server/desk/learn.test.ts
src/server/desk/learn.ts
src/server/desk/writer-fixture.ts
src/server/desk/writer-sources.test.ts
src/server/desk/writer-sources.ts
src/server/desk/writer.test.ts
src/server/desk/writer.ts
supabase/migrations/20261227130100_0fd4fb15-6e96-4f71-b11b-4abc95abec58.sql
supabase/migrations/20261227130200_31251cfa-f53c-46d2-80bc-9c733924abc8.sql
supabase/migrations/20261227130300_fd137776-e8ed-4673-9c1a-16c69e0559d2.sql
supabase/migrations/20261227130400_3d9ac726-b6f6-42e7-994e-3c4f1bee1747.sql
supabase/migrations/20261227130500_f798135f-e070-404d-9a0f-2ffbad7a1f34.sql
supabase/migrations/20261227130600_393474e9-8113-46ad-ae54-625b7f868025.sql
```

## 3. Behaviour contract — before → after

| route / function | before | after |
|---|---|---|
| `admin_case` | the request | the same, plus `draft` (null, or `id`, `state`, `why`, `text`, `sources`, `mark`) |
| `admin_case_reply` | writes the reply | the same arguments and answers; also marks a `ready` draft of that letter `sent` or `edited` |
| `my_listing_result` | the seller's result | the same answer; its reasons come from `listing_decision_told` |
| `my_case`, `my_cases` | no draft | unchanged |
| `desk_assist_claim_core` | the site's switch | the request's market's switch, else the site's |
| the assistant's two `aiCall`s | no market named | name the request's market |
| the minute job | age rule, assistant, reply mails | the same, then the writer (at most 2 drafts); the log line ends `drafts written N handed N failed N` |
| `POST /api/public/jobs/desk-learn` | unknown job | the daily job (at most 40 requests) |
| ten new staff doors | none | `admin_desk_notes`, `_note_set`, `_note_delete`, `_writer`, `_writer_set`, `_draft_mark`, `_drafts`, `_trials_add`, `_proposals`, `_proposal_close` |
| `bun run checks` | ran "Read dev's job times" (a depth-limited fetch) | excused by name, NOT RUN (INC-1745) |
| door allowances | one file | the folder `scripts/doors/allowances/`; a line in the old file fails; the Lovable guard's removed-lines rule follows (INC-1754) |
| lint, `e2e/` and `scripts/` | any remainder | a remainder of a cryptographic draw is refused; four letter draws use `randomInt` (INC-1766) |
| browser tests | an address-dialled request could carry no address | CF-ADDR refuses it (INC-1768) |
| the CI reporter | a green dev run's times, `{run, seconds}` | dev's last five completed runs, `{runs}`, jobs that ended in success or failure; its own `try` with a warning (INC-1769) |
| CF-JOBTIME-1 | the published or the committed run | the middle of at least three runs, else the committed copy; reads both shapes |

## 4. Censuses

The brief's STEP 1 census, item by item, is in `cursor-stage3-x4.stop-1.md` (accepted by ruling 1). Re-read after
STEP 5:

- chunk-graph: the new server files are reached only from the job route:
  `src/routes/api/public/jobs.$job.ts:5` → `src/server/jobs/route.ts:13` (`learn`) and
  `message-minute.ts:1` → `case-minute.ts:4` (`writer`) → `writer.ts:6` (`writer-sources`). No page imports one.
- functions of this task's six files named in `e2e/` (`rg` over each declared name):
  `admin_case`, `admin_desk_*` (10), `desk_assist_claim_core`, `desk_write_claim_core`, `desk_write_record`:
  `e2e/desk-writer.spec.ts`; `admin_case_reply`: `e2e/staff-inbox.spec.ts`, `e2e/desk-writer.spec.ts`;
  `my_listing_result`: `e2e/screening-pipeline.spec.ts`.
- `check-doors-allowlist`: what names the old file now is the guard against it (`check-doors.ts:63`) and two tests
  of its refusal.
- depth-limited fetches in `ci.yml`: line 328 (excused from the local run), line 378 (the changed-tests step,
  which the script rewrites), line 604 (`git -C` another repository).

## 5. Tests

Added: `DWB-1` to `DWB-4`; `DWR-1` to `DWR-16`; `DLN-1` to `DLN-5`; `DSA-10`; `CF-DWR-1` to `CF-DWR-4`;
`CF-ADDR-1` to `CF-ADDR-3`; `CF-LINT-7`; `CF-JOBTIME-3`; `DOORS-29`; `TCK-15`.

Changed, each approved by ruling 2 or of its point 5's kind: `CMW-1`, `HLE-1` (the writer's step); `TCK-14`
(contract 11 a); `CF-JOBTIME-1`, `CF-JOBTIME-2` (11 e); `CF-LVB-25`, `allowance-expiry.test.ts`, `wired.test.ts`
(11 b); `scheduled-jobs.test.ts` (`desk-learn`); `AIRS-1`, `AIG-14` (the three tasks); `SEL-9` in
`e2e-select.test.ts` (the new spec joins the list of the `messages` area). None asserts less.

Red-first: no separate run on the base's code was made. Each repair's guard carries a planted control that it
refuses (`CF-LINT-7`, `CF-ADDR-3`, `TCK-15`, `DOORS-29`, `CF-JOBTIME-3`).

Local totals:
- `bunx vitest run src/server/desk src/server/jobs src/server/ai`: 21 files, 225 passed.
- `bunx vitest run scripts --maxWorkers=2`: 234 files; `Tests 1360 passed | 1 skipped (1361)`.
- `bunx vitest run census`: 61 files, `Tests 193 passed (193)`.
- `bun run typecheck`, `bun run lint`: exit 0.
- `bun run checks`, whole, on e9d5caefa: `checks (fast): 28 PASS · 0 FAIL · 1130s`, last line
  `checks: 40 PASS · 0 FAIL · 30 NOT RUN · 1228s`. One commit followed it (6f72628, two assertions added to
  `DWB-3` by the self-review); after it ran what it can affect: typecheck, eslint on the spec, `DWB-3` by id, the
  laws (the totals above).
- NOT RUN, by the script's reasons: the two `scope` steps, `lovable-guard-ran` and the two `red-law` steps (the
  Actions API); actionlint and gitleaks (linux/x64 binaries, this Mac is arm64); the dependency installs; "Read
  dev's job times" (a depth-limited fetch); semgrep's SARIF upload and its warning; `e2e-preflight` (staging
  credentials); the `e2e` merge and verdict steps; `promote`.

Browser runs, by id, `E2E_RETRIES=0`, through `bun run e2e:local`, against ethio-staging:
- `--grep "DWB-|SIB-3 |TGL-1 |SCD-7 "` over the four specs, `mobile-360` and `desktop-1280`: `14 passed (1.3m)`.
- after the self-review's change, `--grep "DWB-3 "`: `2 passed (23.1s)`.
- no `[ssr-error]` line appears in either local log.
- CI runs the rest, among them the specs that import the two changed helpers.

`bun scripts/brief/check-go.ts docs/governance/briefs/cursor-stage3-x4.md --at 609ebbace`:

```
[check-go] at 609ebbace50b5968f4920462f9348475ebb18820 (--at 609ebbace): the tree laws and every other COUNT read its snapshot /var/folders/xb/_xhx_v4j7gl2v3y34657ymq00000gn/T/check-go-at-xo2kNH; a COUNT that is a git read runs in /Users/tesfayemackbookpro/ethio-marketplace; the allowlist and the template are read from /Users/tesfayemackbookpro/ethio-marketplace
[check-go] no finding
```

J-audit (e2e/** changed): `desk-writer.spec.ts` makes a scratch market, scratch accounts, roles, a note and
requests with random names (J1); `afterEach` removes the requests, notes, trials, level and switch rows and fails
on any error (J3); no real row is written; the stamp is the test's own, so its marks count for no bar; no
`.first()`, `waitForTimeout` or `test.only`. In `help-page.spec.ts`, `site-channels.spec.ts`, `messages-scene.ts`
and `users.ts` the changed lines draw the same shape of text with `randomInt`; `pool-reset-map.ts` gains three
exempt tables, each with its reason.

## 6. K2 — siblings that bypass the mechanism

- Letter writers: the writer sends nothing itself; `desk_write_record` alone writes a letter, by
  `case_letter_write`. None found beside it.
- Model calls of the three tasks: `src/server/desk/writer.ts:80`, `:90` and `learn.ts:84` alone (CF-DWR-4 holds
  `desk_write`'s sources).
- Remainders of a random draw: `rg -n "(randomBytes|getRandomValues)[^\n]*%|% 26\b" src e2e scripts` outside the
  lint rule and its planted test: none. The new rule covers `e2e/` and `scripts/` as the contract says, not `src/`.
- Readers of the desk tables in `src/`: `writer-sources.ts` and `learn.ts`, and the generated files.

## 7. Allowlists and guards

| list | change |
|---|---|
| `scripts/doors/allowances/standing-allowlist.txt` | the old file renamed: 206 entries, 233 lines, as at the base |
| `scripts/doors/allowances/cursor-stage3-x4-allowlist.txt` | new: `admin_desk_note_set` and `admin_desk_writer_set`, `filter-off-helper`, until 2027-05-31; its 10 `grant-without-caller` lines left with STEP 6's calls |
| `scripts/ci/turn-checks-allowlist.txt` | one line: "Read dev's job times", until 2027-04-30 |
| `scripts/doors/manifest.txt`, `public-surface-allowlist.txt` | the 10 doors |
| `scripts/acceptance-doors-allowlist.txt` | the 6 writing doors |
| `scripts/doors/permission-register.txt` | 4 tables, 3 reader lines, 1 verb line |
| `market-columns.txt`, `refusal-classes.txt`, `ai-task-versions.txt` | 3 columns; `barNotMet`; 3 tasks |

New guards, each with its planted bypass and its line in `wired.test.ts`: `desk-writer.ts` (CF-DWR),
`address-requests.ts` (CF-ADDR), the lint rule `local/no-random-remainder` (CF-LINT-7). The door guard's own
self-test runs in `bun run checks`.

## 8. Strings

| key | English | Amharic |
|---|---|---|
| `admin.operations.jobs.name.desk_learn` | Help answer proposals | የእገዛ መልስ ጥቆማዎች (ruling 1's patch) |

## 9. Migrations

Applied to ethio-staging by the operator at b52c8282f and read back by the supervisor (ruling 1). Renamed by
ruling 2 point 1b, bytes unchanged (`git diff -M100% --name-status`: six `R100`); their marks are unchanged.

| file | sha256 | mark |
|---|---|---|
| `20261227130100_0fd4fb15-6e96-4f71-b11b-4abc95abec58.sql` | `52716d7bfcbaf528bedd6f0a17362cae531839aee203e42634b5957a5d8fffe9` | 20261227150100 |
| `20261227130200_31251cfa-f53c-46d2-80bc-9c733924abc8.sql` | `bea96ede124417fa6d8f6e747d4de2e958909b713e1c0b151320169aa2489d55` | 20261227150200 |
| `20261227130300_fd137776-e8ed-4673-9c1a-16c69e0559d2.sql` | `7f04d5803933e96daa6d18d5b01304bc4f37c409e20df32ed7d38a215b474a2e` | 20261227150300 |
| `20261227130400_3d9ac726-b6f6-42e7-994e-3c4f1bee1747.sql` | `72eee45cad570b2631c6e82c63c6d10ae361b27e0bf5a56f5b5e8ab3630ec2d5` | 20261227150400 |
| `20261227130500_f798135f-e070-404d-9a0f-2ffbad7a1f34.sql` | `cff5d4907f7e197bf7e138fb8542244b513d458a4bd5b9028ea65033c6ac617e` | 20261227150500 |
| `20261227130600_393474e9-8113-46ad-ae54-625b7f868025.sql` | `52f487eda215d6ecaa67dda898de4eb27d22648914c02f15be064a120431bc73` | 20261227150600 |

Pairing lines and the 28 bodies' md5: `cursor-stage3-x4.stop-1.md`.

`bun run db:proof --fresh` in the new order, its last line:
`db:proof PASS (production-shaped) — applied 780/780, the turn's 6 file(s) applied after the reference rows were planted, acceptance check OK (220 write doors), CLI 2.120.0, cold, 193 s`

## 10. Departures

STOPS and rulings: stop 1 (the migration stop) → ruling 1; stop 2 (four base-test edits, and the pull request's
conflict with `dev`) → ruling 2.

1. Stop 1's departures 1 to 14 (accepted by ruling 1) and stop 2's (accepted by ruling 2).
2. Tests of the base edited: as section 5 names them (ruling 2 points 2, 4 and 5). `SEL-9` is point 5's kind.
3. Six migration files renamed to later stamps (ruling 2 point 1b).
4. Decisions of STEP 5: `MayClaim` takes several tasks, so the writer claims only when both deadlines fit;
   `deskWriteOk` also refuses the assistant's masked marks and compares runs of digits with leading zeros dropped;
   the Guide is one source for each page; a long legal paragraph is split and carries its heading; `DLN-4`'s "a
   name" is a handle or an e-mail address; fact labels are English; `STATUS_WORD` is imported from
   `src/features/my-listings`; `desk-learn` claims forty and stops at its lease, and a spent budget or a feature
   off counts as a try; `CF-DWR-3` leaves out `LIMIT` and length bounds; `CF-ADDR` accepts
   `x-e2e-catalog-find-key` as a test's own address, since the server reads it first.
5. The five messaging-caller allowlist lines added at stop 1 are removed; the file reads as at the base.
6. `scripts/e2e-select.test.ts` and `scripts/e2e-select.ts` name the new spec.
7. Refused commands: the shell hook refused one `python3` heredoc (before stop 2) and, this turn, one command of
   mine that looped over the E2E variables' names by indirect expansion and tested for a file under my home
   directory. Neither was retried; the names were then tested one at a time in the form rule 50 gives.
   The push judge also refused one command of mine that chained the report's commit to the push, because the
   report was not yet committed when it judged; the report was committed alone and then pushed.
8. A slip before stop 2: import lines in three `e2e` files and one glob were edited with `sed -i`, one line with
   `perl -0pi -e`, instead of the file tools.
9. `git diff --name-only 609ebbace` holds `dev`'s files since ruling 2's merge (section 2).

## 11. CI

The base `609ebbace`: run 52059193399, success. `dev` at `b9ebf34df` (merged into this branch), `ci-status.md`'s
first lines, its commit equal to `git rev-parse origin/dev`:

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `b9ebf34df42a1c0dd3eddda909058c90308e56af` (short `b9ebf34`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-27T08:24:42Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52079703799
```

This pull request's runs before this turn's push: 52073584386 failed in the staging preflight alone, the six
files not yet applied (class (a), the expected red of the migration stop). No run of `CI` started on `bdd11d697`
(the conflict). Then 52097103782 on `7647f9366` (the operator's merge of `dev` into the branch) failed in two jobs,
`Migration linter` and `Component tests`: `MGR-32b`, `dev`'s `20261227130000` file sorting after this lane's by name
with a lower mark (class (e); the cause ruling 2 point 1b names, fixed by the rename). 52103309028, also on
`7647f9366`, was cancelled.

The turn's one push, `da8976f2` (the code of 6f72628 and this report): run 52103318202, no red, no re-run.
`branches/cursor/stage3-x4/ci-status.md`, its commit equal to the pushed one:

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `da8976f2c595991409d23f3ba76e3e0695abb3cd` (short `da8976f`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-27T12:14:03Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52103318202
```

`gh pr checks 275`: every check `pass` (`CodeQL`, `Analyze` in three languages, `Semgrep`, the build and guard
jobs, `Component tests`, the first-paint budget, `E2E`), but two that are `skipping` by design: `Promote to main`
and `Lovable branch guard (DEC-413)`. All twenty browser lanes ran: `3803` passed, `0` failed, `0` flaky, `508`
skipped. The repeat lane: `directly changed: 3 of 3 repeated`, `450` passed, `0` failed; what its time cap left
out is named in `local-backend-proof.md`.

The operator merged the pull request at 2026-12-27T12:14:43Z (`bbea5f558`, head `da8976f2`), after that run ended
and before this section was pushed. `dev` therefore holds the code and this report's first form; this completed form
is on `cursor/stage3-x4` alone.

## 12. Limits

- No screen. The feature `desk_assistant` and the writer's level ship off.
- No real model was called: every test uses a stand-in or a faked provider. The quality of a model's answers is
  judged by people at the level `draft`.
- The minute job and the daily job were not dispatched in a browser test.
- actionlint and gitleaks did not run here (no pinned build for arm64); CI ran both and passed.
- The changed reporter workflow runs from the default branch, so this pull request's runs do not exercise it.
- Page sizes, CI against CI: job 161026311146 (PR #274's merge, `dev`'s tree; `dev`'s own run skipped the job)
  and job 161109366162 (this branch merged into `dev`). The entry is unchanged (JS 220.8 of 222 KiB, CSS 22.5 of
  24) and no ceiling moved. Of the pages, 11 admin pages read 0.1 KiB more and 11 others 0.1 KiB less; none moved
  further. More: `/admin/audit`, `errors`, `errors_/$group`, `images`, `inbox_/conversations`,
  `inbox_/decisions`, `legal_/$versionId`, `roles`, `safety-stop`, `safety_/languages`, `safety_/log`. Less:
  `/$name`, `account_/legal`, `account_/messages`, `account_/requests`, `auth`, `auth_/callback`, `dev/style`,
  `l/$slug`, `my-listings_/messages`, `post`, `why-refused`.
- The named cause, by chunk (read from a local build; CI prints no chunks for a page): `use-may-call-*` carries
  the door map's ten new lines, `en-admin-*` and `am-admin-*` the one new string, `admin.operations-*` the job's
  name. The admin layout's chunk (`admin-*`) imports `use-may-call-*`, so every admin page draws the door map; that
  this is the whole of each 0.1 is an inference (the two builds were not compared chunk by chunk). The pages that
  read less have no source change in this lane; their cause was not measured.
- Scratch under `/tmp/ethio-scratch/cursor-stage3-x4/` is the operator's to remove.

## 13. Findings

- `src/server/desk/desk-tasks.ts:75`–`:81`: the sort's stand-in names the first kind it is shown (`contact`), so
  a minute job run on stand-ins would move a help request out of the writer's reach. `DWB-1`, `-2` record `help`
  themselves. A stand-in only; no real model is affected.
- `src/i18n/locales/en-admin.ts:478`–`:480`: the help lines of the three Support permissions do not name the
  drafted answers, the marks, the level, the notes or the proposals (INC-1770, ruled).
- Migration files 2 and 4 are over the guide's "about 25 KB"; the bulk is their proofs. They are landed.

## 14. Records

- DEC-738's server and database side: the desk's drafted answers, their bar, notes and proposals.
- INC-1745, INC-1754, INC-1766, INC-1768, INC-1769 — closed by contract 11.
- register row — a drafted answer: `desk_drafts`, `desk_write_claim`, `desk_write_record`; no row holds the letter.
- register row — a note for the assistant: `desk_notes`, written by `admin_desk_note_set` and `_delete` alone.
- register row — a proposed Help answer: `desk_proposals`, `desk_learn_claim`, `desk_learn_record`.
- register row — the writer's level and bar: `desk_writer_levels`, `desk_writer_level`, `desk_writer_bar`
  (DEC-497 (6)).
- register row — a decision as its seller is told it: `listing_decision_told`.
- register row — what the writer may be given: `writerSources` (`src/server/desk/writer-sources.ts`), CF-DWR-4.
- register row — a browser test's own address: `scripts/conformance/address-requests.ts`, CF-ADDR.
- register row — the door allowances: `scripts/doors/allowances/`, one file for each task.
- changelog — Stage 3 x4: the help desk's drafted answers, their bar, notes and proposals; five repairs of the
  tests and CI.

## WHAT THE OPERATOR SETS

Nothing at the merge: the feature `desk_assistant` and the writer's level both ship off. Later, with the screens:

1. Switch the feature on.
2. Set the writer's level to `draft`: staff see each draft and send it, edit it or ignore it.
3. Add trial questions, and mark drafts and trials right, wrong or harmful.
4. Set `alone` once the writer's page says the bar is met (200 read answers, 97 in 100 right, over 14 days, none
   harmful).
