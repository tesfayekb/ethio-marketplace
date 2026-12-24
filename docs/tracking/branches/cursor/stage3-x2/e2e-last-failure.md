# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51605678420
- Commit: `d216116c69c83431728fcee5daaffa1274cc6b9d`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-e6de0b3e2030… (0 read)
- Repeat: 86 of 1781 tests repeated — specs directly changed 10/19, importers of a changed helper 2/138; budget 1106 s
- Measured lane spread (DEC-375 b): mean 606 s, largest 732 s (lane 12, +21 %); within the 25 % limit
- Written (UTC): 2026-12-24T14:58:26.710Z
- Passed: 3444 · Skipped: 437 · Failed: 36
- Gating failures: 36 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 0
- Post-test errors (DEC-059, non-gating): email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat
- Sources without results: smoke
- Errors outside any test (INC-589): none

## Gating failures

### messages-seller-tools.spec.ts › MESSAGES — the seller's tools and the public questions (stage 3, x1) › MQS-1 a question is unseen until it passes and the seller's public answer passes too, then the pair is read by anyone

- Source: `shard 5`
- Project: `mobile-360`

```text
Error: [e2e:door] the question: the call failed: listingNotAvailable
--- further error 1 ---
Error: [e2e:door] the question: the call failed: listingNotAvailable

   at helpers/door-answer.ts:68

  66 | function answerOf(result: DoorResult, what: string): Row {
  67 |   if (result.error !== null && result.error !== undefined)
> 68 |     throw new Error(`[e2e:door] ${what}: the call failed: ${errorWords(result.error)}`);
     |           ^
  69 |   if (!isRow(result.data))
  70 |     throw new Error(`[e2e:door] ${what}: no answer object: ${JSON.stringify(result.data)}`);
  71 |   return result.data;
    at answerOf (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/door-answer.ts:68:11)
    at doorAnswer (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/door-answer.ts:76:18)
    at askQuestion (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-seller-tools.spec.ts:415:20)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-seller-tools.spec.ts:475:22
```

Context: context file not found for `messages-seller-tools-MESSAGES-the-seller-s-tools-and-the-public-questions-stage-3-x1-MQS-1-a-question-is-unseen-until-it-passes-and-the-seller-s-public-answer-passes-too-then-the-pair-is-read-by-anyone-mobile-360` — Playwright's name `messages-seller-tools-MESS-2c616--the-pair-is-read-by-anyone-mobile-360`; this run carried 12 context file(s); of the same spec: none

### messages-seller-tools.spec.ts › MESSAGES — the seller's tools and the public questions (stage 3, x1) › MQS-2 a question answered privately is a message to the asker and is never public

- Source: `shard 5`
- Project: `mobile-360`

```text
Error: [e2e:door] the question: the call failed: listingNotAvailable
--- further error 1 ---
Error: [e2e:door] the question: the call failed: listingNotAvailable

   at helpers/door-answer.ts:68

  66 | function answerOf(result: DoorResult, what: string): Row {
  67 |   if (result.error !== null && result.error !== undefined)
> 68 |     throw new Error(`[e2e:door] ${what}: the call failed: ${errorWords(result.error)}`);
     |           ^
  69 |   if (!isRow(result.data))
  70 |     throw new Error(`[e2e:door] ${what}: no answer object: ${JSON.stringify(result.data)}`);
  71 |   return result.data;
    at answerOf (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/door-answer.ts:68:11)
    at doorAnswer (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/door-answer.ts:76:18)
    at askQuestion (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-seller-tools.spec.ts:415:20)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-seller-tools.spec.ts:540:22
```

Context: context file not found for `messages-seller-tools-MESSAGES-the-seller-s-tools-and-the-public-questions-stage-3-x1-MQS-2-a-question-answered-privately-is-a-message-to-the-asker-and-is-never-public-mobile-360` — Playwright's name `messages-seller-tools-MESS-c362a-e-asker-and-is-never-public-mobile-360`; this run carried 12 context file(s); of the same spec: none

### messages-seller-tools.spec.ts › MESSAGES — the seller's tools and the public questions (stage 3, x1) › MQS-3 the public read pages two questions with one time without a gap or a repeat

- Source: `shard 5`
- Project: `mobile-360`

```text
Error: [e2e:msg] the public read: not an object: null
--- further error 1 ---
Error: [e2e:msg] the public read: not an object: null

   at helpers/messages-scene.ts:65

  63 | export function msgObject(value: unknown, what: string): MsgRow {
  64 |   if (!isObject(value))
> 65 |     throw new Error(`[e2e:msg] ${what}: not an object: ${JSON.stringify(value)}`);
     |           ^
  66 |   return value;
  67 | }
  68 |
    at msgObject (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/messages-scene.ts:65:11)
    at msgPayload (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/messages-scene.ts:86:10)
    at publicRead (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-seller-tools.spec.ts:450:20)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-seller-tools.spec.ts:632:20
```

Context: context file not found for `messages-seller-tools-MESSAGES-the-seller-s-tools-and-the-public-questions-stage-3-x1-MQS-3-the-public-read-pages-two-questions-with-one-time-without-a-gap-or-a-repeat-mobile-360` — Playwright's name `messages-seller-tools-MESS-909e1-e-without-a-gap-or-a-repeat-mobile-360`; this run carried 12 context file(s); of the same spec: none

### messages-seller-tools.spec.ts › MESSAGES — the seller's tools and the public questions (stage 3, x1) › QTA-1 the seller reads a waiting question and another seller does not

- Source: `shard 5`
- Project: `mobile-360`

```text
Error: [e2e:door] the question: the call failed: listingNotAvailable
--- further error 1 ---
Error: [e2e:door] the question: the call failed: listingNotAvailable

   at helpers/door-answer.ts:68

  66 | function answerOf(result: DoorResult, what: string): Row {
  67 |   if (result.error !== null && result.error !== undefined)
> 68 |     throw new Error(`[e2e:door] ${what}: the call failed: ${errorWords(result.error)}`);
     |           ^
  69 |   if (!isRow(result.data))
  70 |     throw new Error(`[e2e:door] ${what}: no answer object: ${JSON.stringify(result.data)}`);
  71 |   return result.data;
    at answerOf (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/door-answer.ts:68:11)
    at doorAnswer (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/door-answer.ts:76:18)
    at askQuestion (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-seller-tools.spec.ts:415:20)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-seller-tools.spec.ts:789:22
```

Context: context file not found for `messages-seller-tools-MESSAGES-the-seller-s-tools-and-the-public-questions-stage-3-x1-QTA-1-the-seller-reads-a-waiting-question-and-another-seller-does-not-mobile-360` — Playwright's name `messages-seller-tools-MESS-49936-and-another-seller-does-not-mobile-360`; this run carried 12 context file(s); of the same spec: none

### messages-seller-tools.spec.ts › MESSAGES — the seller's tools and the public questions (stage 3, x1) › MQS-1 a question is unseen until it passes and the seller's public answer passes too, then the pair is read by anyone

- Source: `shard 5`
- Project: `desktop-1280`

```text
Error: [e2e:door] the question: the call failed: listingNotAvailable
--- further error 1 ---
Error: [e2e:door] the question: the call failed: listingNotAvailable

   at helpers/door-answer.ts:68

  66 | function answerOf(result: DoorResult, what: string): Row {
  67 |   if (result.error !== null && result.error !== undefined)
> 68 |     throw new Error(`[e2e:door] ${what}: the call failed: ${errorWords(result.error)}`);
     |           ^
  69 |   if (!isRow(result.data))
  70 |     throw new Error(`[e2e:door] ${what}: no answer object: ${JSON.stringify(result.data)}`);
  71 |   return result.data;
    at answerOf (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/door-answer.ts:68:11)
    at doorAnswer (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/door-answer.ts:76:18)
    at askQuestion (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-seller-tools.spec.ts:415:20)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-seller-tools.spec.ts:475:22
```

Context: context file not found for `messages-seller-tools-MESSAGES-the-seller-s-tools-and-the-public-questions-stage-3-x1-MQS-1-a-question-is-unseen-until-it-passes-and-the-seller-s-public-answer-passes-too-then-the-pair-is-read-by-anyone-desktop-1280` — Playwright's name `messages-seller-tools-MESS-2c616--the-pair-is-read-by-anyone-desktop-1280`; this run carried 12 context file(s); of the same spec: none

### messages-seller-tools.spec.ts › MESSAGES — the seller's tools and the public questions (stage 3, x1) › MQS-2 a question answered privately is a message to the asker and is never public

- Source: `shard 5`
- Project: `desktop-1280`

```text
Error: [e2e:door] the question: the call failed: listingNotAvailable
--- further error 1 ---
Error: [e2e:door] the question: the call failed: listingNotAvailable

   at helpers/door-answer.ts:68

  66 | function answerOf(result: DoorResult, what: string): Row {
  67 |   if (result.error !== null && result.error !== undefined)
> 68 |     throw new Error(`[e2e:door] ${what}: the call failed: ${errorWords(result.error)}`);
     |           ^
  69 |   if (!isRow(result.data))
  70 |     throw new Error(`[e2e:door] ${what}: no answer object: ${JSON.stringify(result.data)}`);
  71 |   return result.data;
    at answerOf (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/door-answer.ts:68:11)
    at doorAnswer (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/door-answer.ts:76:18)
    at askQuestion (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-seller-tools.spec.ts:415:20)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-seller-tools.spec.ts:540:22
```

