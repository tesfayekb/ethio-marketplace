# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47846343647
- Commit: `b083ad362faa6d200bf6a13a5ccf2833bf34d141`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-f0c6154eb849… (0 read)
- Repeat: 58 of 58 tests repeated — specs directly changed 4/4, importers of a changed helper 0/0; budget 957 s
- Measured lane spread (DEC-375 b): not measured — lane(s) 9 recorded no results
- Written (UTC): 2026-12-07T15:14:50.647Z
- Passed: 2957 · Skipped: 407 · Failed: 12
- Gating failures: 12 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 1
- Post-test errors (DEC-059, non-gating): smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat
- Sources without results: shard 9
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

Context: context file not found for `screening-judge-SCREENING-JUDGE-the-worker-on-the-real-doors-stage-2-pull-request-B-SJA-9-a-first-appeal-read-clean-by-the-second-AI-overturns-the-refusal-the-ad-is-active-the-appeal-overturned-and-the-answer-s-verdict-named-mobile-360` — Playwright's name `screening-judge-SCREENING--ed7f9--the-answer-s-verdict-named-mobile-360`; this run carried 1 context file(s); of the same spec: none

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

Context: context file not found for `screening-judge-SCREENING-JUDGE-the-worker-on-the-real-doors-stage-2-pull-request-B-SST-5-the-screen-route-answers-at-once-and-the-ad-s-job-is-then-claimed-by-the-start-never-by-the-minute-job-mobile-360` — Playwright's name `screening-judge-SCREENING--755b4-art-never-by-the-minute-job-mobile-360`; this run carried 1 context file(s); of the same spec: none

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

Context: context file not found for `screening-judge-SCREENING-JUDGE-the-worker-on-the-real-doors-stage-2-pull-request-B-SJA-9-a-first-appeal-read-clean-by-the-second-AI-overturns-the-refusal-the-ad-is-active-the-appeal-overturned-and-the-answer-s-verdict-named-desktop-1280` — Playwright's name `screening-judge-SCREENING--ed7f9--the-answer-s-verdict-named-desktop-1280`; this run carried 1 context file(s); of the same spec: none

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

Context: context file not found for `screening-judge-SCREENING-JUDGE-the-worker-on-the-real-doors-stage-2-pull-request-B-SST-5-the-screen-route-answers-at-once-and-the-ad-s-job-is-then-claimed-by-the-start-never-by-the-minute-job-desktop-1280` — Playwright's name `screening-judge-SCREENING--755b4-art-never-by-the-minute-job-desktop-1280`; this run carried 1 context file(s); of the same spec: none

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

Context: context file not found for `screening-judge-SCREENING-JUDGE-the-worker-on-the-real-doors-stage-2-pull-request-B-SJA-9-a-first-appeal-read-clean-by-the-second-AI-overturns-the-refusal-the-ad-is-active-the-appeal-overturned-and-the-answer-s-verdict-named-mobile-360` — Playwright's name `screening-judge-SCREENING--ed7f9--the-answer-s-verdict-named-mobile-360`; this run carried 1 context file(s); of the same spec: none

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

Context: context file not found for `screening-judge-SCREENING-JUDGE-the-worker-on-the-real-doors-stage-2-pull-request-B-SST-5-the-screen-route-answers-at-once-and-the-ad-s-job-is-then-claimed-by-the-start-never-by-the-minute-job-mobile-360` — Playwright's name `screening-judge-SCREENING--755b4-art-never-by-the-minute-job-mobile-360`; this run carried 1 context file(s); of the same spec: none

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

Context: context file not found for `screening-judge-SCREENING-JUDGE-the-worker-on-the-real-doors-stage-2-pull-request-B-SJA-9-a-first-appeal-read-clean-by-the-second-AI-overturns-the-refusal-the-ad-is-active-the-appeal-overturned-and-the-answer-s-verdict-named-mobile-360` — Playwright's name `screening-judge-SCREENING--ed7f9--the-answer-s-verdict-named-mobile-360`; this run carried 1 context file(s); of the same spec: none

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

Context: context file not found for `screening-judge-SCREENING-JUDGE-the-worker-on-the-real-doors-stage-2-pull-request-B-SST-5-the-screen-route-answers-at-once-and-the-ad-s-job-is-then-claimed-by-the-start-never-by-the-minute-job-mobile-360` — Playwright's name `screening-judge-SCREENING--755b4-art-never-by-the-minute-job-mobile-360`; this run carried 1 context file(s); of the same spec: none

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

Context: context file not found for `screening-judge-SCREENING-JUDGE-the-worker-on-the-real-doors-stage-2-pull-request-B-SJA-9-a-first-appeal-read-clean-by-the-second-AI-overturns-the-refusal-the-ad-is-active-the-appeal-overturned-and-the-answer-s-verdict-named-desktop-1280` — Playwright's name `screening-judge-SCREENING--ed7f9--the-answer-s-verdict-named-desktop-1280`; this run carried 1 context file(s); of the same spec: none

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

Context: context file not found for `screening-judge-SCREENING-JUDGE-the-worker-on-the-real-doors-stage-2-pull-request-B-SST-5-the-screen-route-answers-at-once-and-the-ad-s-job-is-then-claimed-by-the-start-never-by-the-minute-job-desktop-1280` — Playwright's name `screening-judge-SCREENING--755b4-art-never-by-the-minute-job-desktop-1280`; this run carried 1 context file(s); of the same spec: none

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

Context: context file not found for `screening-judge-SCREENING-JUDGE-the-worker-on-the-real-doors-stage-2-pull-request-B-SJA-9-a-first-appeal-read-clean-by-the-second-AI-overturns-the-refusal-the-ad-is-active-the-appeal-overturned-and-the-answer-s-verdict-named-desktop-1280` — Playwright's name `screening-judge-SCREENING--ed7f9--the-answer-s-verdict-named-desktop-1280`; this run carried 1 context file(s); of the same spec: none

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

Context: context file not found for `screening-judge-SCREENING-JUDGE-the-worker-on-the-real-doors-stage-2-pull-request-B-SST-5-the-screen-route-answers-at-once-and-the-ad-s-job-is-then-claimed-by-the-start-never-by-the-minute-job-desktop-1280` — Playwright's name `screening-judge-SCREENING--755b4-art-never-by-the-minute-job-desktop-1280`; this run carried 1 context file(s); of the same spec: none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `desktop-1280` · source `shard 5` · admin-translations-data.spec.ts › U4b translations console › TR-34 the Data roster names each row's identity and changes nothing else — Error: expect(received).toBe(expected) // Object.is equality

## Flaky bodies (DEC-078)

### admin-translations-data.spec.ts › U4b translations console › TR-34 the Data roster names each row's identity and changes nothing else

- Source: `shard 5`
- Project: `desktop-1280`

