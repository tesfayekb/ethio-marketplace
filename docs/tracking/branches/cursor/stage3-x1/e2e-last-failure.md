# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50597882585
- Commit: `eb84425987ee8c0ef1971e79f2f0b364810d7eb3`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-653df2613aaf… (0 read)
- Repeat: 120 of 1732 tests repeated — specs directly changed 5/5, importers of a changed helper 10/146; budget 1053 s
- Measured lane spread (DEC-375 b): mean 534 s, largest 656 s (lane 14, +23 %); within the 25 % limit
- Written (UTC): 2026-12-20T08:03:50.433Z
- Passed: 3577 · Skipped: 476 · Failed: 26
- Gating failures: 26 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 0
- Post-test errors (DEC-059, non-gating): smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat
- Sources without results: none
- Errors outside any test (INC-589): none

## Gating failures

### notice-control.spec.ts › NOTICE CONTROL — the panels' notices, a person's settings and the control page's doors (stage 3, a1) › NCT-7 the rows of notice_events hold, for every event of the events file, a group, a priority and a panel of contract 1's words, and every row of notice_event_channels is enabled

- Source: `shard 6`
- Project: `mobile-360`

```text
Error: NCT-7: ads.saved_gone holds contract 1's values

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 0

  Object {
    "group": "ads",
    "locked": false,
-   "may_mute": true,
    "panel": "account",
    "priority": "routine",
  }
--- further error 1 ---
Error: NCT-7: ads.saved_gone holds contract 1's values

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 0

  Object {
    "group": "ads",
    "locked": false,
-   "may_mute": true,
    "panel": "account",
    "priority": "routine",
  }

  564 |         { group: row?.grp, priority: row?.priority, panel: row?.panel, locked: row?.locked },
  565 |         `NCT-7: ${event} holds contract 1's values`,
> 566 |       ).toEqual(control);
      |         ^
  567 |     }
```

Context: context file not found for `notice-control-NOTICE-CONTROL-the-panels-notices-a-person-s-settings-and-the-control-page-s-doors-stage-3-a1-NCT-7-the-rows-of-notice_events-hold-for-every-event-of-the-events-file-a-group-a-priority-and-a-panel-of-contract-1-s-words-and-every-row-of-notice_event_channels-is-enabled-mobile-360` — Playwright's name `notice-control-NOTICE-CONT-17b18-e-event-channels-is-enabled-mobile-360`; this run carried 7 context file(s); of the same spec: none

### notice-control.spec.ts › NOTICE CONTROL — the panels' notices, a person's settings and the control page's doors (stage 3, a1) › NCT-7 the rows of notice_events hold, for every event of the events file, a group, a priority and a panel of contract 1's words, and every row of notice_event_channels is enabled

- Source: `shard 6`
- Project: `desktop-1280`

```text
Error: NCT-7: ads.saved_gone holds contract 1's values

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 0

  Object {
    "group": "ads",
    "locked": false,
-   "may_mute": true,
    "panel": "account",
    "priority": "routine",
  }
--- further error 1 ---
Error: NCT-7: ads.saved_gone holds contract 1's values

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 0

  Object {
    "group": "ads",
    "locked": false,
-   "may_mute": true,
    "panel": "account",
    "priority": "routine",
  }

  564 |         { group: row?.grp, priority: row?.priority, panel: row?.panel, locked: row?.locked },
  565 |         `NCT-7: ${event} holds contract 1's values`,
> 566 |       ).toEqual(control);
      |         ^
  567 |     }
```

Context: context file not found for `notice-control-NOTICE-CONTROL-the-panels-notices-a-person-s-settings-and-the-control-page-s-doors-stage-3-a1-NCT-7-the-rows-of-notice_events-hold-for-every-event-of-the-events-file-a-group-a-priority-and-a-panel-of-contract-1-s-words-and-every-row-of-notice_event_channels-is-enabled-desktop-1280` — Playwright's name `notice-control-NOTICE-CONT-17b18-e-event-channels-is-enabled-desktop-1280`; this run carried 7 context file(s); of the same spec: none

### messages-judge.spec.ts › MESSAGES — judged before the other person reads (stage 3, b2) › MSJ-3 a message the judge never answered is delivered by the fallback once both people have written and the sender is trusted and its language proven

- Source: `shard 8`
- Project: `mobile-360`

```text
Error: MSJ-3: the fallback delivers

expect(received).toBe(expected) // Object.is equality

Expected: "delivered"
Received: "pending"
--- further error 1 ---
Error: MSJ-3: the fallback delivers

expect(received).toBe(expected) // Object.is equality

Expected: "delivered"
Received: "pending"

  363 |     const late = await db.rpc("message_fallback", { p_message: waiting.id });
  364 |     expect(late.error, "MSJ-3: the fallback after the proof").toBeNull();
