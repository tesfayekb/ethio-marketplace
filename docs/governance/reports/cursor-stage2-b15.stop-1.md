MIGRATION — cursor-stage2-b15 part A: the safety log's door answers each row's ad title
DONE: part A (the one migration file and its feature-doc line); steps 0, 1, 2
LEFT: part B (the browser assertion in e2e/screening-pipeline.spec.ts); steps 3, 4, 5 (the checks, the self-review, the push, the report)
CI: # CI Status (auto-generated — do not edit by hand)

- Commit: `da891b94690e579a98728234741ecaa13a7d3977` (short `da891b9`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-14T00:30:23Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49184111105
FILES:
docs/features/screening-pipeline.md
docs/governance/briefs/cursor-stage2-b15.md
roadmap.md
supabase/migrations/20261214003538_30cad8f1-734c-4b54-85ac-8e3386180a53.sql

Review: READY · 0 BLOCKER · 0 MAJOR · 1 MINOR · on 6cf13ba · tree e638ab52dc8cb468722a659048f3eaa7b41c11b0

(`git diff --name-only 7185bb553..HEAD` also lists ten docs-only paths that came in with dev's records turn r22 and
are not mine: `docs/_changelog.md`, `docs/governance/briefs/records-turn-r22.md`, `…/records-turn-r22.records.sha256`,
`docs/governance/handoffs/2026-12-13-records-turn-r22-handover.md`, `docs/governance/instructions-amendments.md`,
`docs/governance/launch-gate.md`, `docs/governance/mechanisms.md`, `docs/governance/system-state.md`,
`docs/spec/spec-ledger.md`, `docs/tracking/incidental-findings.md`. My four files are the list above; `roadmap.md`
is line 3 only.)

## The CI line (rule 40, the two steps)

Step 1: SUCCESS. Step 2: the reported commit `da891b9` is `origin/dev`'s head, the commit this branch is cut from
(`git rev-parse origin/dev` after a fetch, just now). Run 49184111105 ran no lanes — its code tree was proven by run
49175421478 (the seventh line of that file). `guards-last-failure.md`: "No failed build/guard jobs in this run";
`e2e-last-failure.md`: no lanes ran. No lane evidence exists yet for `cursor/stage2-b15` (the branch is not pushed).

## The file

- `supabase/migrations/20261214003538_30cad8f1-734c-4b54-85ac-8e3386180a53.sql` — 26,895 bytes, sha256
  `47076bbb46bd7b563eaf10a645575c8918b918eadfe954b345a90f6549e052c3` (commit `6cf13bab2`, written 00:44 UTC).
- Declared mark: `20261214020000` (the last statement of the file). Above the ledger's newest mark `20261213100000`
  and later than the file's stamp. The mark is the commit's UTC hour (00) rounded up, plus one hour.
- Chain: the file's first statement raises unless the mark `20261213100000` is already applied. No DROP anywhere in it.

## What it changes

`public.admin_screening_log(uuid, text, timestamptz, timestamptz, integer, integer)` is redeclared WHOLE from its
live body (the newest declaration is in `20261209050500_c1a10005-…sql`, mark `20261209070400`; no later file
redeclares it). The whole definition — header, signature, `STABLE SECURITY DEFINER`, `SET search_path TO 'public'`,
body — differs from the live one by exactly two lines (`diff` of the old definition, lines 149–219, against the new
one, lines 38–109, prints only these):

1. the row's object gains `'title', l.title`, placed beside `'listing_id'`, as the exceptions door places it;
2. the final read gains `JOIN public.listings l ON l.id = v.listing_id`. `screening_verdicts.listing_id` is NOT NULL
   and a foreign key, so the join drops no row and adds none.

The gate (`door_context` `staff-reader`, `screening:view`), the market filter, the filters, the order, the paging, the
refusals, the `risk` key (only for a holder of `screening:dials` with a fresh second factor), the comment and the
three closers (COMMENT, REVOKE ALL … FROM PUBLIC, anon, GRANT EXECUTE … TO authenticated, service_role) are the live
ones, restated. The door's manifest line, permission-register lines, allowlist lines and generated door files are
keyed on the signature and the gates, which do not change: no door-list file changes.

## The md5 and the proofs (one `$pre$`, one `$post$`, one sentinel `$proof$`)

- Live body md5 (CR-stripped), pre-checked before the replace: `42467297adddbf5909782de1615ad6fa`, together with the
  header attributes (SECURITY DEFINER, STABLE, `search_path=public`, plpgsql). A mismatch raises; the file then
  declares nothing. This md5 is the repository chain's body, not a read of ethio-prod: if a live body differs, the
  apply refuses at the first block and nothing changes.
- New body md5, post-checked: `af30bc2c85ab33aeafd7c2597f43ce00`; the two named changes are each present once; putting
  both back by one-line literals joined with `chr(10)` recovers `42467297…` byte for byte. (Carrier law: both sides
  CR-stripped, no literal spans a raw line break.)
- Proof (a): the function's grants, flags and comment are the ones named.
- Proof (b), on scratch rows (two scratch markets, scratch ads with their own titles, scratch verdicts, a scratch staff
  member scoped to the first market): every row carries exactly the old keys plus `title`; each `title` is that ad's
  own stored title; the scoped list is the first market's two verdicts and no more, newest first; a page of one answers
  the newest verdict with its title and `more`; one ad's verdicts keep their order, each with its ad's title; an ad
  outside the caller's markets answers no row; a viewer reads no `risk`.
- Proof (c): the door's own refusals, as the scoped scratch member — a bad decision, a limit of 51, a limit of 0, an
  offset of -1 and a reversed range answer `badValue:decision`, `badValue:limit` (twice), `badValue:offset` and
  `badValue:range`; a scratch account with no staff right is refused `permissionDenied`.
- All of it under the sentinel `stage2-b15-file-1-proof-ok`, then a check that no scratch row (market, currency, ad,
  verdict, account, role) remains.
- The holder-of-risk read is not re-proved in the file: the byte-level put-back above carries the `risk` text, and
  SCD-3 (the browser test) reads it for a holder.

## Evidence (commands run in this task)

- `bun run db:proof --fresh` on the final tree (commit `6cf13bab2`, working tree clean):
  `db:proof PASS — applied 675/675, acceptance check OK (147 write doors), CLI 2.120.0, cold, 99 s`
  `db:proof PASS (production-shaped) — applied 675/675, the turn's 1 file(s) applied after the reference rows were planted, acceptance check OK (147 write doors), CLI 2.120.0, cold, 97 s`
- Positive control, on the committed tree with one planted change: the proof's expected title in the row loop made
  wrong (`' ad one'` → `' ad onX'`, the door untouched), `bun run db:proof --shaped` →
  `db:proof FAIL — 20261214003538_30cad8f1-….sql failed`, message `cursor-stage2-b15 proof (b): a row does not name the
  first ad and its own title (…"title": "e2e-mig-s2b15-… ad one"…)`. The file was then restored by
  `git show HEAD:<path> >` and its sha256 compared (`47076bbb…`, equal); the final passes above ran after it.
- `bash scripts/check-migrations.sh` on the committed tree, exit 0: Born-closed guard OK, Definer guard OK,
  Self-marking guard OK, Public-surface guard OK, Real-row proof guard OK, Spanning-literal guard OK, Raw-md5 guard
  OK, Random-text guard OK, Migration guard OK.
- `pre-stop scan: 8 of 8, 30cad8f1` — items 1–3 and 5 are exercised by both db:proof passes (order, scratch keys,
  literal types, one draw); 4, 6 and 7 by the file's text and the real-row, spanning-literal and raw-md5 guards;
  8 by `bunx vitest run $(rg -l "supabase/migrations" scripts/conformance --glob "*.test.ts") --maxWorkers=2`:
  13 files, 126 tests passed.
- `bunx vitest run scripts --maxWorkers=2` on the final tree: 203 files passed, 1211 tests passed, 1 skipped.
- `bun run typecheck`: clean. `bun run lint` (`eslint . --max-warnings 0`): clean.
  `bunx prettier --check` on `docs/features/screening-pipeline.md`, `roadmap.md` and the brief: clean.
- Static door check: 275 manifest lines reconcile. The door-list tests: 6 files, 53 tests passed.
- `bun run checks` and the browser check are step 4, after "continue" (the gate runs once, on the final tree).

## The census (step 1, going into the report)

- The door's consumers by definition, across `src/`, `supabase/migrations/`, `e2e/`, `scripts/`:
  - the one browser reader: `src/features/admin-safety/safety-service.ts:659–703` (`safetyLogOf`) and `:714–715`
    (the call). It reads named keys only, so an added key is ignored; no file under `src/` changes (the brief's
    design). The screen's id cell is `src/features/admin-safety/log-page.tsx:63` — the screen half, Lovable's lane.
  - the generated types (`src/integrations/supabase/types.ts:6905`, platform-generated, the door returns JSON): not touched.
  - the door lists, none of which changes (signature and gates unchanged): `scripts/doors/manifest.txt:130`,
    `scripts/doors/permission-register.txt:204,269`, `scripts/doors/check-doors-allowlist.txt:152`,
    `scripts/public-surface-allowlist.txt:264`, `src/features/permissions/door-permissions.generated.ts:125`,
    `src/lib/door-codes.generated.ts:421`.
  - the e2e consumers: `e2e/screening-pipeline.spec.ts:375` (the refusal loop), `:440` (SCD-1), `:446`, `:675`
    (SCD-3); `e2e/admin-services.spec.ts:858, 1622, 1651` (the page's door call).
  - the exact-key-list assertion over this door's row keys: ONE — SCD-3's list in `e2e/screening-pipeline.spec.ts`
    (about lines 696–712). It gains `"title"` in part B. Grepped: `Object.keys(…).sort()`, `keysOf(`, `toEqual([`, the
    door's name and the key names across `e2e/` and `src/**/*.test.ts`.
- K2, other staff lists that show an ad or an account by its id (a search of `src/features`, patterns
  `CutText text={…Id}` and the id keys): the only bare-id cell for an ad is `log-page.tsx:63` (this task's pair).
  `readings-page.tsx:148–162` and `exceptions-list.tsx` already draw the ad's title. The account side,
  `src/features/admin-screening/name-checks.tsx:212`, draws the owner's name first and the id as the quiet second line
  (INC-1562): not a bypass. Limit of this search: lists that draw an id through a component other than `CutText`.

## Red-first (measured before this stop, on ethio-staging, which still holds the old door)

The staging apply of this file is the supervisor's, after which the assertion can no longer be shown red on the old
door; so it was run first. With the assertion and the SCD-3 key list in place and the door unchanged,
`bun run e2e:local -- e2e/screening-pipeline.spec.ts --grep "SCD-(1|3) " --project=mobile-360 --project=desktop-1280`
(0 retries): **4 failed** — SCD-1 in `mobile-360` and `desktop-1280` (`SCD-1: each log row answers the ad's title`,
`toEqual([stored.data?.title])` at the spec's line 456: expected the scratch ad's own title, received `undefined`),
and SCD-3 in both (`"title"` expected in the row's key list, absent from the door's answer).
Output kept at `/tmp/ethio-scratch/cursor-stage2-b15/red-first.txt`. The spec was then put back to `HEAD`'s version
(it is unchanged in the tree) and the patch saved at `/tmp/ethio-scratch/cursor-stage2-b15/assertion.patch`
(sha256 `9df01cad757058e760f0daf513c14f4a1b9c2907195bcb8e07cdbe84a5c6e603`). After "continue" it is re-applied by hand,
compared with this patch, and run green.

## The apply pairing line

apply 30cad8f1 → expect mark 20261214020000

## The self-review (rule 80, on `git diff origin/dev..HEAD`; the brief's `BASE` is `7185bb553`)

1. SCOPE — four files: the migration (named by the brief), `docs/features/screening-pipeline.md`, the brief and
   `roadmap.md` line 3 (the standing allowance; `git diff -U0 origin/dev..HEAD -- roadmap.md` has one hunk, `@@ -3`).
   None outside. Named and not yet changed: `e2e/screening-pipeline.spec.ts` (step 3, after "continue", the brief's order).
2. BEHAVIOUR CONTRACT — `admin_screening_log`: two lines differ from the live definition (above); every refusal, key,
   filter, order and grant is the live one. Nothing else differs.
3. BANNED PATTERNS — none. Grepped the file for `DROP`, `auth.users` as a reference target (it appears only as the
   proof's scratch accounts, inserted and swept inside the rolled-back block), `ALTER TABLE`, `CREATE TABLE`,
   `TRUNCATE`, `DELETE FROM` outside the proof: no new object, no default on a screening path, no real row in the proof.
4. ONE MECHANISM PER CONCERN — the exceptions door's own form (`title` read from the ad's row), no second version; K2
   above. No new mechanism, so no new guard; the file's own proofs are its guard, shown red by the planted change.
5. TESTS — no test changed in this commit. The browser assertion is part B; its red-first is measured (4 failed above)
   and the changed assertion shapes are listed: SCD-1 gains the title assertion (no new test id); SCD-3's exact key
   list gains `"title"`.
6. MIGRATIONS — whole redeclaration from the live definition (md5 pre-check, put-back post-check), closers in-file,
   self-mark last and above the ledger, proofs on scratch rows that raise (shown), no new table or column (so no
   `home_country_code`, no reset-map line, no `profiles` reference). MINOR: the file is 26,895 bytes; rule 30 says
   "about 25 KB or more is split by concern". It is one function on one concern, the brief fixes ONE file, and the b8
   precedent of the same form is 21,390 bytes; I trimmed a redundant proof section to get here and did not split.
   The supervisor rules if a split is wanted.
7. DOCS AND RECORDS — the feature doc has the line. The register row, the changelog line and INC-1582's later word go
   into the final report's section 14 (not written here: this is a stop).
8. SECURITY — the comments and the feature-doc line say what the door now answers, nothing about what was missing
   beyond the screen's id cell; the title is answered to the same holders (`screening:view`, markets by the door's own
   filter) that the exceptions door answers it to; no new input, no provider or Postgres text to a client (the live
   refusals are restated).

## Departures and notes (for the final report's section 10)

1. Drift: `origin/dev` is `da891b946`; the brief's base is `7185bb553`. The ten docs-only paths above came in between;
   none is in my scope. Proceeded (rule 00 step 1), not stopped.
2. The red-first run came before this stop, not after "continue" (reason above: staging holds the old door only until
   the apply). The assertion is committed after "continue", as the brief orders.
3. The assertion joins SCD-1 (no new test id); SCD-3's key list gains `"title"` — a census hit the brief's "tests"
   item anticipates (exact-list assertions).
4. The file's size, above (MINOR).
5. `roadmap.md` line 3 is written in the chain form (`… Previous: The brief in force: … records-turn-r22.md …`),
   the form line 3 already had.
6. The brief's message states no sha256; the source file in `Downloads` and the saved brief compare equal
   (`c28618c0f43f9ce66e0f79e5a96a792b8c454d3eec11184acef5a29eaac9feb6`).

## For the supervisor

- The apply needs the mark `20261213100000` already on staging; the file's first block raises otherwise, by design.
- While staging holds the old door, the pull request's browser lanes that read the log's `title` can only fail; a
  preflight "STAGING BEHIND: apply 30cad8f1" red is the expected one (rule 40 a). No such run exists yet.
- After "continue": step 3 (re-apply the assertion, green), step 4 (the spec whole, both projects, retries 0; typecheck;
  lint; the laws; `bun run checks`; `check-go.ts … --at 7185bb553`; the self-review again on the final tree; `gh pr ready`,
  one push), step 5 (the report).
- Limits: the screen still draws the id until Lovable's lane lands; nothing has run against the new door on staging; the
  scratch copies live under `/tmp/ethio-scratch/cursor-stage2-b15/` (the operator's to remove).