```text
Error: expect(received).toBe(expected) // Object.is equality

Expected: "{\"category\":{\"[account id]\":{\"name\":\"የወንዶች ልብስ\"},\"[account id]\":{\"name\":\"ቢሮ ወይም የችርቻሮ ቦታ\"},\"[account id]\":{\"name\":\"መመገቢያ እና መዝናኛዎች\"},\"[account id]\":{\"name\":\"መካከለኛ ሴዳኖች\"},\"[account id]\":{\"name\":\"ሌሎች መኪና እና መለዋወጫዎች\"},\"[account id]\":{\"name\":\"የልጆች ልብስ\"},\"[account id]\":{\"name\":\"የቆዳ እንክብካቤ\"},\"[account id]\":{\"name\":\"የፈጠራ አገልግሎቶች\"},\"[account id]\":{\"name\":\"ስራ ፈላጊዎች እና ሲቪዎች\"},\"[account id]\":{\"name\":\"የልምምድ ስራዎች\"},\"[account id]\":{\"name\":\"ማረፊያ\"},\"[account id]\":{\"name\":\"የቅንጦት መኪናዎች\"},\"[account id]\":{\"name\":\"የሙያ አገልግሎቶች\"},\"[account id]\":{\"name\":\"የከብት መኖ\"},\"[account id]\":{\"name\":\"የጥገና አገልግሎቶች\"},\"[account id]\":{\"name\":\"የክፍል ጓደኛ እና የጋራ መኖሪያ\"},\"[account id]\":{\"name\":\"የኩላሊት እና የሆርሞን መድኃኒቶች\"},\"[account id]\":{\"name\":\"የፀጉር እንክብካቤ\"},\"[account id]\":{\"name\":\"ፋርማሲ\"},\"[account id]\":{\"name\":\"የጥገና እና የጥገና አገልግሎቶች\"},\"[account id]\":{\"name\":\"ሪልቶር እና ተዛማጅ አገልግሎቶች\"},\"[account id]\":{\"name\":\"ጂም እና የአካል ብቃት\"},\"[account id]\":{\"name\":\"ሃችባኮች\"},\"[account id]\":{\"name\":\"የቤት እንስሳት አገልግሎቶች\"},\"[account id]\":{\"name\":\"የምግብ ቤት መሳሪያዎች\"},\"[account id]\":{\"name\":\"የመዝናኛ አገልግሎቶች\"},\"[account id]\":{\"name\":\"ላፕቶፖች\"},\"[account id]\":{\"name\":\"ከቤት ሆኖ መስራት\"},\"[account id]\":{\"name\":\"እንስሳት\"},\"[account id]\":{\"name\":\"የግል መጠቀሚያ መኪናዎች\"},\"[account id]\":{\"name\":\"ድመቶች\"},\"[account id]\":{\"name\":\"ሌሎች የግንባታ እቃዎችና መሳርያዎች\"},\"[account id]\":{\"name\":\"የዝግጅት ማደራጀት አገልግሎቶች\"},\"[account id]\":{\"name\":\"ሌሎች አልባሳትና ሻንጣዎች\"},\"[account id]\":{\"name\":\"የቤት እቃዎች\"},\"[account id]\":{\"name\":\"ታብሌቶች\"},\"[account id]\":{\"name\":\"የኤሌክትሪክ እና የመብራት ቁሶች\"},\"[account id]\":{\"name\":\"ለኪራይ አፓርታማዎች\"},\"[account id]\":{\"name\":\"ስማርት ስልኮች\"},\"[account id]\":{\"name\":\"ዴስክቶፖች\"},\"[account id]\":{\"name\":\"አገልግሎቶች\"},\"[account id]\":{\"name\":\"ትላልቅ የመጓጓዣ መኪናዎች\"},\"[account id]\":{\"name\":\"የስልክ መለዋወጫዎች\"},\"[account id]\":{\"name\":\"የሕክምና መሣሪያዎች አቅራቢዎች\"},\"[account id]\":{\"name\":\"ቲቪ፣ ቪዲዮ፣ ጨዋታዎች\"},\"[account id]\":{\"name\":\"ሶፍትዌር\"},\"[account id]\":{\"name\":\"ለሽያጭ ቤቶች\"},\"[account id]\":{\"name\":\"መኪና እና መለዋወጫዎች\"},\"[account id]\":{\"name\":\"የመጻሕፍት መደብር እና የሙዚቃ ሱቆች\"},\"[account id]\":{\"name\":\"የቤት ማስዋቢያ\"},\"[account id]\":{\"name\":\"የህጻናት ጋሪ እና የመኪና ወንበር\"},\"[account id]\":{\"name\":\"ስልኮች\"},\"[account id]\":{\"name\":\"የህጻናት ልብስ\"},\"[account id]\":{\"name\":\"ወንዶች መላጨት ምርቶች\"},\"[account id]\":{\"name\":\"የማይንቀሳቀስ የቤት ንብረት\"},\"[account id]\":{\"name\":\"የጭነት መኪናዎች\"},\"[account id]\":{\"name\":\"የቤት አገልግሎቶች\"},\"[account id]\":{\"name\":\"ትላልቅ ሴዳኖች\"},\"[account id]\":{\"name\":\"የግንባታ መሳሪያዎች\"},\"[account id]\":{\"name\":\"የቤት እንስሳት እቃዎች\"},\"[account id]\":{\"name\":\"የህጻናት የቤት እቃዎች\"},\"[account id]\":{\"name\":\"ውሾች\"},\"[account id]\":{\"name\":\"አውቶሞቲቭ\"},\"[account id]\":{\"name\":\"ትምህርት እና ስልጠና\"},\"[account id]\":{\"name\":\"አካላት እና መለዋወጫዎች\"},\"[account id]\":{\"name\":\"ተራ ስልኮች\"},\"[account id]\":{\"name\":\"ኤስዩቪዎች\"},\"[account id]\":{\"name\":\"ዘሮች እና ተክሎች\"},\"[account id]\":{\"name\":\"የሴቶች ልብስ\"},\"[account id]\":{\"name\":\"የሙሉ ጊዜ ስራዎች\"},\"[account id]\":{\"name\":\"የቢሮ መሳሪያዎች\"},\"[account id]\":{\"name\":\"የተሰበሰበ ምርት\"},\"[account id]\":{\"name\":\"የአጭር ጊዜ ኪራይ\"},\"[account id]\":{\"name\":\"ስፖርት እና መዝናኛ\"},\"[account id]\":{\"name\":\"የኮምፒውተር መለዋወጫዎች\"},\"[account id]\":{\"name\":\"መለዋወጫዎች እና እቃዎች\"},\"[account id]\":{\"name\":\"ወፎች\"},\"[account id]\":{\"name\":\"ካሜራዎች እና ፎቶግራፍ\"},\"[account id]\":{\"name\":\"ሜካፕ\"},\"[account id]\":{\"name\":\"ትናንሽ ሴዳኖች\"},\"[account id]\":{\"name\":\"ኮንክሪት እና ሜሶነሪ\"},\"[account id]\":{\"name\":\"ማዳበሪያ እና ኬሚካሎች\"},\"[account id]\":{\"name\":\"የስፖርት መሳሪያዎች\"},\"[account id]\":{\"name\":\"ለሽያጭ አፓርታማዎች\"},\"[account id]\":{\"name\":\"የእርሻ መሳሪያዎች\"},\"[account id]\":{\"name\":\"ዓሳ እና አኳሪየም\"},\"[account id]\":{\"name\":\"የውጪ መዝናኛ\"},\"[account id]\":{\"name\":\"ሞተር ሳይክሎች\"},\"[account id]\":{\"name\":\"ሌሎች ቁሳቁሶችና መሳሪያዎች\"},\"[account id]\":{\"name\":\"ግብርና እና እርሻ\"},\"[account id]\":{\"name\":\"ጫማዎች\"},\"[account id]\":{\"name\":\"ስራዎች\"},\"[account id]\":{\"name\":\"ፍሪላንስ እና ኮንትራት\"},\"[account id]\":{\"name\":\"ሌሎች ኮምፒውተሮች\"},\"[account id]\":{\"name\":\"ቁሳቁሶችና መሳሪያዎች\"},\"[account id]\":{\"name\":\"የኤሌክትሪክ ተሽከርካሪዎች\"},\"[account id]\":{\"name\":\"ሌሎች የማይንቀሳቀስ የቤት ንብረት\"},\"[account id]\":{\"name\":\"ኩፔዎች\"},\"[account id]\":{\"name\":\"የጉዞ እና ማረፊያ አገልግሎቶች\"},\"[account id]\":{\"name\":\"የግንባታ እቃዎችና መሳርያዎች\"},\"[account id]\":{\"name\":\"መጫወቻዎች እና ጨዋታዎች\"},\"[account id]\":{\"name\":\"ሻንጣ እና የጉዞ መለዋወጫዎች\"},\"[account id]\":{\"name\":\"ሌሎች መዋቢያዎችና የግል እንክብካቤ ምርቶች\"},\"[account id]\":{\"name\":\"ሽቶዎች\"},\"[account id]\":{\"name\":\"ከጉዞ ጋር የተያያዙ አገልግሎቶች እና እቃዎች\"},\"[account id]\":{\"name\":\"መዋቢያዎችና የግል እንክብካቤ ምርቶች\"},\"[account id]\":{\"name\":\"የትርፍ ጊዜ ስራዎች\"},\"[account id]\":{\"name\":\"ዩኒፎርሞች\"},\"[account id]\":{\"name\":\"ሌሎች ኤሌክትሮኒክስ\"},\"[account id]\":{\"name\":\"ኦዲዮ እና ጆሮ ማዳመጫዎች\"},\"[account id]\":{\"name\":\"ህጻናት እና ልጆች\"},\"[account id]\":{\"name\":\"ኮምፒውተሮች\"},\"[account id]\":{\"name\":\"አትክልት እና የውጪ ቦታ\"},\"[account id]\":{\"name\":\"ኩሽና እና መመገቢያ\"},\"[account id]\":{\"name\":\"የፋይናንስ አገልግሎቶች\"},\"[account id]\":{\"name\":\"ሌሎች አገልግሎቶች\"},\"[account id]\":{\"name\":\"ለኪራይ ቤቶች\"},\"[account id]\":{\"name\":\"ሌሎች የጉዞ እና ማረፊያ አገልግሎቶች\"},\"[account id]\":{\"name\":\"አልባሳትና ሻንጣዎች\"},\"[account id]\":{\"name\":\"ሴዳኖች\"},\"[account id]\":{\"name\":\"የንግድ መሳሪያዎች\"},\"[account id]\":{\"name\":\"ከብቶች\"},\"[account id]\":{\"name\":\"መለዋወጫዎች\"},\"[account id]\":{\"name\":\"ኤሌክትሮኒክስ\"},\"[account id]\":{\"name\":\"መሬት\"}},\"location\":{\"[account id]\":{\"name\":\"አዳማ\"},\"[account id]\":{\"name\":\"አዲስ አበባ\"},\"[account id]\":{\"name\":\"ቢሾፍቱ\"},\"[account id]\":{\"name\":\"ኦሮሚያ\"},\"[account id]\":{\"name\":\"ሲዳማ\"},\"[account id]\":{\"name\":\"ኢትዮጵያ\"},\"[account id]\":{\"name\":\"አዲስ አበባ\"},\"[account id]\":{\"name\":\"ባህር ዳር\"},\"[account id]\":{\"name\":\"አሜሪካ\"},\"[account id]\":{\"name\":\"ድሬ ዳዋ\"},\"[account id]\":{\"name\":\"አማራ\"},\"[account id]\":{\"name\":\"መቀለ\"},\"[account id]\":{\"name\":\"ጅማ\"},\"[account id]\":{\"name\":\"ድሬ ዳዋ\"},\"[account id]\":{\"name\":\"ሀዋሳ\"},\"[account id]\":{\"name\":\"ጎንደር\"},\"[account id]\":{\"name\":\"ትግራይ\"}}}"
Received: "{\"category\":{\"[account id]\":{\"name\":\"የወንዶች ልብስ\"},\"[account id]\":{\"name\":\"ቢሮ ወይም የችርቻሮ ቦታ\"},\"[account id]\":{\"name\":\"መመገቢያ እና መዝናኛዎች\"},\"[account id]\":{\"name\":\"መካከለኛ ሴዳኖች\"},\"[account id]\":{\"name\":\"ሌሎች መኪና እና መለዋወጫዎች\"},\"[account id]\":{\"name\":\"የልጆች ልብስ\"},\"[account id]\":{\"name\":\"የቆዳ እንክብካቤ\"},\"[account id]\":{\"name\":\"የፈጠራ አገልግሎቶች\"},\"[account id]\":{\"name\":\"ስራ ፈላጊዎች እና ሲቪዎች\"},\"[account id]\":{\"name\":\"የልምምድ ስራዎች\"},\"[account id]\":{\"name\":\"ማረፊያ\"},\"[account id]\":{\"name\":\"የቅንጦት መኪናዎች\"},\"[account id]\":{\"name\":\"የሙያ አገልግሎቶች\"},\"[account id]\":{\"name\":\"የከብት መኖ\"},\"[account id]\":{\"name\":\"የጥገና አገልግሎቶች\"},\"[account id]\":{\"name\":\"የክፍል ጓደኛ እና የጋራ መኖሪያ\"},\"[account id]\":{\"name\":\"የኩላሊት እና የሆርሞን መድኃኒቶች\"},\"[account id]\":{\"name\":\"የፀጉር እንክብካቤ\"},\"[account id]\":{\"name\":\"ፋርማሲ\"},\"[account id]\":{\"name\":\"የጥገና እና የጥገና አገልግሎቶች\"},\"[account id]\":{\"name\":\"ሪልቶር እና ተዛማጅ አገልግሎቶች\"},\"[account id]\":{\"name\":\"ጂም እና የአካል ብቃት\"},\"[account id]\":{\"name\":\"ሃችባኮች\"},\"[account id]\":{\"name\":\"የቤት እንስሳት አገልግሎቶች\"},\"[account id]\":{\"name\":\"የምግብ ቤት መሳሪያዎች\"},\"[account id]\":{\"name\":\"የመዝናኛ አገልግሎቶች\"},\"[account id]\":{\"name\":\"ላፕቶፖች\"},\"[account id]\":{\"name\":\"ከቤት ሆኖ መስራት\"},\"[account id]\":{\"name\":\"እንስሳት\"},\"[account id]\":{\"name\":\"የግል መጠቀሚያ መኪናዎች\"},\"[account id]\":{\"name\":\"ድመቶች\"},\"[account id]\":{\"name\":\"ሌሎች የግንባታ እቃዎችና መሳርያዎች\"},\"[account id]\":{\"name\":\"የዝግጅት ማደራጀት አገልግሎቶች\"},\"[account id]\":{\"name\":\"ሌሎች አልባሳትና ሻንጣዎች\"},\"[account id]\":{\"name\":\"የቤት እቃዎች\"},\"[account id]\":{\"name\":\"ታብሌቶች\"},\"[account id]\":{\"name\":\"የኤሌክትሪክ እና የመብራት ቁሶች\"},\"[account id]\":{\"name\":\"ለኪራይ አፓርታማዎች\"},\"[account id]\":{\"name\":\"ስማርት ስልኮች\"},\"[account id]\":{\"name\":\"ዴስክቶፖች\"},\"[account id]\":{\"name\":\"አገልግሎቶች\"},\"[account id]\":{\"name\":\"ትላልቅ የመጓጓዣ መኪናዎች\"},\"[account id]\":{\"name\":\"የስልክ መለዋወጫዎች\"},\"[account id]\":{\"name\":\"የሕክምና መሣሪያዎች አቅራቢዎች\"},\"[account id]\":{\"name\":\"ቲቪ፣ ቪዲዮ፣ ጨዋታዎች\"},\"[account id]\":{\"name\":\"ሶፍትዌር\"},\"[account id]\":{\"name\":\"ለሽያጭ ቤቶች\"},\"[account id]\":{\"name\":\"መኪና እና መለዋወጫዎች\"},\"[account id]\":{\"name\":\"የመጻሕፍት መደብር እና የሙዚቃ ሱቆች\"},\"[account id]\":{\"name\":\"የቤት ማስዋቢያ\"},\"[account id]\":{\"name\":\"የህጻናት ጋሪ እና የመኪና ወንበር\"},\"[account id]\":{\"name\":\"ስልኮች\"},\"[account id]\":{\"name\":\"የህጻናት ልብስ\"},\"[account id]\":{\"name\":\"ወንዶች መላጨት ምርቶች\"},\"[account id]\":{\"name\":\"የማይንቀሳቀስ የቤት ንብረት\"},\"[account id]\":{\"name\":\"የጭነት መኪናዎች\"},\"[account id]\":{\"name\":\"የቤት አገልግሎቶች\"},\"[account id]\":{\"name\":\"ትላልቅ ሴዳኖች\"},\"[account id]\":{\"name\":\"የግንባታ መሳሪያዎች\"},\"[account id]\":{\"name\":\"የቤት እንስሳት እቃዎች\"},\"[account id]\":{\"name\":\"የህጻናት የቤት እቃዎች\"},\"[account id]\":{\"name\":\"ውሾች\"},\"[account id]\":{\"name\":\"አውቶሞቲቭ\"},\"[account id]\":{\"name\":\"ትምህርት እና ስልጠና\"},\"[account id]\":{\"name\":\"አካላት እና መለዋወጫዎች\"},\"[account id]\":{\"name\":\"ተራ ስልኮች\"},\"[account id]\":{\"name\":\"ኤስዩቪዎች\"},\"[account id]\":{\"name\":\"ዘሮች እና ተክሎች\"},\"[account id]\":{\"name\":\"የሴቶች ልብስ\"},\"[account id]\":{\"name\":\"የሙሉ ጊዜ ስራዎች\"},\"[account id]\":{\"name\":\"የቢሮ መሳሪያዎች\"},\"[account id]\":{\"name\":\"የተሰበሰበ ምርት\"},\"[account id]\":{\"name\":\"የአጭር ጊዜ ኪራይ\"},\"[account id]\":{\"name\":\"ስፖርት እና መዝናኛ\"},\"[account id]\":{\"name\":\"የኮምፒውተር መለዋወጫዎች\"},\"[account id]\":{\"name\":\"መለዋወጫዎች እና እቃዎች\"},\"[account id]\":{\"name\":\"ወፎች\"},\"[account id]\":{\"name\":\"ካሜራዎች እና ፎቶግራፍ\"},\"[account id]\":{\"name\":\"ሜካፕ\"},\"[account id]\":{\"name\":\"ትናንሽ ሴዳኖች\"},\"[account id]\":{\"name\":\"ኮንክሪት እና ሜሶነሪ\"},\"[account id]\":{\"name\":\"ማዳበሪያ እና ኬሚካሎች\"},\"[account id]\":{\"name\":\"የስፖርት መሳሪያዎች\"},\"[account id]\":{\"name\":\"ለሽያጭ አፓርታማዎች\"},\"[account id]\":{\"name\":\"የእርሻ መሳሪያዎች\"},\"[account id]\":{\"name\":\"ዓሳ እና አኳሪየም\"},\"[account id]\":{\"name\":\"የውጪ መዝናኛ\"},\"[account id]\":{\"name\":\"ሞተር ሳይክሎች\"},\"[account id]\":{\"name\":\"ሌሎች ቁሳቁሶችና መሳሪያዎች\"},\"[account id]\":{\"name\":\"ግብርና እና እርሻ\"},\"[account id]\":{\"name\":\"ጫማዎች\"},\"[account id]\":{\"name\":\"ስራዎች\"},\"[account id]\":{\"name\":\"ፍሪላንስ እና ኮንትራት\"},\"[account id]\":{\"name\":\"ሌሎች ኮምፒውተሮች\"},\"[account id]\":{\"name\":\"ቁሳቁሶችና መሳሪያዎች\"},\"[account id]\":{\"name\":\"የኤሌክትሪክ ተሽከርካሪዎች\"},\"[account id]\":{\"name\":\"ሌሎች የማይንቀሳቀስ የቤት ንብረት\"},\"[account id]\":{\"name\":\"ኩፔዎች\"},\"[account id]\":{\"name\":\"የጉዞ እና ማረፊያ አገልግሎቶች\"},\"[account id]\":{\"name\":\"የግንባታ እቃዎችና መሳርያዎች\"},\"[account id]\":{\"name\":\"መጫወቻዎች እና ጨዋታዎች\"},\"[account id]\":{\"name\":\"ሻንጣ እና የጉዞ መለዋወጫዎች\"},\"[account id]\":{\"name\":\"ሌሎች መዋቢያዎችና የግል እንክብካቤ ምርቶች\"},\"[account id]\":{\"name\":\"ሽቶዎች\"},\"[account id]\":{\"name\":\"ከጉዞ ጋር የተያያዙ አገልግሎቶች እና እቃዎች\"},\"[account id]\":{\"name\":\"መዋቢያዎችና የግል እንክብካቤ ምርቶች\"},\"[account id]\":{\"name\":\"የትርፍ ጊዜ ስራዎች\"},\"[account id]\":{\"name\":\"ዩኒፎርሞች\"},\"[account id]\":{\"name\":\"ሌሎች ኤሌክትሮኒክስ\"},\"[account id]\":{\"name\":\"ኦዲዮ እና ጆሮ ማዳመጫዎች\"},\"[account id]\":{\"name\":\"ህጻናት እና ልጆች\"},\"[account id]\":{\"name\":\"ኮምፒውተሮች\"},\"[account id]\":{\"name\":\"አትክልት እና የውጪ ቦታ\"},\"[account id]\":{\"name\":\"ኩሽና እና መመገቢያ\"},\"[account id]\":{\"name\":\"የፋይናንስ አገልግሎቶች\"},\"[account id]\":{\"name\":\"ሌሎች አገልግሎቶች\"},\"[account id]\":{\"name\":\"ለኪራይ ቤቶች\"},\"[account id]\":{\"name\":\"ሌሎች የጉዞ እና ማረፊያ አገልግሎቶች\"},\"[account id]\":{\"name\":\"አልባሳትና ሻንጣዎች\"},\"[account id]\":{\"name\":\"ሴዳኖች\"},\"[account id]\":{\"name\":\"የንግድ መሳሪያዎች\"},\"[account id]\":{\"name\":\"ከብቶች\"},\"[account id]\":{\"name\":\"መለዋወጫዎች\"},\"[account id]\":{\"name\":\"ኤሌክትሮኒክስ\"},\"[account id]\":{\"name\":\"መሬት\"}},\"location\":{\"[account id]\":{\"name\":\"አዳማ\"},\"[account id]\":{\"name\":\"አዲስ አበባ\"},\"[account id]\":{\"name\":\"ቢሾፍቱ\"},\"[account id]\":{\"name\":\"ኦሮሚያ\"},\"[account id]\":{\"name\":\"ሲዳማ\"},\"[account id]\":{\"name\":\"ኢትዮጵያ\"},\"[account id]\":{\"name\":\"አዲስ አበባ\"},\"[account id]\":{\"name\":\"ባህር ዳር\"},\"[account id]\":{\"name\":\"አሜሪካ\"},\"[account id]\":{\"name\":\"ድሬ ዳዋ\"},\"[account id]\":{\"name\":\"አማራ\"},\"[account id]\":{\"name\":\"መቀለ\"},\"[account id]\":{\"name\":\"ጅማ\"},\"[account id]\":{\"name\":\"ድሬ ዳዋ\"},\"[account id]\":{\"name\":\"ሀዋሳ\"},\"[account id]\":{\"name\":\"ጎንደር\"},\"[account id]\":{\"name\":\"ትግራይ\"}},\"attribute\":{}}"
--- further error 1 ---
Error: expect(received).toBe(expected) // Object.is equality

Expected: "{\"category\":{\"[account id]\":{\"name\":\"የወንዶች ልብስ\"},\"[account id]\":{\"name\":\"ቢሮ ወይም የችርቻሮ ቦታ\"},\"[account id]\":{\"name\":\"መመገቢያ እና መዝናኛዎች\"},\"[account id]\":{\"name\":\"መካከለኛ ሴዳኖች\"},\"[account id]\":{\"name\":\"ሌሎች መኪና እና መለዋወጫዎች\"},\"[account id]\":{\"name\":\"የልጆች ልብስ\"},\"[account id]\":{\"name\":\"የቆዳ እንክብካቤ\"},\"[account id]\":{\"name\":\"የፈጠራ አገልግሎቶች\"},\"[account id]\":{\"name\":\"ስራ ፈላጊዎች እና ሲቪዎች\"},\"[account id]\":{\"name\":\"የልምምድ ስራዎች\"},\"[account id]\":{\"name\":\"ማረፊያ\"},\"[account id]\":{\"name\":\"የቅንጦት መኪናዎች\"},\"[account id]\":{\"name\":\"የሙያ አገልግሎቶች\"},\"[account id]\":{\"name\":\"የከብት መኖ\"},\"[account id]\":{\"name\":\"የጥገና አገልግሎቶች\"},\"[account id]\":{\"name\":\"የክፍል ጓደኛ እና የጋራ መኖሪያ\"},\"[account id]\":{\"name\":\"የኩላሊት እና የሆርሞን መድኃኒቶች\"},\"[account id]\":{\"name\":\"የፀጉር እንክብካቤ\"},\"[account id]\":{\"name\":\"ፋርማሲ\"},\"[account id]\":{\"name\":\"የጥገና እና የጥገና አገልግሎቶች\"},\"[account id]\":{\"name\":\"ሪልቶር እና ተዛማጅ አገልግሎቶች\"},\"[account id]\":{\"name\":\"ጂም እና የአካል ብቃት\"},\"[account id]\":{\"name\":\"ሃችባኮች\"},\"[account id]\":{\"name\":\"የቤት እንስሳት አገልግሎቶች\"},\"[account id]\":{\"name\":\"የምግብ ቤት መሳሪያዎች\"},\"[account id]\":{\"name\":\"የመዝናኛ አገልግሎቶች\"},\"[account id]\":{\"name\":\"ላፕቶፖች\"},\"[account id]\":{\"name\":\"ከቤት ሆኖ መስራት\"},\"[account id]\":{\"name\":\"እንስሳት\"},\"[account id]\":{\"name\":\"የግል መጠቀሚያ መኪናዎች\"},\"[account id]\":{\"name\":\"ድመቶች\"},\"[account id]\":{\"name\":\"ሌሎች የግንባታ እቃዎችና መሳርያዎች\"},\"[account id]\":{\"name\":\"የዝግጅት ማደራጀት አገልግሎቶች\"},\"[account id]\":{\"name\":\"ሌሎች አልባሳትና ሻንጣዎች\"},\"[account id]\":{\"name\":\"የቤት እቃዎች\"},\"[account id]\":{\"name\":\"ታብሌቶች\"},\"[account id]\":{\"name\":\"የኤሌክትሪክ እና የመብራት ቁሶች\"},\"[account id]\":{\"name\":\"ለኪራይ አፓርታማዎች\"},\"[account id]\":{\"name\":\"ስማርት ስልኮች\"},\"[account id]\":{\"name\":\"ዴስክቶፖች\"},\"[account id]\":{\"name\":\"አገልግሎቶች\"},\"[account id]\":{\"name\":\"ትላልቅ የመጓጓዣ መኪናዎች\"},\"[account id]\":{\"name\":\"የስልክ መለዋወጫዎች\"},\"[account id]\":{\"name\":\"የሕክምና መሣሪያዎች አቅራቢዎች\"},\"[account id]\":{\"name\":\"ቲቪ፣ ቪዲዮ፣ ጨዋታዎች\"},\"[account id]\":{\"name\":\"ሶፍትዌር\"},\"[account id]\":{\"name\":\"ለሽያጭ ቤቶች\"},\"[account id]\":{\"name\":\"መኪና እና መለዋወጫዎች\"},\"[account id]\":{\"name\":\"የመጻሕፍት መደብር እና የሙዚቃ ሱቆች\"},\"[account id]\":{\"name\":\"የቤት ማስዋቢያ\"},\"[account id]\":{\"name\":\"የህጻናት ጋሪ እና የመኪና ወንበር\"},\"[account id]\":{\"name\":\"ስልኮች\"},\"[account id]\":{\"name\":\"የህጻናት ልብስ\"},\"[account id]\":{\"name\":\"ወንዶች መላጨት ምርቶች\"},\"[account id]\":{\"name\":\"የማይንቀሳቀስ የቤት ንብረት\"},\"[account id]\":{\"name\":\"የጭነት መኪናዎች\"},\"[account id]\":{\"name\":\"የቤት አገልግሎቶች\"},\"[account id]\":{\"name\":\"ትላልቅ ሴዳኖች\"},\"[account id]\":{\"name\":\"የግንባታ መሳሪያዎች\"},\"[account id]\":{\"name\":\"የቤት እንስሳት እቃዎች\"},\"[account id]\":{\"name\":\"የህጻናት የቤት እቃዎች\"},\"[account id]\":{\"name\":\"ውሾች\"},\"[account id]\":{\"name\":\"አውቶሞቲቭ\"},\"[account id]\":{\"name\":\"ትምህርት እና ስልጠና\"},\"[account id]\":{\"name\":\"አካላት እና መለዋወጫዎች\"},\"[account id]\":{\"name\":\"ተራ ስልኮች\"},\"[account id]\":{\"name\":\"ኤስዩቪዎች\"},\"[account id]\":{\"name\":\"ዘሮች እና ተክሎች\"},\"[account id]\":{\"name\":\"የሴቶች ልብስ\"},\"[account id]\":{\"name\":\"የሙሉ ጊዜ ስራዎች\"},\"[account id]\":{\"name\":\"የቢሮ መሳሪያዎች\"},\"[account id]\":{\"name\":\"የተሰበሰበ ምርት\"},\"[account id]\":{\"name\":\"የአጭር ጊዜ ኪራይ\"},\"[account id]\":{\"name\":\"ስፖርት እና መዝናኛ\"},\"[account id]\":{\"name\":\"የኮምፒውተር መለዋወጫዎች\"},\"[account id]\":{\"name\":\"መለዋወጫዎች እና እቃዎች\"},\"[account id]\":{\"name\":\"ወፎች\"},\"[account id]\":{\"name\":\"ካሜራዎች እና ፎቶግራፍ\"},\"[account id]\":{\"name\":\"ሜካፕ\"},\"[account id]\":{\"name\":\"ትናንሽ ሴዳኖች\"},\"[account id]\":{\"name\":\"ኮንክሪት እና ሜሶነሪ\"},\"[account id]\":{\"name\":\"ማዳበሪያ እና ኬሚካሎች\"},\"[account id]\":{\"name\":\"የስፖርት መሳሪያዎች\"},\"[account id]\":{\"name\":\"ለሽያጭ አፓርታማዎች\"},\"[account id]\":{\"name\":\"የእርሻ መሳሪያዎች\"},\"[account id]\":{\"name\":\"ዓሳ እና አኳሪየም\"},\"[account id]\":{\"name\":\"የውጪ መዝናኛ\"},\"[account id]\":{\"name\":\"ሞተር ሳይክሎች\"},\"[account id]\":{\"name\":\"ሌሎች ቁሳቁሶችና መሳሪያዎች\"},\"[account id]\":{\"name\":\"ግብርና እና እርሻ\"},\"[account id]\":{\"name\":\"ጫማዎች\"},\"[account id]\":{\"name\":\"ስራዎች\"},\"[account id]\":{\"name\":\"ፍሪላንስ እና ኮንትራት\"},\"[account id]\":{\"name\":\"ሌሎች ኮምፒውተሮች\"},\"[account id]\":{\"name\":\"ቁሳቁሶችና መሳሪያዎች\"},\"[account id]\":{\"name\":\"የኤሌክትሪክ ተሽከርካሪዎች\"},\"[account id]\":{\"name\":\"ሌሎች የማይንቀሳቀስ የቤት ንብረት\"},\"[account id]\":{\"name\":\"ኩፔዎች\"},\"[account id]\":{\"name\":\"የጉዞ እና ማረፊያ አገልግሎቶች\"},\"[account id]\":{\"name\":\"የግንባታ እቃዎችና መሳርያዎች\"},\"[account id]\":{\"name\":\"መጫወቻዎች እና ጨዋታዎች\"},\"[account id]\":{\"name\":\"ሻንጣ እና የጉዞ መለዋወጫዎች\"},\"[account id]\":{\"name\":\"ሌሎች መዋቢያዎችና የግል እንክብካቤ ምርቶች\"},\"[account id]\":{\"name\":\"ሽቶዎች\"},\"[account id]\":{\"name\":\"ከጉዞ ጋር የተያያዙ አገልግሎቶች እና እቃዎች\"},\"[account id]\":{\"name\":\"መዋቢያዎችና የግል እንክብካቤ ምርቶች\"},\"[account id]\":{\"name\":\"የትርፍ ጊዜ ስራዎች\"},\"[account id]\":{\"name\":\"ዩኒፎርሞች\"},\"[account id]\":{\"name\":\"ሌሎች ኤሌክትሮኒክስ\"},\"[account id]\":{\"name\":\"ኦዲዮ እና ጆሮ ማዳመጫዎች\"},\"[account id]\":{\"name\":\"ህጻናት እና ልጆች\"},\"[account id]\":{\"name\":\"ኮምፒውተሮች\"},\"[account id]\":{\"name\":\"አትክልት እና የውጪ ቦታ\"},\"[account id]\":{\"name\":\"ኩሽና እና መመገቢያ\"},\"[account id]\":{\"name\":\"የፋይናንስ አገልግሎቶች\"},\"[account id]\":{\"name\":\"ሌሎች አገልግሎቶች\"},\"[account id]\":{\"name\":\"ለኪራይ ቤቶች\"},\"[account id]\":{\"name\":\"ሌሎች የጉዞ እና ማረፊያ አገልግሎቶች\"},\"[account id]\":{\"name\":\"አልባሳትና ሻንጣዎች\"},\"[account id]\":{\"name\":\"ሴዳኖች\"},\"[account id]\":{\"name\":\"የንግድ መሳሪያዎች\"},\"[account id]\":{\"name\":\"ከብቶች\"},\"[account id]\":{\"name\":\"መለዋወጫዎች\"},\"[account id]\":{\"name\":\"ኤሌክትሮኒክስ\"},\"[account id]\":{\"name\":\"መሬት\"}},\"location\":{\"[account id]\":{\"name\":\"አዳማ\"},\"[account id]\":{\"name\":\"አዲስ አበባ\"},\"[account id]\":{\"name\":\"ቢሾፍቱ\"},\"[account id]\":{\"name\":\"ኦሮሚያ\"},\"[account id]\":{\"name\":\"ሲዳማ\"},\"[account id]\":{\"name\":\"ኢትዮጵያ\"},\"[account id]\":{\"name\":\"አዲስ አበባ\"},\"[account id]\":{\"name\":\"ባህር ዳር\"},\"[account id]\":{\"name\":\"አሜሪካ\"},\"[account id]\":{\"name\":\"ድሬ ዳዋ\"},\"[account id]\":{\"name\":\"አማራ\"},\"[account id]\":{\"name\":\"መቀለ\"},\"[account id]\":{\"name\":\"ጅማ\"},\"[account id]\":{\"name\":\"ድሬ ዳዋ\"},\"[account id]\":{\"name\":\"ሀዋሳ\"},\"[account id]\":{\"name\":\"ጎንደር\"},\"[account id]\":{\"name\":\"ትግራይ\"}}}"
Received: "{\"category\":{\"[account id]\":{\"name\":\"የወንዶች ልብስ\"},\"[account id]\":{\"name\":\"ቢሮ ወይም የችርቻሮ ቦታ\"},\"[account id]\":{\"name\":\"መመገቢያ እና መዝናኛዎች\"},\"[account id]\":{\"name\":\"መካከለኛ ሴዳኖች\"},\"[account id]\":{\"name\":\"ሌሎች መኪና እና መለዋወጫዎች\"},\"[account id]\":{\"name\":\"የልጆች ልብስ\"},\"[account id]\":{\"name\":\"የቆዳ እንክብካቤ\"},\"[account id]\":{\"name\":\"የፈጠራ አገልግሎቶች\"},\"[account id]\":{\"name\":\"ስራ ፈላጊዎች እና ሲቪዎች\"},\"[account id]\":{\"name\":\"የልምምድ ስራዎች\"},\"[account id]\":{\"name\":\"ማረፊያ\"},\"[account id]\":{\"name\":\"የቅንጦት መኪናዎች\"},\"[account id]\":{\"name\":\"የሙያ አገልግሎቶች\"},\"[account id]\":{\"name\":\"የከብት መኖ\"},\"[account id]\":{\"name\":\"የጥገና አገልግሎቶች\"},\"[account id]\":{\"name\":\"የክፍል ጓደኛ እና የጋራ መኖሪያ\"},\"[account id]\":{\"name\":\"የኩላሊት እና የሆርሞን መድኃኒቶች\"},\"[account id]\":{\"name\":\"የፀጉር እንክብካቤ\"},\"[account id]\":{\"name\":\"ፋርማሲ\"},\"[account id]\":{\"name\":\"የጥገና እና የጥገና አገልግሎቶች\"},\"[account id]\":{\"name\":\"ሪልቶር እና ተዛማጅ አገልግሎቶች\"},\"[account id]\":{\"name\":\"ጂም እና የአካል ብቃት\"},\"[account id]\":{\"name\":\"ሃችባኮች\"},\"[account id]\":{\"name\":\"የቤት እንስሳት አገልግሎቶች\"},\"[account id]\":{\"name\":\"የምግብ ቤት መሳሪያዎች\"},\"[account id]\":{\"name\":\"የመዝናኛ አገልግሎቶች\"},\"[account id]\":{\"name\":\"ላፕቶፖች\"},\"[account id]\":{\"name\":\"ከቤት ሆኖ መስራት\"},\"[account id]\":{\"name\":\"እንስሳት\"},\"[account id]\":{\"name\":\"የግል መጠቀሚያ መኪናዎች\"},\"[account id]\":{\"name\":\"ድመቶች\"},\"[account id]\":{\"name\":\"ሌሎች የግንባታ እቃዎችና መሳርያዎች\"},\"[account id]\":{\"name\":\"የዝግጅት ማደራጀት አገልግሎቶች\"},\"[account id]\":{\"name\":\"ሌሎች አልባሳትና ሻንጣዎች\"},\"[account id]\":{\"name\":\"የቤት እቃዎች\"},\"[account id]\":{\"name\":\"ታብሌቶች\"},\"[account id]\":{\"name\":\"የኤሌክትሪክ እና የመብራት ቁሶች\"},\"[account id]\":{\"name\":\"ለኪራይ አፓርታማዎች\"},\"[account id]\":{\"name\":\"ስማርት ስልኮች\"},\"[account id]\":{\"name\":\"ዴስክቶፖች\"},\"[account id]\":{\"name\":\"አገልግሎቶች\"},\"[account id]\":{\"name\":\"ትላልቅ የመጓጓዣ መኪናዎች\"},\"[account id]\":{\"name\":\"የስልክ መለዋወጫዎች\"},\"[account id]\":{\"name\":\"የሕክምና መሣሪያዎች አቅራቢዎች\"},\"[account id]\":{\"name\":\"ቲቪ፣ ቪዲዮ፣ ጨዋታዎች\"},\"[account id]\":{\"name\":\"ሶፍትዌር\"},\"[account id]\":{\"name\":\"ለሽያጭ ቤቶች\"},\"[account id]\":{\"name\":\"መኪና እና መለዋወጫዎች\"},\"[account id]\":{\"name\":\"የመጻሕፍት መደብር እና የሙዚቃ ሱቆች\"},\"[account id]\":{\"name\":\"የቤት ማስዋቢያ\"},\"[account id]\":{\"name\":\"የህጻናት ጋሪ እና የመኪና ወንበር\"},\"[account id]\":{\"name\":\"ስልኮች\"},\"[account id]\":{\"name\":\"የህጻናት ልብስ\"},\"[account id]\":{\"name\":\"ወንዶች መላጨት ምርቶች\"},\"[account id]\":{\"name\":\"የማይንቀሳቀስ የቤት ንብረት\"},\"[account id]\":{\"name\":\"የጭነት መኪናዎች\"},\"[account id]\":{\"name\":\"የቤት አገልግሎቶች\"},\"[account id]\":{\"name\":\"ትላልቅ ሴዳኖች\"},\"[account id]\":{\"name\":\"የግንባታ መሳሪያዎች\"},\"[account id]\":{\"name\":\"የቤት እንስሳት እቃዎች\"},\"[account id]\":{\"name\":\"የህጻናት የቤት እቃዎች\"},\"[account id]\":{\"name\":\"ውሾች\"},\"[account id]\":{\"name\":\"አውቶሞቲቭ\"},\"[account id]\":{\"name\":\"ትምህርት እና ስልጠና\"},\"[account id]\":{\"name\":\"አካላት እና መለዋወጫዎች\"},\"[account id]\":{\"name\":\"ተራ ስልኮች\"},\"[account id]\":{\"name\":\"ኤስዩቪዎች\"},\"[account id]\":{\"name\":\"ዘሮች እና ተክሎች\"},\"[account id]\":{\"name\":\"የሴቶች ልብስ\"},\"[account id]\":{\"name\":\"የሙሉ ጊዜ ስራዎች\"},\"[account id]\":{\"name\":\"የቢሮ መሳሪያዎች\"},\"[account id]\":{\"name\":\"የተሰበሰበ ምርት\"},\"[account id]\":{\"name\":\"የአጭር ጊዜ ኪራይ\"},\"[account id]\":{\"name\":\"ስፖርት እና መዝናኛ\"},\"[account id]\":{\"name\":\"የኮምፒውተር መለዋወጫዎች\"},\"[account id]\":{\"name\":\"መለዋወጫዎች እና እቃዎች\"},\"[account id]\":{\"name\":\"ወፎች\"},\"[account id]\":{\"name\":\"ካሜራዎች እና ፎቶግራፍ\"},\"[account id]\":{\"name\":\"ሜካፕ\"},\"[account id]\":{\"name\":\"ትናንሽ ሴዳኖች\"},\"[account id]\":{\"name\":\"ኮንክሪት እና ሜሶነሪ\"},\"[account id]\":{\"name\":\"ማዳበሪያ እና ኬሚካሎች\"},\"[account id]\":{\"name\":\"የስፖርት መሳሪያዎች\"},\"[account id]\":{\"name\":\"ለሽያጭ አፓርታማዎች\"},\"[account id]\":{\"name\":\"የእርሻ መሳሪያዎች\"},\"[account id]\":{\"name\":\"ዓሳ እና አኳሪየም\"},\"[account id]\":{\"name\":\"የውጪ መዝናኛ\"},\"[account id]\":{\"name\":\"ሞተር ሳይክሎች\"},\"[account id]\":{\"name\":\"ሌሎች ቁሳቁሶችና መሳሪያዎች\"},\"[account id]\":{\"name\":\"ግብርና እና እርሻ\"},\"[account id]\":{\"name\":\"ጫማዎች\"},\"[account id]\":{\"name\":\"ስራዎች\"},\"[account id]\":{\"name\":\"ፍሪላንስ እና ኮንትራት\"},\"[account id]\":{\"name\":\"ሌሎች ኮምፒውተሮች\"},\"[account id]\":{\"name\":\"ቁሳቁሶችና መሳሪያዎች\"},\"[account id]\":{\"name\":\"የኤሌክትሪክ ተሽከርካሪዎች\"},\"[account id]\":{\"name\":\"ሌሎች የማይንቀሳቀስ የቤት ንብረት\"},\"[account id]\":{\"name\":\"ኩፔዎች\"},\"[account id]\":{\"name\":\"የጉዞ እና ማረፊያ አገልግሎቶች\"},\"[account id]\":{\"name\":\"የግንባታ እቃዎችና መሳርያዎች\"},\"[account id]\":{\"name\":\"መጫወቻዎች እና ጨዋታዎች\"},\"[account id]\":{\"name\":\"ሻንጣ እና የጉዞ መለዋወጫዎች\"},\"[account id]\":{\"name\":\"ሌሎች መዋቢያዎችና የግል እንክብካቤ ምርቶች\"},\"[account id]\":{\"name\":\"ሽቶዎች\"},\"[account id]\":{\"name\":\"ከጉዞ ጋር የተያያዙ አገልግሎቶች እና እቃዎች\"},\"[account id]\":{\"name\":\"መዋቢያዎችና የግል እንክብካቤ ምርቶች\"},\"[account id]\":{\"name\":\"የትርፍ ጊዜ ስራዎች\"},\"[account id]\":{\"name\":\"ዩኒፎርሞች\"},\"[account id]\":{\"name\":\"ሌሎች ኤሌክትሮኒክስ\"},\"[account id]\":{\"name\":\"ኦዲዮ እና ጆሮ ማዳመጫዎች\"},\"[account id]\":{\"name\":\"ህጻናት እና ልጆች\"},\"[account id]\":{\"name\":\"ኮምፒውተሮች\"},\"[account id]\":{\"name\":\"አትክልት እና የውጪ ቦታ\"},\"[account id]\":{\"name\":\"ኩሽና እና መመገቢያ\"},\"[account id]\":{\"name\":\"የፋይናንስ አገልግሎቶች\"},\"[account id]\":{\"name\":\"ሌሎች አገልግሎቶች\"},\"[account id]\":{\"name\":\"ለኪራይ ቤቶች\"},\"[account id]\":{\"name\":\"ሌሎች የጉዞ እና ማረፊያ አገልግሎቶች\"},\"[account id]\":{\"name\":\"አልባሳትና ሻንጣዎች\"},\"[account id]\":{\"name\":\"ሴዳኖች\"},\"[account id]\":{\"name\":\"የንግድ መሳሪያዎች\"},\"[account id]\":{\"name\":\"ከብቶች\"},\"[account id]\":{\"name\":\"መለዋወጫዎች\"},\"[account id]\":{\"name\":\"ኤሌክትሮኒክስ\"},\"[account id]\":{\"name\":\"መሬት\"}},\"location\":{\"[account id]\":{\"name\":\"አዳማ\"},\"[account id]\":{\"name\":\"አዲስ አበባ\"},\"[account id]\":{\"name\":\"ቢሾፍቱ\"},\"[account id]\":{\"name\":\"ኦሮሚያ\"},\"[account id]\":{\"name\":\"ሲዳማ\"},\"[account id]\":{\"name\":\"ኢትዮጵያ\"},\"[account id]\":{\"name\":\"አዲስ አበባ\"},\"[account id]\":{\"name\":\"ባህር ዳር\"},\"[account id]\":{\"name\":\"አሜሪካ\"},\"[account id]\":{\"name\":\"ድሬ ዳዋ\"},\"[account id]\":{\"name\":\"አማራ\"},\"[account id]\":{\"name\":\"መቀለ\"},\"[account id]\":{\"name\":\"ጅማ\"},\"[account id]\":{\"name\":\"ድሬ ዳዋ\"},\"[account id]\":{\"name\":\"ሀዋሳ\"},\"[account id]\":{\"name\":\"ጎንደር\"},\"[account id]\":{\"name\":\"ትግራይ\"}},\"attribute\":{}}"

  709 |
  710 |     // 3. ROUND-TRIP INVARIANT — nothing else moved.
> 711 |     expect(await readBundle()).toBe(bundleBefore);
      |                                ^
  712 |     expect(await readExports(token)).toEqual(exportsBefore);
  713 |   });
  714 | });
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-translations-data.spec.ts:711:32
```

