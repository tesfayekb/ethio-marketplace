# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50587819561
- Commit: `b4d05748f0f0d792a82ba92db939896b36537388`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-77798faa9b92… (0 read)
- Repeat: 102 of 1732 tests repeated — specs directly changed 3/3, importers of a changed helper 11/148; budget 1053 s
- Measured lane spread (DEC-375 b): mean 579 s, largest 764 s (lane 1, +32 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-20T06:13:39.642Z
- Passed: 3475 · Skipped: 476 · Failed: 63
- Gating failures: 63 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 1
- Post-test errors (DEC-059, non-gating): smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat
- Sources without results: none
- Errors outside any test (INC-589): none

## Gating failures

### notifications-core.spec.ts › NOTIFICATIONS CORE — the notices a decision tells and the doors that read them (stage 2, b10) › NTC-6 the staff holder of a held ad's market marks the staff list read: the ad's staff.severe_hold then reads seen and that holder's unseen count no longer counts it, and the seller's own seen is unchanged

- Source: `shard 2`
- Project: `mobile-360`

```text
Error: NTC-6: the seller's own count is unchanged

expect(received).toBe(expected) // Object.is equality

Expected: 1
Received: 2
--- further error 1 ---
Error: NTC-6: the seller's own count is unchanged

expect(received).toBe(expected) // Object.is equality

Expected: 1
Received: 2

  369 |       "NTC-6: the seller's own seen is unchanged",
  370 |     ).toEqual([["listing.held", false]]);
> 371 |     expect(sellerAfter.unseen, "NTC-6: the seller's own count is unchanged").toBe(1);
      |                                                                              ^
  372 |   });
  373 |
  374 |   test("NTC-7 paging: three notices page by two with a next, the next page holds the third and no next, a limit of 0 or 51 and another member's notice as the position answer badValue", async () => {
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/notifications-core.spec.ts:371:78
```

Context: context file not found for `notifications-core-NOTIFICATIONS-CORE-the-notices-a-decision-tells-and-the-doors-that-read-them-stage-2-b10-NTC-6-the-staff-holder-of-a-held-ad-s-market-marks-the-staff-list-read-the-ad-s-staff-severe_hold-then-reads-seen-and-that-holder-s-unseen-count-no-longer-counts-it-and-the-seller-s-own-seen-is-unchanged-mobile-360` — Playwright's name `notifications-core-NOTIFIC-1de0e-ler-s-own-seen-is-unchanged-mobile-360`; this run carried 7 context file(s); of the same spec: none

### notifications-core.spec.ts › NOTIFICATIONS CORE — the notices a decision tells and the doors that read them (stage 2, b10) › NTC-6 the staff holder of a held ad's market marks the staff list read: the ad's staff.severe_hold then reads seen and that holder's unseen count no longer counts it, and the seller's own seen is unchanged

- Source: `shard 2`
- Project: `desktop-1280`

```text
Error: NTC-6: the seller's own count is unchanged

expect(received).toBe(expected) // Object.is equality

Expected: 1
Received: 2
--- further error 1 ---
Error: NTC-6: the seller's own count is unchanged

expect(received).toBe(expected) // Object.is equality

Expected: 1
Received: 2

  369 |       "NTC-6: the seller's own seen is unchanged",
  370 |     ).toEqual([["listing.held", false]]);
> 371 |     expect(sellerAfter.unseen, "NTC-6: the seller's own count is unchanged").toBe(1);
      |                                                                              ^
  372 |   });
  373 |
  374 |   test("NTC-7 paging: three notices page by two with a next, the next page holds the third and no next, a limit of 0 or 51 and another member's notice as the position answer badValue", async () => {
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/notifications-core.spec.ts:371:78
```

Context: context file not found for `notifications-core-NOTIFICATIONS-CORE-the-notices-a-decision-tells-and-the-doors-that-read-them-stage-2-b10-NTC-6-the-staff-holder-of-a-held-ad-s-market-marks-the-staff-list-read-the-ad-s-staff-severe_hold-then-reads-seen-and-that-holder-s-unseen-count-no-longer-counts-it-and-the-seller-s-own-seen-is-unchanged-desktop-1280` — Playwright's name `notifications-core-NOTIFIC-1de0e-ler-s-own-seen-is-unchanged-desktop-1280`; this run carried 7 context file(s); of the same spec: none

### messages-safety.spec.ts › MESSAGES — the ladder, the block, the end and the report (stage 3, x1) › STL-1 a message the judge hides gives its sender strike 1: warned, not limited, the reason read back, one appeal allowed

- Source: `shard 3`
- Project: `mobile-360`

```text
Error: STL-1: the judge hid it

expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

  Object {
-   "hidden_code": "e2e_rule_qchxio",
-   "state": "hidden",
+   "hidden_code": null,
+   "state": "pending",
  }
--- further error 1 ---
Error: STL-1: the judge hid it

expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

  Object {
-   "hidden_code": "e2e_rule_qchxio",
-   "state": "hidden",
+   "hidden_code": null,
+   "state": "pending",
  }

  70 |     const run = await runWorkerOn(stored.id, () => flagAnswer(code, "description"));
  71 |     expect(run.result.outcome, `${what}: the run ${JSON.stringify(run.logs)}`).toBe("ok");
> 72 |     expect(await msgNow(stored.id, what), `${what}: the judge hid it`).toMatchObject({
     |                                                                        ^
  73 |       state: "hidden",
  74 |       hidden_code: code,
```

Context: context file not found for `messages-safety-MESSAGES-the-ladder-the-block-the-end-and-the-report-stage-3-x1-STL-1-a-message-the-judge-hides-gives-its-sender-strike-1-warned-not-limited-the-reason-read-back-one-appeal-allowed-mobile-360` — Playwright's name `messages-safety-MESSAGES-—-48d7f-ead-back-one-appeal-allowed-mobile-360`; this run carried 7 context file(s); of the same spec: none

### messages-safety.spec.ts › MESSAGES — the ladder, the block, the end and the report (stage 3, x1) › STL-2 a second strike within the window gives a limit of seven days: the next message is refused messagingLimited and the limit's end is read

- Source: `shard 3`
- Project: `mobile-360`

```text
Error: STL-2a: the judge hid it

expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

  Object {
-   "hidden_code": "e2e_rule_9ct0rh",
-   "state": "hidden",
+   "hidden_code": null,
+   "state": "pending",
  }
--- further error 1 ---
Error: STL-2a: the judge hid it

expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

  Object {
-   "hidden_code": "e2e_rule_9ct0rh",
-   "state": "hidden",
+   "hidden_code": null,
+   "state": "pending",
  }

  70 |     const run = await runWorkerOn(stored.id, () => flagAnswer(code, "description"));
  71 |     expect(run.result.outcome, `${what}: the run ${JSON.stringify(run.logs)}`).toBe("ok");
> 72 |     expect(await msgNow(stored.id, what), `${what}: the judge hid it`).toMatchObject({
     |                                                                        ^
  73 |       state: "hidden",
  74 |       hidden_code: code,
```

Context: context file not found for `messages-safety-MESSAGES-the-ladder-the-block-the-end-and-the-report-stage-3-x1-STL-2-a-second-strike-within-the-window-gives-a-limit-of-seven-days-the-next-message-is-refused-messagingLimited-and-the-limit-s-end-is-read-mobile-360` — Playwright's name `messages-safety-MESSAGES-—-611d9-and-the-limit-s-end-is-read-mobile-360`; this run carried 7 context file(s); of the same spec: none

### messages-safety.spec.ts › MESSAGES — the ladder, the block, the end and the report (stage 3, x1) › STL-3 a limited person still reads the conversation: the messages, with open false

- Source: `shard 3`
- Project: `mobile-360`

```text
Error: STL-3a: the judge hid it

expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

  Object {
-   "hidden_code": "e2e_rule_sp2tvh",
-   "state": "hidden",
+   "hidden_code": null,
+   "state": "pending",
  }
--- further error 1 ---
Error: STL-3a: the judge hid it

expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

  Object {
-   "hidden_code": "e2e_rule_sp2tvh",
-   "state": "hidden",
+   "hidden_code": null,
+   "state": "pending",
  }

  70 |     const run = await runWorkerOn(stored.id, () => flagAnswer(code, "description"));
  71 |     expect(run.result.outcome, `${what}: the run ${JSON.stringify(run.logs)}`).toBe("ok");
> 72 |     expect(await msgNow(stored.id, what), `${what}: the judge hid it`).toMatchObject({
     |                                                                        ^
  73 |       state: "hidden",
  74 |       hidden_code: code,
```

Context: context file not found for `messages-safety-MESSAGES-the-ladder-the-block-the-end-and-the-report-stage-3-x1-STL-3-a-limited-person-still-reads-the-conversation-the-messages-with-open-false-mobile-360` — Playwright's name `messages-safety-MESSAGES-—-7cee2-he-messages-with-open-false-mobile-360`; this run carried 7 context file(s); of the same spec: none

### messages-safety.spec.ts › MESSAGES — the ladder, the block, the end and the report (stage 3, x1) › STL-4 a strike closes Show contact: the door refuses contactHeld to the person who carries it

- Source: `shard 3`
- Project: `mobile-360`

```text
Error: STL-4: the judge hid it

expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

  Object {
-   "hidden_code": "e2e_rule_ia5ils",
-   "state": "hidden",
+   "hidden_code": null,
+   "state": "pending",
  }
--- further error 1 ---
Error: STL-4: the judge hid it

expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

  Object {
-   "hidden_code": "e2e_rule_ia5ils",
-   "state": "hidden",
+   "hidden_code": null,
+   "state": "pending",
  }

  70 |     const run = await runWorkerOn(stored.id, () => flagAnswer(code, "description"));
  71 |     expect(run.result.outcome, `${what}: the run ${JSON.stringify(run.logs)}`).toBe("ok");
> 72 |     expect(await msgNow(stored.id, what), `${what}: the judge hid it`).toMatchObject({
     |                                                                        ^
  73 |       state: "hidden",
  74 |       hidden_code: code,
```

Context: context file not found for `messages-safety-MESSAGES-the-ladder-the-block-the-end-and-the-report-stage-3-x1-STL-4-a-strike-closes-Show-contact-the-door-refuses-contactHeld-to-the-person-who-carries-it-mobile-360` — Playwright's name `messages-safety-MESSAGES-—-18250-o-the-person-who-carries-it-mobile-360`; this run carried 7 context file(s); of the same spec: none

### messages-safety.spec.ts › MESSAGES — the ladder, the block, the end and the report (stage 3, x1) › STL-1 a message the judge hides gives its sender strike 1: warned, not limited, the reason read back, one appeal allowed

- Source: `shard 3`
- Project: `desktop-1280`

```text
Error: STL-1: the judge hid it

expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

  Object {
-   "hidden_code": "e2e_rule_bshdo7",
-   "state": "hidden",
+   "hidden_code": null,
+   "state": "pending",
  }
--- further error 1 ---
Error: STL-1: the judge hid it

expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

  Object {
-   "hidden_code": "e2e_rule_bshdo7",
-   "state": "hidden",
+   "hidden_code": null,
+   "state": "pending",
  }

  70 |     const run = await runWorkerOn(stored.id, () => flagAnswer(code, "description"));
  71 |     expect(run.result.outcome, `${what}: the run ${JSON.stringify(run.logs)}`).toBe("ok");
> 72 |     expect(await msgNow(stored.id, what), `${what}: the judge hid it`).toMatchObject({
     |                                                                        ^
  73 |       state: "hidden",
  74 |       hidden_code: code,
```

Context: context file not found for `messages-safety-MESSAGES-the-ladder-the-block-the-end-and-the-report-stage-3-x1-STL-1-a-message-the-judge-hides-gives-its-sender-strike-1-warned-not-limited-the-reason-read-back-one-appeal-allowed-desktop-1280` — Playwright's name `messages-safety-MESSAGES-—-48d7f-ead-back-one-appeal-allowed-desktop-1280`; this run carried 7 context file(s); of the same spec: none

### messages-safety.spec.ts › MESSAGES — the ladder, the block, the end and the report (stage 3, x1) › STL-2 a second strike within the window gives a limit of seven days: the next message is refused messagingLimited and the limit's end is read

- Source: `shard 3`
- Project: `desktop-1280`

```text
Error: STL-2a: the judge hid it

expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

  Object {
-   "hidden_code": "e2e_rule_p4ycc4",
-   "state": "hidden",
+   "hidden_code": null,
+   "state": "pending",
  }
--- further error 1 ---
Error: STL-2a: the judge hid it

expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

  Object {
-   "hidden_code": "e2e_rule_p4ycc4",
-   "state": "hidden",
+   "hidden_code": null,
+   "state": "pending",
  }

  70 |     const run = await runWorkerOn(stored.id, () => flagAnswer(code, "description"));
  71 |     expect(run.result.outcome, `${what}: the run ${JSON.stringify(run.logs)}`).toBe("ok");
> 72 |     expect(await msgNow(stored.id, what), `${what}: the judge hid it`).toMatchObject({
     |                                                                        ^
  73 |       state: "hidden",
  74 |       hidden_code: code,
```

Context: context file not found for `messages-safety-MESSAGES-the-ladder-the-block-the-end-and-the-report-stage-3-x1-STL-2-a-second-strike-within-the-window-gives-a-limit-of-seven-days-the-next-message-is-refused-messagingLimited-and-the-limit-s-end-is-read-desktop-1280` — Playwright's name `messages-safety-MESSAGES-—-611d9-and-the-limit-s-end-is-read-desktop-1280`; this run carried 7 context file(s); of the same spec: none

### messages-safety.spec.ts › MESSAGES — the ladder, the block, the end and the report (stage 3, x1) › STL-3 a limited person still reads the conversation: the messages, with open false

- Source: `shard 3`
- Project: `desktop-1280`

```text
Error: STL-3a: the judge hid it

expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

  Object {
-   "hidden_code": "e2e_rule_hnb5el",
-   "state": "hidden",
+   "hidden_code": null,
+   "state": "pending",
  }
--- further error 1 ---
Error: STL-3a: the judge hid it

expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

  Object {
-   "hidden_code": "e2e_rule_hnb5el",
-   "state": "hidden",
+   "hidden_code": null,
+   "state": "pending",
  }

  70 |     const run = await runWorkerOn(stored.id, () => flagAnswer(code, "description"));
  71 |     expect(run.result.outcome, `${what}: the run ${JSON.stringify(run.logs)}`).toBe("ok");
> 72 |     expect(await msgNow(stored.id, what), `${what}: the judge hid it`).toMatchObject({
     |                                                                        ^
  73 |       state: "hidden",
  74 |       hidden_code: code,
```

Context: context file not found for `messages-safety-MESSAGES-the-ladder-the-block-the-end-and-the-report-stage-3-x1-STL-3-a-limited-person-still-reads-the-conversation-the-messages-with-open-false-desktop-1280` — Playwright's name `messages-safety-MESSAGES-—-7cee2-he-messages-with-open-false-desktop-1280`; this run carried 7 context file(s); of the same spec: none

### messages-safety.spec.ts › MESSAGES — the ladder, the block, the end and the report (stage 3, x1) › STL-4 a strike closes Show contact: the door refuses contactHeld to the person who carries it

- Source: `shard 3`
- Project: `desktop-1280`

```text
Error: STL-4: the judge hid it

expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

  Object {
-   "hidden_code": "e2e_rule_68iunq",
-   "state": "hidden",
+   "hidden_code": null,
+   "state": "pending",
  }
--- further error 1 ---
Error: STL-4: the judge hid it

expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

  Object {
-   "hidden_code": "e2e_rule_68iunq",
-   "state": "hidden",
+   "hidden_code": null,
+   "state": "pending",
  }

  70 |     const run = await runWorkerOn(stored.id, () => flagAnswer(code, "description"));
  71 |     expect(run.result.outcome, `${what}: the run ${JSON.stringify(run.logs)}`).toBe("ok");
> 72 |     expect(await msgNow(stored.id, what), `${what}: the judge hid it`).toMatchObject({
     |                                                                        ^
  73 |       state: "hidden",
  74 |       hidden_code: code,
```

Context: context file not found for `messages-safety-MESSAGES-the-ladder-the-block-the-end-and-the-report-stage-3-x1-STL-4-a-strike-closes-Show-contact-the-door-refuses-contactHeld-to-the-person-who-carries-it-desktop-1280` — Playwright's name `messages-safety-MESSAGES-—-18250-o-the-person-who-carries-it-desktop-1280`; this run carried 7 context file(s); of the same spec: none

### notice-control.spec.ts › NOTICE CONTROL — the panels' notices, a person's settings and the control page's doors (stage 3, a1) › NCT-5 a staff user holding services:view reads admin_notice_matrix with the eight events' control data and the channel email off; a member and a staff user without the permission are refused; a holder of services:manage after the step-up is refused a locked event's switch-off, an unknown name and a value as it stands, and the matrix reads as before; a holder of services:view alone is refused each setter

- Source: `shard 6`
- Project: `mobile-360`

```text
Error: NCT-5: ads.saved_gone's channel row

expect(received).toContainEqual(expected) // deep equality

Expected value: {"channel": "email", "enabled": true, "may_mute": false}
Received array: [{"channel": "email", "enabled": true, "may_mute": true}]
--- further error 1 ---
Error: NCT-5: ads.saved_gone's channel row

expect(received).toContainEqual(expected) // deep equality

Expected value: {"channel": "email", "enabled": true, "may_mute": false}
Received array: [{"channel": "email", "enabled": true, "may_mute": true}]

  385 |         permission,
  386 |       });
> 387 |       expect(rows[0]?.channels, `NCT-5: ${event}'s channel row`).toContainEqual({
      |                                                                  ^
  388 |         channel: "email",
  389 |         enabled: true,
  390 |         may_mute: false,
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/notice-control.spec.ts:387:66
```

Context: context file not found for `notice-control-NOTICE-CONTROL-the-panels-notices-a-person-s-settings-and-the-control-page-s-doors-stage-3-a1-NCT-5-a-staff-user-holding-services-view-reads-admin_notice_matrix-with-the-eight-events-control-data-and-the-channel-email-off-a-member-and-a-staff-user-without-the-permission-are-refused-a-holder-of-services-manage-after-the-step-up-is-refused-a-locked-event-s-switch-off-an-unknown-name-and-a-value-as-it-stands-and-the-matrix-reads-as-before-a-holder-of-services-view-alone-is-refused-each-setter-mobile-360` — Playwright's name `notice-control-NOTICE-CONT-b126f-lone-is-refused-each-setter-mobile-360`; this run carried 7 context file(s); of the same spec: none

### notice-control.spec.ts › NOTICE CONTROL — the panels' notices, a person's settings and the control page's doors (stage 3, a1) › NCT-5 a staff user holding services:view reads admin_notice_matrix with the eight events' control data and the channel email off; a member and a staff user without the permission are refused; a holder of services:manage after the step-up is refused a locked event's switch-off, an unknown name and a value as it stands, and the matrix reads as before; a holder of services:view alone is refused each setter

- Source: `shard 6`
- Project: `desktop-1280`

```text
Error: NCT-5: ads.saved_gone's channel row

expect(received).toContainEqual(expected) // deep equality

Expected value: {"channel": "email", "enabled": true, "may_mute": false}
Received array: [{"channel": "email", "enabled": true, "may_mute": true}]
--- further error 1 ---
Error: NCT-5: ads.saved_gone's channel row

expect(received).toContainEqual(expected) // deep equality

Expected value: {"channel": "email", "enabled": true, "may_mute": false}
Received array: [{"channel": "email", "enabled": true, "may_mute": true}]

  385 |         permission,
  386 |       });
