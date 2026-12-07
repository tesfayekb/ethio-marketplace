# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47873320786
- Commit: `721efeecc08d64477f848ee53cc250c15daf0021`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-76ba45b0977d… (0 read)
- Repeat: 58 of 58 tests repeated — specs directly changed 4/4, importers of a changed helper 0/0; budget 957 s
- Measured lane spread (DEC-375 b): mean 510 s, largest 578 s (lane 2, +13 %); within the 25 % limit
- Written (UTC): 2026-12-07T17:22:58.766Z
- Passed: 3120 · Skipped: 429 · Failed: 12
- Gating failures: 12 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 0
- Post-test errors (DEC-059, non-gating): smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat
- Sources without results: none
- Errors outside any test (INC-589): none

## Gating failures

### screening-judge.spec.ts › SCREENING JUDGE — the worker on the real doors (stage 2, pull request B) › SJA-9 a first appeal read clean by the second AI overturns the refusal: the ad is active, the appeal overturned and the answer's verdict named

- Source: `shard 15`
- Project: `mobile-360`

```text
Error: expect(received).toBe(expected) // Object.is equality

Expected: "active"
Received: "rejected"
--- further error 1 ---
Error: expect(received).toBe(expected) // Object.is equality

Expected: "active"
Received: "rejected"

  206 |       SENTENCE,
  207 |     );
> 208 |     expect((await listingRow(ad)).status).toBe("active");
      |                                           ^
  209 |     const row = await appealRow(ad);
  210 |     expect([row?.id, row?.state]).toEqual([appeal, "overturned"]);
  211 |     const last = (await verdictsOf(ad)).at(-1);
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/screening-judge.spec.ts:208:43
```

Context: context file not found for `screening-judge-SCREENING-JUDGE-the-worker-on-the-real-doors-stage-2-pull-request-B-SJA-9-a-first-appeal-read-clean-by-the-second-AI-overturns-the-refusal-the-ad-is-active-the-appeal-overturned-and-the-answer-s-verdict-named-mobile-360` — Playwright's name `screening-judge-SCREENING--ed7f9--the-answer-s-verdict-named-mobile-360`; this run carried 0 context file(s); of the same spec: none

### screening-judge.spec.ts › SCREENING JUDGE — the worker on the real doors (stage 2, pull request B) › SST-5 the screen route answers at once and the ad's job is then claimed by the start, never by the minute job

- Source: `shard 15`
- Project: `mobile-360`

```text
Error: SST-5: the start claimed the ad's job

expect(received).toBe(expected) // Object.is equality

Expected: "start"
Received: null

Call Log:
- Timeout 30000ms exceeded while waiting on the predicate
--- further error 1 ---
Error: SST-5: the start claimed the ad's job

expect(received).toBe(expected) // Object.is equality

Expected: "start"
Received: null

Call Log:
- Timeout 30000ms exceeded while waiting on the predicate

  343 |     ]);
  344 |     // The start runs after the answer: the job is claimed with its source named.
> 345 |     await expect
      |     ^
  346 |       .poll(claimedBy, { message: "SST-5: the start claimed the ad's job", timeout: 30_000 })
  347 |       .toBe("start");
  348 |
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/screening-judge.spec.ts:345:5
```

Context: context file not found for `screening-judge-SCREENING-JUDGE-the-worker-on-the-real-doors-stage-2-pull-request-B-SST-5-the-screen-route-answers-at-once-and-the-ad-s-job-is-then-claimed-by-the-start-never-by-the-minute-job-mobile-360` — Playwright's name `screening-judge-SCREENING--755b4-art-never-by-the-minute-job-mobile-360`; this run carried 0 context file(s); of the same spec: none

### screening-judge.spec.ts › SCREENING JUDGE — the worker on the real doors (stage 2, pull request B) › SJA-9 a first appeal read clean by the second AI overturns the refusal: the ad is active, the appeal overturned and the answer's verdict named

- Source: `shard 15`
- Project: `desktop-1280`

