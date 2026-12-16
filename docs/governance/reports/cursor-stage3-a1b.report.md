# Stage 3 a1b: the crawl's allowlist line for the panel pages' seen mark — report

Base: d454cc51c (d454cc51cda6c1389072a2005d4a005012419b90) · Final commit: 29a51a1 (the last code commit; full 29a51a11dd39f15ffc920c35923a03b151d70f76) · Brief: docs/governance/briefs/cursor-stage3-a1b.md (sha256 643e92c34bf6558cd3d4cdcf64fe16800c0f1394bcdb7d3c668b74dd7c20f5ce)
Review: READY · 0 BLOCKER · 0 MAJOR · 2 MINOR · on 29a51a1 · tree b4ebf01d21034b8248a6c1589e96b330292481aa

## 1. Done / not done, by part and step

- STEP 0 — done. `git fetch origin dev main ci-evidence`; `git status --short` empty; `git switch -c cursor/stage3-a1b origin/dev`; `origin/dev` is `d454cc51c`, which is the brief's base, so no file between BASE and HEAD moved. The brief was saved by `cp` from the attached file and compared: `cmp` says byte-identical, and `shasum -a 256` of the saved file equals the value in `expected.txt` (643e92c3…f5ce). Roadmap line 3 written (one line changed, `bunx prettier --check roadmap.md` clean). Commit `d3fd8cfca cursor-stage3-a1b: task saved`.
- STEP 1 — done: the census is §4.
- STEP 2 — done. The one line is in commit `29a51a11d`, inserted by script directly after line 61 (`read /admin/safety/notices as staff rpc my_notices_seen …`); the line was extracted from the saved brief by `grep`, not retyped. `shasum -a 256 scripts/conformance/failure-crawl-allowlist.txt` = `c4a0d3d710b55020ddb1c6397cf9206fba5120c4abfe1b5de824ffe987909e37`, the brief's value.
- STEP 3 — done except the push and CI: `bunx vitest run scripts/conformance/failure-crawl.test.ts` green (§5); prettier on the touched files (§12 for the `.txt`); `bun run checks` on the final tree, no FAIL (§5); `check-go` no finding (§4); the self-review above (rule 80).
- NOT YET (this report is committed before the push, because the push judge, INC-1513, refuses a push whose report has no matching `Review:` line): the push, the pull request, its CI, and §10 and §11's final words. The report's last commit completes them and is pushed before the task is called done.
- STEP 4 — this report.

## 2. Files changed

`git diff --name-only d454cc51c` at the code commit, plus this report:

```
docs/governance/briefs/cursor-stage3-a1b.md
roadmap.md
scripts/conformance/failure-crawl-allowlist.txt
docs/governance/reports/cursor-stage3-a1b.report.md
```

New files: the brief and this report. `roadmap.md` changed on line 3 only (1 insertion, 1 deletion, by `git diff --numstat`). The allowlist gained 1 line (`1 0`). No file under `src/`, `e2e/`, `supabase/` or `.github/` changed.

## 3. Behaviour contract — answer tables before → after

No route, door, screen or function changed. The one thing that moves is the crawl's verdict on one forced failure:

| The crawl forces… | At BASE | After |
| --- | --- | --- |
| `rpc my_panel_seen` on any page that asks it, the screen says nothing | a problem: "the read failed and the screen said nothing (no failure notice)" (`judgeForced`, `e2e/helpers/failure-crawl-judge.ts:270`) | allowed: the line is `permanent`, so it excuses the silence only; a page error, a blank page and the failure's raw words are still judged (`:264-269`) |
| any other read, any `my_notices_seen` line (60, 61) | unchanged | unchanged |

On dev no page asks `my_panel_seen` (§4, consumers), so no crawl row's outcome changes today; lane LS3A's pages are the first to meet the line.

## 4. Censuses

CENSUS-ITEM consumers — the command and its hits:

```
$ rg -n "my_panel_seen" src e2e scripts
e2e/notice-control.spec.ts:59:  ["my_panel_seen", { p_panel: "selling" }],
e2e/notice-control.spec.ts:115:    const marked = await me.rpc("my_panel_seen", { p_panel: "selling" });
e2e/notice-control.spec.ts:196:  test("NCT-3 in a scratch market with the switch on, an ad the pipeline holds: a staff holder of screening:decide there reads its staff.severe_hold through my_panel_notices('admin') with the market's country, my_unseen counts it under admin, my_panel_seen('admin') reads it seen, and a member's admin list is empty", async () => {
e2e/notice-control.spec.ts:231:    const marked = await decider.staff.rpc("my_panel_seen", { p_panel: "admin" });
e2e/notice-control.spec.ts:507:      (await a.rpc("my_panel_seen", { p_panel: "selling" })).error,
scripts/doors/manifest.txt:254:my_panel_seen(text) | owner | authenticated | - | - | notice_seen | - | - | account | badValue,notSignedIn | -
scripts/conformance/failure-crawl-allowlist.txt:62:read * rpc my_panel_seen | the seen mark of a panel's notices page (src/features/notices/use-mark-seen-once.ts): a failed mark changes nothing on the page — the rows are already drawn and the next visit marks again (NPS-5) | permanent
scripts/acceptance-doors-allowlist.txt:123:my_panel_seen(text) | account | Writes only the caller’s own notice_seen row of one panel (when the caller last read it); the row holds no person’s text and changes nothing a person sees; a refused seller reads and marks their own notices while an acceptance is owed
scripts/conformance/screening-hooks.txt:25:door#my_panel_seen(text) | no-content | marks the caller's own notice panel read; it stores a time and no text of a person
scripts/public-surface-allowlist.txt:301:my_panel_seen | authenticated | cursor-stage3-a1: owner door on auth.uid() behind door_context(owner, notice_seen); writes only the caller's own notice_seen row of one panel; rate-gated notice_seen
src/lib/door-codes.generated.ts:780:  readonly my_panel_seen: "badValue" | "notSignedIn";
src/integrations/supabase/types.ts:8184:      my_panel_seen: { Args: { p_panel: string }; Returns: Json }
```

The command ran twice: before Step 2 (11 hits) and again for this paste, which shows the same 11 plus the one new line itself (`scripts/conformance/failure-crawl-allowlist.txt:62`, 12 in all). Reading: no page and no feature code calls the door; `src/` holds only its generated types and its generated door codes. The e2e hits are the door's own proof calling it by RPC (NCT-3 and neighbours), not a screen. The scripts hits are the door's manifest and allowlist lines. Outside the brief's three folders, `rg -l "my_panel_seen" supabase docs` finds the definition in `supabase/migrations/20261215080200_5591262e-d41a-47e9-8dd4-a0c153b739a4.sql` and the earlier briefs and reports. So "on dev today no page calls it" holds. One fact beside it: `src/features/notices/use-mark-seen-once.ts` already exists on dev, but its `markSeen` calls `my_notices_seen` (`src/features/notices/notices-service.ts:184-185`), which is what lines 60 and 61 cover; LS3A's change makes it call `my_panel_seen`.

CENSUS-ITEM definition — an every-page line is one whose key starts `read * `: `EVERY_PAGE = "read * "` in `e2e/helpers/failure-crawl-judge.ts:179`; the census's own form is `EVERY_PAGE = "*"` in `scripts/conformance/failure-crawl.ts:29`. The existing one is line 32 (`read * api /api/categories/tree`); the new one is line 62.

CENSUS-ITEM tests — `scripts/conformance/failure-crawl.test.ts` (CFC-1 … CFC-7) reads the list through `CRAWL_ALLOWLIST` (`:11`, `:27`; read at `:44`, `:52`, `:69`, `:116`; CFC-1 is `:51`, CFC-4 `:68`); after this task it reads 93 lines (92 before). `src/test/failure-crawl.test.ts` and `scripts/e2e-failure-report.test.ts` parse inline text, not the file.

CENSUS-ITEM lists — `scripts/conformance/failure-crawl-allowlist.txt`, read by `scripts/conformance/failure-crawl.test.ts` and by the crawl's helper (`e2e/helpers/failure-crawl.ts:68`, `:330`). `rg -n "failure-crawl-allowlist|CRAWL_ALLOWLIST" src e2e scripts docs/features .github package.json` finds no test that counts the list's lines or compares its keys to an exact list, so no other list moves.

CENSUS-ITEM old-file-readers: not applicable — no file moves.
CENSUS-ITEM second-readers: not applicable — no export moves between modules.
CENSUS-ITEM chunk-graph: not applicable — no file under `src/` changes (§2).
CENSUS-ITEM environments — no new secret and no new setting (the diff is a list line, a brief and line 3).
CENSUS-ITEM mechanisms — the failure crawl's allowlist, parsed by `parseCrawlAllowlist`, judged by `isAllowed` and `staleReads` (`e2e/helpers/failure-crawl-judge.ts:155`, `:204`, `:276`).
CENSUS-ITEM callee-codes: not applicable — no door changes.
CENSUS-ITEM cell-meaning: not applicable — no dial and no country cell changes.
CENSUS-ITEM first-download: not applicable — no file under `src/` changes.