Context: context file not found for `messages-seller-tools-MESSAGES-the-seller-s-tools-and-the-public-questions-stage-3-x1-MQS-2-a-question-answered-privately-is-a-message-to-the-asker-and-is-never-public-desktop-1280` — Playwright's name `messages-seller-tools-MESS-c362a-e-asker-and-is-never-public-desktop-1280`; this run carried 12 context file(s); of the same spec: none

### messages-seller-tools.spec.ts › MESSAGES — the seller's tools and the public questions (stage 3, x1) › MQS-3 the public read pages two questions with one time without a gap or a repeat

- Source: `shard 5`
- Project: `desktop-1280`

```text
Error: [e2e:msg] the public read: not an object: null
--- further error 1 ---
Error: [e2e:msg] the public read: not an object: null

   at helpers/messages-scene.ts:65

  63 | export function msgObject(value: unknown, what: string): MsgRow {
  64 |   if (!isObject(value))
> 65 |     throw new Error(`[e2e:msg] ${what}: not an object: ${JSON.stringify(value)}`);
     |           ^
  66 |   return value;
  67 | }
  68 |
    at msgObject (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/messages-scene.ts:65:11)
    at msgPayload (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/messages-scene.ts:86:10)
    at publicRead (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-seller-tools.spec.ts:450:20)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-seller-tools.spec.ts:632:20
```

Context: context file not found for `messages-seller-tools-MESSAGES-the-seller-s-tools-and-the-public-questions-stage-3-x1-MQS-3-the-public-read-pages-two-questions-with-one-time-without-a-gap-or-a-repeat-desktop-1280` — Playwright's name `messages-seller-tools-MESS-909e1-e-without-a-gap-or-a-repeat-desktop-1280`; this run carried 12 context file(s); of the same spec: none

### messages-seller-tools.spec.ts › MESSAGES — the seller's tools and the public questions (stage 3, x1) › QTA-1 the seller reads a waiting question and another seller does not

- Source: `shard 5`
- Project: `desktop-1280`

```text
Error: [e2e:door] the question: the call failed: listingNotAvailable
--- further error 1 ---
Error: [e2e:door] the question: the call failed: listingNotAvailable

   at helpers/door-answer.ts:68

  66 | function answerOf(result: DoorResult, what: string): Row {
  67 |   if (result.error !== null && result.error !== undefined)
> 68 |     throw new Error(`[e2e:door] ${what}: the call failed: ${errorWords(result.error)}`);
     |           ^
  69 |   if (!isRow(result.data))
  70 |     throw new Error(`[e2e:door] ${what}: no answer object: ${JSON.stringify(result.data)}`);
  71 |   return result.data;
    at answerOf (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/door-answer.ts:68:11)
    at doorAnswer (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/door-answer.ts:76:18)
    at askQuestion (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-seller-tools.spec.ts:415:20)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-seller-tools.spec.ts:789:22
```

Context: context file not found for `messages-seller-tools-MESSAGES-the-seller-s-tools-and-the-public-questions-stage-3-x1-QTA-1-the-seller-reads-a-waiting-question-and-another-seller-does-not-desktop-1280` — Playwright's name `messages-seller-tools-MESS-49936-and-another-seller-does-not-desktop-1280`; this run carried 12 context file(s); of the same spec: none

### ad-translation-jobs.spec.ts › AD TRANSLATION JOBS — the queue and its two doors (stage 2, b8) › the doors are closed, and the exceptions door's rows › ATJ-7 the exceptions door answers every key of a held row and of an appeal row, the appeal row's `title` the ad's own

- Source: `shard 6`
- Project: `mobile-360`

```text
Error: ATJ-7: the appeal row's keys

expect(received).toEqual(expected) // deep equality

- Expected  - 0
+ Received  + 5

  Array [
    "appeal_id",
    "asked_at",
    "codes",
+   "conversation",
    "country",
+   "due_at",
+   "kind",
    "level",
    "listing_id",
    "sentence",
+   "seq",
+   "text",
    "title",
  ]
--- further error 1 ---
Error: ATJ-7: the appeal row's keys

expect(received).toEqual(expected) // deep equality

- Expected  - 0
+ Received  + 5

  Array [
    "appeal_id",
    "asked_at",
    "codes",
+   "conversation",
    "country",
+   "due_at",
+   "kind",
    "level",
    "listing_id",
    "sentence",
+   "seq",
+   "text",
```

Context: context file not found for `ad-translation-jobs-AD-TRANSLATION-JOBS-the-queue-and-its-two-doors-stage-2-b8-the-doors-are-closed-and-the-exceptions-door-s-rows-ATJ-7-the-exceptions-door-answers-every-key-of-a-held-row-and-of-an-appeal-row-the-appeal-row-s-title-the-ad-s-own-mobile-360` — Playwright's name `ad-translation-jobs-AD-TRA-0e4a1-al-row-s-title-the-ad-s-own-mobile-360`; this run carried 12 context file(s); of the same spec: none

### ad-translation-jobs.spec.ts › AD TRANSLATION JOBS — the queue and its two doors (stage 2, b8) › the doors are closed, and the exceptions door's rows › ATJ-7 the exceptions door answers every key of a held row and of an appeal row, the appeal row's `title` the ad's own

- Source: `shard 6`
- Project: `desktop-1280`

```text
Error: ATJ-7: the appeal row's keys

expect(received).toEqual(expected) // deep equality

- Expected  - 0
+ Received  + 5

  Array [
    "appeal_id",
    "asked_at",
    "codes",
+   "conversation",
    "country",
+   "due_at",
+   "kind",
    "level",
    "listing_id",
    "sentence",
+   "seq",
+   "text",
    "title",
  ]
--- further error 1 ---
Error: ATJ-7: the appeal row's keys

expect(received).toEqual(expected) // deep equality

- Expected  - 0
+ Received  + 5

  Array [
    "appeal_id",
    "asked_at",
    "codes",
+   "conversation",
    "country",
+   "due_at",
+   "kind",
    "level",
    "listing_id",
    "sentence",
+   "seq",
+   "text",
```

Context: context file not found for `ad-translation-jobs-AD-TRANSLATION-JOBS-the-queue-and-its-two-doors-stage-2-b8-the-doors-are-closed-and-the-exceptions-door-s-rows-ATJ-7-the-exceptions-door-answers-every-key-of-a-held-row-and-of-an-appeal-row-the-appeal-row-s-title-the-ad-s-own-desktop-1280` — Playwright's name `ad-translation-jobs-AD-TRA-0e4a1-al-row-s-title-the-ad-s-own-desktop-1280`; this run carried 12 context file(s); of the same spec: none

### screening-pipeline.spec.ts › SCREENING PIPELINE — the base (stage 2, part 1) › SCD-9 the ask for a person: refused until the second AI has upheld, then one level-2 row; a person's upheld and overturned each close it once

- Source: `shard 6`
- Project: `mobile-360`

```text
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 0
+ Received  + 5

  Array [
    Array [
      "appeal_id",
      "asked_at",
      "codes",
+     "conversation",
      "country",
+     "due_at",
+     "kind",
      "level",
      "listing_id",
      "sentence",
+     "seq",
+     "text",
      "title",
    ],
  ]
--- further error 1 ---
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 0
+ Received  + 5

  Array [
    Array [
      "appeal_id",
      "asked_at",
      "codes",
+     "conversation",
      "country",
+     "due_at",
+     "kind",
      "level",
      "listing_id",
      "sentence",
+     "seq",
+     "text",
      "title",
```

Context: context file not found for `screening-pipeline-SCREENING-PIPELINE-the-base-stage-2-part-1-SCD-9-the-ask-for-a-person-refused-until-the-second-AI-has-upheld-then-one-level-2-row-a-person-s-upheld-and-overturned-each-close-it-once-mobile-360` — Playwright's name `screening-pipeline-SCREENI-08e3d-erturned-each-close-it-once-mobile-360`; this run carried 12 context file(s); of the same spec: none

### screening-pipeline.spec.ts › SCREENING PIPELINE — the base (stage 2, part 1) › SCD-9 the ask for a person: refused until the second AI has upheld, then one level-2 row; a person's upheld and overturned each close it once

- Source: `shard 6`
- Project: `desktop-1280`

```text
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 0
+ Received  + 5

  Array [
    Array [
      "appeal_id",
      "asked_at",
      "codes",
+     "conversation",
      "country",
+     "due_at",
+     "kind",
      "level",
      "listing_id",
      "sentence",
+     "seq",
+     "text",
      "title",
    ],
  ]
--- further error 1 ---
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 0
+ Received  + 5

  Array [
    Array [
      "appeal_id",
      "asked_at",
      "codes",
+     "conversation",
      "country",
+     "due_at",
+     "kind",
      "level",
      "listing_id",
      "sentence",
+     "seq",
+     "text",
      "title",
```

Context: context file not found for `screening-pipeline-SCREENING-PIPELINE-the-base-stage-2-part-1-SCD-9-the-ask-for-a-person-refused-until-the-second-AI-has-upheld-then-one-level-2-row-a-person-s-upheld-and-overturned-each-close-it-once-desktop-1280` — Playwright's name `screening-pipeline-SCREENI-08e3d-erturned-each-close-it-once-desktop-1280`; this run carried 12 context file(s); of the same spec: none

### admin-screening.spec.ts › ADMIN SCREENING › SC-17 a reviewer without a second factor reads the facts and reveals a shown number, logged once (D129)

- Source: `shard 9`
- Project: `mobile-360`