```text
Error: expect(received).toBe(expected) // Object.is equality

Expected: "active"
Received: "rejected"
--- further error 1 ---
Error: expect(received).toBe(expected) // Object.is equality

Expected: "active"
Received: "rejected"

  206 |       SENTENCE,
  207 |     );
> 208 |     expect((await listingRow(ad)).status).toBe("active");
      |                                           ^
  209 |     const row = await appealRow(ad);
  210 |     expect([row?.id, row?.state]).toEqual([appeal, "overturned"]);
  211 |     const last = (await verdictsOf(ad)).at(-1);
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/screening-judge.spec.ts:208:43
```

Context: context file not found for `screening-judge-SCREENING-JUDGE-the-worker-on-the-real-doors-stage-2-pull-request-B-SJA-9-a-first-appeal-read-clean-by-the-second-AI-overturns-the-refusal-the-ad-is-active-the-appeal-overturned-and-the-answer-s-verdict-named-desktop-1280` — Playwright's name `screening-judge-SCREENING--ed7f9--the-answer-s-verdict-named-desktop-1280`; this run carried 0 context file(s); of the same spec: none

### screening-judge.spec.ts › SCREENING JUDGE — the worker on the real doors (stage 2, pull request B) › SST-5 the screen route answers at once and the ad's job is then claimed by the start, never by the minute job

- Source: `shard 15`
- Project: `desktop-1280`

```text
Error: SST-5: the start claimed the ad's job

expect(received).toBe(expected) // Object.is equality

Expected: "start"
Received: null

Call Log:
- Timeout 30000ms exceeded while waiting on the predicate
--- further error 1 ---
Error: SST-5: the start claimed the ad's job

expect(received).toBe(expected) // Object.is equality

Expected: "start"
Received: null

Call Log:
- Timeout 30000ms exceeded while waiting on the predicate

  343 |     ]);
  344 |     // The start runs after the answer: the job is claimed with its source named.
> 345 |     await expect
      |     ^
  346 |       .poll(claimedBy, { message: "SST-5: the start claimed the ad's job", timeout: 30_000 })
  347 |       .toBe("start");
  348 |
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/screening-judge.spec.ts:345:5
```

Context: context file not found for `screening-judge-SCREENING-JUDGE-the-worker-on-the-real-doors-stage-2-pull-request-B-SST-5-the-screen-route-answers-at-once-and-the-ad-s-job-is-then-claimed-by-the-start-never-by-the-minute-job-desktop-1280` — Playwright's name `screening-judge-SCREENING--755b4-art-never-by-the-minute-job-desktop-1280`; this run carried 0 context file(s); of the same spec: none

### screening-judge.spec.ts › SCREENING JUDGE — the worker on the real doors (stage 2, pull request B) › SJA-9 a first appeal read clean by the second AI overturns the refusal: the ad is active, the appeal overturned and the answer's verdict named

- Source: `repeat`
- Project: `mobile-360`

```text
Error: expect(received).toBe(expected) // Object.is equality

Expected: "active"
Received: "rejected"
--- further error 1 ---
Error: expect(received).toBe(expected) // Object.is equality

Expected: "active"
Received: "rejected"

  206 |       SENTENCE,
  207 |     );
> 208 |     expect((await listingRow(ad)).status).toBe("active");
      |                                           ^
  209 |     const row = await appealRow(ad);
  210 |     expect([row?.id, row?.state]).toEqual([appeal, "overturned"]);
  211 |     const last = (await verdictsOf(ad)).at(-1);
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/screening-judge.spec.ts:208:43
```

Context: context file not found for `screening-judge-SCREENING-JUDGE-the-worker-on-the-real-doors-stage-2-pull-request-B-SJA-9-a-first-appeal-read-clean-by-the-second-AI-overturns-the-refusal-the-ad-is-active-the-appeal-overturned-and-the-answer-s-verdict-named-mobile-360` — Playwright's name `screening-judge-SCREENING--ed7f9--the-answer-s-verdict-named-mobile-360`; this run carried 0 context file(s); of the same spec: none

### screening-judge.spec.ts › SCREENING JUDGE — the worker on the real doors (stage 2, pull request B) › SST-5 the screen route answers at once and the ad's job is then claimed by the start, never by the minute job

- Source: `repeat`
- Project: `mobile-360`