> 365 |     expect(late.data, "MSJ-3: the fallback delivers").toBe("delivered");
      |                                                       ^
  366 |     const delivered = await messageOf(third, "MSJ-3 delivered");
  367 |     expect(delivered.row, "MSJ-3: delivered by the fallback, not judged").toMatchObject({
  368 |       state: "delivered",
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-judge.spec.ts:365:55
```

Context: context file not found for `messages-judge-MESSAGES-judged-before-the-other-person-reads-stage-3-b2-MSJ-3-a-message-the-judge-never-answered-is-delivered-by-the-fallback-once-both-people-have-written-and-the-sender-is-trusted-and-its-language-proven-mobile-360` — Playwright's name `messages-judge-MESSAGES-—--7ae5c-ted-and-its-language-proven-mobile-360`; this run carried 7 context file(s); of the same spec: none

### messages-judge.spec.ts › MESSAGES — judged before the other person reads (stage 3, b2) › MSJ-3 a message the judge never answered is delivered by the fallback once both people have written and the sender is trusted and its language proven

- Source: `shard 8`
- Project: `desktop-1280`

```text
Error: MSJ-3: the fallback delivers

expect(received).toBe(expected) // Object.is equality

Expected: "delivered"
Received: "pending"
--- further error 1 ---
Error: MSJ-3: the fallback delivers

expect(received).toBe(expected) // Object.is equality

Expected: "delivered"
Received: "pending"

  363 |     const late = await db.rpc("message_fallback", { p_message: waiting.id });
  364 |     expect(late.error, "MSJ-3: the fallback after the proof").toBeNull();
> 365 |     expect(late.data, "MSJ-3: the fallback delivers").toBe("delivered");
      |                                                       ^
  366 |     const delivered = await messageOf(third, "MSJ-3 delivered");
  367 |     expect(delivered.row, "MSJ-3: delivered by the fallback, not judged").toMatchObject({
  368 |       state: "delivered",
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-judge.spec.ts:365:55
```

Context: context file not found for `messages-judge-MESSAGES-judged-before-the-other-person-reads-stage-3-b2-MSJ-3-a-message-the-judge-never-answered-is-delivered-by-the-fallback-once-both-people-have-written-and-the-sender-is-trusted-and-its-language-proven-desktop-1280` — Playwright's name `messages-judge-MESSAGES-—--7ae5c-ted-and-its-language-proven-desktop-1280`; this run carried 7 context file(s); of the same spec: none

### legal-certify.spec.ts › Legal certification › LG-20 the contact reveal answers acceptanceRequired to a viewer who owes an acceptance; the owner still sees his own

- Source: `shard 13`
- Project: `desktop-1280`

```text
Error: expect(received).toBeNull()

Received: "contactHeld"
--- further error 1 ---
Error: expect(received).toBeNull()

Received: "contactHeld"

  781 |     const buyer = await asPerson(buyerPerson);
  782 |     const first = await buyer.rpc("reveal_listing_contact", args);
> 783 |     expect(first.error).toBeNull();
      |                         ^
  784 |     expect((first.data as Row)["ok"]).toBe(true);
  785 |     await seedDocument(s, `e2e-acc-${hex(listingId)}`, null, "Terms to accept");
  786 |     const refused = await buyer.rpc("reveal_listing_contact", args);
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/legal-certify.spec.ts:783:25
```

Context:

```text
            - generic [ref=e412]: Contact
      - navigation "Help" [ref=e413]:
        - heading "Help" [level=2] [ref=e414]
        - list [ref=e415]:
          - listitem [ref=e416]:
            - generic [ref=e417]: Safety
          - listitem [ref=e418]:
            - link "Why ads are refused" [ref=e419] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e420]:
        - heading "Legal" [level=2] [ref=e421]
        - list [ref=e422]:
          - listitem [ref=e423]:
            - link "Terms" [ref=e424] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e425]:
            - link "Privacy" [ref=e426] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e428]: © 2026 ethio.com — All rights reserved.
```
```

### legal-certify.spec.ts › Legal certification › LGC-7 Show contact refused for an owed acceptance goes to the acceptance with the ad as next; back on the ad, a second press shows the contact (DEC-196) uf:S2.9

- Source: `shard 13`
- Project: `desktop-1280`

```text
Error: expect(locator).toHaveText(expected) failed

Locator: getByTestId('listing-contact-phone')
Expected: "+251911000001"
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toHaveText" with timeout 10000ms
  - waiting for getByTestId('listing-contact-phone')

--- further error 1 ---
Error: expect(locator).toHaveText(expected) failed

Locator: getByTestId('listing-contact-phone')
Expected: "+251911000001"
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toHaveText" with timeout 10000ms
  - waiting for getByTestId('listing-contact-phone')


  1426 |     await expect(page.getByTestId("listing-contact-phone")).toHaveCount(0);
  1427 |     await page.getByTestId("listing-contact-show").click();
> 1428 |     await expect(page.getByTestId("listing-contact-phone")).toHaveText("+251911000001");
       |                                                             ^
  1429 |   });
  1430 |
  1431 |   test("LGC-8 Publish refused for an owed acceptance goes to the acceptance with the draft as next; back on the draft, a second Publish sends it to review uf:S7s8.9", async ({
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/legal-certify.spec.ts:1428:61
```

Context:

```text
            - generic [ref=e357]: Contact
      - navigation "Help" [ref=e358]:
        - heading "Help" [level=2] [ref=e359]
        - list [ref=e360]:
          - listitem [ref=e361]:
            - generic [ref=e362]: Safety
          - listitem [ref=e363]:
            - link "Why ads are refused" [ref=e364] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e365]:
        - heading "Legal" [level=2] [ref=e366]
        - list [ref=e367]:
          - listitem [ref=e368]:
            - link "Terms" [ref=e369] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e370]:
            - link "Privacy" [ref=e371] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e373]: © 2026 ethio.com — All rights reserved.
```
```

### ad-page-doors.spec.ts › AD PAGE DOORS — M1 (bundle 19 turn 4) › AP-20 the reveal by public id: the owner gets his channels with no row; a buyer gets them with one row a day; a sold or unknown ad is not available; the row carries its instant (D201 §6)

- Source: `repeat`
- Project: `mobile-360`

```text
Error: expect(received).toBeNull()

Received: "contactHeld"
--- further error 1 ---
Error: expect(received).toBeNull()

Received: "contactHeld"

  451 |     const before = Date.now() - 60_000;
  452 |     const first = await buyer.rpc("reveal_listing_contact", { p_public_id: publicId });
> 453 |     expect(first.error).toBeNull();
      |                         ^
  454 |     expect((first.data as Row)["ok"]).toBe(true);
  455 |     const countryRead = await adminClient()
  456 |       .from("contact_reveals")
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/ad-page-doors.spec.ts:453:25
```

Context: context file not found for `ad-page-doors-AD-PAGE-DOORS-M1-bundle-19-turn-4-AP-20-the-reveal-by-public-id-the-owner-gets-his-channels-with-no-row-a-buyer-gets-them-with-one-row-a-day-a-sold-or-unknown-ad-is-not-available-the-row-carries-its-instant-D201-6-mobile-360` — Playwright's name `ad-page-doors-AD-PAGE-DOOR-11d1b-arries-its-instant-D201-§6--mobile-360`; this run carried 7 context file(s); of the same spec: none

### ad-page-doors.spec.ts › AD PAGE DOORS — M1 (bundle 19 turn 4) › AP-21 the sellers cap: ten distinct sellers a day, flagged for staff (D201 §6a)

- Source: `repeat`
- Project: `mobile-360`

```text
Error: [e2e:door] reveal_listing_contact: the call failed: contactHeld
--- further error 1 ---
Error: [e2e:door] reveal_listing_contact: the call failed: contactHeld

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
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/ad-page-doors.spec.ts:516:5
```

Context: context file not found for `ad-page-doors-AD-PAGE-DOORS-M1-bundle-19-turn-4-AP-21-the-sellers-cap-ten-distinct-sellers-a-day-flagged-for-staff-D201-6a-mobile-360` — Playwright's name `ad-page-doors-AD-PAGE-DOOR-e79e7-flagged-for-staff-D201-§6a--mobile-360`; this run carried 7 context file(s); of the same spec: none

### ad-page-doors.spec.ts › AD PAGE DOORS — M1 (bundle 19 turn 4) › AP-22 a new account is held to five reveals its first day (D201 §6b)

- Source: `repeat`
- Project: `mobile-360`

```text
Error: expect(received).toBeNull()

Received: "contactHeld"
--- further error 1 ---
Error: expect(received).toBeNull()

Received: "contactHeld"

  574 |         p_public_id: await publicIdOf(ads[i]!.id),
  575 |       });