```text
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 0
+ Received  + 1

  Object {
    "channel": "phone",
    "ok": true,
+   "preferred": "messages",
    "value": "+251911000101",
  }
--- further error 1 ---
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 0
+ Received  + 1

  Object {
    "channel": "phone",
    "ok": true,
+   "preferred": "messages",
    "value": "+251911000101",
  }

  449 |     });
  450 |     expect(revealed.error, "SC-17: the reveal asked for a second factor (D129)").toBeNull();
> 451 |     expect(revealed.data).toEqual({ ok: true, channel: "phone", value: "+251911000101" });
      |                           ^
  452 |     expect(await revealRows(ad.id)).toEqual([
  453 |       { actor_id: reviewer.id, action: "listing.contact_revealed", meta: { channel: "phone" } },
  454 |     ]);
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-screening.spec.ts:451:27
```

Context:

```text
            - heading "All listings" [level=1] [ref=e190]:
      - main [ref=e187]:
        - generic [ref=e188]:
          - generic [ref=e189]:
              - generic [ref=e192]: All listings
            - button "Guide" [ref=e193] [cursor=pointer]:
              - img
              - text: Guide
          - generic [ref=e196]:
            - button "Filters" [ref=e197] [cursor=pointer]:
              - img
              - generic [ref=e198]: Filters
            - 'button "Sort: Recommended" [ref=e199] [cursor=pointer]':
              - img
              - generic [ref=e200]: "Sort: Recommended"
          - list [ref=e203]:
            - listitem [ref=e204]:
              - generic [ref=e206]:
                - img [ref=e208]
                - paragraph [ref=e210]: Be the first to advertise.
```

### admin-screening.spec.ts › ADMIN SCREENING › SC-9 Show number: a reviewer with a fresh second factor gets the number, and one audit row names the channel and never the number

- Source: `shard 9`
- Project: `mobile-360`

```text
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 0
+ Received  + 1

  Object {
    "channel": "whatsapp",
    "ok": true,
+   "preferred": "messages",
    "value": "+251911000303",
  }
--- further error 1 ---
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 0
+ Received  + 1

  Object {
    "channel": "whatsapp",
    "ok": true,
+   "preferred": "messages",
    "value": "+251911000303",
  }

  465 |     });
  466 |     expect(shown.error).toBeNull();
> 467 |     expect(shown.data).toEqual({ ok: true, channel: "whatsapp", value: "+251911000303" });
      |                        ^
  468 |     const rows = await revealRows(ad.id);
  469 |     expect(rows).toHaveLength(1);
  470 |     expect(rows[0]).toEqual({
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-screening.spec.ts:467:24
```

Context:

```text
            - heading "All listings" [level=1] [ref=e190]:
      - main [ref=e187]:
        - generic [ref=e188]:
          - generic [ref=e189]:
              - generic [ref=e192]: All listings
            - button "Guide" [ref=e193] [cursor=pointer]:
              - img
              - text: Guide
          - generic [ref=e196]:
            - button "Filters" [ref=e197] [cursor=pointer]:
              - img
              - generic [ref=e198]: Filters
            - 'button "Sort: Recommended" [ref=e199] [cursor=pointer]':
              - img
              - generic [ref=e200]: "Sort: Recommended"
          - list [ref=e203]:
            - listitem [ref=e204]:
              - generic [ref=e206]:
                - img [ref=e208]
                - paragraph [ref=e210]: Be the first to advertise.
```

### admin-screening.spec.ts › ADMIN SCREENING › SC-17 a reviewer without a second factor reads the facts and reveals a shown number, logged once (D129)

- Source: `shard 9`
- Project: `desktop-1280`

```text
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 0
+ Received  + 1

  Object {
    "channel": "phone",
    "ok": true,
+   "preferred": "messages",
    "value": "+251911000101",
  }
--- further error 1 ---
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 0
+ Received  + 1

  Object {
    "channel": "phone",
    "ok": true,
+   "preferred": "messages",
    "value": "+251911000101",
  }

  449 |     });
  450 |     expect(revealed.error, "SC-17: the reveal asked for a second factor (D129)").toBeNull();
> 451 |     expect(revealed.data).toEqual({ ok: true, channel: "phone", value: "+251911000101" });
      |                           ^
  452 |     expect(await revealRows(ad.id)).toEqual([
  453 |       { actor_id: reviewer.id, action: "listing.contact_revealed", meta: { channel: "phone" } },
  454 |     ]);
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-screening.spec.ts:451:27
```

Context:

```text
            - heading "All listings" [level=1] [ref=e271]:
      - main [ref=e268]:
        - generic [ref=e269]:
          - generic [ref=e270]:
              - generic [ref=e273]: All listings
            - button "Guide" [ref=e274] [cursor=pointer]:
              - img
              - text: Guide
          - generic [ref=e277]:
            - button "Filters" [ref=e278] [cursor=pointer]:
              - img
              - generic [ref=e279]: Filters
            - 'button "Sort: Recommended" [ref=e280] [cursor=pointer]':
              - img
              - generic [ref=e281]: "Sort: Recommended"
          - list [ref=e284]:
            - listitem [ref=e285]:
              - generic [ref=e287]:
                - img [ref=e289]
                - paragraph [ref=e291]: Be the first to advertise.
```

### admin-screening.spec.ts › ADMIN SCREENING › SC-9 Show number: a reviewer with a fresh second factor gets the number, and one audit row names the channel and never the number

- Source: `shard 9`
- Project: `desktop-1280`

```text
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 0
+ Received  + 1

  Object {
    "channel": "whatsapp",
    "ok": true,
+   "preferred": "messages",
    "value": "+251911000303",
  }
--- further error 1 ---
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 0
+ Received  + 1

  Object {
    "channel": "whatsapp",
    "ok": true,
+   "preferred": "messages",
    "value": "+251911000303",
  }

  465 |     });
  466 |     expect(shown.error).toBeNull();
> 467 |     expect(shown.data).toEqual({ ok: true, channel: "whatsapp", value: "+251911000303" });
      |                        ^
  468 |     const rows = await revealRows(ad.id);
  469 |     expect(rows).toHaveLength(1);
  470 |     expect(rows[0]).toEqual({
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-screening.spec.ts:467:24
```

Context:

```text
            - heading "All listings" [level=1] [ref=e276]:
      - main [ref=e273]:
        - generic [ref=e274]:
          - generic [ref=e275]:
              - generic [ref=e278]: All listings
            - button "Guide" [ref=e279] [cursor=pointer]:
              - img
              - text: Guide
          - generic [ref=e282]:
            - button "Filters" [ref=e283] [cursor=pointer]:
              - img
              - generic [ref=e284]: Filters
            - 'button "Sort: Recommended" [ref=e285] [cursor=pointer]':
              - img
              - generic [ref=e286]: "Sort: Recommended"
          - list [ref=e289]:
            - listitem [ref=e290]:
              - generic [ref=e292]:
                - img [ref=e294]
                - paragraph [ref=e296]: Be the first to advertise.
```

### messages-safety.spec.ts › MESSAGES — the ladder, the block, the end and the report (stage 3, x1) › RPM-1 a minor report opens a staff case, and neither person's standing or conversation changes

- Source: `shard 11`
- Project: `mobile-360`

```text
Error: RPM-1: a case open for staff at once, with no note

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 1

@@ -3,8 +3,8 @@
      "kind": "report",
      "message_id": "[account id]",
      "note": null,
      "person_id": "[account id]",
      "reason": "minor",
-     "state": "open",
+     "state": "review",
    },
  ]
--- further error 1 ---
Error: RPM-1: a case open for staff at once, with no note

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 1

@@ -3,8 +3,8 @@
      "kind": "report",
      "message_id": "[account id]",
      "note": null,
      "person_id": "[account id]",
      "reason": "minor",
-     "state": "open",
+     "state": "review",
    },
  ]

  564 |       await casesBy(scene.buyer, "RPM-1"),
  565 |       "RPM-1: a case open for staff at once, with no note",
```

Context: context file not found for `messages-safety-MESSAGES-the-ladder-the-block-the-end-and-the-report-stage-3-x1-RPM-1-a-minor-report-opens-a-staff-case-and-neither-person-s-standing-or-conversation-changes-mobile-360` — Playwright's name `messages-safety-MESSAGES-—-ff53b-ing-or-conversation-changes-mobile-360`; this run carried 12 context file(s); of the same spec: none

### messages-safety.spec.ts › MESSAGES — the ladder, the block, the end and the report (stage 3, x1) › RPM-1 a minor report opens a staff case, and neither person's standing or conversation changes

- Source: `shard 11`
- Project: `desktop-1280`

```text
Error: RPM-1: a case open for staff at once, with no note

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 1

@@ -3,8 +3,8 @@
      "kind": "report",
      "message_id": "[account id]",
      "note": null,
      "person_id": "[account id]",
      "reason": "minor",
-     "state": "open",
+     "state": "review",
    },
  ]
--- further error 1 ---
Error: RPM-1: a case open for staff at once, with no note

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 1

@@ -3,8 +3,8 @@
      "kind": "report",
      "message_id": "[account id]",
      "note": null,
      "person_id": "[account id]",
      "reason": "minor",
-     "state": "open",
+     "state": "review",
    },
  ]

  564 |       await casesBy(scene.buyer, "RPM-1"),
  565 |       "RPM-1: a case open for staff at once, with no note",
```

Context: context file not found for `messages-safety-MESSAGES-the-ladder-the-block-the-end-and-the-report-stage-3-x1-RPM-1-a-minor-report-opens-a-staff-case-and-neither-person-s-standing-or-conversation-changes-desktop-1280` — Playwright's name `messages-safety-MESSAGES-—-ff53b-ing-or-conversation-changes-desktop-1280`; this run carried 12 context file(s); of the same spec: none