```text
Error: SST-5: the start claimed the ad's job

expect(received).toBe(expected) // Object.is equality

Expected: "start"
Received: null

Call Log:
- Timeout 30000ms exceeded while waiting on the predicate
--- further error 1 ---
Error: SST-5: the start claimed the ad's job

expect(received).toBe(expected) // Object.is equality

Expected: "start"
Received: null

Call Log:
- Timeout 30000ms exceeded while waiting on the predicate

  343 |     ]);
  344 |     // The start runs after the answer: the job is claimed with its source named.
> 345 |     await expect
      |     ^
  346 |       .poll(claimedBy, { message: "SST-5: the start claimed the ad's job", timeout: 30_000 })
  347 |       .toBe("start");
  348 |
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/screening-judge.spec.ts:345:5
```

Context: context file not found for `screening-judge-SCREENING-JUDGE-the-worker-on-the-real-doors-stage-2-pull-request-B-SST-5-the-screen-route-answers-at-once-and-the-ad-s-job-is-then-claimed-by-the-start-never-by-the-minute-job-mobile-360` — Playwright's name `screening-judge-SCREENING--755b4-art-never-by-the-minute-job-mobile-360`; this run carried 0 context file(s); of the same spec: none

### screening-judge.spec.ts › SCREENING JUDGE — the worker on the real doors (stage 2, pull request B) › SJA-9 a first appeal read clean by the second AI overturns the refusal: the ad is active, the appeal overturned and the answer's verdict named

- Source: `repeat`
- Project: `mobile-360`

```text
Error: expect(received).toBe(expected) // Object.is equality

Expected: "active"
Received: "rejected"
--- further error 1 ---
Error: expect(received).toBe(expected) // Object.is equality

Expected: "active"
Received: "rejected"

  206 |       SENTENCE,
  207 |     );
> 208 |     expect((await listingRow(ad)).status).toBe("active");
      |                                           ^
  209 |     const row = await appealRow(ad);
  210 |     expect([row?.id, row?.state]).toEqual([appeal, "overturned"]);
  211 |     const last = (await verdictsOf(ad)).at(-1);
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/screening-judge.spec.ts:208:43
```

Context: context file not found for `screening-judge-SCREENING-JUDGE-the-worker-on-the-real-doors-stage-2-pull-request-B-SJA-9-a-first-appeal-read-clean-by-the-second-AI-overturns-the-refusal-the-ad-is-active-the-appeal-overturned-and-the-answer-s-verdict-named-mobile-360` — Playwright's name `screening-judge-SCREENING--ed7f9--the-answer-s-verdict-named-mobile-360`; this run carried 0 context file(s); of the same spec: none

### screening-judge.spec.ts › SCREENING JUDGE — the worker on the real doors (stage 2, pull request B) › SST-5 the screen route answers at once and the ad's job is then claimed by the start, never by the minute job

- Source: `repeat`
- Project: `mobile-360`

```text
Error: SST-5: the start claimed the ad's job

expect(received).toBe(expected) // Object.is equality

Expected: "start"
Received: null

Call Log:
- Timeout 30000ms exceeded while waiting on the predicate
--- further error 1 ---
Error: SST-5: the start claimed the ad's job

expect(received).toBe(expected) // Object.is equality

Expected: "start"
Received: null

Call Log:
- Timeout 30000ms exceeded while waiting on the predicate

  343 |     ]);
  344 |     // The start runs after the answer: the job is claimed with its source named.
> 345 |     await expect
      |     ^
  346 |       .poll(claimedBy, { message: "SST-5: the start claimed the ad's job", timeout: 30_000 })
  347 |       .toBe("start");
  348 |
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/screening-judge.spec.ts:345:5
```

Context: context file not found for `screening-judge-SCREENING-JUDGE-the-worker-on-the-real-doors-stage-2-pull-request-B-SST-5-the-screen-route-answers-at-once-and-the-ad-s-job-is-then-claimed-by-the-start-never-by-the-minute-job-mobile-360` — Playwright's name `screening-judge-SCREENING--755b4-art-never-by-the-minute-job-mobile-360`; this run carried 0 context file(s); of the same spec: none