> 576 |       expect(reached.error).toBeNull();
      |                             ^
  577 |       expect((reached.data as Row)["ok"]).toBe(true);
  578 |     }
  579 |     const sixth = await asBuyer.rpc("reveal_listing_contact", {
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/ad-page-doors.spec.ts:576:29
```

Context: context file not found for `ad-page-doors-AD-PAGE-DOORS-M1-bundle-19-turn-4-AP-22-a-new-account-is-held-to-five-reveals-its-first-day-D201-6b-mobile-360` — Playwright's name `ad-page-doors-AD-PAGE-DOOR-6db67-als-its-first-day-D201-§6b--mobile-360`; this run carried 7 context file(s); of the same spec: none

### ad-page-doors.spec.ts › AD PAGE DOORS — M1 (bundle 19 turn 4) › AP-20 the reveal by public id: the owner gets his channels with no row; a buyer gets them with one row a day; a sold or unknown ad is not available; the row carries its instant (D201 §6)

- Source: `repeat`
- Project: `desktop-1280`

```text
Error: expect(received).toBeNull()

Received: "contactHeld"
--- further error 1 ---
Error: expect(received).toBeNull()

Received: "contactHeld"

  451 |     const before = Date.now() - 60_000;
  452 |     const first = await buyer.rpc("reveal_listing_contact", { p_public_id: publicId });
> 453 |     expect(first.error).toBeNull();
      |                         ^
  454 |     expect((first.data as Row)["ok"]).toBe(true);
  455 |     const countryRead = await adminClient()
  456 |       .from("contact_reveals")
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/ad-page-doors.spec.ts:453:25
```

Context: context file not found for `ad-page-doors-AD-PAGE-DOORS-M1-bundle-19-turn-4-AP-20-the-reveal-by-public-id-the-owner-gets-his-channels-with-no-row-a-buyer-gets-them-with-one-row-a-day-a-sold-or-unknown-ad-is-not-available-the-row-carries-its-instant-D201-6-desktop-1280` — Playwright's name `ad-page-doors-AD-PAGE-DOOR-11d1b-arries-its-instant-D201-§6--desktop-1280`; this run carried 7 context file(s); of the same spec: none

### ad-page-doors.spec.ts › AD PAGE DOORS — M1 (bundle 19 turn 4) › AP-21 the sellers cap: ten distinct sellers a day, flagged for staff (D201 §6a)

- Source: `repeat`
- Project: `desktop-1280`

```text
Error: [e2e:door] reveal_listing_contact: the call failed: contactHeld
--- further error 1 ---
Error: [e2e:door] reveal_listing_contact: the call failed: contactHeld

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
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/ad-page-doors.spec.ts:516:5
```

Context: context file not found for `ad-page-doors-AD-PAGE-DOORS-M1-bundle-19-turn-4-AP-21-the-sellers-cap-ten-distinct-sellers-a-day-flagged-for-staff-D201-6a-desktop-1280` — Playwright's name `ad-page-doors-AD-PAGE-DOOR-e79e7-flagged-for-staff-D201-§6a--desktop-1280`; this run carried 7 context file(s); of the same spec: none

### ad-page-doors.spec.ts › AD PAGE DOORS — M1 (bundle 19 turn 4) › AP-22 a new account is held to five reveals its first day (D201 §6b)

- Source: `repeat`
- Project: `desktop-1280`

```text
Error: expect(received).toBeNull()

Received: "contactHeld"
--- further error 1 ---
Error: expect(received).toBeNull()

Received: "contactHeld"

  574 |         p_public_id: await publicIdOf(ads[i]!.id),
  575 |       });
> 576 |       expect(reached.error).toBeNull();
      |                             ^
  577 |       expect((reached.data as Row)["ok"]).toBe(true);
  578 |     }
  579 |     const sixth = await asBuyer.rpc("reveal_listing_contact", {
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/ad-page-doors.spec.ts:576:29
```

Context: context file not found for `ad-page-doors-AD-PAGE-DOORS-M1-bundle-19-turn-4-AP-22-a-new-account-is-held-to-five-reveals-its-first-day-D201-6b-desktop-1280` — Playwright's name `ad-page-doors-AD-PAGE-DOOR-6db67-als-its-first-day-D201-§6b--desktop-1280`; this run carried 7 context file(s); of the same spec: none

### ad-page-doors.spec.ts › AD PAGE DOORS — M1 (bundle 19 turn 4) › AP-20 the reveal by public id: the owner gets his channels with no row; a buyer gets them with one row a day; a sold or unknown ad is not available; the row carries its instant (D201 §6)

- Source: `repeat`
- Project: `desktop-1280`

```text
Error: expect(received).toBeNull()

Received: "contactHeld"
--- further error 1 ---
Error: expect(received).toBeNull()

Received: "contactHeld"

  451 |     const before = Date.now() - 60_000;
  452 |     const first = await buyer.rpc("reveal_listing_contact", { p_public_id: publicId });
> 453 |     expect(first.error).toBeNull();
      |                         ^
  454 |     expect((first.data as Row)["ok"]).toBe(true);
  455 |     const countryRead = await adminClient()
  456 |       .from("contact_reveals")
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/ad-page-doors.spec.ts:453:25
```

Context: context file not found for `ad-page-doors-AD-PAGE-DOORS-M1-bundle-19-turn-4-AP-20-the-reveal-by-public-id-the-owner-gets-his-channels-with-no-row-a-buyer-gets-them-with-one-row-a-day-a-sold-or-unknown-ad-is-not-available-the-row-carries-its-instant-D201-6-desktop-1280` — Playwright's name `ad-page-doors-AD-PAGE-DOOR-11d1b-arries-its-instant-D201-§6--desktop-1280`; this run carried 7 context file(s); of the same spec: none

### ad-page-doors.spec.ts › AD PAGE DOORS — M1 (bundle 19 turn 4) › AP-21 the sellers cap: ten distinct sellers a day, flagged for staff (D201 §6a)

- Source: `repeat`
- Project: `desktop-1280`

```text
Error: [e2e:door] reveal_listing_contact: the call failed: contactHeld
--- further error 1 ---
Error: [e2e:door] reveal_listing_contact: the call failed: contactHeld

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
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/ad-page-doors.spec.ts:516:5
```

Context: context file not found for `ad-page-doors-AD-PAGE-DOORS-M1-bundle-19-turn-4-AP-21-the-sellers-cap-ten-distinct-sellers-a-day-flagged-for-staff-D201-6a-desktop-1280` — Playwright's name `ad-page-doors-AD-PAGE-DOOR-e79e7-flagged-for-staff-D201-§6a--desktop-1280`; this run carried 7 context file(s); of the same spec: none

### ad-page-doors.spec.ts › AD PAGE DOORS — M1 (bundle 19 turn 4) › AP-22 a new account is held to five reveals its first day (D201 §6b)

- Source: `repeat`
- Project: `desktop-1280`

```text
Error: expect(received).toBeNull()

Received: "contactHeld"
--- further error 1 ---
Error: expect(received).toBeNull()

Received: "contactHeld"

  574 |         p_public_id: await publicIdOf(ads[i]!.id),
  575 |       });