### admin-services.spec.ts › AI AND SAFETY — the Stage 2 screens at their real doors › ASF-3 Dials draws every real-door row read only, unsealed values as Not set and no private number to a viewer

- Source: `shard 12`
- Project: `mobile-360`

```text
Error: expect(locator).toHaveText(expected) failed

Locator:  getByTestId('safety-dials-pagination-range')
Expected: "1–105 of 105"
Received: "1–100 of 105"
Timeout:  10000ms

Call log:
  - Expect "toHaveText" with timeout 10000ms
  - waiting for getByTestId('safety-dials-pagination-range')
    14 × locator resolved to <span data-testid="safety-dials-pagination-range" class="text-sm tabular-nums text-muted-foreground">1–100 of 105</span>
       - unexpected value "1–100 of 105"

--- further error 1 ---
Error: expect(locator).toHaveText(expected) failed

Locator:  getByTestId('safety-dials-pagination-range')
Expected: "1–105 of 105"
Received: "1–100 of 105"
Timeout:  10000ms

Call log:
  - Expect "toHaveText" with timeout 10000ms
  - waiting for getByTestId('safety-dials-pagination-range')
    14 × locator resolved to <span data-testid="safety-dials-pagination-range" class="text-sm tabular-nums text-muted-foreground">1–100 of 105</span>
       - unexpected value "1–100 of 105"


  1362 |     const markets = overview.switches.markets.map((market) => market.country);
  1363 |     const expected = expectedDialRows(dials, markets);
> 1364 |     await expect(page.getByTestId("safety-dials-pagination-range")).toHaveText(
       |                                                                     ^
  1365 |       `${expected.length === 0 ? 0 : 1}–${expected.length} ${en["prim.table.of"]} ${expected.length}`,
  1366 |     );
```

Context:

```text
          - heading "Dials" [level=1] [ref=e145]
      - main [ref=e141]:
        - generic [ref=e143]:
          - paragraph [ref=e146]: Set the limits screening uses, for the whole site or one market.
          - navigation "AI and safety pages" [ref=e147]:
            - list [ref=e148]:
              - listitem [ref=e149]:
                - link "Overview" [ref=e150] [cursor=pointer]:
                  - /url: /admin/safety
              - listitem [ref=e151]:
                - link "Exceptions" [ref=e152] [cursor=pointer]:
                  - /url: /admin/safety/exceptions
              - listitem [ref=e153]:
                - link "Decision log" [ref=e154] [cursor=pointer]:
                  - /url: /admin/safety/log
              - listitem [ref=e155]:
                - link "Readings" [ref=e156] [cursor=pointer]:
                  - /url: /admin/safety/readings
              - listitem [ref=e157]:
                - link "Dials" [ref=e158] [cursor=pointer]:
```

### admin-services.spec.ts › AI AND SAFETY — the Stage 2 screens at their real doors › ASF-3 Dials draws every real-door row read only, unsealed values as Not set and no private number to a viewer

- Source: `shard 12`
- Project: `desktop-1280`

```text
Error: expect(locator).toHaveText(expected) failed

Locator:  getByTestId('safety-dials-pagination-range')
Expected: "1–105 of 105"
Received: "1–100 of 105"
Timeout:  10000ms

Call log:
  - Expect "toHaveText" with timeout 10000ms
  - waiting for getByTestId('safety-dials-pagination-range')
    14 × locator resolved to <span data-testid="safety-dials-pagination-range" class="text-sm tabular-nums text-muted-foreground">1–100 of 105</span>
       - unexpected value "1–100 of 105"

--- further error 1 ---
Error: expect(locator).toHaveText(expected) failed

Locator:  getByTestId('safety-dials-pagination-range')
Expected: "1–105 of 105"
Received: "1–100 of 105"
Timeout:  10000ms

Call log:
  - Expect "toHaveText" with timeout 10000ms
  - waiting for getByTestId('safety-dials-pagination-range')
    14 × locator resolved to <span data-testid="safety-dials-pagination-range" class="text-sm tabular-nums text-muted-foreground">1–100 of 105</span>
       - unexpected value "1–100 of 105"


  1362 |     const markets = overview.switches.markets.map((market) => market.country);
  1363 |     const expected = expectedDialRows(dials, markets);
> 1364 |     await expect(page.getByTestId("safety-dials-pagination-range")).toHaveText(
       |                                                                     ^
  1365 |       `${expected.length === 0 ? 0 : 1}–${expected.length} ${en["prim.table.of"]} ${expected.length}`,
  1366 |     );
```

Context:

```text
          - heading "Dials" [level=1] [ref=e139]
      - main [ref=e135]:
        - generic [ref=e137]:
          - paragraph [ref=e140]: Set the limits screening uses, for the whole site or one market.
          - navigation "AI and safety pages" [ref=e141]:
            - list [ref=e142]:
              - listitem [ref=e143]:
                - link "Overview" [ref=e144] [cursor=pointer]:
                  - /url: /admin/safety
              - listitem [ref=e145]:
                - link "Exceptions" [ref=e146] [cursor=pointer]:
                  - /url: /admin/safety/exceptions
              - listitem [ref=e147]:
                - link "Decision log" [ref=e148] [cursor=pointer]:
                  - /url: /admin/safety/log
              - listitem [ref=e149]:
                - link "Readings" [ref=e150] [cursor=pointer]:
                  - /url: /admin/safety/readings
              - listitem [ref=e151]:
                - link "Dials" [ref=e152] [cursor=pointer]:
```

### messages-seller-tools.spec.ts › MESSAGES — the seller's tools and the public questions (stage 3, x1) › MQS-1 a question is unseen until it passes and the seller's public answer passes too, then the pair is read by anyone

- Source: `repeat`
- Project: `mobile-360`

```text
Error: [e2e:door] the question: the call failed: listingNotAvailable
--- further error 1 ---
Error: [e2e:door] the question: the call failed: listingNotAvailable

   at helpers/door-answer.ts:68

  66 | function answerOf(result: DoorResult, what: string): Row {
  67 |   if (result.error !== null && result.error !== undefined)
> 68 |     throw new Error(`[e2e:door] ${what}: the call failed: ${errorWords(result.error)}`);
     |           ^
  69 |   if (!isRow(result.data))
  70 |     throw new Error(`[e2e:door] ${what}: no answer object: ${JSON.stringify(result.data)}`);
  71 |   return result.data;
    at answerOf (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/door-answer.ts:68:11)
    at doorAnswer (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/door-answer.ts:76:18)
    at askQuestion (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-seller-tools.spec.ts:415:20)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-seller-tools.spec.ts:475:22
```

Context: context file not found for `messages-seller-tools-MESSAGES-the-seller-s-tools-and-the-public-questions-stage-3-x1-MQS-1-a-question-is-unseen-until-it-passes-and-the-seller-s-public-answer-passes-too-then-the-pair-is-read-by-anyone-mobile-360` — Playwright's name `messages-seller-tools-MESS-2c616--the-pair-is-read-by-anyone-mobile-360`; this run carried 12 context file(s); of the same spec: none

### messages-seller-tools.spec.ts › MESSAGES — the seller's tools and the public questions (stage 3, x1) › MQS-2 a question answered privately is a message to the asker and is never public

- Source: `repeat`
- Project: `mobile-360`

```text
Error: [e2e:door] the question: the call failed: listingNotAvailable
--- further error 1 ---
Error: [e2e:door] the question: the call failed: listingNotAvailable

   at helpers/door-answer.ts:68

  66 | function answerOf(result: DoorResult, what: string): Row {
  67 |   if (result.error !== null && result.error !== undefined)
> 68 |     throw new Error(`[e2e:door] ${what}: the call failed: ${errorWords(result.error)}`);
     |           ^
  69 |   if (!isRow(result.data))
  70 |     throw new Error(`[e2e:door] ${what}: no answer object: ${JSON.stringify(result.data)}`);
  71 |   return result.data;
    at answerOf (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/door-answer.ts:68:11)
    at doorAnswer (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/door-answer.ts:76:18)
    at askQuestion (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-seller-tools.spec.ts:415:20)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-seller-tools.spec.ts:540:22
```

Context: context file not found for `messages-seller-tools-MESSAGES-the-seller-s-tools-and-the-public-questions-stage-3-x1-MQS-2-a-question-answered-privately-is-a-message-to-the-asker-and-is-never-public-mobile-360` — Playwright's name `messages-seller-tools-MESS-c362a-e-asker-and-is-never-public-mobile-360`; this run carried 12 context file(s); of the same spec: none

### messages-seller-tools.spec.ts › MESSAGES — the seller's tools and the public questions (stage 3, x1) › MQS-3 the public read pages two questions with one time without a gap or a repeat

- Source: `repeat`
- Project: `mobile-360`

```text
Error: [e2e:msg] the public read: not an object: null
--- further error 1 ---
Error: [e2e:msg] the public read: not an object: null

   at helpers/messages-scene.ts:65

  63 | export function msgObject(value: unknown, what: string): MsgRow {
  64 |   if (!isObject(value))
> 65 |     throw new Error(`[e2e:msg] ${what}: not an object: ${JSON.stringify(value)}`);
     |           ^
  66 |   return value;
  67 | }
  68 |
    at msgObject (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/messages-scene.ts:65:11)
    at msgPayload (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/messages-scene.ts:86:10)
    at publicRead (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-seller-tools.spec.ts:450:20)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-seller-tools.spec.ts:632:20
```

Context: context file not found for `messages-seller-tools-MESSAGES-the-seller-s-tools-and-the-public-questions-stage-3-x1-MQS-3-the-public-read-pages-two-questions-with-one-time-without-a-gap-or-a-repeat-mobile-360` — Playwright's name `messages-seller-tools-MESS-909e1-e-without-a-gap-or-a-repeat-mobile-360`; this run carried 12 context file(s); of the same spec: none

