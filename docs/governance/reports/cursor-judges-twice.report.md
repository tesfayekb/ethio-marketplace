# Stage 2, Cursor's task judges-twice: the first screening AI reads an ad under two wordings — report
Base: 688f71910 · Final commit: eeb7aa9 · Brief: docs/governance/briefs/cursor-judges-twice.md (sha256 2a8cb957e4111a48edbcee8e46279ee546dee5db671af0f608feca9302f68e7e)
Review: READY · 0 BLOCKER · 0 MAJOR · 2 MINOR · on eeb7aa9 · tree 0b6c78ef02e9c9b2936f55503b240c060f186acc

## 1. Done / not done, by part and step

- STEP 0, done: lane `cursor/judges-twice` from `origin/dev` `688f71910`; the brief saved by `cp`, its sha256 equal to the stated one; `code.patch` sha256 `00439f7dd2a05f7eb177b36e3dcf65727766bf15998201cb9ec7d214bc83026f`, equal to `expected.txt`; roadmap line 3.
- STEP 1, done: the census, section 4.
- STEP 2, done: `git apply --index`, one commit (`eeb7aa9`). `git diff 688f71910..HEAD` without the brief and `roadmap.md` has the patch's own sha256.
- STEP 3, done: section 5.
- STEP 4, done: one push of the code, the pull request https://github.com/tesfayekb/ethio-marketplace/pull/308 opened ready, CI green on its first run, then this report's CI section.

## 2. Files changed

`git diff --name-only 688f71910`:

```
docs/features/screening-judges.md
docs/governance/briefs/cursor-judges-twice-data.json
docs/governance/briefs/cursor-judges-twice.md
docs/governance/reports/cursor-judges-twice.report.md
e2e/screening-judge.spec.ts
e2e/screening-test-sets.spec.ts
roadmap.md
scripts/conformance/ai-task-versions.txt
src/server/ai/gateway.census.test.ts
src/server/ai/tasks.ts
src/server/ai/template.ts
src/server/ai/wording.ts
src/server/jobs/screening-run.test.ts
src/server/jobs/screening-test-run.test.ts
src/server/screening/first-readings.test.ts
src/server/screening/first-readings.ts
src/server/screening/judge-instructions.ts
src/server/screening/judge-tasks.test.ts
src/server/screening/worker.test.ts
src/server/screening/worker.ts
```

New files, from `git ls-files`: `docs/governance/briefs/cursor-judges-twice-data.json`, `docs/governance/briefs/cursor-judges-twice.md`, `src/server/ai/wording.ts`, `src/server/screening/first-readings.test.ts`, `src/server/screening/first-readings.ts`.

## 3. Behaviour contract

| Case | At the base | Now |
| --- | --- | --- |
| An ad's first pass | one call of the first judge | two calls side by side: the instruction, and the wording `other` |
| Both readings clear | not applicable | recorded clear |
| One reading names a rule | not applicable | every code named (at most 8), the higher risk, the stricter fit |
| The readings name two languages | not applicable | `other` |
| One blocked by the provider, no code named | a block | a block |
| One failed, no code named | a failed try | a failed try; a gate's failure is the one told |
| One names a code, the other blocked or failed | not applicable | the answer with the code is recorded |
| Unusable answer of a first judge (ad; message or question in the minute run) | a failed try at once | asked once more at once, then a failed try |
| The judge at once of a message (`firstOnly`) | one call | one call |
| A message or a question, first pass | one reading | one reading |
| The second judge and the appeal | one call | one call |
| Audit rows and spend, an ad's first pass | one of each | one of each per call: two, or more with a repeat of an unusable answer |
| `screening_first`, `screening_test_first` version | 5 | 6 |

## 4. Censuses