Context:

```text
          - listitem [ref=e328]:
            - generic [ref=e329]: About
          - listitem [ref=e330]:
            - generic [ref=e331]: Contact
      - navigation "Help" [ref=e332]:
        - heading "Help" [level=2] [ref=e333]
        - list [ref=e334]:
          - listitem [ref=e335]:
            - generic [ref=e336]: Safety
      - navigation "Legal" [ref=e337]:
        - heading "Legal" [level=2] [ref=e338]
        - list [ref=e339]:
          - listitem [ref=e340]:
            - link "Terms" [ref=e341] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e342]:
            - link "Privacy" [ref=e343] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e345]: © 2026 ethio.com — All rights reserved.
```
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 20 results files read, 19 of 20 logs read).

## Backend start failure (INC-973)

The temporary backend never came up, so these sources have neither results nor a lane log: shard 9. The start log's error lines, redacted, from `shard 9` (one lane's lines stand for every lane that failed the same way):

```text
migration: Applying migration 20261207111000_db77f458-7152-487b-b816-8113c47695c1.sql...
ERROR: cursor-stage2-b3 file 10 proof (c): the marked list (markets NULL::character(2)[]) does not read its index: Result  (cost=198.58..198.59 rows=1 width=16) |   CTE hits |     ->  Nested Loop  (cost=0.56..197.82 rows=10 width=24) |           ->  Nested Loop  (cost=0.28..196.98 rows=10 width=40) |                 ->  Seq Scan on screening_readings r  (cost=0.00..118.00 rows=10 width=16) |                       Filter: (mark IS NOT NULL) |                 ->  Index Scan using screening_verdicts_pkey on screening_verdicts v  (cost=0.28..7.90 rows=1 width=40) |                       Index Cond: (id = r.verdict_id) |           ->  Memoize  (cost=0.28..0.33 rows=1 width=16) |                 Cache Key: v.listing_id |                 Cache Mode: logical |                 ->  Index Only Scan using listings_pkey on listings l  (cost=0.27..0.32 rows=1 width=16) |                       Index Cond: (id = v.listing_id) |   InitPlan 2 |     ->  Aggregate  (cost=0.23..0.24 rows=1 width=8) |           ->  CTE Scan on hits  (cost=0.00..0.20 rows=10 width=0) |   InitPlan 3 |     ->  Aggregate  (cost=0.52..0.53 rows=1 width=8) |           ->  Limit  (cost=0.37..0.39 rows=10 width=24) |                 ->  Sort  (cost=0.37..0.39 rows=10 width=24) |                       Sort Key: h.created_at, h.verdict_id |                       ->  CTE Scan on hits h  (cost=0.00..0.20 rows=10 width=24) |  (SQLSTATE P0001)
Server record (DEC-340, stream):
172.18.0.1 2026-12-07 14:52:17.597 UTC [275] postgres@postgres ERROR:  cursor-stage2-b3 file 10 proof (c): the marked list (markets NULL::character(2)[]) does not read its index: Result  (cost=198.58..198.59 rows=1 width=16) |   CTE hits |     ->  Nested Loop  (cost=0.56..197.82 rows=10 width=24) |           ->  Nested Loop  (cost=0.28..196.98 rows=10 width=40) |                 ->  Seq Scan on screening_readings r  (cost=0.00..118.00 rows=10 width=16) |                       Filter: (mark IS NOT NULL) |                 ->  Index Scan using screening_verdicts_pkey on screening_verdicts v  (cost=0.28..7.90 rows=1 width=40) |                       Index Cond: (id = r.verdict_id) |           ->  Memoize  (cost=0.28..0.33 rows=1 width=16) |                 Cache Key: v.listing_id |                 Cache Mode: logical |                 ->  Index Only Scan using listings_pkey on listings l  (cost=0.27..0.32 rows=1 width=16) |                       Index Cond: (id = v.listing_id) |   InitPlan 2 |     ->  Aggregate  (cost=0.23..0.24 rows=1 width=8) |           ->  CTE Scan on hits  (cost=0.00..0.20 rows=10 width=0) |   InitPlan 3 |     ->  Aggregate  (cost=0.52..0.53 rows=1 width=8) |           ->  Limit  (cost=0.37..0.39 rows=10 width=24) |                 ->  Sort  (cost=0.37..0.39 rows=10 width=24) |                       Sort Key: h.created_at, h.verdict_id |                       ->  CTE Scan on hits h  (cost=0.00..0.20 rows=10 width=24) | 
172.18.0.1 2026-12-07 14:52:17.597 UTC [275] postgres@postgres CONTEXT:  PL/pgSQL function inline_code_block line 118 at RAISE
172.18.0.1 2026-12-07 14:52:17.597 UTC [275] postgres@postgres STATEMENT:  -- ------------------------------------------------------------ PROOF (scratch rows only, under a sentinel rollback)
(144 statement lines dropped)
```

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: shard 9