### messages-seller-tools.spec.ts › MESSAGES — the seller's tools and the public questions (stage 3, x1) › QTA-1 the seller reads a waiting question and another seller does not

- Source: `repeat`
- Project: `mobile-360`

```text
Error: [e2e:door] the question: the call failed: listingNotAvailable
--- further error 1 ---
Error: [e2e:door] the question: the call failed: listingNotAvailable

   at helpers/door-answer.ts:68

  66 | function answerOf(result: DoorResult, what: string): Row {
  67 |   if (result.error !== null && result.error !== undefined)
> 68 |     throw new Error(`[e2e:door] ${what}: the call failed: ${errorWords(result.error)}`);
     |           ^
  69 |   if (!isRow(result.data))
  70 |     throw new Error(`[e2e:door] ${what}: no answer object: ${JSON.stringify(result.data)}`);
  71 |   return result.data;
    at answerOf (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/door-answer.ts:68:11)
    at doorAnswer (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/door-answer.ts:76:18)
    at askQuestion (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-seller-tools.spec.ts:415:20)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-seller-tools.spec.ts:789:22
```

Context: context file not found for `messages-seller-tools-MESSAGES-the-seller-s-tools-and-the-public-questions-stage-3-x1-QTA-1-the-seller-reads-a-waiting-question-and-another-seller-does-not-mobile-360` — Playwright's name `messages-seller-tools-MESS-49936-and-another-seller-does-not-mobile-360`; this run carried 12 context file(s); of the same spec: none

### messages-seller-tools.spec.ts › MESSAGES — the seller's tools and the public questions (stage 3, x1) › MQS-1 a question is unseen until it passes and the seller's public answer passes too, then the pair is read by anyone

- Source: `repeat`
- Project: `mobile-360`

```text
Error: [e2e:door] the question: the call failed: listingNotAvailable
--- further error 1 ---
Error: [e2e:door] the question: the call failed: listingNotAvailable

   at helpers/door-answer.ts:68

  66 | function answerOf(result: DoorResult, what: string): Row {
  67 |   if (result.error !== null && result.error !== undefined)
> 68 |     throw new Error(`[e2e:door] ${what}: the call failed: ${errorWords(result.error)}`);
     |           ^
  69 |   if (!isRow(result.data))
  70 |     throw new Error(`[e2e:door] ${what}: no answer object: ${JSON.stringify(result.data)}`);
  71 |   return result.data;
    at answerOf (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/door-answer.ts:68:11)
    at doorAnswer (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/door-answer.ts:76:18)
    at askQuestion (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-seller-tools.spec.ts:415:20)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-seller-tools.spec.ts:475:22
```

Context: context file not found for `messages-seller-tools-MESSAGES-the-seller-s-tools-and-the-public-questions-stage-3-x1-MQS-1-a-question-is-unseen-until-it-passes-and-the-seller-s-public-answer-passes-too-then-the-pair-is-read-by-anyone-mobile-360` — Playwright's name `messages-seller-tools-MESS-2c616--the-pair-is-read-by-anyone-mobile-360`; this run carried 12 context file(s); of the same spec: none

### messages-seller-tools.spec.ts › MESSAGES — the seller's tools and the public questions (stage 3, x1) › MQS-2 a question answered privately is a message to the asker and is never public

- Source: `repeat`
- Project: `mobile-360`

```text
Error: [e2e:door] the question: the call failed: listingNotAvailable
--- further error 1 ---
Error: [e2e:door] the question: the call failed: listingNotAvailable

   at helpers/door-answer.ts:68

  66 | function answerOf(result: DoorResult, what: string): Row {
  67 |   if (result.error !== null && result.error !== undefined)
> 68 |     throw new Error(`[e2e:door] ${what}: the call failed: ${errorWords(result.error)}`);
     |           ^
  69 |   if (!isRow(result.data))
  70 |     throw new Error(`[e2e:door] ${what}: no answer object: ${JSON.stringify(result.data)}`);
  71 |   return result.data;
    at answerOf (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/door-answer.ts:68:11)
    at doorAnswer (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/door-answer.ts:76:18)
    at askQuestion (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-seller-tools.spec.ts:415:20)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-seller-tools.spec.ts:540:22
```

Context: context file not found for `messages-seller-tools-MESSAGES-the-seller-s-tools-and-the-public-questions-stage-3-x1-MQS-2-a-question-answered-privately-is-a-message-to-the-asker-and-is-never-public-mobile-360` — Playwright's name `messages-seller-tools-MESS-c362a-e-asker-and-is-never-public-mobile-360`; this run carried 12 context file(s); of the same spec: none

### messages-seller-tools.spec.ts › MESSAGES — the seller's tools and the public questions (stage 3, x1) › MQS-3 the public read pages two questions with one time without a gap or a repeat

- Source: `repeat`
- Project: `mobile-360`

```text
Error: [e2e:msg] the public read: not an object: null
--- further error 1 ---
Error: [e2e:msg] the public read: not an object: null

   at helpers/messages-scene.ts:65

  63 | export function msgObject(value: unknown, what: string): MsgRow {
  64 |   if (!isObject(value))
> 65 |     throw new Error(`[e2e:msg] ${what}: not an object: ${JSON.stringify(value)}`);
     |           ^
  66 |   return value;
  67 | }
  68 |
    at msgObject (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/messages-scene.ts:65:11)
    at msgPayload (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/messages-scene.ts:86:10)
    at publicRead (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-seller-tools.spec.ts:450:20)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-seller-tools.spec.ts:632:20
```

Context: context file not found for `messages-seller-tools-MESSAGES-the-seller-s-tools-and-the-public-questions-stage-3-x1-MQS-3-the-public-read-pages-two-questions-with-one-time-without-a-gap-or-a-repeat-mobile-360` — Playwright's name `messages-seller-tools-MESS-909e1-e-without-a-gap-or-a-repeat-mobile-360`; this run carried 12 context file(s); of the same spec: none

### messages-seller-tools.spec.ts › MESSAGES — the seller's tools and the public questions (stage 3, x1) › QTA-1 the seller reads a waiting question and another seller does not

- Source: `repeat`
- Project: `mobile-360`

```text
Error: [e2e:door] the question: the call failed: listingNotAvailable
--- further error 1 ---
Error: [e2e:door] the question: the call failed: listingNotAvailable

   at helpers/door-answer.ts:68

  66 | function answerOf(result: DoorResult, what: string): Row {
  67 |   if (result.error !== null && result.error !== undefined)
> 68 |     throw new Error(`[e2e:door] ${what}: the call failed: ${errorWords(result.error)}`);
     |           ^
  69 |   if (!isRow(result.data))
  70 |     throw new Error(`[e2e:door] ${what}: no answer object: ${JSON.stringify(result.data)}`);
  71 |   return result.data;
    at answerOf (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/door-answer.ts:68:11)
    at doorAnswer (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/door-answer.ts:76:18)
    at askQuestion (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-seller-tools.spec.ts:415:20)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-seller-tools.spec.ts:789:22
```

Context: context file not found for `messages-seller-tools-MESSAGES-the-seller-s-tools-and-the-public-questions-stage-3-x1-QTA-1-the-seller-reads-a-waiting-question-and-another-seller-does-not-mobile-360` — Playwright's name `messages-seller-tools-MESS-49936-and-another-seller-does-not-mobile-360`; this run carried 12 context file(s); of the same spec: none

### messages-seller-tools.spec.ts › MESSAGES — the seller's tools and the public questions (stage 3, x1) › MQS-1 a question is unseen until it passes and the seller's public answer passes too, then the pair is read by anyone

- Source: `repeat`
- Project: `desktop-1280`

```text
Error: [e2e:door] the question: the call failed: listingNotAvailable
--- further error 1 ---
Error: [e2e:door] the question: the call failed: listingNotAvailable

   at helpers/door-answer.ts:68

  66 | function answerOf(result: DoorResult, what: string): Row {
  67 |   if (result.error !== null && result.error !== undefined)
> 68 |     throw new Error(`[e2e:door] ${what}: the call failed: ${errorWords(result.error)}`);
     |           ^
  69 |   if (!isRow(result.data))
  70 |     throw new Error(`[e2e:door] ${what}: no answer object: ${JSON.stringify(result.data)}`);
  71 |   return result.data;
    at answerOf (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/door-answer.ts:68:11)
    at doorAnswer (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/door-answer.ts:76:18)
    at askQuestion (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-seller-tools.spec.ts:415:20)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-seller-tools.spec.ts:475:22
```

Context: context file not found for `messages-seller-tools-MESSAGES-the-seller-s-tools-and-the-public-questions-stage-3-x1-MQS-1-a-question-is-unseen-until-it-passes-and-the-seller-s-public-answer-passes-too-then-the-pair-is-read-by-anyone-desktop-1280` — Playwright's name `messages-seller-tools-MESS-2c616--the-pair-is-read-by-anyone-desktop-1280`; this run carried 12 context file(s); of the same spec: none

### messages-seller-tools.spec.ts › MESSAGES — the seller's tools and the public questions (stage 3, x1) › MQS-2 a question answered privately is a message to the asker and is never public

- Source: `repeat`
- Project: `desktop-1280`