> 387 |       expect(rows[0]?.channels, `NCT-5: ${event}'s channel row`).toContainEqual({
      |                                                                  ^
  388 |         channel: "email",
  389 |         enabled: true,
  390 |         may_mute: false,
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/notice-control.spec.ts:387:66
```

Context: context file not found for `notice-control-NOTICE-CONTROL-the-panels-notices-a-person-s-settings-and-the-control-page-s-doors-stage-3-a1-NCT-5-a-staff-user-holding-services-view-reads-admin_notice_matrix-with-the-eight-events-control-data-and-the-channel-email-off-a-member-and-a-staff-user-without-the-permission-are-refused-a-holder-of-services-manage-after-the-step-up-is-refused-a-locked-event-s-switch-off-an-unknown-name-and-a-value-as-it-stands-and-the-matrix-reads-as-before-a-holder-of-services-view-alone-is-refused-each-setter-desktop-1280` — Playwright's name `notice-control-NOTICE-CONT-b126f-lone-is-refused-each-setter-desktop-1280`; this run carried 7 context file(s); of the same spec: none

### messages-judge.spec.ts › MESSAGES — judged before the other person reads (stage 3, b2) › MSJ-1 a message the judge passes is delivered with its verdict, and the other person reads it

- Source: `shard 8`
- Project: `mobile-360`

```text
Error: MSJ-1: the judge was asked

expect(received).toBeGreaterThan(expected)

Expected: > 0
Received:   0
--- further error 1 ---
Error: MSJ-1: the judge was asked

expect(received).toBeGreaterThan(expected)

Expected: > 0
Received:   0

  196 |     const run = await runWorkerOn(stored.id, msgClean);
  197 |     expect(run.result.outcome, `MSJ-1: the run ${JSON.stringify(run.logs)}`).toBe("ok");
> 198 |     expect(run.calls.length, "MSJ-1: the judge was asked").toBeGreaterThan(0);
      |                                                            ^
  199 |
  200 |     const after = await messageOf(sent, "MSJ-1 judged");
  201 |     const verdicts = await msgVerdicts(stored.id, "MSJ-1");
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-judge.spec.ts:198:60
```

Context: context file not found for `messages-judge-MESSAGES-judged-before-the-other-person-reads-stage-3-b2-MSJ-1-a-message-the-judge-passes-is-delivered-with-its-verdict-and-the-other-person-reads-it-mobile-360` — Playwright's name `messages-judge-MESSAGES-—--cde9c-d-the-other-person-reads-it-mobile-360`; this run carried 7 context file(s); of the same spec: none

### messages-judge.spec.ts › MESSAGES — judged before the other person reads (stage 3, b2) › MSJ-2 a message the judge hides is read by no one but its sender, who reads its code and the strike it gave

- Source: `shard 8`
- Project: `mobile-360`

```text
Error: MSJ-2: the stored message

expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

  Object {
-   "hidden_code": "e2e_rule_ysl521",
-   "state": "hidden",
+   "hidden_code": null,
+   "state": "pending",
  }
--- further error 1 ---
Error: MSJ-2: the stored message

expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

  Object {
-   "hidden_code": "e2e_rule_ysl521",
-   "state": "hidden",
+   "hidden_code": null,
+   "state": "pending",
  }

  231 |
  232 |     const after = await messageOf(sent, "MSJ-2 judged");
> 233 |     expect(after.row, "MSJ-2: the stored message").toMatchObject({
      |                                                    ^
  234 |       state: "hidden",
  235 |       hidden_code: code,
```

Context: context file not found for `messages-judge-MESSAGES-judged-before-the-other-person-reads-stage-3-b2-MSJ-2-a-message-the-judge-hides-is-read-by-no-one-but-its-sender-who-reads-its-code-and-the-strike-it-gave-mobile-360` — Playwright's name `messages-judge-MESSAGES-—--0b5ea-code-and-the-strike-it-gave-mobile-360`; this run carried 7 context file(s); of the same spec: none

### messages-judge.spec.ts › MESSAGES — judged before the other person reads (stage 3, b2) › MSJ-1 a message the judge passes is delivered with its verdict, and the other person reads it

- Source: `shard 8`
- Project: `desktop-1280`

```text
Error: MSJ-1: the judge was asked

expect(received).toBeGreaterThan(expected)

Expected: > 0
Received:   0
--- further error 1 ---
Error: MSJ-1: the judge was asked

expect(received).toBeGreaterThan(expected)

Expected: > 0
Received:   0

  196 |     const run = await runWorkerOn(stored.id, msgClean);
  197 |     expect(run.result.outcome, `MSJ-1: the run ${JSON.stringify(run.logs)}`).toBe("ok");
> 198 |     expect(run.calls.length, "MSJ-1: the judge was asked").toBeGreaterThan(0);
      |                                                            ^
  199 |
  200 |     const after = await messageOf(sent, "MSJ-1 judged");
  201 |     const verdicts = await msgVerdicts(stored.id, "MSJ-1");
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-judge.spec.ts:198:60
```

Context: context file not found for `messages-judge-MESSAGES-judged-before-the-other-person-reads-stage-3-b2-MSJ-1-a-message-the-judge-passes-is-delivered-with-its-verdict-and-the-other-person-reads-it-desktop-1280` — Playwright's name `messages-judge-MESSAGES-—--cde9c-d-the-other-person-reads-it-desktop-1280`; this run carried 7 context file(s); of the same spec: none

### messages-judge.spec.ts › MESSAGES — judged before the other person reads (stage 3, b2) › MSJ-2 a message the judge hides is read by no one but its sender, who reads its code and the strike it gave

- Source: `shard 8`
- Project: `desktop-1280`

```text
Error: MSJ-2: the stored message

expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

  Object {
-   "hidden_code": "e2e_rule_afuczu",
-   "state": "hidden",
+   "hidden_code": null,
+   "state": "pending",
  }
--- further error 1 ---
Error: MSJ-2: the stored message

expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

  Object {
-   "hidden_code": "e2e_rule_afuczu",
-   "state": "hidden",
+   "hidden_code": null,
+   "state": "pending",
  }

  231 |
  232 |     const after = await messageOf(sent, "MSJ-2 judged");
> 233 |     expect(after.row, "MSJ-2: the stored message").toMatchObject({
      |                                                    ^
  234 |       state: "hidden",
  235 |       hidden_code: code,
```

Context: context file not found for `messages-judge-MESSAGES-judged-before-the-other-person-reads-stage-3-b2-MSJ-2-a-message-the-judge-hides-is-read-by-no-one-but-its-sender-who-reads-its-code-and-the-strike-it-gave-desktop-1280` — Playwright's name `messages-judge-MESSAGES-—--0b5ea-code-and-the-strike-it-gave-desktop-1280`; this run carried 7 context file(s); of the same spec: none

### ad-page-doors.spec.ts › AD PAGE DOORS — M1 (bundle 19 turn 4) › AP-20 the reveal by public id: the owner gets his channels with no row; a buyer gets them with one row a day; a sold or unknown ad is not available; the row carries its instant (D201 §6)

- Source: `shard 9`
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

- Source: `shard 9`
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

- Source: `shard 9`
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
            - generic [ref=e309]: Contact
      - navigation "Help" [ref=e310]:
        - heading "Help" [level=2] [ref=e311]
        - list [ref=e312]:
          - listitem [ref=e313]:
            - generic [ref=e314]: Safety
          - listitem [ref=e315]:
            - link "Why ads are refused" [ref=e316] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e317]:
        - heading "Legal" [level=2] [ref=e318]
        - list [ref=e319]:
          - listitem [ref=e320]:
            - link "Terms" [ref=e321] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e322]:
            - link "Privacy" [ref=e323] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e325]: © 2026 ethio.com — All rights reserved.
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

### messages-seller-tools.spec.ts › MESSAGES — the seller's tools and the public questions (stage 3, x1) › SLT-2 a saved reply is kept, changed and deleted by its owner, and sent it is an ordinary message that waits for the judge

- Source: `shard 15`
- Project: `mobile-360`

```text
Error: SLT-2: the judge was asked

expect(received).toBeGreaterThan(expected)

Expected: > 0
Received:   0
--- further error 1 ---
Error: SLT-2: the judge was asked

expect(received).toBeGreaterThan(expected)

Expected: > 0
Received:   0

  246 |     const run = await runWorkerOn(stored.id, msgClean);
  247 |     expect(run.result.outcome, `SLT-2: the run ${JSON.stringify(run.logs)}`).toBe("ok");
> 248 |     expect(run.calls.length, "SLT-2: the judge was asked").toBeGreaterThan(0);
      |                                                            ^
  249 |     const judged = await msgNow(stored.id, "SLT-2 judged");
  250 |     expect(judged?.judged_at, "SLT-2: the judge's time").not.toBeNull();
  251 |     if (seeded) expect(judged?.state, "SLT-2: the judge passes it").toBe("delivered");
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-seller-tools.spec.ts:248:60
```

Context: context file not found for `messages-seller-tools-MESSAGES-the-seller-s-tools-and-the-public-questions-stage-3-x1-SLT-2-a-saved-reply-is-kept-changed-and-deleted-by-its-owner-and-sent-it-is-an-ordinary-message-that-waits-for-the-judge-mobile-360` — Playwright's name `messages-seller-tools-MESS-64d5a-ge-that-waits-for-the-judge-mobile-360`; this run carried 7 context file(s); of the same spec: none

### messages-seller-tools.spec.ts › MESSAGES — the seller's tools and the public questions (stage 3, x1) › SLT-2 a saved reply is kept, changed and deleted by its owner, and sent it is an ordinary message that waits for the judge

- Source: `shard 15`
- Project: `desktop-1280`

```text
Error: SLT-2: the judge was asked

expect(received).toBeGreaterThan(expected)

Expected: > 0
Received:   0
--- further error 1 ---
Error: SLT-2: the judge was asked

expect(received).toBeGreaterThan(expected)

Expected: > 0
Received:   0

  246 |     const run = await runWorkerOn(stored.id, msgClean);
  247 |     expect(run.result.outcome, `SLT-2: the run ${JSON.stringify(run.logs)}`).toBe("ok");
> 248 |     expect(run.calls.length, "SLT-2: the judge was asked").toBeGreaterThan(0);
      |                                                            ^
  249 |     const judged = await msgNow(stored.id, "SLT-2 judged");
  250 |     expect(judged?.judged_at, "SLT-2: the judge's time").not.toBeNull();
  251 |     if (seeded) expect(judged?.state, "SLT-2: the judge passes it").toBe("delivered");
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-seller-tools.spec.ts:248:60
```

Context: context file not found for `messages-seller-tools-MESSAGES-the-seller-s-tools-and-the-public-questions-stage-3-x1-SLT-2-a-saved-reply-is-kept-changed-and-deleted-by-its-owner-and-sent-it-is-an-ordinary-message-that-waits-for-the-judge-desktop-1280` — Playwright's name `messages-seller-tools-MESS-64d5a-ge-that-waits-for-the-judge-desktop-1280`; this run carried 7 context file(s); of the same spec: none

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

Context: context file not found for `ad-page-AD-PAGE-the-buyer-s-page-bundle-19-turn-5-AP-23-a-signed-in-buyer-taps-Show-contact-a-signed-out-visitor-returns-to-the-block-after-sign-in-D201-6-mobile-360` — Playwright's name `ad-page-AD-PAGE-—-the-buye-dcd04-lock-after-sign-in-D201-§6--mobile-360`; this run carried 7 context file(s); of the same spec: `ad-page-AD-PAGE-—-the-buye-dcd04-lock-after-sign-in-D201-§6--desktop-1280`, `ad-page-AD-PAGE-—-the-buye-dcd04-lock-after-sign-in-D201-§6--desktop-1280-repeat1`, `ad-page-AD-PAGE-—-the-buye-dcd04-lock-after-sign-in-D201-§6--mobile-360-repeat1`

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

### messages-judge.spec.ts › MESSAGES — judged before the other person reads (stage 3, b2) › MSJ-1 a message the judge passes is delivered with its verdict, and the other person reads it

- Source: `repeat`
- Project: `mobile-360`

```text
Error: MSJ-1: the judge was asked

expect(received).toBeGreaterThan(expected)

Expected: > 0
Received:   0
--- further error 1 ---
Error: MSJ-1: the judge was asked

expect(received).toBeGreaterThan(expected)

Expected: > 0
Received:   0

  196 |     const run = await runWorkerOn(stored.id, msgClean);
  197 |     expect(run.result.outcome, `MSJ-1: the run ${JSON.stringify(run.logs)}`).toBe("ok");
> 198 |     expect(run.calls.length, "MSJ-1: the judge was asked").toBeGreaterThan(0);
      |                                                            ^
  199 |
  200 |     const after = await messageOf(sent, "MSJ-1 judged");
  201 |     const verdicts = await msgVerdicts(stored.id, "MSJ-1");
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-judge.spec.ts:198:60
```

Context: context file not found for `messages-judge-MESSAGES-judged-before-the-other-person-reads-stage-3-b2-MSJ-1-a-message-the-judge-passes-is-delivered-with-its-verdict-and-the-other-person-reads-it-mobile-360` — Playwright's name `messages-judge-MESSAGES-—--cde9c-d-the-other-person-reads-it-mobile-360`; this run carried 7 context file(s); of the same spec: none

### messages-judge.spec.ts › MESSAGES — judged before the other person reads (stage 3, b2) › MSJ-2 a message the judge hides is read by no one but its sender, who reads its code and the strike it gave

- Source: `repeat`
- Project: `mobile-360`

```text
Error: MSJ-2: the stored message

expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

  Object {
-   "hidden_code": "e2e_rule_ljvd4l",
-   "state": "hidden",
+   "hidden_code": null,
+   "state": "pending",
  }
--- further error 1 ---
Error: MSJ-2: the stored message

expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

  Object {
-   "hidden_code": "e2e_rule_ljvd4l",
-   "state": "hidden",
+   "hidden_code": null,
+   "state": "pending",
  }

  231 |
  232 |     const after = await messageOf(sent, "MSJ-2 judged");
> 233 |     expect(after.row, "MSJ-2: the stored message").toMatchObject({
      |                                                    ^
  234 |       state: "hidden",
  235 |       hidden_code: code,
```

Context: context file not found for `messages-judge-MESSAGES-judged-before-the-other-person-reads-stage-3-b2-MSJ-2-a-message-the-judge-hides-is-read-by-no-one-but-its-sender-who-reads-its-code-and-the-strike-it-gave-mobile-360` — Playwright's name `messages-judge-MESSAGES-—--0b5ea-code-and-the-strike-it-gave-mobile-360`; this run carried 7 context file(s); of the same spec: none

### messages-judge.spec.ts › MESSAGES — judged before the other person reads (stage 3, b2) › MSJ-1 a message the judge passes is delivered with its verdict, and the other person reads it

- Source: `repeat`
- Project: `mobile-360`

```text
Error: MSJ-1: the judge was asked

expect(received).toBeGreaterThan(expected)

Expected: > 0
Received:   0
--- further error 1 ---
Error: MSJ-1: the judge was asked

expect(received).toBeGreaterThan(expected)

Expected: > 0
Received:   0

  196 |     const run = await runWorkerOn(stored.id, msgClean);
  197 |     expect(run.result.outcome, `MSJ-1: the run ${JSON.stringify(run.logs)}`).toBe("ok");
> 198 |     expect(run.calls.length, "MSJ-1: the judge was asked").toBeGreaterThan(0);
      |                                                            ^
  199 |
  200 |     const after = await messageOf(sent, "MSJ-1 judged");
  201 |     const verdicts = await msgVerdicts(stored.id, "MSJ-1");
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-judge.spec.ts:198:60
```

Context: context file not found for `messages-judge-MESSAGES-judged-before-the-other-person-reads-stage-3-b2-MSJ-1-a-message-the-judge-passes-is-delivered-with-its-verdict-and-the-other-person-reads-it-mobile-360` — Playwright's name `messages-judge-MESSAGES-—--cde9c-d-the-other-person-reads-it-mobile-360`; this run carried 7 context file(s); of the same spec: none

### messages-judge.spec.ts › MESSAGES — judged before the other person reads (stage 3, b2) › MSJ-2 a message the judge hides is read by no one but its sender, who reads its code and the strike it gave

- Source: `repeat`
- Project: `mobile-360`

```text
Error: MSJ-2: the stored message

expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

  Object {
-   "hidden_code": "e2e_rule_ro48dg",
-   "state": "hidden",
+   "hidden_code": null,
+   "state": "pending",
  }
--- further error 1 ---
Error: MSJ-2: the stored message

expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

  Object {
-   "hidden_code": "e2e_rule_ro48dg",
-   "state": "hidden",
+   "hidden_code": null,
+   "state": "pending",
  }

  231 |
  232 |     const after = await messageOf(sent, "MSJ-2 judged");
> 233 |     expect(after.row, "MSJ-2: the stored message").toMatchObject({
      |                                                    ^
  234 |       state: "hidden",
  235 |       hidden_code: code,
```

Context: context file not found for `messages-judge-MESSAGES-judged-before-the-other-person-reads-stage-3-b2-MSJ-2-a-message-the-judge-hides-is-read-by-no-one-but-its-sender-who-reads-its-code-and-the-strike-it-gave-mobile-360` — Playwright's name `messages-judge-MESSAGES-—--0b5ea-code-and-the-strike-it-gave-mobile-360`; this run carried 7 context file(s); of the same spec: none

### messages-judge.spec.ts › MESSAGES — judged before the other person reads (stage 3, b2) › MSJ-1 a message the judge passes is delivered with its verdict, and the other person reads it

- Source: `repeat`
- Project: `desktop-1280`

```text
Error: MSJ-1: the judge was asked

expect(received).toBeGreaterThan(expected)

Expected: > 0
Received:   0
--- further error 1 ---
Error: MSJ-1: the judge was asked

expect(received).toBeGreaterThan(expected)

Expected: > 0
Received:   0

  196 |     const run = await runWorkerOn(stored.id, msgClean);
  197 |     expect(run.result.outcome, `MSJ-1: the run ${JSON.stringify(run.logs)}`).toBe("ok");
> 198 |     expect(run.calls.length, "MSJ-1: the judge was asked").toBeGreaterThan(0);
      |                                                            ^
  199 |
  200 |     const after = await messageOf(sent, "MSJ-1 judged");
  201 |     const verdicts = await msgVerdicts(stored.id, "MSJ-1");
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-judge.spec.ts:198:60
```

Context: context file not found for `messages-judge-MESSAGES-judged-before-the-other-person-reads-stage-3-b2-MSJ-1-a-message-the-judge-passes-is-delivered-with-its-verdict-and-the-other-person-reads-it-desktop-1280` — Playwright's name `messages-judge-MESSAGES-—--cde9c-d-the-other-person-reads-it-desktop-1280`; this run carried 7 context file(s); of the same spec: none

### messages-judge.spec.ts › MESSAGES — judged before the other person reads (stage 3, b2) › MSJ-2 a message the judge hides is read by no one but its sender, who reads its code and the strike it gave

- Source: `repeat`
- Project: `desktop-1280`

```text
Error: MSJ-2: the stored message

expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

  Object {
-   "hidden_code": "e2e_rule_jahgbg",
-   "state": "hidden",
+   "hidden_code": null,
+   "state": "pending",
  }
--- further error 1 ---
Error: MSJ-2: the stored message

expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

  Object {
-   "hidden_code": "e2e_rule_jahgbg",
-   "state": "hidden",
+   "hidden_code": null,
+   "state": "pending",
  }

  231 |
  232 |     const after = await messageOf(sent, "MSJ-2 judged");
> 233 |     expect(after.row, "MSJ-2: the stored message").toMatchObject({
      |                                                    ^
  234 |       state: "hidden",
  235 |       hidden_code: code,
```

Context: context file not found for `messages-judge-MESSAGES-judged-before-the-other-person-reads-stage-3-b2-MSJ-2-a-message-the-judge-hides-is-read-by-no-one-but-its-sender-who-reads-its-code-and-the-strike-it-gave-desktop-1280` — Playwright's name `messages-judge-MESSAGES-—--0b5ea-code-and-the-strike-it-gave-desktop-1280`; this run carried 7 context file(s); of the same spec: none

### messages-judge.spec.ts › MESSAGES — judged before the other person reads (stage 3, b2) › MSJ-1 a message the judge passes is delivered with its verdict, and the other person reads it

- Source: `repeat`
- Project: `desktop-1280`

```text
Error: MSJ-1: the judge was asked

expect(received).toBeGreaterThan(expected)

Expected: > 0
Received:   0
--- further error 1 ---
Error: MSJ-1: the judge was asked

expect(received).toBeGreaterThan(expected)

Expected: > 0
Received:   0

  196 |     const run = await runWorkerOn(stored.id, msgClean);
  197 |     expect(run.result.outcome, `MSJ-1: the run ${JSON.stringify(run.logs)}`).toBe("ok");
> 198 |     expect(run.calls.length, "MSJ-1: the judge was asked").toBeGreaterThan(0);
      |                                                            ^
  199 |
  200 |     const after = await messageOf(sent, "MSJ-1 judged");
  201 |     const verdicts = await msgVerdicts(stored.id, "MSJ-1");
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-judge.spec.ts:198:60
```

Context: context file not found for `messages-judge-MESSAGES-judged-before-the-other-person-reads-stage-3-b2-MSJ-1-a-message-the-judge-passes-is-delivered-with-its-verdict-and-the-other-person-reads-it-desktop-1280` — Playwright's name `messages-judge-MESSAGES-—--cde9c-d-the-other-person-reads-it-desktop-1280`; this run carried 7 context file(s); of the same spec: none

### messages-judge.spec.ts › MESSAGES — judged before the other person reads (stage 3, b2) › MSJ-2 a message the judge hides is read by no one but its sender, who reads its code and the strike it gave

- Source: `repeat`
- Project: `desktop-1280`

```text
Error: MSJ-2: the stored message

expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

  Object {
-   "hidden_code": "e2e_rule_1m4czk",
-   "state": "hidden",
+   "hidden_code": null,
+   "state": "pending",
  }
--- further error 1 ---
Error: MSJ-2: the stored message

expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

  Object {
-   "hidden_code": "e2e_rule_1m4czk",
-   "state": "hidden",
+   "hidden_code": null,
+   "state": "pending",
  }

  231 |
  232 |     const after = await messageOf(sent, "MSJ-2 judged");
> 233 |     expect(after.row, "MSJ-2: the stored message").toMatchObject({
      |                                                    ^
  234 |       state: "hidden",
  235 |       hidden_code: code,
```

Context: context file not found for `messages-judge-MESSAGES-judged-before-the-other-person-reads-stage-3-b2-MSJ-2-a-message-the-judge-hides-is-read-by-no-one-but-its-sender-who-reads-its-code-and-the-strike-it-gave-desktop-1280` — Playwright's name `messages-judge-MESSAGES-—--0b5ea-code-and-the-strike-it-gave-desktop-1280`; this run carried 7 context file(s); of the same spec: none

### messages-safety.spec.ts › MESSAGES — the ladder, the block, the end and the report (stage 3, x1) › STL-1 a message the judge hides gives its sender strike 1: warned, not limited, the reason read back, one appeal allowed

- Source: `repeat`
- Project: `mobile-360`

```text
Error: STL-1: the judge hid it

expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

  Object {
-   "hidden_code": "e2e_rule_w24ouu",
-   "state": "hidden",
+   "hidden_code": null,
+   "state": "pending",
  }
--- further error 1 ---
Error: STL-1: the judge hid it

expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

  Object {
-   "hidden_code": "e2e_rule_w24ouu",
-   "state": "hidden",
+   "hidden_code": null,
+   "state": "pending",
  }

  70 |     const run = await runWorkerOn(stored.id, () => flagAnswer(code, "description"));
  71 |     expect(run.result.outcome, `${what}: the run ${JSON.stringify(run.logs)}`).toBe("ok");
> 72 |     expect(await msgNow(stored.id, what), `${what}: the judge hid it`).toMatchObject({
     |                                                                        ^
  73 |       state: "hidden",
  74 |       hidden_code: code,
```

Context: context file not found for `messages-safety-MESSAGES-the-ladder-the-block-the-end-and-the-report-stage-3-x1-STL-1-a-message-the-judge-hides-gives-its-sender-strike-1-warned-not-limited-the-reason-read-back-one-appeal-allowed-mobile-360` — Playwright's name `messages-safety-MESSAGES-—-48d7f-ead-back-one-appeal-allowed-mobile-360`; this run carried 7 context file(s); of the same spec: none

### messages-safety.spec.ts › MESSAGES — the ladder, the block, the end and the report (stage 3, x1) › STL-2 a second strike within the window gives a limit of seven days: the next message is refused messagingLimited and the limit's end is read

- Source: `repeat`
- Project: `mobile-360`

```text
Error: STL-2a: the judge hid it

expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

  Object {
-   "hidden_code": "e2e_rule_pcquf7",
-   "state": "hidden",
+   "hidden_code": null,
+   "state": "pending",
  }
--- further error 1 ---
Error: STL-2a: the judge hid it

expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

  Object {
-   "hidden_code": "e2e_rule_pcquf7",
-   "state": "hidden",
+   "hidden_code": null,
+   "state": "pending",
  }

  70 |     const run = await runWorkerOn(stored.id, () => flagAnswer(code, "description"));
  71 |     expect(run.result.outcome, `${what}: the run ${JSON.stringify(run.logs)}`).toBe("ok");
> 72 |     expect(await msgNow(stored.id, what), `${what}: the judge hid it`).toMatchObject({
     |                                                                        ^
  73 |       state: "hidden",
  74 |       hidden_code: code,
```

Context: context file not found for `messages-safety-MESSAGES-the-ladder-the-block-the-end-and-the-report-stage-3-x1-STL-2-a-second-strike-within-the-window-gives-a-limit-of-seven-days-the-next-message-is-refused-messagingLimited-and-the-limit-s-end-is-read-mobile-360` — Playwright's name `messages-safety-MESSAGES-—-611d9-and-the-limit-s-end-is-read-mobile-360`; this run carried 7 context file(s); of the same spec: none

### messages-safety.spec.ts › MESSAGES — the ladder, the block, the end and the report (stage 3, x1) › STL-3 a limited person still reads the conversation: the messages, with open false

- Source: `repeat`
- Project: `mobile-360`

```text
Error: STL-3a: the judge hid it

expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

  Object {
-   "hidden_code": "e2e_rule_czre7r",
-   "state": "hidden",
+   "hidden_code": null,
+   "state": "pending",
  }
--- further error 1 ---
Error: STL-3a: the judge hid it

expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

  Object {
-   "hidden_code": "e2e_rule_czre7r",
-   "state": "hidden",
+   "hidden_code": null,
+   "state": "pending",
  }

  70 |     const run = await runWorkerOn(stored.id, () => flagAnswer(code, "description"));
  71 |     expect(run.result.outcome, `${what}: the run ${JSON.stringify(run.logs)}`).toBe("ok");
> 72 |     expect(await msgNow(stored.id, what), `${what}: the judge hid it`).toMatchObject({
     |                                                                        ^
  73 |       state: "hidden",
  74 |       hidden_code: code,
```

Context: context file not found for `messages-safety-MESSAGES-the-ladder-the-block-the-end-and-the-report-stage-3-x1-STL-3-a-limited-person-still-reads-the-conversation-the-messages-with-open-false-mobile-360` — Playwright's name `messages-safety-MESSAGES-—-7cee2-he-messages-with-open-false-mobile-360`; this run carried 7 context file(s); of the same spec: none

### messages-safety.spec.ts › MESSAGES — the ladder, the block, the end and the report (stage 3, x1) › STL-4 a strike closes Show contact: the door refuses contactHeld to the person who carries it

- Source: `repeat`
- Project: `mobile-360`

```text
Error: STL-4: the judge hid it

expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

  Object {
-   "hidden_code": "e2e_rule_l58ah7",
-   "state": "hidden",
+   "hidden_code": null,
+   "state": "pending",
  }
--- further error 1 ---
Error: STL-4: the judge hid it

expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

  Object {
-   "hidden_code": "e2e_rule_l58ah7",
-   "state": "hidden",
+   "hidden_code": null,
+   "state": "pending",
  }

  70 |     const run = await runWorkerOn(stored.id, () => flagAnswer(code, "description"));
  71 |     expect(run.result.outcome, `${what}: the run ${JSON.stringify(run.logs)}`).toBe("ok");
> 72 |     expect(await msgNow(stored.id, what), `${what}: the judge hid it`).toMatchObject({
     |                                                                        ^
  73 |       state: "hidden",
  74 |       hidden_code: code,
```

Context: context file not found for `messages-safety-MESSAGES-the-ladder-the-block-the-end-and-the-report-stage-3-x1-STL-4-a-strike-closes-Show-contact-the-door-refuses-contactHeld-to-the-person-who-carries-it-mobile-360` — Playwright's name `messages-safety-MESSAGES-—-18250-o-the-person-who-carries-it-mobile-360`; this run carried 7 context file(s); of the same spec: none

### messages-safety.spec.ts › MESSAGES — the ladder, the block, the end and the report (stage 3, x1) › STL-1 a message the judge hides gives its sender strike 1: warned, not limited, the reason read back, one appeal allowed

- Source: `repeat`
- Project: `mobile-360`

```text
Error: STL-1: the judge hid it

expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

  Object {
-   "hidden_code": "e2e_rule_gbu18n",
-   "state": "hidden",
+   "hidden_code": null,
+   "state": "pending",
  }
--- further error 1 ---
Error: STL-1: the judge hid it

expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

  Object {
-   "hidden_code": "e2e_rule_gbu18n",
-   "state": "hidden",
+   "hidden_code": null,
+   "state": "pending",
  }

  70 |     const run = await runWorkerOn(stored.id, () => flagAnswer(code, "description"));
  71 |     expect(run.result.outcome, `${what}: the run ${JSON.stringify(run.logs)}`).toBe("ok");
> 72 |     expect(await msgNow(stored.id, what), `${what}: the judge hid it`).toMatchObject({
     |                                                                        ^
  73 |       state: "hidden",
  74 |       hidden_code: code,
```

Context: context file not found for `messages-safety-MESSAGES-the-ladder-the-block-the-end-and-the-report-stage-3-x1-STL-1-a-message-the-judge-hides-gives-its-sender-strike-1-warned-not-limited-the-reason-read-back-one-appeal-allowed-mobile-360` — Playwright's name `messages-safety-MESSAGES-—-48d7f-ead-back-one-appeal-allowed-mobile-360`; this run carried 7 context file(s); of the same spec: none

### messages-safety.spec.ts › MESSAGES — the ladder, the block, the end and the report (stage 3, x1) › STL-2 a second strike within the window gives a limit of seven days: the next message is refused messagingLimited and the limit's end is read

- Source: `repeat`
- Project: `mobile-360`

```text
Error: STL-2a: the judge hid it

expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

  Object {
-   "hidden_code": "e2e_rule_bjzc96",
-   "state": "hidden",
+   "hidden_code": null,
+   "state": "pending",
  }
--- further error 1 ---
Error: STL-2a: the judge hid it

expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

  Object {
-   "hidden_code": "e2e_rule_bjzc96",
-   "state": "hidden",
+   "hidden_code": null,
+   "state": "pending",
  }

  70 |     const run = await runWorkerOn(stored.id, () => flagAnswer(code, "description"));
  71 |     expect(run.result.outcome, `${what}: the run ${JSON.stringify(run.logs)}`).toBe("ok");
> 72 |     expect(await msgNow(stored.id, what), `${what}: the judge hid it`).toMatchObject({
     |                                                                        ^
  73 |       state: "hidden",
  74 |       hidden_code: code,
```

Context: context file not found for `messages-safety-MESSAGES-the-ladder-the-block-the-end-and-the-report-stage-3-x1-STL-2-a-second-strike-within-the-window-gives-a-limit-of-seven-days-the-next-message-is-refused-messagingLimited-and-the-limit-s-end-is-read-mobile-360` — Playwright's name `messages-safety-MESSAGES-—-611d9-and-the-limit-s-end-is-read-mobile-360`; this run carried 7 context file(s); of the same spec: none

### messages-safety.spec.ts › MESSAGES — the ladder, the block, the end and the report (stage 3, x1) › STL-3 a limited person still reads the conversation: the messages, with open false

- Source: `repeat`
- Project: `mobile-360`

```text
Error: STL-3a: the judge hid it

expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

  Object {
-   "hidden_code": "e2e_rule_qcmqd2",
-   "state": "hidden",
+   "hidden_code": null,
+   "state": "pending",
  }
--- further error 1 ---
Error: STL-3a: the judge hid it

expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

  Object {
-   "hidden_code": "e2e_rule_qcmqd2",
-   "state": "hidden",
+   "hidden_code": null,
+   "state": "pending",
  }

  70 |     const run = await runWorkerOn(stored.id, () => flagAnswer(code, "description"));
  71 |     expect(run.result.outcome, `${what}: the run ${JSON.stringify(run.logs)}`).toBe("ok");
> 72 |     expect(await msgNow(stored.id, what), `${what}: the judge hid it`).toMatchObject({
     |                                                                        ^
  73 |       state: "hidden",
  74 |       hidden_code: code,
```

Context: context file not found for `messages-safety-MESSAGES-the-ladder-the-block-the-end-and-the-report-stage-3-x1-STL-3-a-limited-person-still-reads-the-conversation-the-messages-with-open-false-mobile-360` — Playwright's name `messages-safety-MESSAGES-—-7cee2-he-messages-with-open-false-mobile-360`; this run carried 7 context file(s); of the same spec: none

### messages-safety.spec.ts › MESSAGES — the ladder, the block, the end and the report (stage 3, x1) › STL-4 a strike closes Show contact: the door refuses contactHeld to the person who carries it

- Source: `repeat`
- Project: `mobile-360`

```text
Error: STL-4: the judge hid it

expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

  Object {
-   "hidden_code": "e2e_rule_o6ydir",
-   "state": "hidden",
+   "hidden_code": null,
+   "state": "pending",
  }
--- further error 1 ---
Error: STL-4: the judge hid it

expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

  Object {
-   "hidden_code": "e2e_rule_o6ydir",
-   "state": "hidden",
+   "hidden_code": null,
+   "state": "pending",
  }

  70 |     const run = await runWorkerOn(stored.id, () => flagAnswer(code, "description"));
  71 |     expect(run.result.outcome, `${what}: the run ${JSON.stringify(run.logs)}`).toBe("ok");
> 72 |     expect(await msgNow(stored.id, what), `${what}: the judge hid it`).toMatchObject({
     |                                                                        ^
  73 |       state: "hidden",
  74 |       hidden_code: code,
```

Context: context file not found for `messages-safety-MESSAGES-the-ladder-the-block-the-end-and-the-report-stage-3-x1-STL-4-a-strike-closes-Show-contact-the-door-refuses-contactHeld-to-the-person-who-carries-it-mobile-360` — Playwright's name `messages-safety-MESSAGES-—-18250-o-the-person-who-carries-it-mobile-360`; this run carried 7 context file(s); of the same spec: none

### messages-safety.spec.ts › MESSAGES — the ladder, the block, the end and the report (stage 3, x1) › STL-1 a message the judge hides gives its sender strike 1: warned, not limited, the reason read back, one appeal allowed

- Source: `repeat`
- Project: `desktop-1280`

```text
Error: STL-1: the judge hid it

expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

  Object {
-   "hidden_code": "e2e_rule_f27ujx",
-   "state": "hidden",
+   "hidden_code": null,
+   "state": "pending",
  }
--- further error 1 ---
Error: STL-1: the judge hid it

expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

  Object {
-   "hidden_code": "e2e_rule_f27ujx",
-   "state": "hidden",
+   "hidden_code": null,
+   "state": "pending",
  }

  70 |     const run = await runWorkerOn(stored.id, () => flagAnswer(code, "description"));
  71 |     expect(run.result.outcome, `${what}: the run ${JSON.stringify(run.logs)}`).toBe("ok");
> 72 |     expect(await msgNow(stored.id, what), `${what}: the judge hid it`).toMatchObject({
     |                                                                        ^
  73 |       state: "hidden",
  74 |       hidden_code: code,
```

Context: context file not found for `messages-safety-MESSAGES-the-ladder-the-block-the-end-and-the-report-stage-3-x1-STL-1-a-message-the-judge-hides-gives-its-sender-strike-1-warned-not-limited-the-reason-read-back-one-appeal-allowed-desktop-1280` — Playwright's name `messages-safety-MESSAGES-—-48d7f-ead-back-one-appeal-allowed-desktop-1280`; this run carried 7 context file(s); of the same spec: none

### messages-safety.spec.ts › MESSAGES — the ladder, the block, the end and the report (stage 3, x1) › STL-2 a second strike within the window gives a limit of seven days: the next message is refused messagingLimited and the limit's end is read

- Source: `repeat`
- Project: `desktop-1280`

```text
Error: STL-2a: the judge hid it

expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

  Object {
-   "hidden_code": "e2e_rule_7d16ie",
-   "state": "hidden",
+   "hidden_code": null,
+   "state": "pending",
  }
--- further error 1 ---
Error: STL-2a: the judge hid it

expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

  Object {
-   "hidden_code": "e2e_rule_7d16ie",
-   "state": "hidden",
+   "hidden_code": null,
+   "state": "pending",
  }

  70 |     const run = await runWorkerOn(stored.id, () => flagAnswer(code, "description"));
  71 |     expect(run.result.outcome, `${what}: the run ${JSON.stringify(run.logs)}`).toBe("ok");
> 72 |     expect(await msgNow(stored.id, what), `${what}: the judge hid it`).toMatchObject({
     |                                                                        ^
  73 |       state: "hidden",
  74 |       hidden_code: code,
```

Context: context file not found for `messages-safety-MESSAGES-the-ladder-the-block-the-end-and-the-report-stage-3-x1-STL-2-a-second-strike-within-the-window-gives-a-limit-of-seven-days-the-next-message-is-refused-messagingLimited-and-the-limit-s-end-is-read-desktop-1280` — Playwright's name `messages-safety-MESSAGES-—-611d9-and-the-limit-s-end-is-read-desktop-1280`; this run carried 7 context file(s); of the same spec: none

### messages-safety.spec.ts › MESSAGES — the ladder, the block, the end and the report (stage 3, x1) › STL-3 a limited person still reads the conversation: the messages, with open false

- Source: `repeat`
- Project: `desktop-1280`

```text
Error: STL-3a: the judge hid it

expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

  Object {
-   "hidden_code": "e2e_rule_r3i5vf",
-   "state": "hidden",
+   "hidden_code": null,
+   "state": "pending",
  }
--- further error 1 ---
Error: STL-3a: the judge hid it

expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

  Object {
-   "hidden_code": "e2e_rule_r3i5vf",
-   "state": "hidden",
+   "hidden_code": null,
+   "state": "pending",
  }

  70 |     const run = await runWorkerOn(stored.id, () => flagAnswer(code, "description"));
  71 |     expect(run.result.outcome, `${what}: the run ${JSON.stringify(run.logs)}`).toBe("ok");
> 72 |     expect(await msgNow(stored.id, what), `${what}: the judge hid it`).toMatchObject({
     |                                                                        ^
  73 |       state: "hidden",
  74 |       hidden_code: code,
```

Context: context file not found for `messages-safety-MESSAGES-the-ladder-the-block-the-end-and-the-report-stage-3-x1-STL-3-a-limited-person-still-reads-the-conversation-the-messages-with-open-false-desktop-1280` — Playwright's name `messages-safety-MESSAGES-—-7cee2-he-messages-with-open-false-desktop-1280`; this run carried 7 context file(s); of the same spec: none

### messages-safety.spec.ts › MESSAGES — the ladder, the block, the end and the report (stage 3, x1) › STL-4 a strike closes Show contact: the door refuses contactHeld to the person who carries it

- Source: `repeat`
- Project: `desktop-1280`

```text
Error: STL-4: the judge hid it

expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

  Object {
-   "hidden_code": "e2e_rule_isjbxf",
-   "state": "hidden",
+   "hidden_code": null,
+   "state": "pending",
  }
--- further error 1 ---
Error: STL-4: the judge hid it

expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

  Object {
-   "hidden_code": "e2e_rule_isjbxf",
-   "state": "hidden",
+   "hidden_code": null,
+   "state": "pending",
  }

  70 |     const run = await runWorkerOn(stored.id, () => flagAnswer(code, "description"));
  71 |     expect(run.result.outcome, `${what}: the run ${JSON.stringify(run.logs)}`).toBe("ok");
> 72 |     expect(await msgNow(stored.id, what), `${what}: the judge hid it`).toMatchObject({
     |                                                                        ^
  73 |       state: "hidden",
  74 |       hidden_code: code,
```

Context: context file not found for `messages-safety-MESSAGES-the-ladder-the-block-the-end-and-the-report-stage-3-x1-STL-4-a-strike-closes-Show-contact-the-door-refuses-contactHeld-to-the-person-who-carries-it-desktop-1280` — Playwright's name `messages-safety-MESSAGES-—-18250-o-the-person-who-carries-it-desktop-1280`; this run carried 7 context file(s); of the same spec: none

### messages-safety.spec.ts › MESSAGES — the ladder, the block, the end and the report (stage 3, x1) › STL-1 a message the judge hides gives its sender strike 1: warned, not limited, the reason read back, one appeal allowed

- Source: `repeat`
- Project: `desktop-1280`

```text
Error: STL-1: the judge hid it

expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

  Object {
-   "hidden_code": "e2e_rule_nq0chg",
-   "state": "hidden",
+   "hidden_code": null,
+   "state": "pending",
  }
--- further error 1 ---
Error: STL-1: the judge hid it

expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

  Object {
-   "hidden_code": "e2e_rule_nq0chg",
-   "state": "hidden",
+   "hidden_code": null,
+   "state": "pending",
  }

  70 |     const run = await runWorkerOn(stored.id, () => flagAnswer(code, "description"));
  71 |     expect(run.result.outcome, `${what}: the run ${JSON.stringify(run.logs)}`).toBe("ok");
> 72 |     expect(await msgNow(stored.id, what), `${what}: the judge hid it`).toMatchObject({
     |                                                                        ^
  73 |       state: "hidden",
  74 |       hidden_code: code,
```

Context: context file not found for `messages-safety-MESSAGES-the-ladder-the-block-the-end-and-the-report-stage-3-x1-STL-1-a-message-the-judge-hides-gives-its-sender-strike-1-warned-not-limited-the-reason-read-back-one-appeal-allowed-desktop-1280` — Playwright's name `messages-safety-MESSAGES-—-48d7f-ead-back-one-appeal-allowed-desktop-1280`; this run carried 7 context file(s); of the same spec: none

### messages-safety.spec.ts › MESSAGES — the ladder, the block, the end and the report (stage 3, x1) › STL-2 a second strike within the window gives a limit of seven days: the next message is refused messagingLimited and the limit's end is read

- Source: `repeat`
- Project: `desktop-1280`

```text
Error: STL-2a: the judge hid it

expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

  Object {
-   "hidden_code": "e2e_rule_7ixwqw",
-   "state": "hidden",
+   "hidden_code": null,
+   "state": "pending",
  }
--- further error 1 ---
Error: STL-2a: the judge hid it

expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

  Object {
-   "hidden_code": "e2e_rule_7ixwqw",
-   "state": "hidden",
+   "hidden_code": null,
+   "state": "pending",
  }

  70 |     const run = await runWorkerOn(stored.id, () => flagAnswer(code, "description"));
  71 |     expect(run.result.outcome, `${what}: the run ${JSON.stringify(run.logs)}`).toBe("ok");
> 72 |     expect(await msgNow(stored.id, what), `${what}: the judge hid it`).toMatchObject({
     |                                                                        ^
  73 |       state: "hidden",
  74 |       hidden_code: code,
```

Context: context file not found for `messages-safety-MESSAGES-the-ladder-the-block-the-end-and-the-report-stage-3-x1-STL-2-a-second-strike-within-the-window-gives-a-limit-of-seven-days-the-next-message-is-refused-messagingLimited-and-the-limit-s-end-is-read-desktop-1280` — Playwright's name `messages-safety-MESSAGES-—-611d9-and-the-limit-s-end-is-read-desktop-1280`; this run carried 7 context file(s); of the same spec: none

### messages-safety.spec.ts › MESSAGES — the ladder, the block, the end and the report (stage 3, x1) › STL-3 a limited person still reads the conversation: the messages, with open false

- Source: `repeat`
- Project: `desktop-1280`

```text
Error: STL-3a: the judge hid it

expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

  Object {
-   "hidden_code": "e2e_rule_fnlyh4",
-   "state": "hidden",
+   "hidden_code": null,
+   "state": "pending",
  }
--- further error 1 ---
Error: STL-3a: the judge hid it

expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

  Object {
-   "hidden_code": "e2e_rule_fnlyh4",
-   "state": "hidden",
+   "hidden_code": null,
+   "state": "pending",
  }

  70 |     const run = await runWorkerOn(stored.id, () => flagAnswer(code, "description"));
  71 |     expect(run.result.outcome, `${what}: the run ${JSON.stringify(run.logs)}`).toBe("ok");
> 72 |     expect(await msgNow(stored.id, what), `${what}: the judge hid it`).toMatchObject({
     |                                                                        ^
  73 |       state: "hidden",
  74 |       hidden_code: code,
```

Context: context file not found for `messages-safety-MESSAGES-the-ladder-the-block-the-end-and-the-report-stage-3-x1-STL-3-a-limited-person-still-reads-the-conversation-the-messages-with-open-false-desktop-1280` — Playwright's name `messages-safety-MESSAGES-—-7cee2-he-messages-with-open-false-desktop-1280`; this run carried 7 context file(s); of the same spec: none

### messages-safety.spec.ts › MESSAGES — the ladder, the block, the end and the report (stage 3, x1) › STL-4 a strike closes Show contact: the door refuses contactHeld to the person who carries it

- Source: `repeat`
- Project: `desktop-1280`

```text
Error: STL-4: the judge hid it

expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

  Object {
-   "hidden_code": "e2e_rule_n7ouhc",
-   "state": "hidden",
+   "hidden_code": null,
+   "state": "pending",
  }
--- further error 1 ---
Error: STL-4: the judge hid it

expect(received).toMatchObject(expected)

- Expected  - 2
+ Received  + 2

  Object {
-   "hidden_code": "e2e_rule_n7ouhc",
-   "state": "hidden",
+   "hidden_code": null,
+   "state": "pending",
  }

  70 |     const run = await runWorkerOn(stored.id, () => flagAnswer(code, "description"));
  71 |     expect(run.result.outcome, `${what}: the run ${JSON.stringify(run.logs)}`).toBe("ok");
> 72 |     expect(await msgNow(stored.id, what), `${what}: the judge hid it`).toMatchObject({
     |                                                                        ^
  73 |       state: "hidden",
  74 |       hidden_code: code,
```

Context: context file not found for `messages-safety-MESSAGES-the-ladder-the-block-the-end-and-the-report-stage-3-x1-STL-4-a-strike-closes-Show-contact-the-door-refuses-contactHeld-to-the-person-who-carries-it-desktop-1280` — Playwright's name `messages-safety-MESSAGES-—-18250-o-the-person-who-carries-it-desktop-1280`; this run carried 7 context file(s); of the same spec: none

### messages-seller-tools.spec.ts › MESSAGES — the seller's tools and the public questions (stage 3, x1) › SLT-2 a saved reply is kept, changed and deleted by its owner, and sent it is an ordinary message that waits for the judge

- Source: `repeat`
- Project: `mobile-360`

```text
Error: SLT-2: the judge was asked

expect(received).toBeGreaterThan(expected)

Expected: > 0
Received:   0
--- further error 1 ---
Error: SLT-2: the judge was asked

expect(received).toBeGreaterThan(expected)

Expected: > 0
Received:   0

  246 |     const run = await runWorkerOn(stored.id, msgClean);
  247 |     expect(run.result.outcome, `SLT-2: the run ${JSON.stringify(run.logs)}`).toBe("ok");
> 248 |     expect(run.calls.length, "SLT-2: the judge was asked").toBeGreaterThan(0);
      |                                                            ^
  249 |     const judged = await msgNow(stored.id, "SLT-2 judged");
  250 |     expect(judged?.judged_at, "SLT-2: the judge's time").not.toBeNull();
  251 |     if (seeded) expect(judged?.state, "SLT-2: the judge passes it").toBe("delivered");
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-seller-tools.spec.ts:248:60
```

Context: context file not found for `messages-seller-tools-MESSAGES-the-seller-s-tools-and-the-public-questions-stage-3-x1-SLT-2-a-saved-reply-is-kept-changed-and-deleted-by-its-owner-and-sent-it-is-an-ordinary-message-that-waits-for-the-judge-mobile-360` — Playwright's name `messages-seller-tools-MESS-64d5a-ge-that-waits-for-the-judge-mobile-360`; this run carried 7 context file(s); of the same spec: none

### messages-seller-tools.spec.ts › MESSAGES — the seller's tools and the public questions (stage 3, x1) › SLT-2 a saved reply is kept, changed and deleted by its owner, and sent it is an ordinary message that waits for the judge

- Source: `repeat`
- Project: `mobile-360`

```text
Error: SLT-2: the judge was asked

expect(received).toBeGreaterThan(expected)

Expected: > 0
Received:   0
--- further error 1 ---
Error: SLT-2: the judge was asked

expect(received).toBeGreaterThan(expected)

Expected: > 0
Received:   0

  246 |     const run = await runWorkerOn(stored.id, msgClean);
  247 |     expect(run.result.outcome, `SLT-2: the run ${JSON.stringify(run.logs)}`).toBe("ok");
> 248 |     expect(run.calls.length, "SLT-2: the judge was asked").toBeGreaterThan(0);
      |                                                            ^
  249 |     const judged = await msgNow(stored.id, "SLT-2 judged");
  250 |     expect(judged?.judged_at, "SLT-2: the judge's time").not.toBeNull();
  251 |     if (seeded) expect(judged?.state, "SLT-2: the judge passes it").toBe("delivered");
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-seller-tools.spec.ts:248:60
```

Context: context file not found for `messages-seller-tools-MESSAGES-the-seller-s-tools-and-the-public-questions-stage-3-x1-SLT-2-a-saved-reply-is-kept-changed-and-deleted-by-its-owner-and-sent-it-is-an-ordinary-message-that-waits-for-the-judge-mobile-360` — Playwright's name `messages-seller-tools-MESS-64d5a-ge-that-waits-for-the-judge-mobile-360`; this run carried 7 context file(s); of the same spec: none

### messages-seller-tools.spec.ts › MESSAGES — the seller's tools and the public questions (stage 3, x1) › SLT-2 a saved reply is kept, changed and deleted by its owner, and sent it is an ordinary message that waits for the judge

- Source: `repeat`
- Project: `desktop-1280`

```text
Error: SLT-2: the judge was asked

expect(received).toBeGreaterThan(expected)

Expected: > 0
Received:   0
--- further error 1 ---
Error: SLT-2: the judge was asked

expect(received).toBeGreaterThan(expected)

Expected: > 0
Received:   0

  246 |     const run = await runWorkerOn(stored.id, msgClean);
  247 |     expect(run.result.outcome, `SLT-2: the run ${JSON.stringify(run.logs)}`).toBe("ok");
> 248 |     expect(run.calls.length, "SLT-2: the judge was asked").toBeGreaterThan(0);
      |                                                            ^
  249 |     const judged = await msgNow(stored.id, "SLT-2 judged");
  250 |     expect(judged?.judged_at, "SLT-2: the judge's time").not.toBeNull();
  251 |     if (seeded) expect(judged?.state, "SLT-2: the judge passes it").toBe("delivered");
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-seller-tools.spec.ts:248:60
```

Context: context file not found for `messages-seller-tools-MESSAGES-the-seller-s-tools-and-the-public-questions-stage-3-x1-SLT-2-a-saved-reply-is-kept-changed-and-deleted-by-its-owner-and-sent-it-is-an-ordinary-message-that-waits-for-the-judge-desktop-1280` — Playwright's name `messages-seller-tools-MESS-64d5a-ge-that-waits-for-the-judge-desktop-1280`; this run carried 7 context file(s); of the same spec: none

### messages-seller-tools.spec.ts › MESSAGES — the seller's tools and the public questions (stage 3, x1) › SLT-2 a saved reply is kept, changed and deleted by its owner, and sent it is an ordinary message that waits for the judge

- Source: `repeat`
- Project: `desktop-1280`

```text
Error: SLT-2: the judge was asked

expect(received).toBeGreaterThan(expected)

Expected: > 0
Received:   0
--- further error 1 ---
Error: SLT-2: the judge was asked

expect(received).toBeGreaterThan(expected)

Expected: > 0
Received:   0

  246 |     const run = await runWorkerOn(stored.id, msgClean);
  247 |     expect(run.result.outcome, `SLT-2: the run ${JSON.stringify(run.logs)}`).toBe("ok");
> 248 |     expect(run.calls.length, "SLT-2: the judge was asked").toBeGreaterThan(0);
      |                                                            ^
  249 |     const judged = await msgNow(stored.id, "SLT-2 judged");
  250 |     expect(judged?.judged_at, "SLT-2: the judge's time").not.toBeNull();
  251 |     if (seeded) expect(judged?.state, "SLT-2: the judge passes it").toBe("delivered");
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/messages-seller-tools.spec.ts:248:60
```

Context: context file not found for `messages-seller-tools-MESSAGES-the-seller-s-tools-and-the-public-questions-stage-3-x1-SLT-2-a-saved-reply-is-kept-changed-and-deleted-by-its-owner-and-sent-it-is-an-ordinary-message-that-waits-for-the-judge-desktop-1280` — Playwright's name `messages-seller-tools-MESS-64d5a-ge-that-waits-for-the-judge-desktop-1280`; this run carried 7 context file(s); of the same spec: none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `mobile-360` · source `shard 12` · screening-test-sets.spec.ts › SCREENING PIPELINE — the test sets and the test queue (stage 2, B7) › SPT-4 the four staff doors of the test sets refuse a visitor, a member, other staff and a session with no fresh second factor; each refusal of the writers follows every earlier one, answers its code, counts once on the dial and writes no set, item, photo, run or audit row; the reader answers counts and never an item — Test timeout of 120000ms exceeded.

## Flaky bodies (DEC-078)

### screening-test-sets.spec.ts › SCREENING PIPELINE — the test sets and the test queue (stage 2, B7) › SPT-4 the four staff doors of the test sets refuse a visitor, a member, other staff and a session with no fresh second factor; each refusal of the writers follows every earlier one, answers its code, counts once on the dial and writes no set, item, photo, run or audit row; the reader answers counts and never an item

- Source: `shard 12`
- Project: `mobile-360`

```text
Test timeout of 120000ms exceeded.
```

Context: context file not found for `screening-test-sets-SCREENING-PIPELINE-the-test-sets-and-the-test-queue-stage-2-B7-SPT-4-the-four-staff-doors-of-the-test-sets-refuse-a-visitor-a-member-other-staff-and-a-session-with-no-fresh-second-factor-each-refusal-of-the-writers-follows-every-earlier-one-answers-its-code-counts-once-on-the-dial-and-writes-no-set-item-photo-run-or-audit-row-the-reader-answers-counts-and-never-an-item-mobile-360` — Playwright's name `screening-test-sets-SCREEN-629d3-rs-counts-and-never-an-item-mobile-360`; this run carried 7 context file(s); of the same spec: none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

78 line(s), 30 message(s): 3 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 8 | shard 11, shard 14 |
| `screening-start screening job [account id] first refused transport` | 5 | shard 11, shard 13 |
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

- Count: 8 · Sources: shard 11, shard 14
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · PR-4 identity: the alias is saved, and a second seller cannot take it ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 5 · Sources: shard 11, shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · FS-14 with no place chosen the page is headed All listings (D127) ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 3 · Sources: shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · FS-8 the home page invites in the chosen place, naming the place alone ×1 · LG-10 admin_legal_documents lists a scratch document with each version's publish ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1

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
| smoke | 2026-12-20T05:53:50.041Z | 6.6 min |
| email | 2026-12-20T05:53:07.819Z | 0.3 min |
| webkit | 2026-12-20T05:54:27.242Z | 13.4 min |
| shard 1 | 2026-12-20T05:54:17.446Z | 12.7 min |
| shard 2 | 2026-12-20T05:53:48.230Z | 8.7 min |
| shard 3 | 2026-12-20T05:53:24.497Z | 8.4 min |
| shard 4 | 2026-12-20T05:55:51.319Z | 9.1 min |
| shard 5 | 2026-12-20T05:53:12.642Z | 8.2 min |
| shard 6 | 2026-12-20T05:54:19.076Z | 12.1 min |
| shard 7 | 2026-12-20T05:53:17.546Z | 7.8 min |
| shard 8 | 2026-12-20T05:54:09.831Z | 10.7 min |
| shard 9 | 2026-12-20T05:53:03.014Z | 8.6 min |
| shard 10 | 2026-12-20T05:53:42.186Z | 10.1 min |
| shard 11 | 2026-12-20T05:53:13.983Z | 8.4 min |
| shard 12 | 2026-12-20T05:53:51.287Z | 10.9 min |
| shard 13 | 2026-12-20T05:53:18.050Z | 8.6 min |
| shard 14 | 2026-12-20T05:53:11.448Z | 9.3 min |
| shard 15 | 2026-12-20T05:55:27.798Z | 10.1 min |
| shard 16 | 2026-12-20T05:54:02.448Z | 10.8 min |
| repeat | 2026-12-20T05:57:13.649Z | 15.5 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `ad-page.spec.ts` | 312 | 15.4 min | webkit, shard 1, repeat |
| `shell.spec.ts` | 234 | 11.0 min | shard 1 |
| `admin-attributes-library.spec.ts` | 42 | 8.3 min | shard 6 |
| `failure-crawl-member-listings.spec.ts` | 14 | 8.2 min | shard 3 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 7.9 min | shard 2 |
| `admin-services.spec.ts` | 48 | 7.7 min | smoke, shard 8 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.6 min | shard 4 |
| `auth-signout.spec.ts` | 48 | 7.2 min | webkit, shard 15 |
| `dialogs.spec.ts` | 36 | 6.4 min | webkit, shard 10 |
| `admin-listings.spec.ts` | 82 | 6.4 min | webkit, shard 5 |
| `admin-translations-console.spec.ts` | 48 | 6.3 min | smoke, shard 9 |
| `admin-categories-console.spec.ts` | 34 | 5.9 min | shard 12 |
| `import-security.spec.ts` | 36 | 5.8 min | shard 15 |
| `admin-roles.spec.ts` | 32 | 5.7 min | shard 11 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.5 min | shard 10 |
| `admin-screening.spec.ts` | 64 | 5.5 min | webkit, shard 13 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.5 min | shard 16 |
| `post-wizard-pricing.spec.ts` | 52 | 5.4 min | shard 6 |
| `post-wizard-place.spec.ts` | 40 | 5.3 min | shard 16 |
| `admin-locations.spec.ts` | 46 | 5.2 min | shard 7 |
| `post-wizard-specs.spec.ts` | 82 | 5.2 min | shard 14 |
| `photo-pipeline.spec.ts` | 74 | 5.2 min | webkit, shard 14 |
| `admin-attributes-links.spec.ts` | 34 | 5.1 min | shard 12 |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 13 |
| `post-wizard-where.spec.ts` | 32 | 4.7 min | shard 16 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.5 min | shard 10 |
| `choice-lists.spec.ts` | 96 | 4.5 min | shard 8 |
| `mfa-stepup.spec.ts` | 28 | 4.4 min | webkit, shard 8 |
| `admin-users.spec.ts` | 28 | 4.4 min | shard 14 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.2 min | shard 11 |
| `admin-translations-governance.spec.ts` | 32 | 4.2 min | smoke, shard 12 |
| `post-wizard-resets.spec.ts` | 34 | 4.1 min | shard 6 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.1 min | shard 5 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.0 min | shard 9 |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 2 |
| `failure-crawl-public.spec.ts` | 30 | 3.8 min | shard 7 |
| `admin-monetisation.spec.ts` | 34 | 3.5 min | smoke, shard 7 |
| `admin-attributes-editor.spec.ts` | 36 | 3.5 min | shard 4 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.2 min | shard 10 |
| `sage-bands.spec.ts` | 76 | 3.2 min | shard 12 |
| `admin-countries.spec.ts` | 20 | 3.2 min | smoke, shard 6 |
| `my-listings-ad.spec.ts` | 38 | 3.1 min | shard 3 |
| `one-line-slots-admin.spec.ts` | 20 | 3.1 min | shard 15 |
| `legal-admin.spec.ts` | 48 | 2.9 min | shard 9 |
| `failure-crawl-member-public.spec.ts` | 16 | 2.8 min | shard 13 |
| `post-wizard-category.spec.ts` | 54 | 2.8 min | webkit, shard 3 |
| `posting-routes.spec.ts` | 80 | 2.7 min | shard 11 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 4 |
| `admin-attributes-import.spec.ts` | 40 | 2.6 min | shard 1 |
| `admin-translations-data.spec.ts` | 10 | 2.6 min | shard 15 |
| `admin-shell.spec.ts` | 12 | 2.5 min | shard 16 |
| `legal-certify.spec.ts` | 50 | 2.4 min | shard 13 |
| `sage-ad-page.spec.ts` | 34 | 2.4 min | webkit, shard 4 |
| `screening-test-sets.spec.ts` | 6 | 2.4 min | shard 12 |
| `failure-crawl-member-account.spec.ts` | 18 | 2.3 min | shard 2 |
| `admin-audit.spec.ts` | 18 | 2.1 min | shard 7 |
| `admin-guides.spec.ts` | 24 | 2.1 min | shard 5 |
| `screening-pipeline.spec.ts` | 46 | 2.0 min | smoke, shard 4 |
| `phone-frame.spec.ts` | 28 | 2.0 min | shard 8 |
| `admin-categories-images.spec.ts` | 6 | 1.8 min | smoke, webkit, shard 16 |
| `sage-tiers.spec.ts` | 52 | 1.8 min | webkit, shard 5 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 11 |
| `ad-page-doors.spec.ts` | 90 | 1.4 min | shard 9, repeat |
| `my-listings-promote.spec.ts` | 10 | 1.3 min | shard 14 |
| `admin-listings-detail.spec.ts` | 12 | 1.2 min | shard 12, repeat |
| `house-style.spec.ts` | 18 | 1.2 min | shard 1 |
| `my-listings-page.spec.ts` | 24 | 1.1 min | webkit, shard 14 |
| `press.spec.ts` | 22 | 1.1 min | shard 9 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 8 |
| `sage-cards.spec.ts` | 40 | 1.1 min | webkit, shard 13 |
| `admin-screening-reject.spec.ts` | 10 | 1.1 min | shard 16 |
| `staff-gate.spec.ts` | 6 | 1.0 min | shard 1 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 3 |
| `permissions-move.spec.ts` | 6 | 0.9 min | shard 6 |
| `admin-errors.spec.ts` | 12 | 0.9 min | shard 16, repeat |
| `user-guides.spec.ts` | 20 | 0.9 min | shard 5 |
| `primitives-law.spec.ts` | 24 | 0.8 min | shard 6 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 12 |
| `app-worker.spec.ts` | 16 | 0.8 min | webkit, shard 16 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 2 |
| `my-listings-levels.spec.ts` | 28 | 0.8 min | shard 14 |
| `messages-safety.spec.ts` | 48 | 0.7 min | shard 3, repeat |
| `legal-doors.spec.ts` | 34 | 0.7 min | smoke, shard 13 |
| `my-listings-screening.spec.ts` | 14 | 0.7 min | shard 9 |
| `messages-judge.spec.ts` | 36 | 0.7 min | shard 8, repeat |
| `sage-shell.spec.ts` | 80 | 0.7 min | shard 11 |
| `i18n-coverage.spec.ts` | 14 | 0.6 min | shard 1 |
| `posting-routes-catalog.spec.ts` | 18 | 0.6 min | shard 2 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 12 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 10 |
| `settings.spec.ts` | 16 | 0.6 min | shard 5 |
| `messages-seller-tools.spec.ts` | 36 | 0.6 min | shard 15, repeat |
| `ad-translation-jobs.spec.ts` | 48 | 0.6 min | smoke, shard 16, repeat |
| `post-wizard-finder.spec.ts` | 8 | 0.6 min | shard 8 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 7 |
| `ad-translation-counts.spec.ts` | 42 | 0.5 min | smoke, shard 2, repeat |
| `admin-ai-calls.spec.ts` | 6 | 0.5 min | shard 15, repeat |
| `shell-bands.spec.ts` | 16 | 0.5 min | smoke, shard 15 |
| `notice-control.spec.ts` | 14 | 0.5 min | shard 6 |
| `account-saved.spec.ts` | 12 | 0.5 min | shard 9, repeat |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 9 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 14 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 5 |
| `my-listings-doors.spec.ts` | 28 | 0.4 min | shard 3 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 4 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 7 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 8 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 11 |
| `notifications-core.spec.ts` | 20 | 0.3 min | shard 2 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 6 |
| `breadcrumbs.spec.ts` | 6 | 0.3 min | shard 7 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 10 |
| `screening-judge.spec.ts` | 24 | 0.3 min | shard 13 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 14 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `posting-routes-dials.spec.ts` | 14 | 0.3 min | shard 11 |
| `feed-route.spec.ts` | 22 | 0.3 min | shard 12 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 2 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 4 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 15 |
| `overlays.spec.ts` | 8 | 0.3 min | shard 8 |
| `screening-words.spec.ts` | 8 | 0.3 min | shard 1 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `post-wizard-units.spec.ts` | 4 | 0.2 min | shard 3 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 2 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 5 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 6 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 10 |
| `messages-deny.spec.ts` | 16 | 0.2 min | shard 4 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 10 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 7 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 15 |
| `ad-page-layout.spec.ts` | 6 | 0.2 min | shard 5, repeat |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 11 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 5 |
| `feed-bench-path.spec.ts` | 6 | 0.1 min | shard 10, repeat |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 9 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 14 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 11 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 3 |
| `offline.spec.ts` | 2 | 0.1 min | shard 6 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 3 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 14 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 13 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 1 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 9 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 13 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 2 |
| `auth-google.spec.ts` | 6 | 0.1 min | shard 9, repeat |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 7 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 4 |
| `fonts.spec.ts` | 2 | 0.1 min | shard 12 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 10 |
| `geo.spec.ts` | 10 | 0.0 min | shard 8 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 16 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 293.0 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 126.7 s |
| `screening-test-sets.spec.ts` › SPT-4 the four staff doors of the test sets refuse a visitor, a member, other staff and a session with no fresh second factor; each refusal of the writers follows every earlier one, answers its code, counts once on the dial and writes no set, item, photo, run or audit row; the reader answers counts and never an item | mobile-360 | 124.8 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 113.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 105.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 89.8 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 82.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 76.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 75.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 71.6 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 69.8 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 67.0 s |
| `screening-pipeline.spec.ts` › SCD-15 a reviewer who is not a decider cannot overturn a refusal or decide a severe hold, a hold placed by hand stops no posting, and a switch is not sealed by the dials' holder; each refusal writes nothing | mobile-360 | 64.7 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 63.0 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 62.7 s |

## Post-test errors: smoke

smoke: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 1, fresh 7)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 8 user(s) owned by process 50587819561-localproof
```

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 50587819561-local-email
```

## Post-test errors: webkit

webkit: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 2, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 4 user(s) owned by process 50587819561-local-webkit
```

## Post-test errors: shard 1

shard 1: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 17 (pool 4, fresh 13)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 13 user(s) owned by process 50587819561-local-1
```

## Post-test errors: shard 2

shard 2: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 55 (pool 4, fresh 51)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 55 user(s) owned by process 50587819561-local-2
```

## Post-test errors: shard 3

shard 3: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 44 (pool 3, fresh 41)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 57 user(s) owned by process 50587819561-local-3
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 100 (pool 4, fresh 96)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 107 user(s) owned by process 50587819561-local-4
```

## Post-test errors: shard 5

shard 5: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 10 (pool 4, fresh 6)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 50587819561-local-5
```

## Post-test errors: shard 6

shard 6: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 44 (pool 4, fresh 40)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 43 user(s) owned by process 50587819561-local-6
```

## Post-test errors: shard 7

shard 7: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 17 (pool 4, fresh 13)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 13 user(s) owned by process 50587819561-local-7
```

## Post-test errors: shard 8

shard 8: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 64 (pool 3, fresh 61)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 89 user(s) owned by process 50587819561-local-8
```

## Post-test errors: shard 9

shard 9: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 17 (pool 4, fresh 13)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 20 user(s) owned by process 50587819561-local-9
```

## Post-test errors: shard 10

shard 10: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 50587819561-local-10
```

## Post-test errors: shard 11

shard 11: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 9 (pool 4, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 50587819561-local-11
```

## Post-test errors: shard 12

shard 12: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 23 (pool 4, fresh 19)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 20 user(s) owned by process 50587819561-local-12
```

## Post-test errors: shard 13

shard 13: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 16 (pool 4, fresh 12)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 33 user(s) owned by process 50587819561-local-13
```

## Post-test errors: shard 14

shard 14: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 12 (pool 4, fresh 8)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 23 user(s) owned by process 50587819561-local-14
```

## Post-test errors: shard 15

shard 15: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 48 (pool 2, fresh 46)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 51 user(s) owned by process 50587819561-local-15
```

## Post-test errors: shard 16

shard 16: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 4, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 50587819561-local-16
```

## Post-test errors: repeat

repeat: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 139 (pool 2, fresh 137)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 182 user(s) owned by process 50587819561-local-repeat
[e2e:teardown] accounts signed in this run: 10 (pool 1, fresh 9)
[e2e:teardown] deleted 10 user(s) owned by process 50587819561-local-repeat
```

## Server errors: shard 2

No `[ssr-error]` lines in the `shard 2` log (or no log was uploaded).

## Client errors: shard 2

No `[client-error]` lines in the `shard 2` log (or no log was uploaded).

## Server errors: shard 3

No `[ssr-error]` lines in the `shard 3` log (or no log was uploaded).

## Client errors: shard 3

No `[client-error]` lines in the `shard 3` log (or no log was uploaded).

## Server errors: shard 6

No `[ssr-error]` lines in the `shard 6` log (or no log was uploaded).

## Client errors: shard 6

No `[client-error]` lines in the `shard 6` log (or no log was uploaded).

## Server errors: shard 8

No `[ssr-error]` lines in the `shard 8` log (or no log was uploaded).

## Client errors: shard 8

No `[client-error]` lines in the `shard 8` log (or no log was uploaded).

## Server errors: shard 9

No `[ssr-error]` lines in the `shard 9` log (or no log was uploaded).

## Client errors: shard 9

No `[client-error]` lines in the `shard 9` log (or no log was uploaded).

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

## Server errors: shard 15

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories unknownColumn
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories file too large
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories nulByte
[WebServer] [req [account id]] [ssr-error] /api/admin/translations/import strings badHeader
[WebServer] [req [account id]] [ssr-error] /api/admin/translations/import strings wrongFile
[WebServer] [req [account id]] [ssr-error] /api/admin/translations/import strings unknownColumn
[WebServer] [req [account id]] [ssr-error] /api/admin/translations/import strings tooManyRows
[WebServer] [req [account id]] [ssr-error] /api/admin/translations/import strings nulByte
[WebServer] [req [account id]] [ssr-error] /api/admin/translations/import strings emptyFile
[WebServer] [req [account id]] [ssr-error] /api/admin/locations/import countries badHeader
[WebServer] [req [account id]] [ssr-error] /api/admin/locations/import countries wrongFile
[WebServer] [req [account id]] [ssr-error] /api/admin/locations/import countries unknownColumn
[WebServer] [req [account id]] [ssr-error] /api/admin/locations/import countries tooManyRows
[WebServer] [req [account id]] [ssr-error] /api/admin/locations/import countries nulByte
[WebServer] [req [account id]] [ssr-error] /api/admin/locations/import locations badHeader
[WebServer] [req [account id]] [ssr-error] /api/admin/locations/import locations wrongFile
[WebServer] [req [account id]] [ssr-error] /api/admin/locations/import locations unknownColumn
[WebServer] [req [account id]] [ssr-error] /api/admin/locations/import locations file too large
[WebServer] [req [account id]] [ssr-error] /api/admin/locations/import locations nulByte
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import links unknownColumn
```

## Client errors: shard 15

No `[client-error]` lines in the `shard 15` log (or no log was uploaded).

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