### screening-judge.spec.ts › SCREENING JUDGE — the worker on the real doors (stage 2, pull request B) › SJA-9 a first appeal read clean by the second AI overturns the refusal: the ad is active, the appeal overturned and the answer's verdict named

- Source: `repeat`
- Project: `desktop-1280`

```text
Error: expect(received).toBe(expected) // Object.is equality

Expected: "active"
Received: "rejected"
--- further error 1 ---
Error: expect(received).toBe(expected) // Object.is equality

Expected: "active"
Received: "rejected"

  206 |       SENTENCE,
  207 |     );
> 208 |     expect((await listingRow(ad)).status).toBe("active");
      |                                           ^
  209 |     const row = await appealRow(ad);
  210 |     expect([row?.id, row?.state]).toEqual([appeal, "overturned"]);
  211 |     const last = (await verdictsOf(ad)).at(-1);
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/screening-judge.spec.ts:208:43
```

Context: context file not found for `screening-judge-SCREENING-JUDGE-the-worker-on-the-real-doors-stage-2-pull-request-B-SJA-9-a-first-appeal-read-clean-by-the-second-AI-overturns-the-refusal-the-ad-is-active-the-appeal-overturned-and-the-answer-s-verdict-named-desktop-1280` — Playwright's name `screening-judge-SCREENING--ed7f9--the-answer-s-verdict-named-desktop-1280`; this run carried 0 context file(s); of the same spec: none

### screening-judge.spec.ts › SCREENING JUDGE — the worker on the real doors (stage 2, pull request B) › SST-5 the screen route answers at once and the ad's job is then claimed by the start, never by the minute job

- Source: `repeat`
- Project: `desktop-1280`

```text
Error: SST-5: the start claimed the ad's job

expect(received).toBe(expected) // Object.is equality

Expected: "start"
Received: null

Call Log:
- Timeout 30000ms exceeded while waiting on the predicate
--- further error 1 ---
Error: SST-5: the start claimed the ad's job

expect(received).toBe(expected) // Object.is equality

Expected: "start"
Received: null

Call Log:
- Timeout 30000ms exceeded while waiting on the predicate

  343 |     ]);
  344 |     // The start runs after the answer: the job is claimed with its source named.
> 345 |     await expect
      |     ^
  346 |       .poll(claimedBy, { message: "SST-5: the start claimed the ad's job", timeout: 30_000 })
  347 |       .toBe("start");
  348 |
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/screening-judge.spec.ts:345:5
```

Context: context file not found for `screening-judge-SCREENING-JUDGE-the-worker-on-the-real-doors-stage-2-pull-request-B-SST-5-the-screen-route-answers-at-once-and-the-ad-s-job-is-then-claimed-by-the-start-never-by-the-minute-job-desktop-1280` — Playwright's name `screening-judge-SCREENING--755b4-art-never-by-the-minute-job-desktop-1280`; this run carried 0 context file(s); of the same spec: none

### screening-judge.spec.ts › SCREENING JUDGE — the worker on the real doors (stage 2, pull request B) › SJA-9 a first appeal read clean by the second AI overturns the refusal: the ad is active, the appeal overturned and the answer's verdict named

- Source: `repeat`
- Project: `desktop-1280`

```text
Error: expect(received).toBe(expected) // Object.is equality

Expected: "active"
Received: "rejected"
--- further error 1 ---
Error: expect(received).toBe(expected) // Object.is equality

Expected: "active"
Received: "rejected"

  206 |       SENTENCE,
  207 |     );
> 208 |     expect((await listingRow(ad)).status).toBe("active");
      |                                           ^
  209 |     const row = await appealRow(ad);
  210 |     expect([row?.id, row?.state]).toEqual([appeal, "overturned"]);
  211 |     const last = (await verdictsOf(ad)).at(-1);
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/screening-judge.spec.ts:208:43
```