```text
Error: [e2e:door] the question: the call failed: listingNotAvailable
--- further error 1 ---
Error: [e2e:door] the question: the call failed: listingNotAvailable

   at helpers/door-answer.ts:68

  66 | function answerOf(result: DoorResult, what: string): Row {
  67 |   if (result.error !== null && result.error !== undefined)
> 68 |     throw new Error(`[e2e:door] ${what}: the call failed: ${errorWords(result.error)}`);
     |           ^
  69 |   if (!isRow(result.data))
  70 |     throw new Error(`[e2e:door] ${what}: no answer object: ${JSON.stringify(result.data)}`);
  71 |   return result.data;
    at answerOf (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/door-answer.ts:68:11)
    at doorAnswer (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/door-answer.ts:76:18)
    at askQuestion (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-seller-tools.spec.ts:415:20)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-seller-tools.spec.ts:540:22
```

Context: context file not found for `messages-seller-tools-MESSAGES-the-seller-s-tools-and-the-public-questions-stage-3-x1-MQS-2-a-question-answered-privately-is-a-message-to-the-asker-and-is-never-public-desktop-1280` — Playwright's name `messages-seller-tools-MESS-c362a-e-asker-and-is-never-public-desktop-1280`; this run carried 12 context file(s); of the same spec: none

### messages-seller-tools.spec.ts › MESSAGES — the seller's tools and the public questions (stage 3, x1) › MQS-3 the public read pages two questions with one time without a gap or a repeat

- Source: `repeat`
- Project: `desktop-1280`

```text
Error: [e2e:msg] the public read: not an object: null
--- further error 1 ---
Error: [e2e:msg] the public read: not an object: null

   at helpers/messages-scene.ts:65

  63 | export function msgObject(value: unknown, what: string): MsgRow {
  64 |   if (!isObject(value))
> 65 |     throw new Error(`[e2e:msg] ${what}: not an object: ${JSON.stringify(value)}`);
     |           ^
  66 |   return value;
  67 | }
  68 |
    at msgObject (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/messages-scene.ts:65:11)
    at msgPayload (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/messages-scene.ts:86:10)
    at publicRead (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-seller-tools.spec.ts:450:20)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-seller-tools.spec.ts:632:20
```

Context: context file not found for `messages-seller-tools-MESSAGES-the-seller-s-tools-and-the-public-questions-stage-3-x1-MQS-3-the-public-read-pages-two-questions-with-one-time-without-a-gap-or-a-repeat-desktop-1280` — Playwright's name `messages-seller-tools-MESS-909e1-e-without-a-gap-or-a-repeat-desktop-1280`; this run carried 12 context file(s); of the same spec: none

### messages-seller-tools.spec.ts › MESSAGES — the seller's tools and the public questions (stage 3, x1) › QTA-1 the seller reads a waiting question and another seller does not

- Source: `repeat`
- Project: `desktop-1280`

```text
Error: [e2e:door] the question: the call failed: listingNotAvailable
--- further error 1 ---
Error: [e2e:door] the question: the call failed: listingNotAvailable

   at helpers/door-answer.ts:68

  66 | function answerOf(result: DoorResult, what: string): Row {
  67 |   if (result.error !== null && result.error !== undefined)
> 68 |     throw new Error(`[e2e:door] ${what}: the call failed: ${errorWords(result.error)}`);
     |           ^
  69 |   if (!isRow(result.data))
  70 |     throw new Error(`[e2e:door] ${what}: no answer object: ${JSON.stringify(result.data)}`);
  71 |   return result.data;
    at answerOf (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/door-answer.ts:68:11)
    at doorAnswer (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/door-answer.ts:76:18)
    at askQuestion (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-seller-tools.spec.ts:415:20)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-seller-tools.spec.ts:789:22
```

Context: context file not found for `messages-seller-tools-MESSAGES-the-seller-s-tools-and-the-public-questions-stage-3-x1-QTA-1-the-seller-reads-a-waiting-question-and-another-seller-does-not-desktop-1280` — Playwright's name `messages-seller-tools-MESS-49936-and-another-seller-does-not-desktop-1280`; this run carried 12 context file(s); of the same spec: none

### messages-seller-tools.spec.ts › MESSAGES — the seller's tools and the public questions (stage 3, x1) › MQS-1 a question is unseen until it passes and the seller's public answer passes too, then the pair is read by anyone

- Source: `repeat`
- Project: `desktop-1280`

```text
Error: [e2e:door] the question: the call failed: listingNotAvailable
--- further error 1 ---
Error: [e2e:door] the question: the call failed: listingNotAvailable

   at helpers/door-answer.ts:68

  66 | function answerOf(result: DoorResult, what: string): Row {
  67 |   if (result.error !== null && result.error !== undefined)
> 68 |     throw new Error(`[e2e:door] ${what}: the call failed: ${errorWords(result.error)}`);
     |           ^
  69 |   if (!isRow(result.data))
  70 |     throw new Error(`[e2e:door] ${what}: no answer object: ${JSON.stringify(result.data)}`);
  71 |   return result.data;
    at answerOf (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/door-answer.ts:68:11)
    at doorAnswer (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/door-answer.ts:76:18)
    at askQuestion (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-seller-tools.spec.ts:415:20)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-seller-tools.spec.ts:475:22
```

Context: context file not found for `messages-seller-tools-MESSAGES-the-seller-s-tools-and-the-public-questions-stage-3-x1-MQS-1-a-question-is-unseen-until-it-passes-and-the-seller-s-public-answer-passes-too-then-the-pair-is-read-by-anyone-desktop-1280` — Playwright's name `messages-seller-tools-MESS-2c616--the-pair-is-read-by-anyone-desktop-1280`; this run carried 12 context file(s); of the same spec: none

### messages-seller-tools.spec.ts › MESSAGES — the seller's tools and the public questions (stage 3, x1) › MQS-2 a question answered privately is a message to the asker and is never public

- Source: `repeat`
- Project: `desktop-1280`

```text
Error: [e2e:door] the question: the call failed: listingNotAvailable
--- further error 1 ---
Error: [e2e:door] the question: the call failed: listingNotAvailable

   at helpers/door-answer.ts:68

  66 | function answerOf(result: DoorResult, what: string): Row {
  67 |   if (result.error !== null && result.error !== undefined)
> 68 |     throw new Error(`[e2e:door] ${what}: the call failed: ${errorWords(result.error)}`);
     |           ^
  69 |   if (!isRow(result.data))
  70 |     throw new Error(`[e2e:door] ${what}: no answer object: ${JSON.stringify(result.data)}`);
  71 |   return result.data;
    at answerOf (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/door-answer.ts:68:11)
    at doorAnswer (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/door-answer.ts:76:18)
    at askQuestion (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-seller-tools.spec.ts:415:20)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-seller-tools.spec.ts:540:22
```

Context: context file not found for `messages-seller-tools-MESSAGES-the-seller-s-tools-and-the-public-questions-stage-3-x1-MQS-2-a-question-answered-privately-is-a-message-to-the-asker-and-is-never-public-desktop-1280` — Playwright's name `messages-seller-tools-MESS-c362a-e-asker-and-is-never-public-desktop-1280`; this run carried 12 context file(s); of the same spec: none

### messages-seller-tools.spec.ts › MESSAGES — the seller's tools and the public questions (stage 3, x1) › MQS-3 the public read pages two questions with one time without a gap or a repeat

- Source: `repeat`
- Project: `desktop-1280`

```text
Error: [e2e:msg] the public read: not an object: null
--- further error 1 ---
Error: [e2e:msg] the public read: not an object: null

   at helpers/messages-scene.ts:65

  63 | export function msgObject(value: unknown, what: string): MsgRow {
  64 |   if (!isObject(value))
> 65 |     throw new Error(`[e2e:msg] ${what}: not an object: ${JSON.stringify(value)}`);
     |           ^
  66 |   return value;
  67 | }
  68 |
    at msgObject (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/messages-scene.ts:65:11)
    at msgPayload (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/messages-scene.ts:86:10)
    at publicRead (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-seller-tools.spec.ts:450:20)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-seller-tools.spec.ts:632:20
```

Context: context file not found for `messages-seller-tools-MESSAGES-the-seller-s-tools-and-the-public-questions-stage-3-x1-MQS-3-the-public-read-pages-two-questions-with-one-time-without-a-gap-or-a-repeat-desktop-1280` — Playwright's name `messages-seller-tools-MESS-909e1-e-without-a-gap-or-a-repeat-desktop-1280`; this run carried 12 context file(s); of the same spec: none

### messages-seller-tools.spec.ts › MESSAGES — the seller's tools and the public questions (stage 3, x1) › QTA-1 the seller reads a waiting question and another seller does not

- Source: `repeat`
- Project: `desktop-1280`

```text
Error: [e2e:door] the question: the call failed: listingNotAvailable
--- further error 1 ---
Error: [e2e:door] the question: the call failed: listingNotAvailable

   at helpers/door-answer.ts:68

  66 | function answerOf(result: DoorResult, what: string): Row {
  67 |   if (result.error !== null && result.error !== undefined)
> 68 |     throw new Error(`[e2e:door] ${what}: the call failed: ${errorWords(result.error)}`);
     |           ^
  69 |   if (!isRow(result.data))
  70 |     throw new Error(`[e2e:door] ${what}: no answer object: ${JSON.stringify(result.data)}`);
  71 |   return result.data;
    at answerOf (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/door-answer.ts:68:11)
    at doorAnswer (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/door-answer.ts:76:18)
    at askQuestion (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-seller-tools.spec.ts:415:20)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-seller-tools.spec.ts:789:22
```

Context: context file not found for `messages-seller-tools-MESSAGES-the-seller-s-tools-and-the-public-questions-stage-3-x1-QTA-1-the-seller-reads-a-waiting-question-and-another-seller-does-not-desktop-1280` — Playwright's name `messages-seller-tools-MESS-49936-and-another-seller-does-not-desktop-1280`; this run carried 12 context file(s); of the same spec: none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 20 results files read, 19 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: smoke

