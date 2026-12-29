MIGRATION — cursor-stage3-x5 part 1: the practice re-draft, `auto_sent`, and the Help answers' retired words

DONE: parts contracts 2, 3 and 4 (the three migration files), steps 0, 1, 2, 3
LEFT: parts contracts 1, 5, 6 and 7 and the guard CF-DWR-5, steps 4, 5, 6

CI: the base's run, read at `origin/ci-evidence:docs/tracking/ci-status.md`; its commit is `origin/dev`'s head.

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `0282dd852f8b48fd50d7efc6cad4f3bcb39127ff` (short `0282dd8`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-29T04:58:44Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52451312890
```

FILES: `git diff --name-only 0282dd852` (the branch point), and this report:

```
docs/governance/briefs/cursor-stage3-x5.md
roadmap.md
src/features/admin-inbox/case-keys.census.test.ts
supabase/migrations/20261229160000_1bb317fa-2659-4c71-926c-6f4aa69e17a8.sql
supabase/migrations/20261229160100_1a8f1321-3305-4973-a45c-e8111c3e98b2.sql
supabase/migrations/20261229160200_aaf19cf0-f44b-487a-9e3d-57406a5d8813.sql
docs/governance/reports/cursor-stage3-x5.stop-1.md
```

Review: READY · 0 BLOCKER · 0 MAJOR · 2 MINOR · on 5770f42 · tree 10a19356b090bf6573c7a44a29fdd069c143e536

The two MINOR: (1) a practice draft `left` with no stamp waits again only when the stamp in use changes, so one Publish made before the apply would leave such rows `left` (Departures 1); (2) Findings 1.

## The files

### 1. The claim drafts a practice question again (contract 2)

- File: `supabase/migrations/20261229160000_1bb317fa-2659-4c71-926c-6f4aa69e17a8.sql`
- sha256: `8281381395e6625226e347e594eee44e340ac409269d738914ec595d128ccf9e`
- Mark: `20261229170000`, chained after `20261229161400`
- Creates `desk_write_redraft_core(text, boolean, uuid[])` (service role only). Redeclares `desk_write_claim(integer, text)` with one added call.
- Proofs: (a) closed to browser roles; (b) ready and handed practice drafts of another stamp wait again with nothing kept; marked, request's, same-stamp, waiting and claimed drafts stay; (c) a `left` draft waits again only for the call that changes the stamp; (d) a second call changes nothing; (e) the waiting one is claimed again.
- apply 1bb317fa → expect mark 20261229170000

### 2. What staff see of an answer sent alone (contract 3)

- File: `supabase/migrations/20261229160100_1a8f1321-3305-4973-a45c-e8111c3e98b2.sql`
- sha256: `82cb8ea2e0a0fbc68d6189327b77f8558b0b3099570c9fd36a4b30d9f59a6554`
- Mark: `20261229170100`, chained after `20261229170000`
- Redeclares `admin_case(uuid)` and `admin_desk_drafts(text, boolean, timestamptz, uuid, integer)`, each with the key `auto_sent`; grants restated.
- Proofs: (a) grants unchanged; (b) the request's draft answers the sent time or null, and its keys are exactly `auto_sent,id,mark,sources,state,text,why`; (c) the list's rows answer the same, with their keys listed exactly.
- apply 1a8f1321 → expect mark 20261229170100

### 3. The Help answers' retired words (contract 4)

- File: `supabase/migrations/20261229160200_aaf19cf0-f44b-487a-9e3d-57406a5d8813.sql`
- sha256: `ab70c05a76709c90d4a11abffd6e606fb4b0de25e623dfbef9c5f76e8a78d014`
- Mark: `20261229170200`, chained after `20261229170100`
- Data: the button words on any key; the 12 answers of `help-answers-x5.tsv`, each only where the row holds its seeded text; steps `/contact` and `/contact?…` to `/help/contact` with the same query. The new answers were read from the TSV, the old ones from the seed migration and the button words from the brief, by script. `desk_help_words_core(jsonb, text[])` is created, used and dropped in the file.
- Proofs: (a) closed to browser roles; (b) on scratch keys, a seeded row changes, a staff-changed row and a key outside the list stay, a step keeps its query; (c) a second run changes 0 rows.
- apply aaf19cf0 → expect mark 20261229170200

## Bodies, `md5(replace(prosrc, chr(13), ''))`

| Function | Before | After |
| --- | --- | --- |
| `desk_write_claim` | `19895d6c296b6cb51121fa24d4ecfca5` | `d0f76b7a3aecb4ff0d538b1c084a7c13` |
| `admin_case` | `3b4aef3c883cd04d1afa416d33277c0d` | `2ef999316ed51ee41419c082473c7e6b` |
| `admin_desk_drafts` | `1148549659844ce1009b5a899c73c52e` | `47a225cb36b650ea63056f363a5c3ec0` |
| `desk_write_redraft_core` (new) | none | `e870378575b301ee9e54b54c6acce1e5` |

## Proof lines

pre-stop scan: 8 of 8, 1bb317fa 1a8f1321 aaf19cf0 (point 8: `Test Files 19 passed (19)`, `Tests 174 passed (174)`, with CKC-1 in the same run)

`bash scripts/check-migrations.sh`:

```
Born-closed guard OK (floor 20261007143529).
Definer guard OK.
Self-marking guard OK (floor 20260817054246).
Public-surface guard OK (floor 20261003215043).
Real-row proof guard OK (floor 20261007000000).
Spanning-literal guard OK (floor 20261109000000).
Raw-md5 guard OK (floor 20261205090000).
CF-SQLC-1 guard OK (floor 20261221061500).
CF-SQLC-2 guard OK (floor 20261221061500).
CF-SQLC-3 guard OK (floor 20261222150000).
Random-text guard OK (floor 20261115000000).
Mark guard OK (floor 20261219010000).
EXPLAIN-text guard OK (floor 20261219010000).
Migration guard OK.
```

`bun run db:proof --fresh`, both passes; the last line is the second:

```
db:proof PASS — applied 811/811, acceptance check OK (230 write doors), CLI 2.120.0, cold, 233 s
db:proof PASS (production-shaped) — applied 811/811, the turn's 3 file(s) applied after the reference rows were planted, acceptance check OK (230 write doors), CLI 2.120.0, cold, 215 s
```

`bunx vitest run scripts --maxWorkers=2`, on the stop's tree:

```
 Test Files  236 passed (236)
      Tests  1367 passed | 1 skipped (1368)
```

`bun run checks`: `checks: 40 PASS · 0 FAIL · 30 NOT RUN · 1288s`. NOT RUN, by reason: needs a GitHub run or the Actions API (scope, lovable-guard-ran, red-law, the e2e merge job, the SARIF upload); dependencies already installed (every install step); Linux-only pinned binaries (actionlint, gitleaks); a shallow fetch (dev's job times); staging credentials (e2e-preflight); promotion is CI's alone.

`bun run typecheck` and `bun run lint`: exit 0.

STOP RED expected: the staging preflight ("STAGING BEHIND") until the three files are applied.

## Census (STEP 1)

- consumers:
  - `admin_case`'s `draft`: `src/features/admin-inbox/inbox-service.ts:176` (`draftBodyOf`), `:244-283` (`caseOf` and the read); `case-view.tsx:194-198`, `draft-card.tsx`, `draft-bits.tsx`, `draft-mark.tsx`; tests `support-page.test.tsx`, `inbox-service.test.ts:252-254`, `case-keys.census.test.ts`; `e2e/desk-writer.spec.ts:175-176`.
  - `admin_desk_drafts`: `inbox-service.ts:1119-1135`, `inbox-tabs.tsx:36`, `drafts-page.tsx:57`, `sections.ts:152`, `inbox-refusals.ts:244`; tests `drafts-page.test.tsx`, `inbox-service.test.ts:269-279`, `inbox-tabs.test.tsx:56`; `e2e/desk-writer.spec.ts:180`; lists `scripts/doors/manifest.txt:69`, `scripts/public-surface-allowlist.txt:375`, `scripts/conformance/user-facing-manifest.txt:1215` (no change).
  - the check's answer: `src/server/desk/desk-tasks.ts:102,115-116,152-153,163-165`; `src/server/ai/tasks.ts:1240-1257`; `src/server/desk/writer.ts:91-97`; `writer.test.ts:54`; `e2e/desk-writer.spec.ts:6,158`.
  - `CONFIRM_PAGE`: `src/server/desk/case-mail.ts:23,76`; `src/routes/api/public/contact.confirm.ts:8,31`; `src/routes/api/public/contact.test.ts:193,234,238` expects the old address and is re-pointed in step 4.
  - a version of the two tasks: `src/server/ai/tasks.ts:1212,1240`; `scripts/conformance/ai-task-versions.txt:14-15`. The ids alone: `gateway.test.ts:659-660`, `response-schema.test.ts:48-49`, `scripts/conformance/desk-writer.ts:111`.
- consumers of contract 7: `placed` — `assistant.ts:87` (inside `approved`: admin, market) and `writer-sources.ts:182` (admin, country). `approved` — `assistant.ts:155` (admin, language, market). `writerSources` — `writer.ts:72` (person, language, country). `categories.tree.ts` has its own unrelated `placed`.
- definition: as written; a practice question has `case_id` null, a marked draft has `mark` not null.
- tests: each file's proofs above. `e2e/desk-writer.spec.ts` DWB-1 to DWB-4 reads a draft through `admin_case` and `admin_desk_drafts` with `toMatchObject`; keys are only added.
- lists: `ai-task-versions.txt`, read by GWC-16 in `src/server/ai/gateway.census.test.ts` (step 4). No exact list or zod object of a door's draft keys in `e2e/` or `src/`; `inbox-service.test.ts:254` lists the reader's own mapped draft, which does not read `auto_sent`. `ai-providers`, `ai-tools` and `ai-response-schema` passed in the laws run above. `case-keys.census.test.ts` (CKC-1) is a list the brief did not name: see Departures 3.
- old-file-readers: `writer.ts:97`, `writer.test.ts:54`, `desk-tasks.ts`, `e2e/desk-writer.spec.ts:158` read the two-key check; the draft's readers are under consumers.
- second-readers: `src/features/admin-inbox/inbox-fixture.ts` (`caseDraft`, `draftRow`) takes `auto_sent` in step 4. `src/server/desk/writer-fixture.ts` builds no check answer; the unit's check answer is `writer.test.ts:54`.
- environments: nothing reads an environment value anew.
- mechanisms: the claim, the record (`20261227130400`) and the level's count by stamp (`20261227130200`) were read in their migration files; see Departures 6.
- premises: all five hold at their SOURCE lines: `20261227130400:85`, `20261227130200:115`, `src/lib/help-step.ts:14`, `20261227111000:377`, `src/server/desk/assistant.ts:86`.
- callee-codes: no door's refusals change.
- whole-app-calls: no new call from the app.
- chunk-graph, first-download: not applicable — no file of the browser's bundle changes.
- findings: below.
- gate-reach, seeded-gates: as the brief writes them; step 5.
- user-cases: not applicable — no screen changes.
- permission-owner: not applicable — no permission is added or moved.
- queued: INC-1771, INC-1772, INC-1775, INC-1779 and the reading of 28 December are this task's; INC-1727, INC-1765 and INC-1760's older cores stay queued.

## Departures

1. Contract 2, a draft with no stamp. A practice draft that ran out of tries is `left` with no stamp. Counting "no stamp" as another stamp on every call would reset its tries each minute without end. It waits again only for the call that changes the stamp in use.
2. Contract 2's work is in a new service-only function, `desk_write_redraft_core`, so that its proof can name scratch ids and never calls the live claim (rule 30).
3. `src/features/admin-inbox/case-keys.census.test.ts` names `auto_sent` in `NOT_DRAWN`: CKC-1 requires each key of `admin_case` to be read by the staff page or named with its reason.
4. The file stamps (`20261229160000` to `160200`) are ahead of the clock, so that file-name order stays after dev's newest file, `20261229151400`, and equals mark order.
5. The branch starts at dev `0282dd852`, past the brief's base `529c0a312`, as the brief's THE BASE says.
6. The brief asks for the live bodies to be read on the `db:proof` stack. The stack gives no read access; the claim's body is pinned by the md5 pre-check, which passed there.

## Findings

1. `e2e/desk-writer.spec.ts:317-328` (DWB-4): the trial draft is recorded under the test's own stamp and then marked. From this file on, a minute job of the server between the two would send it back to waiting. CI's temporary backend holds the scheduled jobs; a run on ethio-staging could meet it if staging's minute job runs. Step 5 reads it.