Context: context file not found for `screening-judge-SCREENING-JUDGE-the-worker-on-the-real-doors-stage-2-pull-request-B-SJA-9-a-first-appeal-read-clean-by-the-second-AI-overturns-the-refusal-the-ad-is-active-the-appeal-overturned-and-the-answer-s-verdict-named-desktop-1280` — Playwright's name `screening-judge-SCREENING--ed7f9--the-answer-s-verdict-named-desktop-1280`; this run carried 0 context file(s); of the same spec: none

### screening-judge.spec.ts › SCREENING JUDGE — the worker on the real doors (stage 2, pull request B) › SST-5 the screen route answers at once and the ad's job is then claimed by the start, never by the minute job

- Source: `repeat`
- Project: `desktop-1280`

```text
Error: SST-5: the start claimed the ad's job

expect(received).toBe(expected) // Object.is equality

Expected: "start"
Received: null

Call Log:
- Timeout 30000ms exceeded while waiting on the predicate
--- further error 1 ---
Error: SST-5: the start claimed the ad's job

expect(received).toBe(expected) // Object.is equality

Expected: "start"
Received: null

Call Log:
- Timeout 30000ms exceeded while waiting on the predicate

  343 |     ]);
  344 |     // The start runs after the answer: the job is claimed with its source named.
> 345 |     await expect
      |     ^
  346 |       .poll(claimedBy, { message: "SST-5: the start claimed the ad's job", timeout: 30_000 })
  347 |       .toBe("start");
  348 |
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/screening-judge.spec.ts:345:5
```

Context: context file not found for `screening-judge-SCREENING-JUDGE-the-worker-on-the-real-doors-stage-2-pull-request-B-SST-5-the-screen-route-answers-at-once-and-the-ad-s-job-is-then-claimed-by-the-start-never-by-the-minute-job-desktop-1280` — Playwright's name `screening-judge-SCREENING--755b4-art-never-by-the-minute-job-desktop-1280`; this run carried 0 context file(s); of the same spec: none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

70 line(s), 28 message(s): 1 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `flag read-back admin_list_translations: permissionDenied` | 8 | smoke, shard 2 |
| `categories badHeader` (quiet) | 4 | shard 12 |
| `categories wrongFile` (quiet) | 4 | shard 12 |
| `definitions badHeader` (quiet) | 4 | shard 8, shard 12 |
| `definitions wrongFile` (quiet) | 4 | shard 8, shard 12 |
| `categories file too large` (quiet) | 2 | shard 12 |
| `categories nulByte` (quiet) | 2 | shard 12 |
| `categories unknownColumn` (quiet) | 2 | shard 12 |
| `countries badHeader` (quiet) | 2 | shard 12 |
| `countries nulByte` (quiet) | 2 | shard 12 |
| `countries tooManyRows` (quiet) | 2 | shard 12 |
| `countries unknownColumn` (quiet) | 2 | shard 12 |
| `countries wrongFile` (quiet) | 2 | shard 12 |
| `definitions nulByte` (quiet) | 2 | shard 12 |
| `definitions tooManyRows` (quiet) | 2 | shard 12 |
| `definitions unknownColumn` (quiet) | 2 | shard 12 |
| `links unknownColumn` (quiet) | 2 | shard 12 |
| `locations badHeader` (quiet) | 2 | shard 12 |
| `locations file too large` (quiet) | 2 | shard 12 |
| `locations nulByte` (quiet) | 2 | shard 12 |
| `locations unknownColumn` (quiet) | 2 | shard 12 |
| `locations wrongFile` (quiet) | 2 | shard 12 |
| `strings badHeader` (quiet) | 2 | shard 12 |
| `strings emptyFile` (quiet) | 2 | shard 12 |
| `strings nulByte` (quiet) | 2 | shard 12 |
| `strings tooManyRows` (quiet) | 2 | shard 12 |
| `strings unknownColumn` (quiet) | 2 | shard 12 |
| `strings wrongFile` (quiet) | 2 | shard 12 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### flag read-back admin_list_translations: permissionDenied

- Count: 8 · Sources: smoke, shard 2
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): TR-30 pseudo-localization fills zxa with stretched machine rows that can never b ×4 · TR-44 the catalog downloads as XLIFF: its file names the language pair and holds ×4 · TR-48 the route's verdicts through the app: approved by the checks, held on a co ×4 · TR-49 a language's test and its switch through the app: a manager's test of a sc ×4