> 576 |       expect(reached.error).toBeNull();
      |                             ^
  577 |       expect((reached.data as Row)["ok"]).toBe(true);
  578 |     }
  579 |     const sixth = await asBuyer.rpc("reveal_listing_contact", {
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/ad-page-doors.spec.ts:576:29
```

Context: context file not found for `ad-page-doors-AD-PAGE-DOORS-M1-bundle-19-turn-4-AP-22-a-new-account-is-held-to-five-reveals-its-first-day-D201-6b-desktop-1280` — Playwright's name `ad-page-doors-AD-PAGE-DOOR-6db67-als-its-first-day-D201-§6b--desktop-1280`; this run carried 7 context file(s); of the same spec: none

### ad-page.spec.ts › AD PAGE — the buyer's page (bundle 19 turn 5) › AP-23 a signed-in buyer taps Show contact; a signed-out visitor returns to the block after sign-in (D201 §6)

- Source: `repeat`
- Project: `mobile-360`

```text
Error: expect(locator).toHaveAttribute(expected) failed

Locator: getByTestId('listing-contact-phone')
Expected: "tel:+251911000001"
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toHaveAttribute" with timeout 10000ms
  - waiting for getByTestId('listing-contact-phone')

--- further error 1 ---
Error: expect(locator).toHaveAttribute(expected) failed

Locator: getByTestId('listing-contact-phone')
Expected: "tel:+251911000001"
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toHaveAttribute" with timeout 10000ms
  - waiting for getByTestId('listing-contact-phone')


  444 |     await expect(page.locator("body")).not.toContainText("scratch_seller");
  445 |     await page.getByTestId("listing-contact-show").click();
> 446 |     await expect(page.getByTestId("listing-contact-phone")).toHaveAttribute(
      |                                                             ^
  447 |       "href",
  448 |       "tel:+251911000001",
  449 |     );
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/ad-page.spec.ts:446:61
```

Context: context file not found for `ad-page-AD-PAGE-the-buyer-s-page-bundle-19-turn-5-AP-23-a-signed-in-buyer-taps-Show-contact-a-signed-out-visitor-returns-to-the-block-after-sign-in-D201-6-mobile-360` — Playwright's name `ad-page-AD-PAGE-—-the-buye-dcd04-lock-after-sign-in-D201-§6--mobile-360`; this run carried 7 context file(s); of the same spec: `ad-page-AD-PAGE-—-the-buye-dcd04-lock-after-sign-in-D201-§6--desktop-1280-repeat1`, `ad-page-AD-PAGE-—-the-buye-dcd04-lock-after-sign-in-D201-§6--mobile-360-repeat1`, `ad-page-AD-PAGE-—-the-buye-dcd04-lock-after-sign-in-D201-§6--desktop-1280`

### ad-page.spec.ts › AD PAGE — the buyer's page (bundle 19 turn 5) › AP-23 a signed-in buyer taps Show contact; a signed-out visitor returns to the block after sign-in (D201 §6)

- Source: `repeat`
- Project: `desktop-1280`

```text
Error: expect(locator).toHaveAttribute(expected) failed

Locator: getByTestId('listing-contact-phone')
Expected: "tel:+251911000001"
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toHaveAttribute" with timeout 10000ms
  - waiting for getByTestId('listing-contact-phone')

--- further error 1 ---
Error: expect(locator).toHaveAttribute(expected) failed

Locator: getByTestId('listing-contact-phone')
Expected: "tel:+251911000001"
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toHaveAttribute" with timeout 10000ms
  - waiting for getByTestId('listing-contact-phone')


  444 |     await expect(page.locator("body")).not.toContainText("scratch_seller");
  445 |     await page.getByTestId("listing-contact-show").click();
> 446 |     await expect(page.getByTestId("listing-contact-phone")).toHaveAttribute(
      |                                                             ^
  447 |       "href",
  448 |       "tel:+251911000001",
  449 |     );
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/ad-page.spec.ts:446:61
```

Context:

```text
            - generic [ref=e368]: Contact
      - navigation "Help" [ref=e369]:
        - heading "Help" [level=2] [ref=e370]
        - list [ref=e371]:
          - listitem [ref=e372]:
            - generic [ref=e373]: Safety
          - listitem [ref=e374]:
            - link "Why ads are refused" [ref=e375] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e376]:
        - heading "Legal" [level=2] [ref=e377]
        - list [ref=e378]:
          - listitem [ref=e379]:
            - link "Terms" [ref=e380] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e381]:
            - link "Privacy" [ref=e382] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e384]: © 2026 ethio.com — All rights reserved.
```
```

### ad-page.spec.ts › AD PAGE — the buyer's page (bundle 19 turn 5) › AP-23 a signed-in buyer taps Show contact; a signed-out visitor returns to the block after sign-in (D201 §6)

- Source: `repeat`
- Project: `desktop-1280`

```text
Error: expect(locator).toHaveAttribute(expected) failed

Locator: getByTestId('listing-contact-phone')
Expected: "tel:+251911000001"
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toHaveAttribute" with timeout 10000ms
  - waiting for getByTestId('listing-contact-phone')

--- further error 1 ---
Error: expect(locator).toHaveAttribute(expected) failed

Locator: getByTestId('listing-contact-phone')
Expected: "tel:+251911000001"
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toHaveAttribute" with timeout 10000ms
  - waiting for getByTestId('listing-contact-phone')


  444 |     await expect(page.locator("body")).not.toContainText("scratch_seller");
  445 |     await page.getByTestId("listing-contact-show").click();
> 446 |     await expect(page.getByTestId("listing-contact-phone")).toHaveAttribute(
      |                                                             ^
  447 |       "href",
  448 |       "tel:+251911000001",
  449 |     );
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/ad-page.spec.ts:446:61
```

Context:

```text
            - generic [ref=e368]: Contact
      - navigation "Help" [ref=e369]:
        - heading "Help" [level=2] [ref=e370]
        - list [ref=e371]:
          - listitem [ref=e372]:
            - generic [ref=e373]: Safety
          - listitem [ref=e374]:
            - link "Why ads are refused" [ref=e375] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e376]:
        - heading "Legal" [level=2] [ref=e377]
        - list [ref=e378]:
          - listitem [ref=e379]:
            - link "Terms" [ref=e380] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e381]:
            - link "Privacy" [ref=e382] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e384]: © 2026 ethio.com — All rights reserved.
```
```

### messages-judge.spec.ts › MESSAGES — judged before the other person reads (stage 3, b2) › MSJ-3 a message the judge never answered is delivered by the fallback once both people have written and the sender is trusted and its language proven

- Source: `repeat`
- Project: `mobile-360`

```text
Error: MSJ-3: the fallback delivers

expect(received).toBe(expected) // Object.is equality

Expected: "delivered"
Received: "pending"
--- further error 1 ---
Error: MSJ-3: the fallback delivers

expect(received).toBe(expected) // Object.is equality

Expected: "delivered"
Received: "pending"

  363 |     const late = await db.rpc("message_fallback", { p_message: waiting.id });
  364 |     expect(late.error, "MSJ-3: the fallback after the proof").toBeNull();