CENSUS-ITEM premises —
(1) SOURCE, holds: `staleReads` filters out keys that start with the every-page mark (`e2e/helpers/failure-crawl-judge.ts:276-280`, `.filter(([, line]) => !line.key.startsWith(EVERY_PAGE))`). The second judge agrees: `crawlCensus` adds every `read *` key to its `found` set (`scripts/conformance/failure-crawl.ts:101-105`), so CFC-1's stale check cannot call the new line stale; CFC-1 ran green with the line in (§5). The a11y staleness at `failure-crawl-judge.ts:353` reads only `a11y` lines.
(2) SOURCE, holds with a wording note: NPS-5 (`src/features/notices/notifications-page-states.test.tsx:125-139`) proves a refused seen mark changes nothing on the page (the list is drawn, `notice-list-failed` is absent) and that the failure is logged as `[client-error] notices.markSeen failed to load:`. It asserts the log with `toHaveBeenCalledWith`, not a count of one; the single `markSeen` call (`toHaveBeenCalledTimes(1)`, `:131`) is what bounds the log to once. See §13.

CENSUS-ITEM whole-app-calls: not applicable — no route or screen changes.
CENSUS-ITEM findings — §13.
CENSUS-ITEM gate-reach: no test's outcome is gated by a switch this task changes (the task changes no switch).
CENSUS-ITEM seeded-gates: none; this task changes no dial or switch.
CENSUS-ITEM user-cases: not applicable — nothing a person sees changes.
CENSUS-ITEM permission-owner: not applicable — no new door and no new permission.
CENSUS-ITEM queued: nothing earlier is queued for this task.

`bun scripts/brief/check-go.ts docs/governance/briefs/cursor-stage3-a1b.md --at d454cc51c`, its whole output:

```
[check-go] at d454cc51cda6c1389072a2005d4a005012419b90 (--at d454cc51c): the tree laws and every other COUNT read its snapshot /var/folders/xb/_xhx_v4j7gl2v3y34657ymq00000gn/T/check-go-at-FgL2QK; a COUNT that is a git read runs in /Users/tesfayemackbookpro/ethio-marketplace; the allowlist and the template are read from /Users/tesfayemackbookpro/ethio-marketplace
[check-go] no finding
```

## 5. Tests

No test id added, changed or re-pointed; no red-first run owed (the brief fixes no defect). The line is a conformance-list row, proven by the existing census:

- `bunx vitest run scripts/conformance/failure-crawl.test.ts` — `Test Files 1 passed (1) · Tests 7 passed (7)` (CFC-1 … CFC-7, with the new line in the list; CFC-2, 3, 4 and 6 are the file's own planted-bypass proofs).
- `bunx vitest run src/test/failure-crawl.test.ts scripts/e2e-failure-report.test.ts` (the judge's and the report's unit tests, which parse the same grammar) — `Test Files 2 passed (2) · Tests 33 passed (33)`.
- `bun run typecheck` — `tsc --noEmit && tsc --noEmit -p tsconfig.scripts.json`, exit 0.
- `bunx prettier --check roadmap.md docs/governance/briefs/cursor-stage3-a1b.md` — `All matched files use Prettier code style!`.
- `bun run checks` on the final code tree (HEAD `29a51a11d`, tree clean before and after), fast line and last line, pasted:

```
checks (fast): 27 PASS · 0 FAIL · 910s — laws-first, scope, lovable-guard-ran, build-and-check, component-tests, changed-tests, secrets-scan, migration-lint, i18n-usage-map, string-scan, import-gate, listing-write-seam, browse-path-guard
checks: 39 PASS · 0 FAIL · 28 NOT RUN · 997s
```

  Its laws step (`laws-first › scripts/ tests first`, the whole `scripts/` set) PASS in 225 s; component tests PASS in 528 s; typecheck, format check and lint PASS. The 28 NOT RUN, each with the reason the script printed:
  - `scope › Decide whether the lanes run`, `scope › Index the code tree the lanes prove` — the Actions API's artifacts (DEC-375 a) exist only in a GitHub run.
  - `lovable-guard-ran › Judge the guard's run` — reads the Lovable guard's run from the Actions API.
  - `build-and-check › Workflow lint (actionlint, pinned)` — the pinned binary is linux/x64; this machine is darwin/arm64.
  - `Install dependencies` in `build-and-check`, `component-tests`, `changed-tests`, `i18n-usage-map`, `bundle-budget` (5 lines) — the sandbox's dependencies are already installed; no package change here.
  - `secrets-scan › Secrets scan (gitleaks, pinned)` — the pinned binary is linux/x64.
  - `dependency-audit › Install dependencies`, `dependency-audit › Audit` — the advisory service is not reachable from the sandbox.
  - `e2e-preflight › Cache bun install`, `Bun cache hit?`, `Install dependencies`, `Migration parity preflight (staging)` — compares migrations with ethio-staging through credentials the script never holds.
  - `e2e › Download shard results`, `Download job log tails`, `Download error contexts`, `Verify the downloaded artifacts belong to this attempt`, `Publish merged E2E report`, `Verdict` — merge the browser lanes' artifacts from GitHub.
  - `promote › Promote token present`, `Configure the actions bot`, `Fast-forward guard`, `Promote dev to main` — only CI promotes (DEC-020).
  - `semgrep › Upload SARIF`, `semgrep › Warn: the SARIF upload failed` — only GitHub can receive the upload.
- Browser runs: none owed locally ("no page on dev calls the door", the brief's OWED RUN); none run. The brief's OWED RUN is CI, every lane. `e2e/**` did not change, so no J-audit line is owed, and no server ran, so there is no `[ssr-error]` count.

## 6. K2 — siblings that bypass the mechanism

Greps run: `rg -n 'seen' scripts/conformance/failure-crawl-allowlist.txt`; `rg -n "my_panel_seen" src e2e scripts`; `rg -n "failure-crawl-allowlist|CRAWL_ALLOWLIST" src e2e scripts docs/features .github package.json`; `rg -n '^read \* ' scripts/conformance/failure-crawl-allowlist.txt`.

- `scripts/conformance/failure-crawl-allowlist.txt:60` and `:61` — the same concern (a quiet seen mark) as two per-page lines (`my_notices_seen` on `/account/notifications` and `/admin/safety/notices`). In scope of the brief's LEFT: they stay; LS3A's branch removes them when its pages stop calling that door. The brief names three pages for LS3A (Account, Seller Centre, Admin); the list holds per-page lines for two of them, which is what the one every-page line replaces.
- No other sibling found: the only other `read *` line is `:32` (the category tree's revalidation), a different concern.

## 7. Allowlists and guards

`scripts/conformance/failure-crawl-allowlist.txt`: 92 lines → 93; `read` lines 62 → 63; `read *` lines 1 → 2. The one new line (62), key `read * rpc my_panel_seen`:

```
read * rpc my_panel_seen | the seen mark of a panel's notices page (src/features/notices/use-mark-seen-once.ts): a failed mark changes nothing on the page — the rows are already drawn and the next visit marks again (NPS-5) | permanent
```

Reason as above; until `permanent` (a designed default, the brief's EXCEPTIONS). The file's sha256 after: `c4a0d3d710b55020ddb1c6397cf9206fba5120c4abfe1b5de824ffe987909e37`, the brief's value. No new guard and no guard changed; the crawl's own planted proofs (CFC-2, 3, 4, 6) and the build's guard self-tests ran green inside `bun run checks`.

## 8. Strings

None. FLAGS `no-new-string`; the diff touches no file under `src/i18n/` and no `t(` key (`git diff --name-only` in §2).

## 9. Migrations

None. FLAGS `no-migration`; the diff touches nothing under `supabase/`.

## 10. Departures

1. Roadmap line 3. The brief says to write the new text "+ the line as it stands after 'The brief in force: '". I kept each older entry's own `The brief in force: ` opener after `Previous: `, as the previous task's task-saved commit (`ab4163789`) did for the same wording, so the new line reads `The brief in force: …cursor-stage3-a1b.md (…). Previous: The brief in force: …cursor-stage2-j1629.md (…)`. A literal reading would drop that opener from the first Previous entry only.
2. `gh pr ready <n>` "FIRST, then ONE push" cannot be done in that order: no pull request exists before the branch is pushed, and no stop opened a draft (NO STOP). The pull request is opened ready (`gh pr create`, no `--draft`) right after the one code push, so no draft run is spent. (Completed in the final report commit.)
3. The report is committed before the push, not while CI runs, because the push judge (INC-1513) refuses a push without it. Its CI section (§11) and §10 item 2 are completed after CI.
4. No ruling was in force; no STOP.

## 11. CI

The base's CI, the first six lines of `ci-status.md` on `ci-evidence`, with the two-step check (the conclusion is SUCCESS; the commit equals `git rev-parse origin/dev` = `d454cc51cda6c1389072a2005d4a005012419b90`, so it is current, not STALE):

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `d454cc51cda6c1389072a2005d4a005012419b90` (short `d454cc5`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-16T11:57:29Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49787768638
```

`guards-last-failure.md` for that run: "No failed build/guard jobs in this run." `e2e-last-failure.md`: "last E2E run 49787768638 ran no lanes — the code tree was proven by run 49779839986". No red of an earlier turn to fix first.

This pull request's own runs: not yet run (the branch is not pushed). Completed in the final report commit.

## 12. Limits

- The line is first exercised by lane LS3A's pull request, whose pages call the door (the brief's LIMITS TO STATE). Until then it is read by the parser, CFC-1 and the crawl's helper only, and no crawled page asks the read.
- The line's reason names `src/features/notices/use-mark-seen-once.ts`; on dev that hook still marks through `my_notices_seen` (`notices-service.ts:185`). The text is the brief's, byte for byte (sha256 above), and becomes exact when LS3A lands.
- `bunx prettier --check` has no parser for a `.txt` file ("No parser could be inferred"), so the allowlist itself cannot be prettier-checked; the project's own `format:check` globs (`package.json:20`) do not include it, and the format step of `bun run checks` passed. The two `.md` files were checked.
- 28 NOT RUN in `bun run checks`, each named in §5 with its reason; CI is their proof.
- No browser test ran (none owed); I did not check whether the E2E environment names are set. CI runs every lane.
- Evidence read: `ci-status.md`, `guards-last-failure.md`, `e2e-last-failure.md`, `flake-ledger.md` (counted over 9–16 Dec) and `local-backend-proof.md` (its commit is `8ede104b9714b22327c24d887bc34895c768a894`, not the base; it is non-gating) from `origin/ci-evidence`, fetched with `git fetch origin ci-evidence`. No CI job log was read: no job of this task has run.
- A scratch copy lives under `/tmp/ethio-scratch/cursor-stage3-a1b/` (the extracted line, the new list, `check-go` and `checks` output); it is the operator's to remove.

## 13. Findings

- MINOR (the brief's claim against its proof) — `src/features/notices/notifications-page-states.test.tsx:133-137`: NPS-5 asserts the failure log with `toHaveBeenCalledWith(expect.stringContaining(...))`, not a count of one, though the brief's lens says NPS-5 "proves it is logged once". Once holds by construction (the hook's `marked` ref, `src/features/notices/use-mark-seen-once.ts:18-21`, plus `toHaveBeenCalledTimes(1)` on `markSeen`, `notifications-page-states.test.tsx:131`), but the log's count is not asserted. Raised, not fixed: a test file outside this task's scope. The line's own reason text says only what NPS-5 proves (a failed mark changes nothing on the page).
- MINOR (transient) — the line's reason names a hook that calls the old door until LS3A lands (§12).
- Flake ledger (rule 40: three or more lines in seven days, no incident): over 9–16 Dec the ledger has 41 entries on `origin/ci-evidence`; OFF-1 has 5 lines (incident INC-1601, open), AG-1 has 3 (INC-1382), and **PR-23** (`e2e/posting-routes.spec.ts`, "an ad has no end unless the seller sets a date or the category holds a limit") has 4, all on 13 Dec in shards 16, 4, 6 and 6, and I found no incident for it: `rg -n -w -- "PR-23" docs/tracking/incidental-findings.md` has no hit past line 9000 (the earlier hits sit at lines 3112–3590, in a register that is appended in time order: INC-511 among them, written before 13 Dec — I did not read each in full). I read only that file and not the supervisor's own flake list (`gate/` is not in this checkout), so this is raised for the supervisor to confirm, not claimed as missing. No security hole met; nothing else major.

## 14. Records

- changelog — Stage 3 a1b: the failure crawl allows the panel pages' seen mark to fail quietly (one allowlist line)
- register row — none: the failure crawl's row stands (the brief: "no new row").
- roadmap — none beyond line 3, which this lane wrote.
- DEC — none.
- INC — none from this task. (§13's PR-23 flake is raised for the supervisor, who decides whether it is an INC.)
- slip — none.
