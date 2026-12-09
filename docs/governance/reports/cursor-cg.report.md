# Before Stage 2, Cursor lane CG: every browser test that walks a growing list walks it in bounded parts, and Lovable's branch check admits an allowlist the supervisor's records list proves — report

Base: e4833f971 · Final commit: 8cfd91d90 · Brief: docs/governance/briefs/cursor-cg.md (sha256 74a748aaabd621f33d4ada2c46f0cad4ce963165add6de56b6f8c3496b29a209)
Review: READY · 0 BLOCKER · 0 MAJOR · 2 MINOR · on 8cfd91d

CI at the start (the base, the root `ci-status.md`): `e4833f9719fb71379ad63550e244d7417df70a0c`, SUCCESS, run 48294836612 (the reported commit equals the base: current, not stale). CI on this branch's last code commit: see section 11.

## 1. Done / not done, by part and step

- STEP 0 — done. `git rev-parse --short=9 origin/dev` answers `e4833f971` (read again after a fetch before the push: dev had not moved). The brief is saved byte for byte (`sha256sum` equals the carrier's 74a748aa…a209), named on roadmap line 3. `scripts/conformance/briefs-allowlist.txt` holds only its six comment lines (empty at birth), so no line keyed to another brief exists to remove. The run of `check-go` on the tree as saved is not kept in my output (Limits); the run of STEP 5 is pasted in section 5.
- STEP 1, the census — done; section 4.
- STEP 2, Part A (INC-1556, INC-1560) — done, commit `f3f2b4494`. The package's four prototype files were copied by script and checked against `expected.txt`; three are in the tree byte for byte (`e2e/helpers/parts.ts`, `src/test/parts.test.ts`, `scripts/conformance/registry-walks.ts`), the fourth gained CF-WALK-9, its imports and a `ROOT` constant (`scripts/conformance/registry-walks.test.ts`). The five specs moved onto parts (A-5 by its bound), the manifest row, the harness document's walk law. CF-WALK-9 shown red on the base specs first (section 5).
- STEP 3, Part B (INC-1479, DEC-515 (c)) — done, commit `956f8049e`, then `8cfd91d90` (the format step's two continuation lines of `docs/features/ci-guards.md`). CF-LVB-27 to CF-LVB-34 added; CF-LVB-27 and CF-LVB-28 shown red on the base guard first (section 5).
- STEP 4, the tests by id — done; section 5.
- STEP 5 — done: `bun run typecheck`, `bun run lint`, `bunx vitest run scripts --maxWorkers=2`, `bun run checks` (run twice: a FAIL in the first, fixed, whole again), `check-go`; the self-review (rule 80) before the push.
- STEP 6 — one push of `cursor/cg`, pull request 188, opened as a draft. The draft's run skipped every browser lane and the bundle budget by design (`DEC-365 lanes: skipped: draft pull request`; section 11); on the operator's word in this chat the pull request was marked ready (`gh pr ready 188`) so the lanes ran on the same commit. Nothing was pushed to obtain that run.
- STEP 7 — this report.

Not done: nothing the brief numbered.

## 2. Files changed

`git diff --name-only e4833f971` (verbatim):

```text
docs/features/admin-guide.md
docs/features/ci-guards.md
docs/features/e2e-harness.md
docs/features/plans.md
docs/governance/briefs/cursor-cg.md
e2e/admin-guides.spec.ts
e2e/admin-shell.spec.ts
e2e/helpers/parts.ts
e2e/one-line-slots-admin.spec.ts
e2e/phone-frame.spec.ts
e2e/user-guides.spec.ts
roadmap.md
scripts/ci/lovable-branch-guard.sh
scripts/ci/lovable-branch-guard.test.ts
scripts/conformance/registry-walks.test.ts
scripts/conformance/registry-walks.ts
scripts/conformance/user-facing-manifest.txt
src/test/parts.test.ts
```

(and this report, `docs/governance/reports/cursor-cg.report.md`, in its own commit.) `git ls-files` proves the five new files are tracked: `docs/governance/briefs/cursor-cg.md`, `e2e/helpers/parts.ts`, `scripts/conformance/registry-walks.test.ts`, `scripts/conformance/registry-walks.ts`, `src/test/parts.test.ts`. `git diff --shortstat e4833f971`: 18 files changed, 1008 insertions(+), 114 deletions(-). Every path is in the SCOPE or the standing allowance (`docs/features/**`, the brief, roadmap line 3); `docs/features/admin-guide.md` and `docs/features/plans.md` are the allowance's, for the renamed ids. `scripts/conformance/wired.test.ts` was not changed: it demanded no line (it passed in the full run).

## 3. Behaviour contract — before → after

The branch guard `scripts/ci/lovable-branch-guard.sh`, for a path that `is_allowlist` (`scripts/conformance/<name>-allowlist.txt`, and `scripts/doors/check-doors-allowlist.txt`):

| Case                                                                              | Base                                                      | Now                                                                                               |
| --------------------------------------------------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| modified, removed lines only                                                      | pass                                                      | pass (the list is never read)                                                                     |
| modified or added line, no `Records list:` line in the body                       | refuse, DEC-396's words                                   | refuse, DEC-396's words, exactly                                                                  |
| modified or added line, the list names the path and its head content hashes to it | refuse, DEC-396's words                                   | pass                                                                                              |
| a new allowlist file the list names and proves                                    | refuse, "a new, renamed or deleted allowlist is refused"  | pass (a new file is made of added lines; the brief's COVERED HERE (1) read literally; Departures) |
| list stated, does not admit (one byte off, path unnamed, unreadable body or list) | refuse, DEC-396's words                                   | refuse, DEC-396's words + `; the records list (DEC-432) does not admit it: <why>`                 |
| deleted allowlist                                                                 | refuse                                                    | refuse (with a list stated, the reason adds `a deleted allowlist has no content to prove`)        |
| renamed allowlist                                                                 | refuse; the old path read under the `scripts/**` rule     | unchanged (the list is not asked)                                                                 |
| `scripts/doors/manifest.txt`, a nested `…-allowlist.txt`, `scripts/forms-allowlist.txt`, the ceiling line, the bundle limits, the deletions file | their own rules                                           | their own rules, even when the list names them (CF-LVB-33)                                        |
| a ledger path (DEC-432)                                                           | unchanged, `a deleted ledger file has no content to prove` | unchanged                                                                                         |
| the `scripts/**` refusal text (both `rule_for` lines)                             | `…a removed allowlist line, DEC-396; the stylesheet's…`   | `…a removed allowlist line, DEC-396, or a changed or added one the records list proves, DEC-515 (c); the stylesheet's…` |

The browser tests:

| Test                                                                | Base                                                                                  | Now                                                                                                                       |
| ------------------------------------------------------------------- | ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| OLS-6 to OLS-10 (`one-line-slots-admin`)                            | five tests, fixed slices of three, OLS-10 `PATHS.slice(12)`                           | one loop over `parts(PATHS, 3)`: `OLS-6 …, part n of 8`; OLS-7 to OLS-10 retire as ids                                      |
| AG-1 (`admin-guides`)                                               | one test over every section, then the Monetisation console                            | `parts(ADMIN_SECTIONS, 6)`: `AG-1 …, part n of 4`, per-section assertions unchanged; AG-8 the Monetisation console's tail |
| UG-9 (`user-guides`)                                                | seven member routes and the edit wizard's tail in one test                            | UG-9 the routes that need the live ad (three) and the wizard's tail; UG-10 the four that need a signed-in member only       |
| phone frame "super admin routes fit" (`phone-frame`)                | sixteen hand-written routes                                                           | `parts(…, 6)` over the registry's paths and five deep routes: `super admin routes fit, part n of 5` (28 routes)             |
| A-5 (`admin-shell`)                                                 | two page-by-page walks of the Categories group                                        | the same walks, with `expect(grouped.length, …).toBeLessThanOrEqual(MOST_PAGES)` first                                      |

Everything else is the base's. Assertions that changed shape: AG-1's three `expect` calls were re-wrapped by prettier after the re-indent (same arguments); the manifest row `S6a.3 | CL-E1,OLS-10` now names `OLS-6`; CF-LVB-12's two expected rule texts carry the new exception wording.

## 4. Censuses

The commands ran on the base (`git grep … e4833f971`) and on the final tree.

- **consumers** — `git grep -nE "ADMIN_SECTIONS|SIGNED_IN_PAGES" e4833f971 -- e2e`, hits classified:
  - `e2e/admin-guides.spec.ts:132` (AG-1) — walks-a-registry.
  - `e2e/admin-shell.spec.ts:324` (`grouped`), walks at `:383` and `:432` (A-5) — walks-a-registry (the Categories group, three sections, derived by `.filter`).
  - `e2e/admin-shell.spec.ts:258` — not-a-walk: asserts rail items absent on one page, no navigation per item. Its other hits (`:72`, `:95`, `:121`, `:129`, `:159`, `:173`, `:193`, `:243`, `:264`, `:446`) are `find`/`filter` reads of one section.
  - `e2e/legal-admin.spec.ts:223` — not-a-walk (a `find`).
  - `e2e/one-line-slots-admin.spec.ts:24` (`PATHS`) — walks-a-registry (OLS-6 to OLS-10).
  - `e2e/settings.spec.ts:45` (`for (const path of SIGNED_IN_PAGES)`) — not-a-walk: a file-level loop, one test per page (the size-1 case).
  - `e2e/user-guides.spec.ts:253` — walks-a-literal-list (seven routes).
  - `e2e/phone-frame.spec.ts:72` — walks-a-literal-list (sixteen routes). Its `WALK` loops are widths, not routes.
- **definition** — the registries under `src/` that a spec imports and loops: `ADMIN_SECTIONS` (`src/features/admin/sections`): `admin-guides`, `admin-shell`, `one-line-slots-admin`, and now `phone-frame` (with `ADMIN_GROUPS.locations.path`, read once, not looped); `SIGNED_IN_PAGES` (`src/lib/signed-in-pages`): `settings.spec.ts` only, one test per page. `git grep -n 'from "\(\.\./\)*src/' e4833f971 -- 'e2e/*.spec.ts'` finds no other imported list a spec loops (`en`, `Database`, `sectionGroupId` are not lists of pages). The census's rule (a) reads a registry as any name imported from `src/` or an array derived from one by `.map`/`.filter`/`.slice`, never `ADMIN_SECTIONS` alone.
- **tests** — each consumer's own tests are the spec files above and `scripts/ci/lovable-branch-guard.test.ts`; section 5.
- **lists** — `scripts/test-ids.ts` (a loop holds its id once in the source: the OLS-6, AG-1 and phone-frame loops each hold theirs once; the full `scripts` run passes); `scripts/e2e-select.ts` (reads titles by their leading id; passes); `scripts/conformance/user-facing-manifest.txt:87` now `CL-E1,OLS-6`; `docs/features/admin-guide.md` (AG-1 by parts, AG-8, UG-8 to UG-10), `docs/features/plans.md` (`AG-1 → AG-8`); `src/features/admin/section-frames.census.test.ts` `:10`, `:11` and `:68` cite `AG-1` and read the spec's `OWN_FRAMES` map by regex — that block is untouched, and the component tests (SEC-FR-3 among them) pass in `bun run checks`.
- **old-file-readers** — `git grep -nE "OLS-(7|8|9|10)|AG-1\b|UG-9" -- scripts docs src e2e .github`: at the base 17 files (the specs, the manifest row, `docs/features/admin-guide.md`, `docs/spec/spec-ledger.md`, briefs and reports); on the final tree no executable reader of a retired title remains: the manifest row is re-pointed, and the hits left are the specs' own ids, comments and test titles that say why the parts exist (`e2e/helpers/parts.ts`, `scripts/conformance/registry-walks.test.ts`, `e2e/one-line-slots-admin.spec.ts`) and historical text (reports, briefs, the ledger). `.github` has none. The flake ledger on ci-evidence keeps its history and is not edited.
- **second-readers** — not applicable — no export moves.
- **chunk-graph** — not applicable — no client module changes.
- **environments** — not applicable — no build option changes.
- **mechanisms** — `e2e/helpers/chunk-by-length.ts:10` cuts a URL's filter list by its length (another concern); the failure crawl's one-test-per-row form (`e2e/failure-crawl-admin-content.spec.ts`) is the size-1 case of `parts()`; the records exception (DEC-432) is the one the guard's Part B extends.
- **first-download** — not applicable — the one file under `src/` is a unit test.
- **premises** — (1) `git show origin/ci-evidence:docs/tracking/branches/lovable/next/e2e-last-failure.md`: run 48259690530, commit `48a50cf65`, `one-line-slots-admin.spec.ts › OLS-10 … Error: Test timeout of 60000ms exceeded`, twice; the file's only other heading is a server-error line off the allowlist (section 13). (2) `playwright.config.ts:56` reads `timeout: 60_000`. (3) The base guard's comment at `:29` to `:33` reads "only `-` lines pass; an added or changed line, a rename, a new or deleted allowlist file refuses". All three hold.
- **callee-codes**, **whole-app-calls**, **gate-reach**, **user-cases**, **permission-owner** — not applicable — no door changes, no shared hook or component gains a side effect, no gate is added, SCOPE names no route or component under `src/`, no door is added or moved.
- **seeded-gates** — none: the walks assert drawing, the Guide's presence and layout, behind no dial or feature switch.
- **queued** — DEC-515 (c) "rides Cursor C3" is built here (Part B); INC-1474 stays Lovable's, after this lane merges.
- **findings** — section 13.

## 5. Tests

Ids: WPT-1 to WPT-4 (`src/test/parts.test.ts`), CF-WALK-1 to CF-WALK-9 (`scripts/conformance/registry-walks.test.ts`), CF-LVB-1 to CF-LVB-34 (CF-LVB-1 to 14 and 17 to 34 in `scripts/ci/lovable-branch-guard.test.ts`, 32 tests; CF-LVB-15 and 16 in `scripts/conformance/lovable-next.test.ts`), AG-8 and UG-10 new ids, OLS-6 / AG-1 / UG-9 / the phone frame re-pointed to parts, OLS-7 to OLS-10 retired.

Red-first (scratch runs, never committed; outputs kept under `/tmp/ethio-scratch/cursor-cg/`):

- **INC-1556, INC-1560 — CF-WALK-9 on the base's specs** (`walk-red-base.txt`): `1 failed | 8 passed (9)`, naming `e2e/admin-guides.spec.ts:132` AG-1 (ADMIN_SECTIONS in one test), `e2e/admin-shell.spec.ts:383` and `:432` A-5, `e2e/one-line-slots-admin.spec.ts:83`, `:87`, `:91`, `:95`, `:99` (OLS-6 to OLS-10), `e2e/phone-frame.spec.ts:72` ("walks 16 literal routes in one test (at most 6)" — rule (b), INC-1560) and `e2e/user-guides.spec.ts:253` (UG-9, "7 literal routes").
- **INC-1479 — CF-LVB-27, CF-LVB-28 on the base guard** (`lvb-red-base.txt`): the new tests ran against the guard whose only change was comments (its behaviour the base's): `5 failed | 27 passed (32)`; CF-LVB-27 and CF-LVB-28 refuse with `a Lovable branch may only remove an allowance — DEC-396; an added or changed line is refused`; CF-LVB-29, CF-LVB-30 and CF-LVB-32 failed on the missing `the records list (DEC-432) does not admit it` text. After the change: `Tests 32 passed (32)` (`lvb-green.txt`).

Totals, from the final tree:

- `bun run typecheck`: exit 0. `bun run lint` (`eslint . --max-warnings 0`): exit 0.
- `bunx vitest run src/test/parts.test.ts`: `Tests 4 passed (4)`. `bunx vitest run scripts/conformance/registry-walks.test.ts src/test/parts.test.ts scripts/ci/lovable-branch-guard.test.ts`: `Test Files 3 passed (3) · Tests 45 passed (45)`.
- `bunx vitest run scripts --maxWorkers=2`: `Test Files 193 passed (193) · Tests 1154 passed | 1 skipped (1155)`. The one skipped is `it.skipIf(gitShimmed)` at `scripts/shell-guards.test.ts:106` (this machine's shimmed git), not a test of this lane.
- `check-go` (`bun scripts/brief/check-go.ts docs/governance/briefs/cursor-cg.md --at e4833f971`): exit 0, `[check-go] no finding`.
- `bun run checks`, first run: `checks: 31 PASS · 1 FAIL · 35 NOT RUN · 994s` — the FAIL was `build-and-check › Format check` on `docs/features/ci-guards.md` (two continuation lines of my Part B paragraph); fixed by prettier's own output in `8cfd91d90`, and the gate run again whole. Second run, its fast line: `checks (fast): 27 PASS · 0 FAIL · 918s — laws-first, scope, lovable-guard-ran, build-and-check, component-tests, changed-tests, secrets-scan, migration-lint, i18n-usage-map, string-scan, import-gate, listing-write-seam, browse-path-guard, marketplace-weight, dependency-audit, e2e-preflight, e2e, promote; slow steps follow (build, budget, semgrep)`; its last line: `checks: 39 PASS · 0 FAIL · 28 NOT RUN · 1028s`.
- NOT RUN, each with its reason: `scope` (two steps) and `lovable-guard-ran` read the Actions API, which exists only in a GitHub run (CF-DOCS-1…10 and CF-GUARDRAN-1… are their local proof); `actionlint` and `gitleaks` are pinned linux/x64 binaries on this darwin/arm64 machine; every `Install dependencies` step (the dependencies are installed; a package change is its own turn); `dependency-audit` (the advisory service is not reachable from here); `e2e-preflight` (it compares migrations with ethio-staging through credentials the script never holds); the `e2e` artifact downloads, publish and verdict (they merge the browser lanes' artifacts from GitHub); `promote` (only CI promotes, DEC-020); `semgrep`'s SARIF upload and its warning (GitHub's code-scanning upload).

Browser runs, by id, alone, `--retries=0`, `bun run e2e:local -- <spec> --grep "<ids>"`, outputs kept (`e2e-*.txt`); local durations, never the CI ones (the E2E values were set in the environment, tested by name only):

- OLS-6, every part, `mobile-360` (the spec runs at mobile only; `desktop-1280` skips by design): `8 passed (2.4m)`, `8 skipped`; parts 17.5, 15.6, 16.6, 17.2, 17.3, 18.4, 17.2, 14.0 s.
- AG-1 every part and AG-8, both projects: `10 passed (47.4s)`; AG-1 parts 7.6 to 9.2 s, AG-8 2.9 s and 3.0 s.
- UG-9: `2 passed (20.4s)` (10.8 s, 11.3 s). UG-10: both projects pass (6.6 s mobile-360, 6.4 s desktop-1280).
- A-5: `2 passed (34.5s)` (24.8 s mobile-360, 23.8 s desktop-1280).
- The phone frame's super admin parts, `mobile-360` (desktop skips by design): `5 passed (25.3s)`, `5 skipped`; 3.5, 3.2, 3.3, 3.1, 2.6 s.
- `[ssr-error]` lines in the six saved outputs: 0 each (`rg -c`). A-5's output holds one `[first-screen] tree deadline passed; the browser reads the tree` server line, not an `[ssr-error]`.
- J-audit (e2e/** changed): no changed spec makes a row or edits a catalog row; UG-10 leases a pooled member (`leaseUser()`, J9) and signs in by session, nothing scratch; each part signs in on its own and depends on no other part; grep over the diff for `test.only`, `waitForTimeout`, `.first()`, `: any`, `as unknown as`, `!` assertions and literal `'ET'` / `'am'` / `"ETB"` found none; the largest changed spec holds 13 tests once its loops expand (limit about 25).

CI proof of the same tests, and each part's CI duration: section 11 (every changed test `expected` at `retry` 0 in the ready run's lanes).

## 6. K2 — siblings that bypass the mechanism

Greps run: `git grep -nE "ADMIN_SECTIONS|SIGNED_IN_PAGES" -- e2e`; `git grep -n 'from "\(\.\./\)*src/' -- 'e2e/*.spec.ts'`; the census itself over every `e2e/**/*.spec.ts` (CF-WALK-9, no fault on the final tree); `git grep -nE "is_allowlist|records_admits" -- scripts`.

- Browser walks: no spec outside the five still walks a registry or more than six literal routes in one test (CF-WALK-9). `e2e/settings.spec.ts:45` declares one test per `SIGNED_IN_PAGES` page at file level (the size-1 case) and is left as it is, by design. `e2e/helpers/chunk-by-length.ts:10` is another concern.
- Guard: `scripts/doors/check-doors-allowlist.txt` is an `is_allowlist` path too (`scripts/ci/lovable-branch-guard.sh`, `is_allowlist`), so it takes the same exception; the brief says "an allowlist" and the base's allowlist branch already covered it (DEC-529 gives it DEC-396's rule). Left as the branch's reading.

## 7. Allowlists and guards

- New guard: the walks census `scripts/conformance/registry-walks.ts`, with its test CF-WALK-1 to CF-WALK-9 (CF-WALK-9 reads the tree and is proven red on the base's specs; CF-WALK-1 to CF-WALK-8 are the planted-fault cases from the prototype). It reads through `kit.ts` (`report`, `TREE_SCAN_MS`) and has no allowlist (the brief: EXCEPTIONS none). `scripts/conformance/wired.test.ts` demanded no new line.
- Extended guard: `scripts/ci/lovable-branch-guard.sh` with CF-LVB-27 to CF-LVB-34; its `recordsRun` helper gained a `patch` option.
- Allowlists: none changed (counts before → after: unchanged; `briefs-allowlist.txt` holds no data line). `scripts/conformance/user-facing-manifest.txt`: one row re-pointed (`OLS-10` → `OLS-6`), 0 lines added or removed.
- Guard self-tests run: CF-WALK-1 to CF-WALK-9, CF-LVB-1 to CF-LVB-34, the whole `scripts` suite (section 5).

## 8. Strings

None: the brief says no-new-string; the only strings are test titles and code comments. The one Amharic text in the diff is the manifest row's existing `"ቋንቋ"`, unchanged (the row's id fragment is the only edit); I wrote no Amharic.

## 9. Migrations

None (`supabase/migrations/` untouched; FLAG no-migration).

## 10. Departures

- **A fifth deep route in the phone frame's walk.** The brief names four (`/admin`, `/admin/translations/am`, a role's page, a user's page). The base's sixteen hand-written routes held a fifth that no section's path reaches: `/admin/locations`, the Locations group's overview (`ADMIN_GROUPS.locations.path`). I kept it so no route the base walked stops being walked; it gives 28 routes in 5 parts. Remove it if the supervisor wants four.
- **UG-10's account** (DECIDE-AND-NAME): a pooled member from `leaseUser()` (law J9), signed in by session. The four routes' door-step is `requireSignedIn` alone (`src/routes/post.tsx`, `account.tsx`, `account_.saved.tsx`, `settings.tsx`) and the posting wizard's Guide draws whatever the member's home country, so no scratch seller, ad, category or place is made. Proven by an actual run in both projects.
- **A part's title** (DECIDE-AND-NAME): `<id> <what it checks>, part ${index + 1} of ${total}`, with `total` a separate const (`parts(…).length`) because the census wants the `for…of` iterable to hold a `parts(` call itself, so `.entries()` is called on `parts(…)` directly and not on a stored const. The size is a named const beside it (`PART_SIZE = 3`, `SECTIONS_PER_PART = 6`, `ROUTES_PER_PART = 6`).
- **Order inside each part** (DECIDE-AND-NAME): the helper, its test, the census and the specs first in the tree; AG-8 follows the AG-1 loop in the same `describe`; the phone frame's routes are the registry's paths, then `/admin`, the Locations overview, the translations language, the role's page, the user's page.
- **CF-LVB-28 and the new file.** A new allowlist file the list names and proves passes: the brief's COVERED HERE (1) drops `exception_refusal`'s reason whenever `records_admits` admits the path, and a new file's reason is the "new, renamed or deleted" one. CF-LVB-28 asserts it. If the supervisor wants a new file refused even when listed, it is one more condition in the allowlist branch.
- **A renamed allowlist is never asked.** The branch tests `status != renamed` before consulting the list, so the rename rule holds in both directions; CF-LVB-32 asserts it (its new-name side refuses with DEC-396's words, its old name under the `scripts/**` rule, and neither reads `does not admit it`).
- **CF-LVB-12's two expected rule texts** carry the new exception wording (`…a removed allowlist line, DEC-396, or a changed or added one the records list proves, DEC-515 (c); …`), because the brief changes the rule text at the old `:163`; the `scripts/*` rule line carries the same wording since it names the same exceptions.
- **`records_admits`'s removed-file wording** now says `a deleted allowlist has no content to prove` for an allowlist and keeps `a deleted ledger file has no content to prove` for a ledger (CF-LVB-32 asserts the first).
- **The `recordsRun` helper gained a `patch` option** so a case can plant a patch (CF-LVB-27 to CF-LVB-34 use it); the base cases are unchanged.
- **Docs.** `docs/features/admin-guide.md` named "Monetisation's four, six once a level is open"; the test asserts three and five (AG-8), so the text now says so. `docs/features/e2e-harness.md`'s "(OLS-6…10)" became "(OLS-6, every part)". `docs/features/plans.md` AG-1 → AG-8.
- **The user's own rules** (4-space indent, 80 columns, snake_case, `test_` prefix, `feature/` branches) conflict with this repository's prettier-enforced form (2 spaces, 100 columns), its camelCase code and the `cursor/` branch rule 00 sets; I followed the repository's.
- **Draft, then ready.** The brief says the pull request stays a draft; CI skips every lane for a draft (section 11), so on the operator's word in this chat I marked it ready once, after the one push.
- No STOP and no ruling arrived in the turn.

## 11. CI

- **The base:** `git show origin/ci-evidence:docs/tracking/ci-status.md | head -6` — Commit `e4833f9719fb71379ad63550e244d7417df70a0c`, Conclusion **SUCCESS**, completed 2026-12-09T11:57:32Z, run 48294836612. Step 2 of the check: the commit equals the base, so current. `guards-last-failure.md` for that run: "No failed build/guard jobs". No red of an earlier turn to fix.
- **The draft run** 48316685269 on `8cfd91d90`: every job that ran passed (build, typecheck, lint 1m56s; component tests 10m42s; semgrep 2m50s; the guards); the scope job logged `DOCS_ONLY_DRAFT: true` and `DEC-365 lanes: skipped: draft pull request`, so `E2E lanes`, `First-paint bundle budget` and `Promote to main` were skipped (and `Lovable branch guard (DEC-413)` skips for a head that is not `lovable/*`). This proves nothing about the browser tests.
- **The ready run** 48325468738 on `8cfd91d90d857af3011ff77572e53b55d7070978` (event `pull_request`, 14:34:22Z to 14:55:19Z): `completed`, `success`. The branch's evidence, `git show origin/ci-evidence:docs/tracking/branches/cursor/cg/ci-status.md | head -6`: Commit `8cfd91d90d857af3011ff77572e53b55d7070978` (short `8cfd91d`), Conclusion **SUCCESS**, Completed (UTC) 2026-12-09T14:55:19Z, run 48325468738 — step 2: the reported commit equals my last code commit. `gh pr checks 188`: 44 pass; 3 skipping (`E2E lanes`, the draft run's aggregate; `Lovable branch guard (DEC-413)`, which judges `lovable/*` heads only; `Promote to main`, which runs on dev only); and one entry that reads `IN_PROGRESS`: **`Listing-write seam guard (with self-test)`**. Its own job record says `conclusion: success`, `startedAt` 14:34:25Z, `completedAt` 14:34:33Z (8 s), and the same job passed in 17 s in the draft run; only its `status` field stayed `in_progress` after the run completed, and `gh run view --job … --log` answers "still in progress; logs will be available when it is complete". I read it as GitHub's own status record failing to finalise (an infrastructure display fault, class (b)), not as a red of mine; it is not re-run (rule 40 re-runs only a failed job, and this one did not fail), and the pull request's next run, on the report commit, carries its own check for the guard.
- **Every lane, from the run's own results** (the `e2e-results-*` artifacts of run 48325468738, parsed with `jq`; kept under `/tmp/ethio-scratch/cursor-cg/results/` and `ci-parts.tsv`): of the 204 result rows of the five changed spec files, 167 `expected`, 37 `skipped` by the specs' own project gates (OLS-6's eight parts and the phone frame's route tests run at `mobile-360` only: 24 and 8 rows at `desktop-1280`; the phone frame's five width tests run at `desktop-1280` only: 5 rows at `mobile-360`), 0 unexpected, 0 flaky, `retry` 0 everywhere. Where the changed tests ran: lane 8 `one-line-slots-admin`, lane 12 `admin-guides`, lane 1 `admin-shell`, lane 6 `user-guides`, lane 5 `phone-frame`, and the repeat lane (below).
- **Every part's duration from the push run** (seconds; the lane's run, then the repeat lane's slowest of its repeats):

  | Test (project)                                                      | Parts, in order                                         | Repeat lane, slowest per part                     |
  | ------------------------------------------------------------------- | ------------------------------------------------------- | ------------------------------------------------- |
  | OLS-6, 8 parts (`mobile-360`, lane 8)                               | 14.8 · 14.5 · 13.6 · 13.8 · 14.5 · 15.4 · 15.4 · 10.7   | 15.1 · 14.8 · 14.5 · 14.5 · 15.9 · 15.7 · 14.4 · 10.6 |
  | AG-1, 4 parts (`mobile-360`, lane 12)                               | 11.7 · 12.4 · 12.9 · 10.1                               | 9.5 · 10.0 · 9.4 · 7.5 (both projects)            |
  | AG-1, 4 parts (`desktop-1280`, lane 12)                             | 12.0 · 13.5 · 13.1 · 10.4                               | (in the row above)                                |
  | AG-8 (`mobile-360` · `desktop-1280`, lane 12)                       | 3.0 · 3.5                                               | 2.7                                               |
  | UG-9 (`mobile-360` · `desktop-1280`, lane 6)                        | 5.9 · 6.0                                               | 5.2                                               |
  | UG-10 (`mobile-360` · `desktop-1280`, lane 6)                       | 4.4 · 3.3                                               | not repeated (see Limits)                         |
  | A-5 (`mobile-360` · `desktop-1280`, lane 1)                         | 15.9 · 14.0                                             | 15.7                                              |
  | The phone frame's super admin parts, 5 (`mobile-360`, lane 5)       | 3.7 · 3.9 · 3.7 · 4.2 · 2.8                             | not repeated (see Limits)                         |

  **The slowest part is OLS-6 part 5 of 8, 15.9 s (the repeat lane, `mobile-360`); in the lane itself parts 6 and 7, 15.4 s each** — 26% of the 60 s limit, so no part is over half of it and nothing is named under Limits for duration. The CI times are shorter than the local ones (OLS-6's slowest was 18.4 s here).

## 12. Limits

- The new branch rule judges a Lovable pull request only once dev holds it: the guard runs from the base checkout (DEC-413), so CF-LVB-27 to CF-LVB-34 prove it on planted answers and a planted remote, not against GitHub's API.
- A part's CI duration is read from the push run (section 11), never from a local run; the local durations in section 5 are this machine's.
- Scratch: `/tmp/ethio-scratch/cursor-cg/` holds this turn's kept outputs (the red-first runs, the local browser runs, the gate's two outputs, the lane logs and the downloaded `e2e-results-*` of run 48325468738); no copy of the tree was made. It is the operator's to remove.
- `check-go` on the tree as saved (STEP 0): I have no kept output of that run; the run at STEP 5 is pasted.
- 28 steps of `bun run checks` NOT RUN, each named with its reason in section 5.
- The one skipped test of the `scripts` run is `scripts/shell-guards.test.ts:106` (this machine's git shim).
- The draft run proves no browser test (it ran no lane); the ready run does (section 11).
- The repeat lane (DEC-283) repeated the changed specs that fit its budget: it repeated `admin-guides` (AG-1 parts, AG-8), `admin-shell` (A-5), `one-line-slots-admin` (OLS-6) and UG-9, and did **not** repeat UG-10 or the phone frame's super admin parts, so those two have one CI run each (both `expected`, retry 0), not a repeat proof.
- One check-run of the ready run, `Listing-write seam guard (with self-test)`, reads `IN_PROGRESS` in GitHub's API while its job record says `success` and the run is `completed`/`success` (section 11); I did not re-run it and did not read its log (GitHub answers that it is still in progress).

## 13. Findings

- **Premise (1)'s file also lists a server error.** `e2e-last-failure.md` under `lovable/next` (run 48259690530) lists, besides OLS-10, an off-allowlist `[ssr-error] /api/translate flag read-back admin_list_translations: permissionDenied` (8 lines, smoke and shard 3). I did not determine whether it gates that run; it is outside the paths of this lane. Raised so it is planned.
- **A-5 is the slowest test of the lane at 24.8 s locally** (`e2e/admin-shell.spec.ts`, 41% of the 60 s limit; 23.8 s desktop-1280), with its Categories group at three sections and a `MOST_PAGES` bound that now fails loudly past six. It is under half, so not a Limit by the brief's tolerance, but it is the next test to outgrow its limit.
- **The doors allowlist is under the records exception** (section 6): `scripts/doors/check-doors-allowlist.txt` is an `is_allowlist` path, so a records list can admit a changed line there too. It follows DEC-529's reading (the doors allowlist takes the conformance allowlists' rule); named so the supervisor's records package for a Lovable turn names it when it changes.
- Security: none found; the widening admits only content the supervisor's body-pinned list names byte for byte (CF-LVB-29 one byte off refuses).

## 14. Records

INC — INC-1556 FIXED in cursor-cg (pull request 188): every browser test that walks a growing list is declared one test a part through `parts()` (`e2e/helpers/parts.ts`, `MOST_PAGES` = 6): OLS-6 to OLS-10 become one loop over `parts(PATHS, 3)`, AG-1 walks `parts(ADMIN_SECTIONS, 6)` with the Monetisation tail as AG-8, UG-9 keeps the routes that need the live ad and UG-10 walks the four that need a signed-in member only, A-5 asserts its group's length is at most `MOST_PAGES`; the census `scripts/conformance/registry-walks.test.ts` refuses a registry walk outside `parts()`.

INC — INC-1560 FIXED in cursor-cg (pull request 188): the phone frame's super admin walk reads `ADMIN_SECTIONS`' paths plus its deep routes in `parts(…, 6)`, one test a part, so a section added later joins a part with no edit; the census refuses a walk of more than six literal routes in one test.

INC — INC-1479 FIXED in cursor-cg (pull request 188): `scripts/ci/lovable-branch-guard.sh` admits a changed or added allowlist line when the supervisor's records list (DEC-432) proves the file's head content by sha256; with no records line, DEC-396's rule (removed lines only) stands exactly; a deleted or renamed allowlist and every other path under `scripts/` stay refused; the records list's reason is added to DEC-396's words when a list was stated and does not admit it.

register row — a browser test that walks a growing list → `e2e/helpers/parts.ts` → `scripts/conformance/registry-walks.test.ts` → exceptions: none.

register row — the records exception's row (DEC-432) reads, after this task, "… and the conformance allowlists (DEC-515 (c), INC-1479)".

changelog — Cursor lane CG: every browser test that walks a growing list walks it in bounded parts (`parts()`, the walks census); Lovable's branch check admits an allowlist the supervisor's records list proves (DEC-515 (c)).

roadmap — none dictated by the task (line 3 names the brief in force).

slip — none.