`smoke`: log unavailable.

85 line(s), 30 message(s): 3 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 14 | shard 1, shard 11, shard 16, repeat |
| `screening-start screening job [account id] second refused transport` | 6 | shard 11, shard 15 |
| `categories badHeader` (quiet) | 4 | shard 10, shard 11 |
| `categories wrongFile` (quiet) | 4 | shard 10, shard 11 |
| `definitions badHeader` (quiet) | 4 | shard 4, shard 10 |
| `definitions wrongFile` (quiet) | 4 | shard 4, shard 10 |
| `screening-start screening job [account id] first refused transport` | 3 | shard 15, shard 16 |
| `categories file too large` (quiet) | 2 | shard 10 |
| `categories nulByte` (quiet) | 2 | shard 10 |
| `categories unknownColumn` (quiet) | 2 | shard 10 |
| `countries badHeader` (quiet) | 2 | shard 10 |
| `countries nulByte` (quiet) | 2 | shard 10 |
| `countries tooManyRows` (quiet) | 2 | shard 10 |
| `countries unknownColumn` (quiet) | 2 | shard 10 |
| `countries wrongFile` (quiet) | 2 | shard 10 |
| `definitions nulByte` (quiet) | 2 | shard 10 |
| `definitions tooManyRows` (quiet) | 2 | shard 10 |
| `definitions unknownColumn` (quiet) | 2 | shard 10 |
| `links unknownColumn` (quiet) | 2 | shard 10 |
| `locations badHeader` (quiet) | 2 | shard 10 |
| `locations file too large` (quiet) | 2 | shard 10 |
| `locations nulByte` (quiet) | 2 | shard 10 |
| `locations unknownColumn` (quiet) | 2 | shard 10 |
| `locations wrongFile` (quiet) | 2 | shard 10 |
| `strings badHeader` (quiet) | 2 | shard 10 |
| `strings emptyFile` (quiet) | 2 | shard 10 |
| `strings nulByte` (quiet) | 2 | shard 10 |
| `strings tooManyRows` (quiet) | 2 | shard 10 |
| `strings unknownColumn` (quiet) | 2 | shard 10 |
| `strings wrongFile` (quiet) | 2 | shard 10 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 14 · Sources: shard 1, shard 11, shard 16, repeat
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×6 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×5 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×3 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×3 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · PR-47 the photo storage takes nothing from a seller's own client; only the serve ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 6 · Sources: shard 11, shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×2 · AT-40 the import dialog reaches Applied and undoes ×1 · LG-34 a scratch market holding a scratch document with one published version is  ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 3 · Sources: shard 15, shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×1 · PW-153 a settled range hides its number and the review and buyer sheet show the  ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

## Accessibility (DEC-084)

Logs read: email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: smoke

`smoke`: log unavailable.

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 166 of 166

## Timing (DEC-087, non-gating)

Results read: email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: smoke

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| email | 2026-12-24T14:41:43.006Z | 0.4 min |
| webkit | 2026-12-24T14:38:29.933Z | 12.3 min |
| shard 1 | 2026-12-24T14:38:26.230Z | 11.9 min |
| shard 2 | 2026-12-24T14:38:22.934Z | 9.0 min |
| shard 3 | 2026-12-24T14:39:03.305Z | 10.9 min |
| shard 4 | 2026-12-24T14:42:27.121Z | 8.7 min |
| shard 5 | 2026-12-24T14:38:38.535Z | 11.7 min |
| shard 6 | 2026-12-24T14:39:40.047Z | 10.6 min |
| shard 7 | 2026-12-24T14:38:12.668Z | 8.3 min |
| shard 8 | 2026-12-24T14:38:51.658Z | 9.3 min |
| shard 9 | 2026-12-24T14:39:12.097Z | 9.8 min |
| shard 10 | 2026-12-24T14:39:06.095Z | 8.3 min |
| shard 11 | 2026-12-24T14:38:56.794Z | 12.0 min |
| shard 12 | 2026-12-24T14:39:09.295Z | 12.2 min |
| shard 13 | 2026-12-24T14:38:35.887Z | 9.7 min |
| shard 14 | 2026-12-24T14:37:56.289Z | 9.0 min |
| shard 15 | 2026-12-24T14:38:34.635Z | 9.3 min |
| shard 16 | 2026-12-24T14:38:54.842Z | 10.9 min |
| repeat | 2026-12-24T14:39:57.908Z | 15.5 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-attributes-editor.spec.ts` | 108 | 10.9 min | shard 4, repeat |
| `shell.spec.ts` | 234 | 10.8 min | shard 1 |
| `failure-crawl-member-listings.spec.ts` | 16 | 9.2 min | shard 3 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.8 min | shard 2 |
| `failure-crawl-admin-people.spec.ts` | 14 | 8.4 min | shard 5 |
| `admin-services.spec.ts` | 48 | 7.8 min | shard 12, repeat |
| `admin-attributes-library.spec.ts` | 42 | 7.6 min | shard 11 |
| `admin-listings.spec.ts` | 82 | 7.2 min | webkit, shard 4 |
| `admin-roles.spec.ts` | 32 | 7.0 min | shard 6 |
| `admin-screening.spec.ts` | 64 | 6.8 min | webkit, shard 9 |
| `admin-translations-console.spec.ts` | 46 | 6.6 min | shard 8 |
| `post-wizard-specs.spec.ts` | 82 | 6.4 min | shard 16 |
| `auth-signout.spec.ts` | 48 | 6.2 min | webkit, shard 13 |
| `dialogs.spec.ts` | 36 | 6.1 min | webkit, shard 8 |
| `ad-page.spec.ts` | 104 | 5.8 min | webkit, shard 6 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.7 min | shard 16 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.7 min | shard 13 |
| `admin-locations.spec.ts` | 46 | 5.6 min | shard 7 |
| `admin-categories-home.spec.ts` | 30 | 5.4 min | shard 10, repeat |
| `feed-screens.spec.ts` | 42 | 5.3 min | webkit, shard 12 |
| `admin-categories-lifecycle.spec.ts` | 52 | 5.2 min | shard 11 |
| `photo-pipeline.spec.ts` | 74 | 5.1 min | webkit, shard 15 |
| `admin-categories-console.spec.ts` | 34 | 5.0 min | shard 14 |
| `post-wizard-place.spec.ts` | 40 | 4.8 min | shard 14 |
| `admin-attributes-links.spec.ts` | 34 | 4.8 min | shard 15 |
| `failure-crawl-public.spec.ts` | 30 | 4.6 min | shard 9 |
| `import-security.spec.ts` | 36 | 4.5 min | shard 10 |
| `mfa-stepup.spec.ts` | 28 | 4.5 min | webkit, shard 12 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.5 min | shard 3 |
| `post-wizard-where.spec.ts` | 32 | 4.5 min | shard 5 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 8 |
| `choice-lists.spec.ts` | 96 | 4.3 min | shard 1 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.2 min | shard 10 |
| `admin-users.spec.ts` | 28 | 4.1 min | shard 7 |
| `my-listings-ad.spec.ts` | 38 | 4.0 min | shard 11 |
| `failure-crawl-admin-content.spec.ts` | 8 | 4.0 min | shard 9 |
| `posting-routes.spec.ts` | 80 | 3.9 min | shard 16 |
| `legal-admin.spec.ts` | 48 | 3.9 min | shard 6 |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 2 |
| `admin-monetisation.spec.ts` | 30 | 3.6 min | shard 5 |
| `post-wizard-pricing.spec.ts` | 52 | 3.4 min | shard 10 |
| `one-line-slots-admin.spec.ts` | 20 | 3.3 min | shard 1 |
| `sage-bands.spec.ts` | 76 | 3.1 min | shard 7 |
| `admin-attributes-safety.spec.ts` | 18 | 3.1 min | shard 3 |
| `failure-crawl-member-public.spec.ts` | 16 | 3.1 min | shard 15 |
| `admin-audit.spec.ts` | 18 | 3.1 min | shard 12 |
| `post-wizard-category.spec.ts` | 54 | 3.0 min | webkit, shard 2 |
| `post-wizard-resets.spec.ts` | 34 | 2.8 min | shard 13 |
| `failure-crawl-member-account.spec.ts` | 20 | 2.8 min | shard 13 |
| `legal-certify.spec.ts` | 50 | 2.6 min | shard 15 |
| `admin-translations-data.spec.ts` | 10 | 2.5 min | shard 11 |
| `sage-ad-page.spec.ts` | 34 | 2.5 min | webkit, shard 4 |
| `admin-shell.spec.ts` | 12 | 2.5 min | shard 16 |
| `admin-countries.spec.ts` | 18 | 2.3 min | shard 8 |
| `my-listings-levels.spec.ts` | 84 | 2.2 min | shard 1, repeat |
| `admin-guides.spec.ts` | 24 | 2.2 min | shard 14 |
| `admin-translations-governance.spec.ts` | 16 | 2.2 min | shard 14 |
| `admin-attributes-import.spec.ts` | 40 | 2.0 min | shard 4 |
| `sage-tiers.spec.ts` | 52 | 1.9 min | webkit, shard 7 |
| `phone-frame.spec.ts` | 28 | 1.7 min | shard 9 |
| `my-listings-page.spec.ts` | 24 | 1.6 min | webkit, shard 3 |
| `screening-pipeline.spec.ts` | 44 | 1.5 min | shard 6 |
| `my-listings-promote.spec.ts` | 10 | 1.5 min | shard 5 |
| `press.spec.ts` | 22 | 1.5 min | shard 5 |
| `admin-categories-images.spec.ts` | 4 | 1.3 min | webkit, shard 16 |
| `legal-accept.spec.ts` | 36 | 1.3 min | shard 13, repeat |
| `messages-deny.spec.ts` | 78 | 1.2 min | shard 6, repeat |
| `messages-seller-tools.spec.ts` | 72 | 1.2 min | shard 5, repeat |
| `user-guides.spec.ts` | 20 | 1.2 min | shard 3 |
| `house-style.spec.ts` | 18 | 1.1 min | shard 4 |
| `sage-cards.spec.ts` | 40 | 1.1 min | webkit, shard 4 |
| `name-check-queue.spec.ts` | 6 | 1.1 min | shard 9 |
| `sage-shell.spec.ts` | 80 | 1.0 min | shard 16 |
| `legal-doors.spec.ts` | 32 | 1.0 min | shard 6 |
| `settings.spec.ts` | 16 | 0.9 min | shard 12 |
| `staff-gate.spec.ts` | 6 | 0.9 min | shard 11 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 7 |
| `posting-routes-catalog.spec.ts` | 18 | 0.9 min | shard 5 |
| `locations-tree.spec.ts` | 8 | 0.8 min | shard 2 |
| `admin-screening-reject.spec.ts` | 10 | 0.8 min | shard 10 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 15 |
| `supabase-door.spec.ts` | 12 | 0.7 min | shard 12 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 15 |
| `legal-history.spec.ts` | 18 | 0.7 min | shard 15, repeat |
| `my-listings-screening.spec.ts` | 14 | 0.7 min | shard 14 |
| `post-wizard-finder.spec.ts` | 8 | 0.7 min | shard 11 |
| `my-listings-doors.spec.ts` | 36 | 0.6 min | shard 13 |
| `permissions-move.spec.ts` | 6 | 0.6 min | shard 8 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 4 |
| `primitives-law.spec.ts` | 24 | 0.6 min | shard 6 |
| `ad-page-doors.spec.ts` | 30 | 0.6 min | shard 10 |
| `messages-judge.spec.ts` | 36 | 0.5 min | shard 8, repeat |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 1 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 8 |
| `messages-safety.spec.ts` | 20 | 0.5 min | shard 11 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 15 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 9 |
| `shops-deny.spec.ts` | 16 | 0.4 min | shard 7, repeat |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 8 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 5 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 1 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 4 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 14 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 12 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 3 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 2 |
| `screening-readings.spec.ts` | 14 | 0.4 min | shard 3 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 15 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 7 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 16 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 9 |
| `shell-bands.spec.ts` | 14 | 0.3 min | shard 10 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 13 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `staff-inbox.spec.ts` | 10 | 0.3 min | shard 6 |
| `staff-read-conversations.spec.ts` | 8 | 0.3 min | shard 9 |
| `account-saved.spec.ts` | 4 | 0.3 min | shard 11 |
| `submenu.spec.ts` | 10 | 0.3 min | shard 3 |
| `screening-words.spec.ts` | 8 | 0.3 min | shard 16 |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 7 |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 13 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 14 |
| `find.spec.ts` | 20 | 0.2 min | shard 11 |
| `menu-rows.spec.ts` | 2 | 0.2 min | shard 2 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 12 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 1 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 14 |
| `ad-translation-jobs.spec.ts` | 4 | 0.2 min | shard 6 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 2 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 16 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 10 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 14 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 10 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 8 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 1 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 7 |
| `overlay-shift.spec.ts` | 6 | 0.2 min | shard 12 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 3 |
| `shops.spec.ts` | 6 | 0.1 min | shard 2 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 5 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 9 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 4 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 7 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 11 |
| `submenu-touch.spec.ts` | 6 | 0.1 min | shard 6 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 3 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 2 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 4 |
| `ad-translation-counts.spec.ts` | 4 | 0.1 min | shard 13 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 13 |
| `offline.spec.ts` | 2 | 0.1 min | shard 16 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 9 |
| `i18n-bundle.spec.ts` | 2 | 0.1 min | shard 5 |
| `auth-google.spec.ts` | 6 | 0.1 min | shard 10, repeat |
| `fonts.spec.ts` | 2 | 0.1 min | shard 12 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 1 |
| `public-readers.spec.ts` | 24 | 0.0 min | shard 8, repeat |
| `submenu-look.spec.ts` | 2 | 0.0 min | shard 2 |
| `geo.spec.ts` | 10 | 0.0 min | shard 14 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 15 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 302.9 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 128.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 116.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 111.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 96.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 85.7 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 80.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 80.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 78.9 s |
| `failure-crawl-admin-content.spec.ts` › FCR-71 /admin/listings as staff: loads clean and says every failed read | mobile-360 | 76.9 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 72.8 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 71.4 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 68.8 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 65.2 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-85 /admin/safety/policy as staff: loads clean and says every failed read | mobile-360 | 64.1 s |

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 51605678420-local-email
```