```text
[WebServer] [req [account id]] [ssr-error] /api/translate flag read-back admin_list_translations: permissionDenied
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 146 of 146

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-07T17:04:37.750Z | 6.9 min |
| email | 2026-12-07T17:08:43.479Z | 0.4 min |
| webkit | 2026-12-07T17:04:52.352Z | 14.4 min |
| shard 1 | 2026-12-07T17:04:26.142Z | 9.6 min |
| shard 2 | 2026-12-07T17:04:38.878Z | 9.6 min |
| shard 3 | 2026-12-07T17:04:33.834Z | 9.5 min |
| shard 4 | 2026-12-07T17:08:01.111Z | 8.5 min |
| shard 5 | 2026-12-07T17:06:37.408Z | 8.3 min |
| shard 6 | 2026-12-07T17:04:05.254Z | 8.3 min |
| shard 7 | 2026-12-07T17:05:08.986Z | 8.3 min |
| shard 8 | 2026-12-07T17:03:54.928Z | 7.3 min |
| shard 9 | 2026-12-07T17:04:24.169Z | 8.7 min |
| shard 10 | 2026-12-07T17:05:16.136Z | 8.8 min |
| shard 11 | 2026-12-07T17:03:50.499Z | 8.2 min |
| shard 12 | 2026-12-07T17:06:15.805Z | 7.8 min |
| shard 13 | 2026-12-07T17:04:13.749Z | 7.8 min |
| shard 14 | 2026-12-07T17:05:01.684Z | 8.1 min |
| shard 15 | 2026-12-07T17:12:42.817Z | 9.2 min |
| shard 16 | 2026-12-07T17:03:56.911Z | 8.0 min |
| repeat | 2026-12-07T17:04:55.724Z | 14.9 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-services.spec.ts` | 114 | 13.6 min | smoke, shard 3, repeat |
| `shell.spec.ts` | 234 | 10.1 min | shard 1 |
| `failure-crawl-admin-system.spec.ts` | 22 | 9.0 min | shard 2 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.6 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.7 min | shard 6 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.5 min | shard 4 |
| `admin-translations-console.spec.ts` | 48 | 6.9 min | smoke, shard 9 |
| `dialogs.spec.ts` | 36 | 6.5 min | webkit, shard 16 |
| `admin-listings.spec.ts` | 82 | 6.4 min | webkit, shard 14 |
| `admin-locations.spec.ts` | 46 | 6.3 min | shard 10 |
| `admin-attributes-library.spec.ts` | 42 | 6.1 min | shard 5 |
| `auth-signout.spec.ts` | 48 | 6.1 min | webkit, shard 11 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.1 min | shard 7 |
| `admin-roles.spec.ts` | 32 | 6.0 min | shard 8 |
| `admin-screening.spec.ts` | 64 | 5.9 min | webkit, shard 15 |
| `ad-page.spec.ts` | 104 | 5.8 min | webkit, shard 10 |
| `post-wizard-place.spec.ts` | 40 | 5.1 min | shard 13 |
| `feed-screens.spec.ts` | 42 | 4.9 min | webkit, shard 16 |
| `screening-judge.spec.ts` | 60 | 4.8 min | shard 15, repeat |
| `import-security.spec.ts` | 36 | 4.7 min | shard 12 |
| `admin-categories-console.spec.ts` | 34 | 4.7 min | shard 16 |
| `admin-translations-governance.spec.ts` | 32 | 4.6 min | smoke, shard 2 |
| `post-wizard-specs.spec.ts` | 82 | 4.5 min | shard 15 |
| `admin-attributes-links.spec.ts` | 34 | 4.3 min | shard 11 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 14 |
| `viewing-place.spec.ts` | 22 | 4.1 min | shard 7 |
| `photo-pipeline.spec.ts` | 74 | 4.1 min | webkit, shard 6 |
| `admin-users.spec.ts` | 28 | 3.9 min | shard 8 |
| `admin-attributes-editor.spec.ts` | 36 | 3.9 min | shard 9 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.9 min | shard 12 |
| `admin-monetisation.spec.ts` | 34 | 3.8 min | smoke, shard 12 |
| `post-wizard-where.spec.ts` | 32 | 3.7 min | shard 5 |
| `legal-admin.spec.ts` | 48 | 3.7 min | shard 10 |
| `post-wizard-pricing.spec.ts` | 52 | 3.7 min | shard 1 |
| `screening-pipeline.spec.ts` | 132 | 3.6 min | smoke, shard 2, repeat |
| `failure-crawl-public.spec.ts` | 28 | 3.5 min | shard 2 |
| `my-listings-ad.spec.ts` | 38 | 3.3 min | shard 4 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.2 min | shard 13 |
| `posting-routes.spec.ts` | 80 | 3.2 min | shard 13 |
| `mfa-stepup.spec.ts` | 28 | 3.1 min | webkit, shard 15 |
| `post-wizard-category.spec.ts` | 54 | 3.0 min | webkit, shard 6 |
| `post-wizard-resets.spec.ts` | 34 | 2.9 min | shard 9 |
| `choice-lists.spec.ts` | 96 | 2.9 min | shard 11 |
| `admin-audit.spec.ts` | 18 | 2.9 min | shard 7 |
| `sage-ad-page.spec.ts` | 34 | 2.8 min | webkit, shard 14 |
| `sage-bands.spec.ts` | 76 | 2.7 min | shard 14 |
| `admin-attributes-safety.spec.ts` | 18 | 2.6 min | shard 4 |
| `admin-countries.spec.ts` | 20 | 2.6 min | smoke, shard 16 |
| `failure-crawl-member-account.spec.ts` | 16 | 2.4 min | shard 1 |
| `failure-crawl-member-public.spec.ts` | 14 | 2.4 min | shard 3 |
| `admin-translations-data.spec.ts` | 10 | 2.1 min | shard 5 |
| `admin-shell.spec.ts` | 12 | 2.0 min | shard 13 |
| `legal-certify.spec.ts` | 48 | 1.9 min | shard 12 |
| `sage-tiers.spec.ts` | 52 | 1.9 min | webkit, shard 3 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 11 |
| `admin-categories-images.spec.ts` | 6 | 1.8 min | smoke, webkit, shard 6 |
| `admin-guides.spec.ts` | 14 | 1.8 min | shard 15 |
| `one-line-slots-admin.spec.ts` | 10 | 1.8 min | shard 9 |
| `admin-attributes-import.spec.ts` | 40 | 1.6 min | shard 8 |
| `press.spec.ts` | 22 | 1.4 min | shard 10 |
| `my-listings-page.spec.ts` | 24 | 1.3 min | webkit, shard 3 |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 7 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 5 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 4 |
| `screening-readings.spec.ts` | 42 | 1.1 min | shard 7, repeat |
| `phone-frame.spec.ts` | 18 | 1.0 min | shard 8 |
| `sage-cards.spec.ts` | 40 | 1.0 min | webkit, shard 9 |
| `legal-doors.spec.ts` | 34 | 1.0 min | smoke, shard 10 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 5 |
| `user-guides.spec.ts` | 18 | 0.9 min | shard 14 |
| `posting-routes-catalog.spec.ts` | 18 | 0.9 min | shard 13 |
| `house-style.spec.ts` | 18 | 0.8 min | shard 6 |
| `my-listings-levels.spec.ts` | 28 | 0.8 min | shard 11 |
| `settings.spec.ts` | 16 | 0.8 min | shard 9 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 4 |
| `staff-gate.spec.ts` | 6 | 0.7 min | shard 7 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 14 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 8 |
| `sage-shell.spec.ts` | 80 | 0.7 min | shard 6 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 10 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 14 |
| `ad-page-doors.spec.ts` | 30 | 0.6 min | shard 2 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 11 |
| `primitives-law.spec.ts` | 24 | 0.6 min | shard 13 |
| `permissions-move.spec.ts` | 6 | 0.5 min | shard 16 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 1 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 8 |
| `my-listings-doors.spec.ts` | 28 | 0.5 min | shard 5 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 1 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 3 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 2 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 4 |
| `legal-history.spec.ts` | 6 | 0.4 min | shard 7 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 12 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 15 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 15 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 12 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 16 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 14 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `page-head.spec.ts` | 4 | 0.3 min | shard 12 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 15 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 6 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 14 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 11 |
| `security-headers.spec.ts` | 6 | 0.2 min | shard 16 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `post-wizard-units.spec.ts` | 4 | 0.2 min | shard 1 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 13 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 7 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 3 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 12 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 5 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 8 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 10 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 4 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 10 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 5 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 4 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 3 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 13 |
| `posting-routes-identity.spec.ts` | 4 | 0.1 min | shard 6 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 9 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 1 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 2 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 16 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 15 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 2 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 8 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 11 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 16 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 11 |
| `offline.spec.ts` | 2 | 0.1 min | shard 9 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 12 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 8 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 7 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 5 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 6 |
| `geo.spec.ts` | 10 | 0.0 min | shard 9 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 1 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 277.8 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 127.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 120.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 105.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 89.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 79.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 79.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 73.3 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 73.1 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 71.2 s |
| `admin-translations-governance.spec.ts` › TR-30 pseudo-localization fills zxa with stretched machine rows that can never be published @global-state | desktop-1280 | 70.2 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 64.8 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 63.1 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 62.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 61.8 s |

