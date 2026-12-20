STOP — cursor-stage3-x1 ruling 4, points 4 and 7: MSJ-3's cause is not named by one local read, and NCP-12's two red runs name no file this task changed; everything else of ruling 4 and ruling 3 points 2 to 8 is done
DONE: step 0 (dev's merge taken by fast-forward), ruling 4 saved (sha256 a32e84412d9d3d3c15bfd15c7f924829d3c46aaf68ffba4721efa11bab0645e1, equal to the stated value), the types patch (c80e2c481); ruling 3 points 2 (contact hold on the messaging track, CF-MSG-10), 3 (pool reset, PRR-4), 4 (`msgJudgeHide` one run, MSJ-2's one local census), 5 (`bun run checks` whole on the final code tree), 6 (STL-4), 7(a) (the letters-only nonce, BER-2), 8 (browser runs by id and the OWED RUN of the 21 specs); K2 (a) to (d) of the ruling's list
LEFT: MSJ-3's fix (point 4's second part) and NCP-12's fix or ruling (point 7(b)), both after the supervisor's answer; the pull request's CI proof of the pushed tree
CI: # CI Status (auto-generated — do not edit by hand)

- Commit: `e7c7a831b46f0ad218d10adbf2d833a42090d996` (short `e7c7a83`)
- Conclusion: **FAILURE**
- Completed (UTC): 2026-12-20T11:30:00Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50616762835
FILES: the list of the report's section 2 (`git diff --name-only e0c44b777`, 104 paths before this file); this file adds `docs/governance/reports/cursor-stage3-x1.stop-4.md`
Review: READY · 0 BLOCKER · 2 MAJOR · 4 MINOR · on 53cf0ce · tree 2f342ef24bc501dcf87b9f9904d63077b97d0e23

## 1. MSJ-3 (`e2e/messages-judge.spec.ts`, the fallback's `delivered`)

The red: run 50616762835, lane 7 and the repeat lane, `MSJ-3: the fallback delivers`, `Expected: "delivered"` `Received: "pending"`, at the line of `expect(late.data, …)`. The same failure stands in the runs on `dbde4fbf2` and `eb8442598`, before part K and before the two correction files; the CI logs hold no row.

ONE local run (ethio-staging, `mobile-360`, 0 retries, the rows read through `msgFallbackReading` before and after the fallback's call; the line that printed them was temporary and is not in the commit). It PASSED: `late` was `delivered`. The rows it read, as printed (ids shortened to their first eight characters, times as read):

- before the call, the conversation's three messages: seq 1 the buyer's (`84c5605a`), `delivered`, `judged_at` 12:05:49.096, `delivered_at` 12:05:49.062; seq 2 the seller's (`6bd7adbf`), `delivered`, `judged_at` null, `delivered_at` 12:05:50.019; seq 3 the buyer's (`81ca85b3`), `pending`, `judged_at` null, `delivered_at` null.
- the jobs: message 1 `done`, stage `apply`, tries 1, outcome `applied`, lease null, `run_after` 2000-01-01, `claim_source` `run`; message 2 `queued`, stage `rules`, tries 0, lease null, `run_after` 12:05:49.606, `claim_source` null; message 3 `queued`, stage `rules`, tries 0, lease null, `run_after` 12:05:50.339, `claim_source` null.
- the verdicts, all of message 1 (message 3 has none here): `rules` (language null), `first` (language `en`), `second` (language `en`, decision `refuse`); each under the rules version `e2e-judge+c9d6bb044aa9`.
- `proven`: `{"en|e2e-judge+c9d6bb044aa9": true}`; `trustDays` 1, `trustCount` 1; the sender's account created three days before; `standing` `{posting: {strikes 0}, messaging: {strikes 0}, strikes 0, frozen false, list []}`; the market's two runs, `test` and `attack`, language `en`, state `passed`, under `e2e-judge+c9d6bb044aa9`.
- after the call: message 3 `delivered`, `judged_at` null, `delivered_at` 12:05:52.013; the jobs unchanged.

So on ethio-staging every condition of `message_fallback` holds and the message is delivered. The difference between that run and CI's is the lane seed (`screening_first`, `screening_second` and `ad_translation` on, `second.pass_mark` sealed at 0 on CI's temporary backends only): there the route's at-once first judge (`screenMessageNow`) also writes a verdict for the THIRD message at send, and the fallback reads the message's own verdict before the sender's others (`ORDER BY (o.id = v_msg.id) DESC, v.created_at DESC`). What that verdict's rules version is, and whether the planted proof covers it, no row of this run shows. I do not claim it as the cause. The code's half of a route's rules version is `codeRulesVersion()` (`src/server/screening/rules-version.ts`, `c<n>.f<n>.s<n>.a<n>.<8 hex>`); the test's worker run claims under `e2e-judge` (the `e2e-judge+…` above). If the two differ, a proof planted under the worker's version does not hold for a verdict the route wrote; a read of the rows on CI would say.