`shard 9`: log unavailable.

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

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: shard 9

`shard 9`: log unavailable.

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 146 of 146

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: shard 9

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-07T14:53:14.873Z | 5.8 min |
| email | 2026-12-07T14:53:06.643Z | 0.3 min |
| webkit | 2026-12-07T14:56:29.534Z | 11.0 min |
| shard 1 | 2026-12-07T14:52:52.606Z | 8.5 min |
| shard 2 | 2026-12-07T14:53:03.210Z | 9.2 min |
| shard 3 | 2026-12-07T14:52:58.943Z | 8.3 min |
| shard 4 | 2026-12-07T14:53:44.953Z | 9.9 min |
| shard 5 | 2026-12-07T14:53:14.981Z | 8.2 min |
| shard 6 | 2026-12-07T14:55:04.871Z | 8.2 min |
| shard 7 | 2026-12-07T14:52:50.137Z | 7.3 min |
| shard 8 | 2026-12-07T14:53:18.893Z | 7.1 min |
| shard 10 | 2026-12-07T14:53:40.510Z | 9.3 min |
| shard 11 | 2026-12-07T14:52:50.741Z | 8.1 min |
| shard 12 | 2026-12-07T14:52:46.891Z | 8.3 min |
| shard 13 | 2026-12-07T14:53:20.785Z | 7.2 min |
| shard 14 | 2026-12-07T14:55:01.174Z | 8.1 min |
| shard 15 | 2026-12-07T14:53:33.256Z | 10.9 min |
| shard 16 | 2026-12-07T14:52:44.637Z | 8.1 min |
| repeat | 2026-12-07T14:53:16.419Z | 14.4 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-services.spec.ts` | 114 | 12.0 min | smoke, shard 3, repeat |
| `shell.spec.ts` | 234 | 9.4 min | shard 1 |
| `failure-crawl-admin-system.spec.ts` | 22 | 8.7 min | shard 2 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.1 min | shard 3 |
| `failure-crawl-member-listings.spec.ts` | 10 | 8.0 min | shard 4 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.7 min | shard 6 |
| `admin-listings.spec.ts` | 82 | 6.8 min | webkit, shard 14 |
| `admin-locations.spec.ts` | 46 | 6.6 min | shard 10 |
| `admin-screening.spec.ts` | 64 | 6.6 min | webkit, shard 15 |
| `admin-attributes-library.spec.ts` | 42 | 6.1 min | shard 5 |
| `auth-signout.spec.ts` | 48 | 5.9 min | webkit, shard 11 |
| `admin-roles.spec.ts` | 32 | 5.9 min | shard 8 |
| `post-wizard-specs.spec.ts` | 82 | 5.4 min | shard 15 |
| `import-security.spec.ts` | 36 | 5.4 min | shard 12 |
| `dialogs.spec.ts` | 36 | 5.3 min | webkit, shard 16 |
| `ad-page.spec.ts` | 104 | 5.1 min | webkit, shard 10 |
| `feed-screens.spec.ts` | 42 | 4.9 min | webkit, shard 16 |
| `post-wizard-bundle2.spec.ts` | 70 | 4.8 min | shard 7 |
| `screening-judge.spec.ts` | 60 | 4.8 min | shard 15, repeat |
| `admin-categories-console.spec.ts` | 34 | 4.7 min | shard 16 |
| `post-wizard-place.spec.ts` | 40 | 4.6 min | shard 13 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 14 |
| `admin-attributes-links.spec.ts` | 34 | 4.2 min | shard 11 |
| `viewing-place.spec.ts` | 22 | 4.1 min | shard 7 |
| `admin-monetisation.spec.ts` | 34 | 4.1 min | smoke, shard 12 |
| `screening-pipeline.spec.ts` | 132 | 4.1 min | smoke, shard 2, repeat |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.0 min | shard 12 |
| `admin-users.spec.ts` | 28 | 3.8 min | shard 8 |
| `photo-pipeline.spec.ts` | 74 | 3.8 min | webkit, shard 6 |
| `legal-admin.spec.ts` | 48 | 3.8 min | shard 10 |
| `admin-translations-governance.spec.ts` | 32 | 3.7 min | smoke, shard 2 |
| `my-listings-ad.spec.ts` | 38 | 3.6 min | shard 4 |
| `post-wizard-where.spec.ts` | 32 | 3.5 min | shard 5 |
| `mfa-stepup.spec.ts` | 28 | 3.4 min | webkit, shard 15 |
| `failure-crawl-public.spec.ts` | 28 | 3.3 min | shard 2 |
| `post-wizard-pricing.spec.ts` | 52 | 3.2 min | shard 1 |
| `posting-routes.spec.ts` | 80 | 3.1 min | shard 13 |
| `admin-attributes-safety.spec.ts` | 18 | 3.1 min | shard 4 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.0 min | shard 13 |
| `choice-lists.spec.ts` | 96 | 2.9 min | shard 11 |
| `post-wizard-category.spec.ts` | 54 | 2.8 min | webkit, shard 6 |
| `sage-bands.spec.ts` | 76 | 2.6 min | shard 14 |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 16 |
| `sage-ad-page.spec.ts` | 34 | 2.3 min | webkit, shard 14 |
| `admin-guides.spec.ts` | 14 | 2.2 min | shard 15 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 5 |
| `legal-certify.spec.ts` | 48 | 2.2 min | shard 12 |
| `admin-audit.spec.ts` | 18 | 2.2 min | shard 7 |
| `failure-crawl-member-account.spec.ts` | 16 | 2.2 min | shard 1 |
| `failure-crawl-member-public.spec.ts` | 14 | 2.1 min | shard 3 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 11 |
| `admin-shell.spec.ts` | 12 | 1.8 min | shard 13 |
| `sage-tiers.spec.ts` | 52 | 1.6 min | webkit, shard 3 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 6 |
| `admin-attributes-import.spec.ts` | 40 | 1.5 min | shard 8 |
| `press.spec.ts` | 22 | 1.4 min | shard 10 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 5 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 4 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 7 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.0 min | shard 4 |
| `my-listings-page.spec.ts` | 24 | 1.0 min | webkit, shard 3 |
| `legal-doors.spec.ts` | 34 | 1.0 min | smoke, shard 10 |
| `phone-frame.spec.ts` | 18 | 1.0 min | shard 8 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 5 |
| `user-guides.spec.ts` | 18 | 0.9 min | shard 14 |
| `staff-gate.spec.ts` | 6 | 0.8 min | shard 7 |
| `house-style.spec.ts` | 18 | 0.8 min | shard 6 |
| `screening-readings.spec.ts` | 42 | 0.8 min | shard 7, repeat |
| `my-listings-levels.spec.ts` | 28 | 0.7 min | shard 11 |
| `supabase-door.spec.ts` | 12 | 0.7 min | shard 10 |
| `sage-shell.spec.ts` | 80 | 0.7 min | shard 6 |
| `posting-routes-catalog.spec.ts` | 18 | 0.7 min | shard 13 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 8 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 14 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 14 |
| `legal-accept.spec.ts` | 12 | 0.6 min | shard 4 |
| `permissions-move.spec.ts` | 6 | 0.5 min | shard 16 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 15 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 15 |
| `my-listings-doors.spec.ts` | 28 | 0.5 min | shard 5 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 8 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 2 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 11 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 1 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 12 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 3 |
| `sage-cards.spec.ts` | 12 | 0.4 min | webkit |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 1 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 13 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 15 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 14 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 16 |
| `posting-routes-dials.spec.ts` | 14 | 0.3 min | shard 12 |
| `breadcrumbs.spec.ts` | 6 | 0.3 min | shard 2 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 12 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 6 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 14 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 1 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 4 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 4 |
| `security-headers.spec.ts` | 6 | 0.2 min | shard 16 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 7 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 11 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 5 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 10 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 10 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 13 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 8 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 5 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 12 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 3 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 13 |
| `posting-routes-identity.spec.ts` | 4 | 0.1 min | shard 6 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 7 |
| `admin-translations-console.spec.ts` | 2 | 0.1 min | smoke |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 3 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 16 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 15 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 1 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 2 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 8 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 11 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 12 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 11 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 16 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 2 |
| `feed-bench-path.spec.ts` | 2 | 0.0 min | shard 8 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 5 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 6 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 7 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 1 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 283.9 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 128.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 116.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 105.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 88.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 79.3 s |
| `screening-pipeline.spec.ts` › SCD-15 a reviewer who is not a decider cannot overturn a refusal or decide a severe hold, a hold placed by hand stops no posting, and a switch is not sealed by the dials' holder; each refusal writes nothing | mobile-360 | 78.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 75.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 73.5 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 72.2 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 71.6 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 71.0 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 67.1 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 63.8 s |
| `screening-judge.spec.ts` › SST-5 the screen route answers at once and the ad's job is then claimed by the start, never by the minute job | desktop-1280 | 60.9 s |

## Post-test errors: smoke

smoke: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 1, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 6 user(s) owned by process 47846343647-localproof
```

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 47846343647-local-email
```

## Post-test errors: webkit

webkit: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 2, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 4 user(s) owned by process 47846343647-local-webkit
```