## Post-test errors: smoke

smoke: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 1, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 6 user(s) owned by process 47873320786-localproof
```

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 47873320786-local-email
```

## Post-test errors: webkit

webkit: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 2, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 4 user(s) owned by process 47873320786-local-webkit
```

## Post-test errors: shard 1

shard 1: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 9 (pool 4, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 47873320786-local-1
```

## Post-test errors: shard 2

shard 2: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 62 (pool 4, fresh 58)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 63 user(s) owned by process 47873320786-local-2
```

## Post-test errors: shard 3

shard 3: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 12 (pool 4, fresh 8)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 11 user(s) owned by process 47873320786-local-3
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 12 (pool 3, fresh 9)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 11 user(s) owned by process 47873320786-local-4
```

## Post-test errors: shard 5

shard 5: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 9 (pool 4, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 47873320786-local-5
```

## Post-test errors: shard 6

shard 6: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 3, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 47873320786-local-6
```

## Post-test errors: shard 7

shard 7: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 34 (pool 4, fresh 30)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 31 user(s) owned by process 47873320786-local-7
```

## Post-test errors: shard 8

shard 8: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 15 (pool 4, fresh 11)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 25 user(s) owned by process 47873320786-local-8
```

## Post-test errors: shard 9

shard 9: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 2, fresh 6)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 47873320786-local-9
```

## Post-test errors: shard 10

shard 10: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 47873320786-local-10
```