- consumers: `runScreening` is defined at `src/server/screening/worker.ts` and called at `src/server/jobs/screening-run.ts` 137 (`screenMessageNow`), 178 (`startScreening`) and 225 (`screeningQueue`, which `src/server/jobs/screening-test-run.ts` runs too), at `e2e/helpers/screening-judge.ts` 90 and 122, and in `src/server/screening/worker.test.ts`. `render` is called at `src/server/ai/gateway.ts` 77 and 263 and `src/server/media/policy.ts` 85, and in tests; no caller in `e2e/`.
- definition: calls of a judge under the name `first`: `worker.ts` `askFirst` and `firstOutcome`; the wiring at `screening-run.ts` 80 and `screening-test-run.ts` 51. `firstOnly` is set at one place, `screening-run.ts` 141, the message's judge at once; an ad's start (`startScreening`) does not set it.
- tests: beside each changed file, in the patch (section 5). The other `e2e` specs that run the worker assert no number of first calls; `e2e/screening-judge.spec.ts` 244 lists an appeal's single call.
- lists: `scripts/conformance/ai-task-versions.txt`, two lines. `screening-rules-hash.txt` unchanged.
- old-file-readers: not applicable — nothing moves or is renamed.
- second-readers: not applicable — no export moves.
- chunk-graph: the changed files under `src/` are server modules.
- environments: no new secret and no new setting.
- mechanisms: the gateway, the task registry's words, the worker. The two readings take no reservation (`ctx.reserve` is not given), and their input hashes differ (the hash covers the material, `gateway.ts` 110).
- first-download: no page grows beyond the build's own noise. Base and head were each built with `bun run build` from a `git archive` copy. The entry's JS (223.6 of 225 KiB) and CSS (22.8 of 24 KiB) are equal, and `bun run checks` answered 0 NEAR. The rows of `node scripts/check-bundle-size.mjs` that differ (`<` base, `>` head; file-name hashes aside):

```
<     329.6 / 331 KiB  /admin/audit
>     329.7 / 331 KiB  /admin/audit
<     273.6 / 275 KiB  /admin/errors
>     273.7 / 275 KiB  /admin/errors
<     272.2 / 273 KiB  /admin/impersonation_/$sessionId
>     272.3 / 273 KiB  /admin/impersonation_/$sessionId
<     349.2 / 350 KiB  /admin/inbox_/conversations
>     349.3 / 350 KiB  /admin/inbox_/conversations
<     349.5 / 351 KiB  /admin/inbox_/reports
>     349.6 / 351 KiB  /admin/inbox_/reports
<     350.4 / 351 KiB  /admin/monetisation
<     333.5 / 335 KiB  /admin/notices
>     350.5 / 351 KiB  /admin/monetisation
>     333.6 / 335 KiB  /admin/notices
<     278.4 / 279 KiB  /admin/safety_/log
>     278.5 / 279 KiB  /admin/safety_/log
<     273.5 / 275 KiB  /admin/safety_/quality
>     273.6 / 275 KiB  /admin/safety_/quality
<     432.9 / 434 KiB  /post_/$listingId
>     432.8 / 434 KiB  /post_/$listingId
```

  Two builds of the head commit (the worktree's and the copy's) also differ by 0.1 KiB on some pages.
- premises: (1) INC-1959: the counts come from ethio-prod's runs, as the brief states them; I did not read them. CONTROL SJW-15, green. (2) INC-1973: at the base an unusable answer is one call and a failed try; SJW-16 is red on the base's `worker.ts`. (3) the record door takes one answer a pass: `src/server/screening/doors.ts` 67–74.
- callee-codes: not applicable — no door changes.
- whole-app-calls: not applicable — no shared hook, component or client helper changes.
- findings: section 13.
- gate-reach: not applicable — no gate is added.
- seeded-gates: none — no dial or switch is added.
- user-cases: not applicable — no screen and no words change.
- permission-owner: not applicable — no door is added or moved.
- queued: nothing is queued for this turn.

## 5. Tests