## Post-test errors: webkit

webkit: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 2, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 4 user(s) owned by process 51605678420-local-webkit
```

## Post-test errors: shard 1

shard 1: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 47 (pool 4, fresh 43)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 45 user(s) owned by process 51605678420-local-1
```

## Post-test errors: shard 2

shard 2: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 24 (pool 2, fresh 22)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 25 user(s) owned by process 51605678420-local-2
```

## Post-test errors: shard 3

shard 3: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 24 (pool 4, fresh 20)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 21 user(s) owned by process 51605678420-local-3
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 11 (pool 4, fresh 7)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 51605678420-local-4
```

## Post-test errors: shard 5

shard 5: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 46 (pool 4, fresh 42)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 73 user(s) owned by process 51605678420-local-5
```

## Post-test errors: shard 6

shard 6: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 134 (pool 4, fresh 130)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 145 user(s) owned by process 51605678420-local-6
```

## Post-test errors: shard 7

shard 7: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 79 (pool 4, fresh 75)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 91 user(s) owned by process 51605678420-local-7
```

## Post-test errors: shard 8

shard 8: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 28 (pool 4, fresh 24)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 29 user(s) owned by process 51605678420-local-8
```

## Post-test errors: shard 9

shard 9: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 33 (pool 4, fresh 29)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 45 user(s) owned by process 51605678420-local-9
```

## Post-test errors: shard 10

shard 10: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 30 (pool 4, fresh 26)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 31 user(s) owned by process 51605678420-local-10
```

## Post-test errors: shard 11

shard 11: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 46 (pool 4, fresh 42)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 47 user(s) owned by process 51605678420-local-11
```

## Post-test errors: shard 12

shard 12: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 51 (pool 4, fresh 47)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 81 user(s) owned by process 51605678420-local-12
```

## Post-test errors: shard 13

shard 13: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 24 (pool 4, fresh 20)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 21 user(s) owned by process 51605678420-local-13
```

## Post-test errors: shard 14

shard 14: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 51605678420-local-14
```

## Post-test errors: shard 15

shard 15: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 51605678420-local-15
```

## Post-test errors: shard 16

shard 16: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 21 (pool 4, fresh 17)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 19 user(s) owned by process 51605678420-local-16
```

## Post-test errors: repeat

repeat: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 223 (pool 2, fresh 221)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 294 user(s) owned by process 51605678420-local-repeat
```

## Server errors: smoke

No `[ssr-error]` lines in the `smoke` log (or no log was uploaded).

## Client errors: smoke

No `[client-error]` lines in the `smoke` log (or no log was uploaded).

## Server errors: shard 5

No `[ssr-error]` lines in the `shard 5` log (or no log was uploaded).

## Client errors: shard 5

No `[client-error]` lines in the `shard 5` log (or no log was uploaded).

## Server errors: shard 6

No `[ssr-error]` lines in the `shard 6` log (or no log was uploaded).

## Client errors: shard 6

No `[client-error]` lines in the `shard 6` log (or no log was uploaded).

## Server errors: shard 9

No `[ssr-error]` lines in the `shard 9` log (or no log was uploaded).

## Client errors: shard 9

No `[client-error]` lines in the `shard 9` log (or no log was uploaded).

## Server errors: shard 11

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories badHeader
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories wrongFile
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories badHeader
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories wrongFile
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

## Client errors: shard 11

No `[client-error]` lines in the `shard 11` log (or no log was uploaded).

## Server errors: shard 12

No `[ssr-error]` lines in the `shard 12` log (or no log was uploaded).

## Client errors: shard 12

No `[client-error]` lines in the `shard 12` log (or no log was uploaded).

## Server errors: repeat

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport ×4
```

## Client errors: repeat

No `[client-error]` lines in the `repeat` log (or no log was uploaded).

## smoke: no results file

smoke: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `database-security-lints` (outcome failure) — ::error::translation_ai_mark_writers 4 is above its baseline 0

```text
Step database-security-lints: outcome failure
  custom_role_holds_reserved ERROR 0
  filter_rank_on_unfilterable_type ERROR 0
  function_search_path_mutable WARN 3
  ::warning::function_search_path_mutable 3 is above its baseline 0
  impersonation_reach ERROR 0
  member_role_overreach ERROR 0
  permission_held_not_live ERROR 0
  rls_disabled_in_public ERROR 0
  security_definer_view ERROR 0
  table_writable_by_client WARN 0
  translation_ai_mark_writers ERROR 4
  ::error::translation_ai_mark_writers 4 is above its baseline 0
  public surface: 0 unlisted anon functions; 0 stale lines
```

```text
(no log tail was uploaded for this source)
```