> 365 |     expect(late.data, "MSJ-3: the fallback delivers").toBe("delivered");
      |                                                       ^
  366 |     const delivered = await messageOf(third, "MSJ-3 delivered");
  367 |     expect(delivered.row, "MSJ-3: delivered by the fallback, not judged").toMatchObject({
  368 |       state: "delivered",
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-judge.spec.ts:365:55
```

Context: context file not found for `messages-judge-MESSAGES-judged-before-the-other-person-reads-stage-3-b2-MSJ-3-a-message-the-judge-never-answered-is-delivered-by-the-fallback-once-both-people-have-written-and-the-sender-is-trusted-and-its-language-proven-mobile-360` — Playwright's name `messages-judge-MESSAGES-—--7ae5c-ted-and-its-language-proven-mobile-360`; this run carried 7 context file(s); of the same spec: none

### messages-judge.spec.ts › MESSAGES — judged before the other person reads (stage 3, b2) › MSJ-3 a message the judge never answered is delivered by the fallback once both people have written and the sender is trusted and its language proven

- Source: `repeat`
- Project: `mobile-360`

```text
Error: MSJ-3: the fallback delivers

expect(received).toBe(expected) // Object.is equality

Expected: "delivered"
Received: "pending"
--- further error 1 ---
Error: MSJ-3: the fallback delivers

expect(received).toBe(expected) // Object.is equality

Expected: "delivered"
Received: "pending"

  363 |     const late = await db.rpc("message_fallback", { p_message: waiting.id });
  364 |     expect(late.error, "MSJ-3: the fallback after the proof").toBeNull();
> 365 |     expect(late.data, "MSJ-3: the fallback delivers").toBe("delivered");
      |                                                       ^
  366 |     const delivered = await messageOf(third, "MSJ-3 delivered");
  367 |     expect(delivered.row, "MSJ-3: delivered by the fallback, not judged").toMatchObject({
  368 |       state: "delivered",
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-judge.spec.ts:365:55
```

Context: context file not found for `messages-judge-MESSAGES-judged-before-the-other-person-reads-stage-3-b2-MSJ-3-a-message-the-judge-never-answered-is-delivered-by-the-fallback-once-both-people-have-written-and-the-sender-is-trusted-and-its-language-proven-mobile-360` — Playwright's name `messages-judge-MESSAGES-—--7ae5c-ted-and-its-language-proven-mobile-360`; this run carried 7 context file(s); of the same spec: none

### messages-judge.spec.ts › MESSAGES — judged before the other person reads (stage 3, b2) › MSJ-3 a message the judge never answered is delivered by the fallback once both people have written and the sender is trusted and its language proven

- Source: `repeat`
- Project: `desktop-1280`

```text
Error: MSJ-3: the fallback delivers

expect(received).toBe(expected) // Object.is equality

Expected: "delivered"
Received: "pending"
--- further error 1 ---
Error: MSJ-3: the fallback delivers

expect(received).toBe(expected) // Object.is equality

Expected: "delivered"
Received: "pending"

  363 |     const late = await db.rpc("message_fallback", { p_message: waiting.id });
  364 |     expect(late.error, "MSJ-3: the fallback after the proof").toBeNull();
> 365 |     expect(late.data, "MSJ-3: the fallback delivers").toBe("delivered");
      |                                                       ^
  366 |     const delivered = await messageOf(third, "MSJ-3 delivered");
  367 |     expect(delivered.row, "MSJ-3: delivered by the fallback, not judged").toMatchObject({
  368 |       state: "delivered",
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-judge.spec.ts:365:55
```

Context: context file not found for `messages-judge-MESSAGES-judged-before-the-other-person-reads-stage-3-b2-MSJ-3-a-message-the-judge-never-answered-is-delivered-by-the-fallback-once-both-people-have-written-and-the-sender-is-trusted-and-its-language-proven-desktop-1280` — Playwright's name `messages-judge-MESSAGES-—--7ae5c-ted-and-its-language-proven-desktop-1280`; this run carried 7 context file(s); of the same spec: none

### messages-judge.spec.ts › MESSAGES — judged before the other person reads (stage 3, b2) › MSJ-3 a message the judge never answered is delivered by the fallback once both people have written and the sender is trusted and its language proven

- Source: `repeat`
- Project: `desktop-1280`

```text
Error: MSJ-3: the fallback delivers

expect(received).toBe(expected) // Object.is equality

Expected: "delivered"
Received: "pending"
--- further error 1 ---
Error: MSJ-3: the fallback delivers

expect(received).toBe(expected) // Object.is equality

Expected: "delivered"
Received: "pending"

  363 |     const late = await db.rpc("message_fallback", { p_message: waiting.id });
  364 |     expect(late.error, "MSJ-3: the fallback after the proof").toBeNull();
> 365 |     expect(late.data, "MSJ-3: the fallback delivers").toBe("delivered");
      |                                                       ^
  366 |     const delivered = await messageOf(third, "MSJ-3 delivered");
  367 |     expect(delivered.row, "MSJ-3: delivered by the fallback, not judged").toMatchObject({
  368 |       state: "delivered",
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-judge.spec.ts:365:55
```

Context: context file not found for `messages-judge-MESSAGES-judged-before-the-other-person-reads-stage-3-b2-MSJ-3-a-message-the-judge-never-answered-is-delivered-by-the-fallback-once-both-people-have-written-and-the-sender-is-trusted-and-its-language-proven-desktop-1280` — Playwright's name `messages-judge-MESSAGES-—--7ae5c-ted-and-its-language-proven-desktop-1280`; this run carried 7 context file(s); of the same spec: none

### notice-control.spec.ts › NOTICE CONTROL — the panels' notices, a person's settings and the control page's doors (stage 3, a1) › NCT-7 the rows of notice_events hold, for every event of the events file, a group, a priority and a panel of contract 1's words, and every row of notice_event_channels is enabled

- Source: `repeat`
- Project: `mobile-360`

```text
Error: NCT-7: ads.saved_gone holds contract 1's values

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 0

  Object {
    "group": "ads",
    "locked": false,
-   "may_mute": true,
    "panel": "account",
    "priority": "routine",
  }
--- further error 1 ---
Error: NCT-7: ads.saved_gone holds contract 1's values

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 0

  Object {
    "group": "ads",
    "locked": false,
-   "may_mute": true,
    "panel": "account",
    "priority": "routine",
  }

  564 |         { group: row?.grp, priority: row?.priority, panel: row?.panel, locked: row?.locked },
  565 |         `NCT-7: ${event} holds contract 1's values`,
> 566 |       ).toEqual(control);
      |         ^
  567 |     }
```

Context: context file not found for `notice-control-NOTICE-CONTROL-the-panels-notices-a-person-s-settings-and-the-control-page-s-doors-stage-3-a1-NCT-7-the-rows-of-notice_events-hold-for-every-event-of-the-events-file-a-group-a-priority-and-a-panel-of-contract-1-s-words-and-every-row-of-notice_event_channels-is-enabled-mobile-360` — Playwright's name `notice-control-NOTICE-CONT-17b18-e-event-channels-is-enabled-mobile-360`; this run carried 7 context file(s); of the same spec: none

### notice-control.spec.ts › NOTICE CONTROL — the panels' notices, a person's settings and the control page's doors (stage 3, a1) › NCT-7 the rows of notice_events hold, for every event of the events file, a group, a priority and a panel of contract 1's words, and every row of notice_event_channels is enabled

- Source: `repeat`
- Project: `mobile-360`

```text
Error: NCT-7: ads.saved_gone holds contract 1's values

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 0

  Object {
    "group": "ads",
    "locked": false,
-   "may_mute": true,
    "panel": "account",
    "priority": "routine",
  }
--- further error 1 ---
Error: NCT-7: ads.saved_gone holds contract 1's values

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 0

  Object {
    "group": "ads",
    "locked": false,
-   "may_mute": true,
    "panel": "account",
    "priority": "routine",
  }

  564 |         { group: row?.grp, priority: row?.priority, panel: row?.panel, locked: row?.locked },
  565 |         `NCT-7: ${event} holds contract 1's values`,
> 566 |       ).toEqual(control);
      |         ^
  567 |     }
```

Context: context file not found for `notice-control-NOTICE-CONTROL-the-panels-notices-a-person-s-settings-and-the-control-page-s-doors-stage-3-a1-NCT-7-the-rows-of-notice_events-hold-for-every-event-of-the-events-file-a-group-a-priority-and-a-panel-of-contract-1-s-words-and-every-row-of-notice_event_channels-is-enabled-mobile-360` — Playwright's name `notice-control-NOTICE-CONT-17b18-e-event-channels-is-enabled-mobile-360`; this run carried 7 context file(s); of the same spec: none

### notice-control.spec.ts › NOTICE CONTROL — the panels' notices, a person's settings and the control page's doors (stage 3, a1) › NCT-7 the rows of notice_events hold, for every event of the events file, a group, a priority and a panel of contract 1's words, and every row of notice_event_channels is enabled

- Source: `repeat`
- Project: `desktop-1280`

```text
Error: NCT-7: ads.saved_gone holds contract 1's values

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 0

  Object {
    "group": "ads",
    "locked": false,
-   "may_mute": true,
    "panel": "account",
    "priority": "routine",
  }
--- further error 1 ---
Error: NCT-7: ads.saved_gone holds contract 1's values

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 0

  Object {
    "group": "ads",
    "locked": false,
-   "may_mute": true,
    "panel": "account",
    "priority": "routine",
  }

  564 |         { group: row?.grp, priority: row?.priority, panel: row?.panel, locked: row?.locked },
  565 |         `NCT-7: ${event} holds contract 1's values`,
> 566 |       ).toEqual(control);
      |         ^
  567 |     }
```

Context: context file not found for `notice-control-NOTICE-CONTROL-the-panels-notices-a-person-s-settings-and-the-control-page-s-doors-stage-3-a1-NCT-7-the-rows-of-notice_events-hold-for-every-event-of-the-events-file-a-group-a-priority-and-a-panel-of-contract-1-s-words-and-every-row-of-notice_event_channels-is-enabled-desktop-1280` — Playwright's name `notice-control-NOTICE-CONT-17b18-e-event-channels-is-enabled-desktop-1280`; this run carried 7 context file(s); of the same spec: none

### notice-control.spec.ts › NOTICE CONTROL — the panels' notices, a person's settings and the control page's doors (stage 3, a1) › NCT-7 the rows of notice_events hold, for every event of the events file, a group, a priority and a panel of contract 1's words, and every row of notice_event_channels is enabled

- Source: `repeat`
- Project: `desktop-1280`

```text
Error: NCT-7: ads.saved_gone holds contract 1's values

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 0

  Object {
    "group": "ads",
    "locked": false,
-   "may_mute": true,
    "panel": "account",
    "priority": "routine",
  }
--- further error 1 ---
Error: NCT-7: ads.saved_gone holds contract 1's values

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 0

  Object {
    "group": "ads",
    "locked": false,
-   "may_mute": true,
    "panel": "account",
    "priority": "routine",
  }

  564 |         { group: row?.grp, priority: row?.priority, panel: row?.panel, locked: row?.locked },
  565 |         `NCT-7: ${event} holds contract 1's values`,
> 566 |       ).toEqual(control);
      |         ^
  567 |     }