- Added: SJT-8, SFR-1, SFR-2, SFR-3, SFR-4, SJW-15, SJW-16, SJW-17.
- Changed, all as the patch carries them: GWC-16 (a planted wording); SJK-3, SJK-5, MJW-10, STJ-1, STJ-4 (two first calls for an ad); SDA-3 (versions 6, 5, 5); SJB-1, SJB-2, SPT-1, SPT-5 (the judges' call lists). The harness of `worker.test.ts` changed shape: it keeps the other reading's calls apart (`otherReadings`), so the older SJW and MJW tests count one first call a pass.
- Red-first: with the base's `worker.ts` in a scratch copy, `SJW-15`, `SJW-16` and `SJW-17` answered `3 failed | 34 skipped (37)`; on the head, `3 passed | 34 skipped (37)`.
- `bun run typecheck` and `bun run lint`: exit 0.
- `bunx vitest run src/server/screening src/server/ai src/server/jobs`: `Test Files 27 passed (27)`, `Tests 298 passed (298)`.
- `bunx vitest run scripts --maxWorkers=2`: `Test Files 239 passed (239)`, `Tests 1383 passed | 1 skipped (1384)`.
- `bun run checks`: `checks: 40 PASS · 0 FAIL · 30 NOT RUN · 1078s`. Fast line: `checks (fast): 28 PASS · 0 FAIL · 989s`.
- NOT RUN in it: actionlint (a linux/x64 binary on darwin/arm64); the jobs' dependency installs (already installed); `e2e-preflight` (staging credentials the script never holds); the `e2e` merge steps (CI's lanes); `promote` (CI only); the SARIF upload and its warning (GitHub only).
- Browser, ethio-staging: `bun run e2e:local -- e2e/screening-judge.spec.ts e2e/screening-test-sets.spec.ts --grep "SJB-1 |SJB-2 |SPT-1 |SPT-5 " --project=mobile-360 --project=desktop-1280 --retries=0`: `Running 8 tests using 2 workers`, `8 passed (1.4m)`; `[ssr-error]` lines in the run's output: 0. The rest of both files runs in CI.
- `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-judges-twice.md --at 688f71910`:

```
[check-go] at 688f71910582d092ac8d318d3fa25059921468cc (--at 688f71910): the tree laws and every other COUNT read its snapshot /var/folders/xb/_xhx_v4j7gl2v3y34657ymq00000gn/T/check-go-at-2tkxTs; a COUNT that is a git read runs in /Users/tesfayemackbookpro/ethio-marketplace; the allowlist and the template are read from /Users/tesfayemackbookpro/ethio-marketplace
[check-go] no finding
```

- J-audit: in `e2e/` only expected call lists and their messages changed; no fixture, locator, wait, skip or real row.

## 6. K2 — siblings that bypass the mechanism

None for an ad's first reading. Grepped `runScreening`, `render(`, `"first"` and `firstOnly` across `src/` and `e2e/`: every judge call goes through the one worker. A message, a question and the judge at once read once, and an appeal is the second judge's, as the brief states.

## 7. Allowlists and guards

No allowlist changed. `ai-task-versions.txt`: two lines replaced, none added. Guards: GWC-16, SJT-8, SFR-1 to SFR-4, SJW-15 to SJW-17; the `scripts` laws ran green.

## 8. Strings

None: no locale file is in `git diff --name-only`.

## 9. Migrations

None.

## 10. Departures

- Code: none. No line beyond `code.patch`.
- The brief's MODEL line asks for Claude Sonnet 5.5; this turn ran on Claude Sonnet 5.6.
- Review MINOR 1: the feature doc, the comment in `first-readings.ts` (lines 10–15) and the brief say that one reading of the first judge misses by chance, and they land before the Publish. No word of a rule, pass mark or test item is named. Left as the patch writes it.
- Review MINOR 2: the guard of the new `wordings` key is the tests named in section 7, not a `scripts/conformance` census named in `wired.test.ts` (rule 10, K3). The brief names these guards.
- Two commands of mine were refused by the shell hook, and nothing of either ran. One used `printenv` on the E2E names; the names were then tested with `[ -n ]`, as rule 50 says. One held a `git push` that did not name the branch, in a chain with this report's commit; the report was then committed alone and pushed in the form of rule 00, `git push -u origin cursor/judges-twice`.
- Scratch copies for the size comparison and the red-first run: `/tmp/ethio-scratch/cursor-judges-twice/base` and `/head` (each with a `node_modules` link; `head`'s `worker.ts` holds the base's version). They are the operator's to remove.