## Post-test errors: shard 1

shard 1: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 9 (pool 4, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 47846343647-local-1
```

## Post-test errors: shard 2

shard 2: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 62 (pool 4, fresh 58)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 63 user(s) owned by process 47846343647-local-2
```

## Post-test errors: shard 3

shard 3: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 12 (pool 4, fresh 8)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 11 user(s) owned by process 47846343647-local-3
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 12 (pool 3, fresh 9)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 11 user(s) owned by process 47846343647-local-4
```

## Post-test errors: shard 5

shard 5: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 9 (pool 4, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 47846343647-local-5
```

## Post-test errors: shard 6

shard 6: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 3, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 47846343647-local-6
```

## Post-test errors: shard 7

shard 7: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 34 (pool 4, fresh 30)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 31 user(s) owned by process 47846343647-local-7
```

## Post-test errors: shard 8

shard 8: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 15 (pool 4, fresh 11)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 25 user(s) owned by process 47846343647-local-8
```

## Post-test errors: shard 10

shard 10: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 47846343647-local-10
```

## Post-test errors: shard 11

shard 11: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 4, fresh 3)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 47846343647-local-11
```

## Post-test errors: shard 12

shard 12: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 26 (pool 4, fresh 22)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 23 user(s) owned by process 47846343647-local-12
```