```

Context: context file not found for `notice-control-NOTICE-CONTROL-the-panels-notices-a-person-s-settings-and-the-control-page-s-doors-stage-3-a1-NCT-7-the-rows-of-notice_events-hold-for-every-event-of-the-events-file-a-group-a-priority-and-a-panel-of-contract-1-s-words-and-every-row-of-notice_event_channels-is-enabled-desktop-1280` — Playwright's name `notice-control-NOTICE-CONT-17b18-e-event-channels-is-enabled-desktop-1280`; this run carried 7 context file(s); of the same spec: none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

80 line(s), 30 message(s): 3 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 9 | shard 11, shard 14 |
| `screening-start screening job [account id] first refused transport` | 6 | shard 3, shard 11, shard 13 |
| `categories badHeader` (quiet) | 4 | shard 10, shard 15 |
| `categories wrongFile` (quiet) | 4 | shard 10, shard 15 |
| `definitions badHeader` (quiet) | 4 | shard 1, shard 15 |
| `definitions wrongFile` (quiet) | 4 | shard 1, shard 15 |
| `screening-start screening job [account id] second refused transport` | 3 | shard 13 |
| `categories file too large` (quiet) | 2 | shard 15 |
| `categories nulByte` (quiet) | 2 | shard 15 |
| `categories unknownColumn` (quiet) | 2 | shard 15 |
| `countries badHeader` (quiet) | 2 | shard 15 |
| `countries nulByte` (quiet) | 2 | shard 15 |
| `countries tooManyRows` (quiet) | 2 | shard 15 |
| `countries unknownColumn` (quiet) | 2 | shard 15 |
| `countries wrongFile` (quiet) | 2 | shard 15 |
| `definitions nulByte` (quiet) | 2 | shard 15 |
| `definitions tooManyRows` (quiet) | 2 | shard 15 |
| `definitions unknownColumn` (quiet) | 2 | shard 15 |
| `links unknownColumn` (quiet) | 2 | shard 15 |
| `locations badHeader` (quiet) | 2 | shard 15 |
| `locations file too large` (quiet) | 2 | shard 15 |
| `locations nulByte` (quiet) | 2 | shard 15 |
| `locations unknownColumn` (quiet) | 2 | shard 15 |
| `locations wrongFile` (quiet) | 2 | shard 15 |
| `strings badHeader` (quiet) | 2 | shard 15 |
| `strings emptyFile` (quiet) | 2 | shard 15 |
| `strings nulByte` (quiet) | 2 | shard 15 |
| `strings tooManyRows` (quiet) | 2 | shard 15 |
| `strings unknownColumn` (quiet) | 2 | shard 15 |
| `strings wrongFile` (quiet) | 2 | shard 15 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 9 · Sources: shard 11, shard 14
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · PR-4 identity: the alias is saved, and a second seller cannot take it ×2 · PR-47 the photo storage takes nothing from a seller's own client; only the serve ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 6 · Sources: shard 3, shard 11, shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · FS-9 four listings in the chosen place: no card after them until the list ends,  ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 3 · Sources: shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · FS-13 each wider place is headed in its own name: the region, then the country ( ×1 · FS-8 the home page invites in the chosen place, naming the place alone ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-7 admin_user_legal_history shows staff the person's acceptances and legal e-m ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 172 of 172

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-20T07:47:25.761Z | 5.5 min |
| email | 2026-12-20T07:46:59.850Z | 0.3 min |
| webkit | 2026-12-20T07:48:25.433Z | 14.6 min |
| shard 1 | 2026-12-20T07:47:15.709Z | 9.4 min |
| shard 2 | 2026-12-20T07:47:24.862Z | 8.6 min |
| shard 3 | 2026-12-20T07:47:56.938Z | 8.8 min |
| shard 4 | 2026-12-20T07:48:59.035Z | 9.3 min |
| shard 5 | 2026-12-20T07:47:20.727Z | 8.8 min |
| shard 6 | 2026-12-20T07:50:15.862Z | 8.1 min |
| shard 7 | 2026-12-20T07:50:58.713Z | 8.1 min |
| shard 8 | 2026-12-20T07:47:50.971Z | 7.7 min |
| shard 9 | 2026-12-20T07:47:54.862Z | 9.5 min |
| shard 10 | 2026-12-20T07:47:13.924Z | 9.3 min |
| shard 11 | 2026-12-20T07:48:27.055Z | 10.1 min |
| shard 12 | 2026-12-20T07:48:11.938Z | 8.0 min |
| shard 13 | 2026-12-20T07:47:32.099Z | 8.5 min |
| shard 14 | 2026-12-20T07:48:12.733Z | 10.9 min |
| shard 15 | 2026-12-20T07:48:55.735Z | 8.2 min |
| shard 16 | 2026-12-20T07:47:33.925Z | 9.0 min |
| repeat | 2026-12-20T07:48:16.635Z | 13.4 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `ad-page.spec.ts` | 312 | 13.0 min | webkit, shard 1, repeat |
| `shell.spec.ts` | 234 | 9.5 min | shard 1 |
| `failure-crawl-member-listings.spec.ts` | 14 | 8.6 min | shard 3 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 7.9 min | shard 2 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.7 min | shard 4 |
| `dialogs.spec.ts` | 36 | 6.9 min | webkit, shard 10 |
| `admin-translations-console.spec.ts` | 48 | 6.9 min | smoke, shard 9 |
| `admin-listings.spec.ts` | 82 | 6.8 min | webkit, shard 5 |
| `admin-roles.spec.ts` | 32 | 6.8 min | shard 11 |
| `admin-attributes-library.spec.ts` | 42 | 6.3 min | shard 6 |
| `post-wizard-specs.spec.ts` | 82 | 6.3 min | shard 14 |
| `photo-pipeline.spec.ts` | 74 | 6.0 min | webkit, shard 14 |
| `admin-services.spec.ts` | 48 | 6.0 min | smoke, shard 8 |
| `auth-signout.spec.ts` | 48 | 5.8 min | webkit, shard 15 |
| `admin-screening.spec.ts` | 64 | 5.6 min | webkit, shard 13 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.3 min | shard 10 |
| `admin-locations.spec.ts` | 46 | 5.1 min | shard 7 |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 13 |
| `import-security.spec.ts` | 36 | 5.0 min | shard 15 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.0 min | shard 16 |
| `admin-users.spec.ts` | 28 | 4.8 min | shard 14 |
| `admin-categories-console.spec.ts` | 34 | 4.7 min | shard 12 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.5 min | shard 11 |
| `post-wizard-place.spec.ts` | 40 | 4.4 min | shard 16 |
| `admin-attributes-links.spec.ts` | 34 | 4.2 min | shard 12 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.2 min | shard 9 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.1 min | shard 5 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.0 min | shard 10 |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 2 |
| `failure-crawl-public.spec.ts` | 30 | 3.9 min | shard 7 |
| `post-wizard-where.spec.ts` | 32 | 3.8 min | shard 16 |
| `admin-attributes-editor.spec.ts` | 36 | 3.7 min | shard 4 |
| `posting-routes.spec.ts` | 80 | 3.6 min | shard 11 |
| `admin-monetisation.spec.ts` | 34 | 3.6 min | smoke, shard 7 |
| `admin-translations-governance.spec.ts` | 32 | 3.6 min | smoke, shard 12 |
| `my-listings-ad.spec.ts` | 38 | 3.5 min | shard 3 |
| `mfa-stepup.spec.ts` | 28 | 3.5 min | webkit, shard 8 |
| `legal-admin.spec.ts` | 48 | 3.5 min | shard 9 |
| `post-wizard-category.spec.ts` | 54 | 3.4 min | webkit, shard 3 |
| `post-wizard-pricing.spec.ts` | 52 | 3.3 min | shard 6 |
| `choice-lists.spec.ts` | 96 | 3.1 min | shard 8 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.1 min | shard 10 |
| `failure-crawl-member-public.spec.ts` | 16 | 2.9 min | shard 13 |
| `admin-attributes-safety.spec.ts` | 18 | 2.8 min | shard 4 |
| `sage-ad-page.spec.ts` | 34 | 2.7 min | webkit, shard 4 |
| `post-wizard-resets.spec.ts` | 34 | 2.6 min | shard 6 |
| `sage-bands.spec.ts` | 76 | 2.6 min | shard 12 |
| `admin-guides.spec.ts` | 24 | 2.4 min | shard 5 |
| `admin-countries.spec.ts` | 20 | 2.4 min | smoke, shard 6 |
| `legal-certify.spec.ts` | 50 | 2.4 min | shard 13 |
| `failure-crawl-member-account.spec.ts` | 18 | 2.3 min | shard 2 |
| `one-line-slots-admin.spec.ts` | 20 | 2.2 min | shard 15 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 15 |
| `admin-audit.spec.ts` | 18 | 2.1 min | shard 7 |
| `admin-categories-home.spec.ts` | 10 | 2.0 min | shard 11 |
| `sage-tiers.spec.ts` | 52 | 1.9 min | webkit, shard 5 |
| `admin-shell.spec.ts` | 12 | 1.8 min | shard 16 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 16 |
| `admin-attributes-import.spec.ts` | 40 | 1.6 min | shard 1 |
| `my-listings-promote.spec.ts` | 10 | 1.5 min | shard 14 |
| `ad-page-doors.spec.ts` | 90 | 1.4 min | shard 9, repeat |
| `press.spec.ts` | 22 | 1.4 min | shard 9 |
| `my-listings-page.spec.ts` | 24 | 1.3 min | webkit, shard 14 |
| `phone-frame.spec.ts` | 28 | 1.3 min | shard 8 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 3 |
| `user-guides.spec.ts` | 20 | 1.0 min | shard 5 |
| `screening-pipeline.spec.ts` | 46 | 1.0 min | smoke, shard 4 |
| `sage-cards.spec.ts` | 40 | 1.0 min | webkit, shard 13 |
| `sage-shell.spec.ts` | 80 | 1.0 min | shard 11 |
| `my-listings-levels.spec.ts` | 28 | 0.9 min | shard 14 |
| `my-listings-screening.spec.ts` | 14 | 0.9 min | shard 9 |
| `staff-gate.spec.ts` | 6 | 0.9 min | shard 1 |
| `admin-screening-reject.spec.ts` | 10 | 0.8 min | shard 16 |
| `house-style.spec.ts` | 18 | 0.8 min | shard 1 |
| `notifications-core.spec.ts` | 60 | 0.8 min | shard 2, repeat |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 2 |
| `settings.spec.ts` | 16 | 0.7 min | shard 5 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 12 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 16 |
| `legal-doors.spec.ts` | 34 | 0.7 min | smoke, shard 13 |
| `notice-control.spec.ts` | 42 | 0.7 min | shard 6, repeat |
| `messages-safety.spec.ts` | 48 | 0.7 min | shard 3, repeat |
| `locations-tree.spec.ts` | 8 | 0.6 min | shard 8 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 12 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 7 |
| `posting-routes-catalog.spec.ts` | 18 | 0.6 min | shard 2 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 11 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 9 |
| `permissions-move.spec.ts` | 6 | 0.5 min | shard 6 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 10 |
| `posting-routes-dials.spec.ts` | 14 | 0.5 min | shard 11 |
| `account-saved.spec.ts` | 12 | 0.5 min | shard 9, repeat |
| `my-listings-doors.spec.ts` | 28 | 0.5 min | shard 3 |
| `messages-judge.spec.ts` | 36 | 0.5 min | shard 8, repeat |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 14 |
| `ad-translation-jobs.spec.ts` | 48 | 0.5 min | smoke, shard 16, repeat |
| `ad-translation-counts.spec.ts` | 42 | 0.5 min | smoke, shard 2, repeat |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 5 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 8 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 4 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 6 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 12 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 1 |
| `messages-seller-tools.spec.ts` | 36 | 0.4 min | shard 15, repeat |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 7 |
| `admin-ai-calls.spec.ts` | 6 | 0.4 min | shard 15, repeat |
| `breadcrumbs.spec.ts` | 6 | 0.3 min | shard 7 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 14 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 4 |
| `screening-judge.spec.ts` | 24 | 0.3 min | shard 13 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 15 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 8 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 3 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 10 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 2 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 16 |
| `auth-callback.spec.ts` | 12 | 0.3 min | shard 3, repeat |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 5 |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 12 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 2 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `error-reports.spec.ts` | 12 | 0.2 min | shard 13, repeat |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 11 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 15 |
| `messages-deny.spec.ts` | 16 | 0.2 min | shard 4 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 6 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 7 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 9 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 10 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 8 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 1 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 6 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 5 |
| `ad-page-layout.spec.ts` | 6 | 0.2 min | shard 5, repeat |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 10 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 12 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 3 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 11 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 14 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 15 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 14 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 9 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 13 |
| `auth-google.spec.ts` | 6 | 0.1 min | shard 9, repeat |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 4 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 2 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 7 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 1 |
| `offline.spec.ts` | 2 | 0.1 min | shard 6 |
| `feed-bench-path.spec.ts` | 2 | 0.0 min | shard 10 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 12 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 10 |
| `geo.spec.ts` | 10 | 0.0 min | shard 8 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 16 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 300.7 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 133.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 113.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 105.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 90.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 76.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 75.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 75.0 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 73.4 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 71.9 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 66.7 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 66.7 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-75 /admin/legal/$versionId as staff: loads clean and says every failed read | mobile-360 | 65.0 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 64.6 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-85 /admin/safety/policy as staff: loads clean and says every failed read | mobile-360 | 59.4 s |

## Post-test errors: smoke

smoke: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 1, fresh 7)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 8 user(s) owned by process 50597882585-localproof
```

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 50597882585-local-email
```

## Post-test errors: webkit

webkit: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 2, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 4 user(s) owned by process 50597882585-local-webkit
```