## 11. CI

The base's CI (dev, `688f71910`, equal to the base):

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `688f71910582d092ac8d318d3fa25059921468cc` (short `688f719`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2027-01-01T12:31:57Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53137144969
```

No red of an earlier turn to fix.

This pull request's run, https://github.com/tesfayekb/ethio-marketplace/actions/runs/53149983182, was on `b4fed85`: the last code commit `eeb7aa9` with this report's first form on top, and no other change. The branch's `ci-status.md`:

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `b4fed85d5fcb29f990ae5e3382e49e1606d22182` (short `b4fed85`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2027-01-01T14:35:18Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53149983182
```

`gh pr checks 308`: 46 pass, 2 skipping, no red, no re-run.

Pass: Analyze (actions); Analyze (javascript-typescript); Analyze (python); Browse-path guard (no RBAC seam on the marketplace path, with self-test); Build, typecheck, lint; Changed test files, each alone; CodeQL; Component tests; Dependency vulnerability audit (enforcing on high/critical); E2E (Playwright, ethio-staging); E2E lanes / Backend images (DEC-309); E2E lanes / Lanes 1 to 16, email, repeat, smoke and webkit on temporary Supabase; E2E lanes / Summarize temporary backend lanes; E2E preflight (migration parity, staging); First-paint bundle budget (gzipped ceiling); Gitleaks secrets scan; Hardcoded string scan (enforcing); Import gate guard (with self-test); Listing-write seam guard (with self-test); Semgrep (enforcing on ERROR); Lovable branch guard ran (INC-1460); Marketplace weight guard (no heavy deps on the first-paint path); Migration linter (with self-test); Red law: no third push after two reds (INC-1681); Scope (docs-only push, DEC-365); Semgrep OSS; i18n used-on map is fresh (U4i ②).

Skipping: Promote to main (fast-forward on green); Lovable branch guard (DEC-413).

The repeat lane: "15 of 15 tests repeated — specs directly changed 2/2". One test passed on retry: `desktop-1280`, shard 8, `phone-frame.spec.ts › width walk (C2g.4) › admin categories at every width`, "Test timeout of 60000ms exceeded"; no file of it is changed here.

## 12. Limits

- Whether the two wordings pass the language tests cannot be shown here; the runs on ethio-prod after the Publish are the proof.
- No real model was asked: the unit and browser tests script the judges' answers.
- Only the four owed browser tests ran locally; CI ran the rest.
- CI's server logs were not read; the branch's `ci-status.md` and `e2e-last-failure.md` and the check list were.

## 13. Findings

- The first judge's day budget: an ad's first pass now spends two calls on the feature `screening_first`, which the message's first judge also draws on (`src/server/ai/tasks.ts` 1146). A spent budget holds work until the next day. Worth a look at the feature's budget at the Publish.
- The flake ledger holds three or more lines in seven days for OFF-1 (INC-1601), HM-2 and HM-3 (INC-1118) and TR-34 (the incidents found for it, INC-190, INC-214 and INC-286, are older ones). None is in a file this turn changes.
- The CI run reports the lanes' measured spread over its limit: "mean 656 s, largest 833 s (lane 8, +27 %)", over the 25 % limit, so the lanes' times no longer match the plan's weights (DEC-375 b).

## 14. Records

- register row — The first AI reads an ad under two wordings of its task (`AiTask.wordings`, `src/server/ai/wording.ts`, `src/server/screening/first-readings.ts`), and only an ad both readings clear is cleared. Any task may hold other wordings; the desk's and the translator's hold none today.
- INC — INC-1959: the first AI reads an ad under two wordings; the proof is the next test runs.
- INC — INC-1973: closed by `cursor-judges-twice`.
- changelog — The first AI reads an ad under two wordings, and only an ad both clear is cleared.