## Post-test errors: shard 13

shard 13: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 47846343647-local-13
```

## Post-test errors: shard 14

shard 14: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 10 (pool 4, fresh 6)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 47846343647-local-14
```

## Post-test errors: shard 15

shard 15: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 36 (pool 4, fresh 32)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 49 user(s) owned by process 47846343647-local-15
```

## Post-test errors: shard 16

shard 16: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 15 user(s) owned by process 47846343647-local-16
```

## Post-test errors: repeat

repeat: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 159 (pool 2, fresh 157)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 162 user(s) owned by process 47846343647-local-repeat
[e2e:teardown] accounts signed in this run: 10 (pool 1, fresh 9)
[e2e:teardown] deleted 10 user(s) owned by process 47846343647-local-repeat
```

## Server errors: shard 9

No `[ssr-error]` lines in the `shard 9` log (or no log was uploaded).

## Client errors: shard 9

No `[client-error]` lines in the `shard 9` log (or no log was uploaded).

## Server errors: shard 15

No `[ssr-error]` lines in the `shard 15` log (or no log was uploaded).

## Client errors: shard 15

No `[client-error]` lines in the `shard 15` log (or no log was uploaded).

## Server errors: repeat

No `[ssr-error]` lines in the `repeat` log (or no log was uploaded).

## Client errors: repeat

No `[client-error]` lines in the `repeat` log (or no log was uploaded).

## shard 9: no results file

shard 9: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `backend` (outcome failure) — ::add-mask::[masked]

```text
start failed in 20261207111000_db77f458-7152-487b-b816-8113c47695c1 stmt 3; cron jobs: 0 (scheduler present); appliers: 1; autovacuum: 0; other sessions: 0
Step backend: outcome failure
  ::add-mask::[masked]
  ::add-mask::[masked]
```

```text
(no log tail was uploaded for this source)
```