## Post-test errors: shard 1

shard 1: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 17 (pool 4, fresh 13)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 13 user(s) owned by process 50597882585-local-1
```

## Post-test errors: shard 2

shard 2: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 51 (pool 4, fresh 47)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 51 user(s) owned by process 50597882585-local-2
```

## Post-test errors: shard 3

shard 3: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 38 (pool 3, fresh 35)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 41 user(s) owned by process 50597882585-local-3
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 100 (pool 4, fresh 96)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 107 user(s) owned by process 50597882585-local-4
```

## Post-test errors: shard 5

shard 5: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 10 (pool 4, fresh 6)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 50597882585-local-5
```

## Post-test errors: shard 6

shard 6: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 36 (pool 4, fresh 32)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 35 user(s) owned by process 50597882585-local-6
```

## Post-test errors: shard 7

shard 7: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 17 (pool 4, fresh 13)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 13 user(s) owned by process 50597882585-local-7
```

## Post-test errors: shard 8

shard 8: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 64 (pool 3, fresh 61)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 85 user(s) owned by process 50597882585-local-8
```

## Post-test errors: shard 9

shard 9: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 16 (pool 4, fresh 12)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 17 user(s) owned by process 50597882585-local-9
```

## Post-test errors: shard 10

shard 10: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 50597882585-local-10
```

## Post-test errors: shard 11

shard 11: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 9 (pool 4, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 50597882585-local-11
```