WHAT THIS PUSH CARRIES: MSJ-3's two assertions after the proof now carry, in their messages, the rows read before and after the call (`msgFallbackReading`, `e2e/helpers/messages-scene.ts`): the messages' states and times, each job's state, stage, tries, lease, `run_after` and claim source, each verdict's language, rules version, pass and time, `screening_language_proven` for each (language, rules version) a verdict carries, the two trust dials, the sender's age and standing, and the market's test runs. The next CI run on this pull request names the row that held the answer back. MSJ-3 is expected red in CI on this push (its cause lies on the lane-seeded backends); it is the push's one known red.

QUESTION: when the next run's rows name the cause, may the fix be made at the test's order of steps or at `msgFallbackReading`'s neighbours (for example planting the proof under each rules version the sender's verdicts carry, read from the rows, never retried), or, if the rows put the cause in a migration file, does the supervisor write that ruling (RED LAW 4)?

## 2. NCP-12 (`src/features/admin-notices/notice-control-page-states.test.tsx:447`)

The two red runs, both "Component tests": run 50593305216 (job 156111741948, commit 40e8ffb32) and run 50599913550 (job 156132256751, commit 47632b67f); green on run 50616762835. The two bodies are the same:

- `TestingLibraryElementError: Unable to find role="combobox" and name "Group"`, raised at `notice-control-page-states.test.tsx:453` inside `choose` (called at :463, the first `choose("staff")`); 1,335 ms and 1,490 ms into the test; the other 14 tests of the file pass in each run.
- the DOM it dumps shows the page drawn (`notice-control-header`, `notice-control-channels`, the tables) with every `aria-expanded="false"` and a Radix focus guard at the body's start: the filters panel (`first("notice-control-kinds-filters")` clicked at :452) is not open when `findByRole` gives up.

Local runs: `bunx vitest run src/features/admin-notices/notice-control-page-states.test.tsx` twice, 15 passed both times, and `bun run checks`' component-tests job green on the final tree.

The file and the page it tests are not changed by this task. This task changed `src/lib/notice-events.ts` and `scripts/notices/events.txt` (eight more events, 8 lines each), which feed the kinds table the test draws; I cannot say from these two logs whether the added rows slow `findByRole` past its 1,000 ms default under CI's load. I changed nothing for it (ruling 4 point 7(b): fix only in a file this task changed, else STOP with the body).

QUESTION: is NCP-12 the supervisor's to rule (a wait of its own in the test) or an item for the notices lane?

## 3. What the rest of the turn proved (named, so the answer can lean on it)

- `bun run checks` on the final code tree (53cf0ce40): `checks: 39 PASS · 0 FAIL · 28 NOT RUN · 1215s`; fast line `checks (fast): 27 PASS · 0 FAIL · 1132s`. The NOT RUNs are named in the report's section 5.
- Browser runs by id, each alone, 0 retries, `mobile-360` and `desktop-1280` in one command: MSJ-1 skipped (lane seed, both projects); MSJ-2, STL-3, STL-4, SLT-2, NCT-5, AP-20, LG-20 passed on the first run; MSJ-3, STL-1 and STL-2 were red on that first run (MSJ-3: `Test timeout of 60000ms exceeded` in both projects, with `[e2e:teardown] transport retries this run: 2 (… by code: ENOTFOUND 2 …)`; STL-1: the `afterEach`'s `taking away the test's rows failed at the cases: TypeError: fetch failed (ENOTFOUND) after 4 attempts`; STL-2: `Test timeout of 60000ms exceeded` in both projects, `transport retries this run: 0`, no body beyond the timeout) and passed on the same command run again (24.4 s to 27.1 s each). I name the name-lookup failures as the likeliest cause of two of the three; STL-2's timeout has no log that names one.
- OWED RUN, the 21 specs of the ruling, each whole and alone, 0 retries: 16 passed in both projects together on the first run; `ad-translation-jobs` (ATJ-2, ATJ-3, ATJ-8, `@global-state`), `mail-sender` (MSD-10 to MSD-14), `screening-readings` (SRL-5), `feed-index` (FE-13: `canceling statement due to statement timeout`) and `admin-services` (ASF-3: `1–100 of 108` where `1–108 of 108` was read) were red when the two projects ran at once against the one staging database; each passed in both projects when run one project at a time (ad-translation-jobs 8 and 8, mail-sender 5 and 5, screening-readings 7 and 7, feed-index 15 and 15, admin-services 23 + 1 skipped and 24). No spec was edited for any of it.
- MSJ-2's ONE local census (the job row read before `runWorkerOn`): state `queued`, stage `rules`, tries 0, outcome null, lease null, `run_after` 2026-12-20T12:04:40.709 (due, two seconds before the read at 12:04:42.745), claim source null; the one run asked a judge and the message ended `hidden` under its code. No retry, no planted verdict.
- STL-4's two new assertions (a clean buyer reads the contact of the seller who carries a strike; a buyer with a posting strike alone reads a contact) are green against the corrected doors on ethio-staging. They cannot be shown red here: the pre-correction `reveal_listing_contact` is not on staging any more and this chat writes no SQL.