## Post-test errors: shard 11

shard 11: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 4, fresh 3)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 47873320786-local-11
```

## Post-test errors: shard 12

shard 12: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 26 (pool 4, fresh 22)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 23 user(s) owned by process 47873320786-local-12
```

## Post-test errors: shard 13

shard 13: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 47873320786-local-13
```

## Post-test errors: shard 14

shard 14: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 10 (pool 4, fresh 6)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 47873320786-local-14
```

## Post-test errors: shard 15

shard 15: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 36 (pool 4, fresh 32)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 49 user(s) owned by process 47873320786-local-15
```

## Post-test errors: shard 16

shard 16: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 15 user(s) owned by process 47873320786-local-16
```

## Post-test errors: repeat

repeat: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 159 (pool 2, fresh 157)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 162 user(s) owned by process 47873320786-local-repeat
[e2e:teardown] accounts signed in this run: 10 (pool 1, fresh 9)
[e2e:teardown] deleted 10 user(s) owned by process 47873320786-local-repeat
```

## Server errors: shard 15

No `[ssr-error]` lines in the `shard 15` log (or no log was uploaded).

## Client errors: shard 15

No `[client-error]` lines in the `shard 15` log (or no log was uploaded).

## Server errors: repeat

No `[ssr-error]` lines in the `repeat` log (or no log was uploaded).

## Client errors: repeat

No `[client-error]` lines in the `repeat` log (or no log was uploaded).