## Post-test errors: shard 12

shard 12: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 20 (pool 4, fresh 16)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 17 user(s) owned by process 50597882585-local-12
```

## Post-test errors: shard 13

shard 13: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 16 (pool 4, fresh 12)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 33 user(s) owned by process 50597882585-local-13
```

## Post-test errors: shard 14

shard 14: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 12 (pool 4, fresh 8)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 23 user(s) owned by process 50597882585-local-14
```

## Post-test errors: shard 15

shard 15: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 44 (pool 2, fresh 42)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 47 user(s) owned by process 50597882585-local-15
```

## Post-test errors: shard 16

shard 16: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 4, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 50597882585-local-16
```

## Post-test errors: repeat

repeat: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 292 (pool 2, fresh 290)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 334 user(s) owned by process 50597882585-local-repeat
[e2e:teardown] accounts signed in this run: 10 (pool 1, fresh 9)
[e2e:teardown] deleted 10 user(s) owned by process 50597882585-local-repeat
```

## Server errors: shard 6

No `[ssr-error]` lines in the `shard 6` log (or no log was uploaded).

## Client errors: shard 6

No `[client-error]` lines in the `shard 6` log (or no log was uploaded).

## Server errors: shard 8

No `[ssr-error]` lines in the `shard 8` log (or no log was uploaded).

## Client errors: shard 8

No `[client-error]` lines in the `shard 8` log (or no log was uploaded).

## Server errors: shard 13

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport ×2
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport ×2
```

## Client errors: shard 13

```text
[client-error] console.error: Failed to load resource: the server responded with a status of 400 () ×2
[client-error] HTTP 400 POST /rest/v1/rpc/reveal_listing_contact ({"ok": false, "code": "P0D01", "hint": null, "details": null, "message": "acceptanceRequired", "refusals": [{"reason": "acceptanceRequired"}]})
[client-error] HTTP 400 POST /rest/v1/rpc/reveal_listing_contact ({"ok": false, "code": "P0D01", "hint": null, "details": null, "message": "contactHeld", "refusals": [{"reason": "contactHeld"}]})
[client-error] request failed: POST /auth/v1/logout (net::ERR_ABORTED)
[client-error] console.error: Failed to load resource: the server responded with a status of 400 () ×2
[client-error] HTTP 400 POST /rest/v1/rpc/reveal_listing_contact ({"ok": false, "code": "P0D01", "hint": null, "details": null, "message": "acceptanceRequired", "refusals": [{"reason": "acceptanceRequired"}]})
[client-error] HTTP 400 POST /rest/v1/rpc/reveal_listing_contact ({"ok": false, "code": "P0D01", "hint": null, "details": null, "message": "contactHeld", "refusals": [{"reason": "contactHeld"}]})
[client-error] request failed: POST /auth/v1/logout (net::ERR_ABORTED)
```

## Server errors: repeat

No `[ssr-error]` lines in the `repeat` log (or no log was uploaded).

## Client errors: repeat

```text
[client-error] console.error: Failed to load resource: the server responded with a status of 400 ()
[client-error] HTTP 400 POST /rest/v1/rpc/reveal_listing_contact ({"ok": false, "code": "P0D01", "hint": null, "details": null, "message": "contactHeld", "refusals": [{"reason": "contactHeld"}]})
[client-error] console.error: Failed to load resource: the server responded with a status of 400 ()
[client-error] HTTP 400 POST /rest/v1/rpc/reveal_listing_contact ({"ok": false, "code": "P0D01", "hint": null, "details": null, "message": "contactHeld", "refusals": [{"reason": "contactHeld"}]})
[client-error] console.error: Failed to load resource: the server responded with a status of 400 ()
[client-error] HTTP 400 POST /rest/v1/rpc/reveal_listing_contact ({"ok": false, "code": "P0D01", "hint": null, "details": null, "message": "contactHeld", "refusals": [{"reason": "contactHeld"}]})
```
