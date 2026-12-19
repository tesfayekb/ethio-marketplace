# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50467426307
- Commit: `ce5ae71274169f4887819ce6ad09be02672da18f`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-9b7595499d3d… (1 read: 50466909505 not green)
- Repeat: 93 of 1715 tests repeated — specs directly changed 2/2, importers of a changed helper 11/147; budget 1049 s
- Measured lane spread (DEC-375 b): mean 558 s, largest 767 s (lane 1, +37 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-19T09:14:55.337Z
- Passed: 3462 · Skipped: 476 · Failed: 6
- Gating failures: 6 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 1
- Post-test errors (DEC-059, non-gating): smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat
- Sources without results: none
- Errors outside any test (INC-589): none

## Gating failures

### notice-control.spec.ts › NOTICE CONTROL — the panels' notices, a person's settings and the control page's doors (stage 3, a1) › NCT-4 my_notice_prefs for a member lists the five member events with their group, priority and panel and no channel while email is off, and no staff switch; a fixed row answers notEditable, an unknown event, an unknown channel and the staff word each badValue, and the column is unchanged; a staff holder's staff switch is stored off and removed on

- Source: `shard 5`
- Project: `mobile-360`

```text
Error: NCT-4: each member event with its control data and no channel while email is off

expect(received).toEqual(expected) // deep equality

- Expected  - 0
+ Received  + 7

@@ -32,6 +32,13 @@
      "ads",
      "important",
      "selling",
      Array [],
    ],
+   Array [
+     "messages.received",
+     "messages",
+     "important",
+     "account",
+     Array [],
+   ],
  ]
--- further error 1 ---
Error: NCT-4: each member event with its control data and no channel while email is off

expect(received).toEqual(expected) // deep equality

- Expected  - 0
+ Received  + 7

@@ -32,6 +32,13 @@
      "ads",
      "important",
      "selling",
      Array [],
    ],
+   Array [
+     "messages.received",
+     "messages",
+     "important",
+     "account",
+     Array [],
+   ],
```

Context: context file not found for `notice-control-NOTICE-CONTROL-the-panels-notices-a-person-s-settings-and-the-control-page-s-doors-stage-3-a1-NCT-4-my_notice_prefs-for-a-member-lists-the-five-member-events-with-their-group-priority-and-panel-and-no-channel-while-email-is-off-and-no-staff-switch-a-fixed-row-answers-notEditable-an-unknown-event-an-unknown-channel-and-the-staff-word-each-badValue-and-the-column-is-unchanged-a-staff-holder-s-staff-switch-is-stored-off-and-removed-on-mobile-360` — Playwright's name `notice-control-NOTICE-CONT-3606c-s-stored-off-and-removed-on-mobile-360`; this run carried 1 context file(s); of the same spec: none

### notice-control.spec.ts › NOTICE CONTROL — the panels' notices, a person's settings and the control page's doors (stage 3, a1) › NCT-7 the rows of notice_events hold, for every event of the events file, a group, a priority and a panel of contract 1's words, and every row of notice_event_channels is enabled

- Source: `shard 5`
- Project: `mobile-360`

```text
Error: NCT-7: every event-channel row is enabled

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 7

- Array []
+ Array [
+   Object {
+     "channel": "email",
+     "enabled": false,
+     "event": "messages.received",
+   },
+ ]
--- further error 1 ---
Error: NCT-7: every event-channel row is enabled

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 7

- Array []
+ Array [
+   Object {
+     "channel": "email",
+     "enabled": false,
+     "event": "messages.received",
+   },
+ ]

  567 |       (channels.data ?? []).filter((row) => !row.enabled),
  568 |       "NCT-7: every event-channel row is enabled",
> 569 |     ).toEqual([]);
      |       ^
```

Context: context file not found for `notice-control-NOTICE-CONTROL-the-panels-notices-a-person-s-settings-and-the-control-page-s-doors-stage-3-a1-NCT-7-the-rows-of-notice_events-hold-for-every-event-of-the-events-file-a-group-a-priority-and-a-panel-of-contract-1-s-words-and-every-row-of-notice_event_channels-is-enabled-mobile-360` — Playwright's name `notice-control-NOTICE-CONT-17b18-e-event-channels-is-enabled-mobile-360`; this run carried 1 context file(s); of the same spec: none

### notice-control.spec.ts › NOTICE CONTROL — the panels' notices, a person's settings and the control page's doors (stage 3, a1) › NCT-4 my_notice_prefs for a member lists the five member events with their group, priority and panel and no channel while email is off, and no staff switch; a fixed row answers notEditable, an unknown event, an unknown channel and the staff word each badValue, and the column is unchanged; a staff holder's staff switch is stored off and removed on

- Source: `shard 5`
- Project: `desktop-1280`

```text
Error: NCT-4: each member event with its control data and no channel while email is off

expect(received).toEqual(expected) // deep equality

- Expected  - 0
+ Received  + 7

@@ -32,6 +32,13 @@
      "ads",
      "important",
      "selling",
      Array [],
    ],
+   Array [
+     "messages.received",
+     "messages",
+     "important",
+     "account",
+     Array [],
+   ],
  ]
--- further error 1 ---
Error: NCT-4: each member event with its control data and no channel while email is off

expect(received).toEqual(expected) // deep equality

- Expected  - 0
+ Received  + 7

@@ -32,6 +32,13 @@
      "ads",
      "important",
      "selling",
      Array [],
    ],
+   Array [
+     "messages.received",
+     "messages",
+     "important",
+     "account",
+     Array [],
+   ],
```

Context: context file not found for `notice-control-NOTICE-CONTROL-the-panels-notices-a-person-s-settings-and-the-control-page-s-doors-stage-3-a1-NCT-4-my_notice_prefs-for-a-member-lists-the-five-member-events-with-their-group-priority-and-panel-and-no-channel-while-email-is-off-and-no-staff-switch-a-fixed-row-answers-notEditable-an-unknown-event-an-unknown-channel-and-the-staff-word-each-badValue-and-the-column-is-unchanged-a-staff-holder-s-staff-switch-is-stored-off-and-removed-on-desktop-1280` — Playwright's name `notice-control-NOTICE-CONT-3606c-s-stored-off-and-removed-on-desktop-1280`; this run carried 1 context file(s); of the same spec: none

### notice-control.spec.ts › NOTICE CONTROL — the panels' notices, a person's settings and the control page's doors (stage 3, a1) › NCT-7 the rows of notice_events hold, for every event of the events file, a group, a priority and a panel of contract 1's words, and every row of notice_event_channels is enabled

- Source: `shard 5`
- Project: `desktop-1280`

```text
Error: NCT-7: every event-channel row is enabled

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 7

- Array []
+ Array [
+   Object {
+     "channel": "email",
+     "enabled": false,
+     "event": "messages.received",
+   },
+ ]
--- further error 1 ---
Error: NCT-7: every event-channel row is enabled

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 7

- Array []
+ Array [
+   Object {
+     "channel": "email",
+     "enabled": false,
+     "event": "messages.received",
+   },
+ ]

  567 |       (channels.data ?? []).filter((row) => !row.enabled),
  568 |       "NCT-7: every event-channel row is enabled",
> 569 |     ).toEqual([]);
      |       ^
```

Context: context file not found for `notice-control-NOTICE-CONTROL-the-panels-notices-a-person-s-settings-and-the-control-page-s-doors-stage-3-a1-NCT-7-the-rows-of-notice_events-hold-for-every-event-of-the-events-file-a-group-a-priority-and-a-panel-of-contract-1-s-words-and-every-row-of-notice_event_channels-is-enabled-desktop-1280` — Playwright's name `notice-control-NOTICE-CONT-17b18-e-event-channels-is-enabled-desktop-1280`; this run carried 1 context file(s); of the same spec: none

### notifications-core.spec.ts › NOTIFICATIONS CORE — the notices a decision tells and the doors that read them (stage 2, b10) › NTC-10 the rows of notice_events equal the events file and the rows of notice_audit_actions equal the yes-lines of the audit-actions file

- Source: `shard 12`
- Project: `mobile-360`

```text
Error: NTC-10: the table holds the events file's rows

expect(received).toEqual(expected) // deep equality

- Expected  - 0
+ Received  + 1

@@ -2,9 +2,10 @@
    "appeal.result | member | -",
    "listing.held | member | -",
    "listing.needs_edits | member | -",
    "listing.person_decision | member | -",
    "listing.refused | member | -",
+   "messages.received | member | -",
    "staff.item_failed | staff | screening:view",
    "staff.setting_changed | staff | screening:switch",
    "staff.severe_hold | staff | screening:decide",
  ]
--- further error 1 ---
Error: NTC-10: the table holds the events file's rows

expect(received).toEqual(expected) // deep equality

- Expected  - 0
+ Received  + 1

@@ -2,9 +2,10 @@
    "appeal.result | member | -",
    "listing.held | member | -",
    "listing.needs_edits | member | -",
    "listing.person_decision | member | -",
    "listing.refused | member | -",
+   "messages.received | member | -",
    "staff.item_failed | staff | screening:view",
    "staff.setting_changed | staff | screening:switch",
    "staff.severe_hold | staff | screening:decide",
  ]

  512 |         `${row.event} | ${row.audience} | ${row.resource === null ? "-" : `${row.resource}:${row.action}`}`,
```

Context: context file not found for `notifications-core-NOTIFICATIONS-CORE-the-notices-a-decision-tells-and-the-doors-that-read-them-stage-2-b10-NTC-10-the-rows-of-notice_events-equal-the-events-file-and-the-rows-of-notice_audit_actions-equal-the-yes-lines-of-the-audit-actions-file-mobile-360` — Playwright's name `notifications-core-NOTIFIC-90a0f-s-of-the-audit-actions-file-mobile-360`; this run carried 1 context file(s); of the same spec: none

### notifications-core.spec.ts › NOTIFICATIONS CORE — the notices a decision tells and the doors that read them (stage 2, b10) › NTC-10 the rows of notice_events equal the events file and the rows of notice_audit_actions equal the yes-lines of the audit-actions file

- Source: `shard 12`
- Project: `desktop-1280`

```text
Error: NTC-10: the table holds the events file's rows

expect(received).toEqual(expected) // deep equality

- Expected  - 0
+ Received  + 1

@@ -2,9 +2,10 @@
    "appeal.result | member | -",
    "listing.held | member | -",
    "listing.needs_edits | member | -",
    "listing.person_decision | member | -",
    "listing.refused | member | -",
+   "messages.received | member | -",
    "staff.item_failed | staff | screening:view",
    "staff.setting_changed | staff | screening:switch",
    "staff.severe_hold | staff | screening:decide",
  ]
--- further error 1 ---
Error: NTC-10: the table holds the events file's rows

expect(received).toEqual(expected) // deep equality

- Expected  - 0
+ Received  + 1

@@ -2,9 +2,10 @@
    "appeal.result | member | -",
    "listing.held | member | -",
    "listing.needs_edits | member | -",
    "listing.person_decision | member | -",
    "listing.refused | member | -",
+   "messages.received | member | -",
    "staff.item_failed | staff | screening:view",
    "staff.setting_changed | staff | screening:switch",
    "staff.severe_hold | staff | screening:decide",
  ]

  512 |         `${row.event} | ${row.audience} | ${row.resource === null ? "-" : `${row.resource}:${row.action}`}`,
```

Context: context file not found for `notifications-core-NOTIFICATIONS-CORE-the-notices-a-decision-tells-and-the-doors-that-read-them-stage-2-b10-NTC-10-the-rows-of-notice_events-equal-the-events-file-and-the-rows-of-notice_audit_actions-equal-the-yes-lines-of-the-audit-actions-file-desktop-1280` — Playwright's name `notifications-core-NOTIFIC-90a0f-s-of-the-audit-actions-file-desktop-1280`; this run carried 1 context file(s); of the same spec: none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `mobile-360` · source `shard 6` · failure-crawl-member-account.spec.ts › FAILURE CRAWL — the member's account pages (DEC-459 c) › FCR-35 /legal/accept as member: loads clean and says every failed read — Error: /legal/accept api /api/media/photo-links (network): the read failed and the screen said nothing (no failure notice)

## Flaky bodies (DEC-078)

### failure-crawl-member-account.spec.ts › FAILURE CRAWL — the member's account pages (DEC-459 c) › FCR-35 /legal/accept as member: loads clean and says every failed read

- Source: `shard 6`
- Project: `mobile-360`

```text
Error: /legal/accept api /api/media/photo-links (network): the read failed and the screen said nothing (no failure notice)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "/legal/accept api /api/media/photo-links (network): the read failed and the screen said nothing (no failure notice)",
+ ]
--- further error 1 ---
Error: /legal/accept api /api/media/photo-links (network): the read failed and the screen said nothing (no failure notice)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "/legal/accept api /api/media/photo-links (network): the read failed and the screen said nothing (no failure notice)",
+ ]

   at helpers/failure-crawl-tests.ts:44

  42 |         contentType: "application/json",
  43 |       });
> 44 |       expect(result.problems, result.problems.join("\n")).toEqual([]);
     |                                                           ^
  45 |     },
  46 |   };
--- client errors of this attempt (DEC-177) ---
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: [feed] first page failed ReaderError: network at Module.readFailed (http://127.0.0.1:4173/assets/reader-failure-6fChOdG_.js:218:9) at routeFailure (http://127.0.0.1:4173/assets/shared-shell-CQ8oUxxP.js:1799:49) at async readPage (http://127.0.0.1:4173/assets/feed-fallback-Zgkfk3mT.js:81:54)
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 GET http://127.0.0.1:4173/api/feed ({"error":"upstream unavailable"})
[client-error] console.error: [feed] first page failed ReaderError: upstream unavailable at Module.readFailed (http://127.0.0.1:4173/assets/reader-failure-6fChOdG_.js:218:9) at routeFailure (http://127.0.0.1:4173/assets/shared-shell-CQ8oUxxP.js:1805:14) at async readPage (http://127.0.0.1:4173/assets/feed-fallback-Zgkfk3mT.js:81:54)
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: [feed] first page failed Error: malformed feed page at readPage (http://127.0.0.1:4173/assets/feed-fallback-Zgkfk3mT.js:83:27)
[client-error] request failed: GET /api/feed (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: POST /api/media/photo-links (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: POST /api/media/photo-links (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: POST /api/media/photo-links (net::ERR_INTERNET_DISCONNECTED)
```

Context:

```text
            - generic [ref=e243]: Contact
      - navigation "Help" [ref=e244]:
        - heading "Help" [level=2] [ref=e245]
        - list [ref=e246]:
          - listitem [ref=e247]:
            - generic [ref=e248]: Safety
          - listitem [ref=e249]:
            - link "Why ads are refused" [ref=e250] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e251]:
        - heading "Legal" [level=2] [ref=e252]
        - list [ref=e253]:
          - listitem [ref=e254]:
            - link "Terms" [ref=e255] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e256]:
            - link "Privacy" [ref=e257] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e259]: © 2026 ethio.com — All rights reserved.
```
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

179 line(s), 32 message(s): 5 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-at-once screening job [account id] left for the minute run at second` | 96 | shard 13, repeat |
| `screening-start screening job [account id] rules refused transport` | 9 | shard 5, shard 13 |
| `screening-start screening job [account id] second refused transport` | 6 | shard 2, shard 9, shard 16 |
| `screening-start screening job [account id] first refused transport` | 5 | shard 9, shard 13 |
| `categories badHeader` (quiet) | 4 | shard 1, shard 13 |
| `categories wrongFile` (quiet) | 4 | shard 1, shard 13 |
| `definitions badHeader` (quiet) | 4 | shard 3, shard 13 |
| `definitions wrongFile` (quiet) | 4 | shard 3, shard 13 |
| `categories file too large` (quiet) | 2 | shard 13 |
| `categories nulByte` (quiet) | 2 | shard 13 |
| `categories unknownColumn` (quiet) | 2 | shard 13 |
| `countries badHeader` (quiet) | 2 | shard 13 |
| `countries nulByte` (quiet) | 2 | shard 13 |
| `countries tooManyRows` (quiet) | 2 | shard 13 |
| `countries unknownColumn` (quiet) | 2 | shard 13 |
| `countries wrongFile` (quiet) | 2 | shard 13 |
| `definitions nulByte` (quiet) | 2 | shard 13 |
| `definitions tooManyRows` (quiet) | 2 | shard 13 |
| `definitions unknownColumn` (quiet) | 2 | shard 13 |
| `links unknownColumn` (quiet) | 2 | shard 13 |
| `locations badHeader` (quiet) | 2 | shard 13 |
| `locations file too large` (quiet) | 2 | shard 13 |
| `locations nulByte` (quiet) | 2 | shard 13 |
| `locations unknownColumn` (quiet) | 2 | shard 13 |
| `locations wrongFile` (quiet) | 2 | shard 13 |
| `strings badHeader` (quiet) | 2 | shard 13 |
| `strings emptyFile` (quiet) | 2 | shard 13 |
| `strings nulByte` (quiet) | 2 | shard 13 |
| `strings tooManyRows` (quiet) | 2 | shard 13 |
| `strings unknownColumn` (quiet) | 2 | shard 13 |
| `strings wrongFile` (quiet) | 2 | shard 13 |
| `screening-start screening job [account id] apply refused transport` | 1 | shard 9 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-at-once screening job [account id] left for the minute run at second

- Count: 96 · Sources: shard 13, repeat
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): MSJ-4 a new account's message is judged at once and, with no answer from the jud ×30 · MSJ-5 two delivered messages of one conversation write one notice for the receiv ×30 · MSD-4 the seller does not read the buyer's pending message and sees nothing unre ×24 · MSD-5 each gate refuses and writes nothing: the market closed, an ad sold over 3 ×24 · MSJ-6 a person's conversations page one at a time through two conversations of t ×24 · MSD-2 the same client id sent twice stores one message: the second answer is the ×12

```text
[WebServer] [req [account id]] [ssr-error] screening-at-once screening job [account id] left for the minute run at second
```

### screening-start screening job [account id] rules refused transport

- Count: 9 · Sources: shard 5, shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · PR-3 a complete draft publishes to screening and never to active ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 6 · Sources: shard 2, shard 9, shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1 · MLA-16 a closed ad's Edit offers Photos coming soon; the tick saves and clears t ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 5 · Sources: shard 9, shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · IG-2 locations-locations: dangerous cells refuse their own row and name the reas ×1 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 1 · Sources: shard 9
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · PR-28 transition_listing counts against the revise dial ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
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
| smoke | 2026-12-19T08:57:04.195Z | 6.6 min |
| email | 2026-12-19T08:56:51.623Z | 0.3 min |
| webkit | 2026-12-19T08:59:10.875Z | 14.8 min |
| shard 1 | 2026-12-19T08:57:13.144Z | 12.8 min |
| shard 2 | 2026-12-19T08:56:51.225Z | 8.4 min |
| shard 3 | 2026-12-19T08:57:29.552Z | 9.9 min |
| shard 4 | 2026-12-19T08:56:52.886Z | 8.5 min |
| shard 5 | 2026-12-19T08:57:35.736Z | 8.3 min |
| shard 6 | 2026-12-19T08:56:55.368Z | 7.5 min |
| shard 7 | 2026-12-19T08:57:43.477Z | 8.4 min |
| shard 8 | 2026-12-19T08:58:36.541Z | 9.0 min |
| shard 9 | 2026-12-19T08:56:35.887Z | 8.6 min |
| shard 10 | 2026-12-19T08:57:23.236Z | 10.0 min |
| shard 11 | 2026-12-19T08:56:48.925Z | 9.2 min |
| shard 12 | 2026-12-19T09:01:28.552Z | 11.1 min |
| shard 13 | 2026-12-19T08:56:53.704Z | 8.2 min |
| shard 14 | 2026-12-19T08:56:56.767Z | 8.1 min |
| shard 15 | 2026-12-19T08:56:58.451Z | 10.8 min |
| shard 16 | 2026-12-19T08:56:49.526Z | 10.0 min |
| repeat | 2026-12-19T08:57:15.584Z | 13.2 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `ad-page.spec.ts` | 312 | 14.9 min | webkit, shard 12, repeat |
| `shell.spec.ts` | 234 | 11.0 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.9 min | shard 3 |
| `failure-crawl-member-listings.spec.ts` | 14 | 8.3 min | shard 2 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.5 min | shard 4 |
| `admin-listings.spec.ts` | 82 | 7.1 min | webkit, shard 7 |
| `dialogs.spec.ts` | 36 | 6.6 min | webkit, shard 4 |
| `post-wizard-specs.spec.ts` | 82 | 6.2 min | shard 10 |
| `admin-attributes-library.spec.ts` | 42 | 6.2 min | shard 9 |
| `auth-signout.spec.ts` | 48 | 6.1 min | webkit, shard 8 |
| `admin-translations-console.spec.ts` | 48 | 6.0 min | smoke, shard 5 |
| `admin-locations.spec.ts` | 46 | 6.0 min | shard 15 |
| `admin-screening.spec.ts` | 64 | 5.8 min | webkit, shard 6 |
| `admin-roles.spec.ts` | 32 | 5.7 min | shard 11 |
| `admin-services.spec.ts` | 48 | 5.6 min | smoke, shard 14 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.5 min | shard 16 |
| `post-wizard-place.spec.ts` | 40 | 5.4 min | shard 12 |
| `admin-categories-console.spec.ts` | 34 | 5.4 min | shard 15 |
| `admin-categories-lifecycle.spec.ts` | 52 | 5.3 min | shard 1 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.1 min | shard 16 |
| `import-security.spec.ts` | 36 | 5.1 min | shard 13 |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 13 |
| `admin-attributes-editor.spec.ts` | 36 | 4.8 min | shard 12 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.6 min | shard 10 |
| `failure-crawl-public.spec.ts` | 30 | 4.4 min | shard 3 |
| `admin-translations-governance.spec.ts` | 32 | 4.2 min | smoke, shard 12 |
| `admin-attributes-links.spec.ts` | 34 | 4.2 min | shard 9 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.1 min | shard 5 |
| `admin-users.spec.ts` | 28 | 4.1 min | shard 14 |
| `photo-pipeline.spec.ts` | 74 | 4.0 min | webkit, shard 2 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.0 min | shard 11 |
| `admin-monetisation.spec.ts` | 34 | 4.0 min | smoke, shard 15 |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 8 |
| `post-wizard-pricing.spec.ts` | 52 | 3.7 min | shard 15 |
| `mfa-stepup.spec.ts` | 28 | 3.5 min | webkit, shard 7 |
| `my-listings-ad.spec.ts` | 38 | 3.5 min | shard 16 |
| `post-wizard-where.spec.ts` | 32 | 3.5 min | shard 4 |
| `post-wizard-resets.spec.ts` | 34 | 3.4 min | shard 10 |
| `post-wizard-category.spec.ts` | 54 | 3.2 min | webkit, shard 5 |
| `sage-ad-page.spec.ts` | 34 | 3.2 min | webkit, shard 1 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.1 min | shard 8 |
| `failure-crawl-member-public.spec.ts` | 16 | 2.9 min | shard 6 |
| `failure-crawl-member-account.spec.ts` | 18 | 2.9 min | shard 6 |
| `choice-lists.spec.ts` | 96 | 2.8 min | shard 13 |
| `legal-admin.spec.ts` | 48 | 2.8 min | shard 6 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 11 |
| `one-line-slots-admin.spec.ts` | 20 | 2.6 min | shard 7 |
| `sage-bands.spec.ts` | 76 | 2.6 min | shard 14 |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 11 |
| `admin-attributes-import.spec.ts` | 40 | 2.4 min | shard 3 |
| `posting-routes.spec.ts` | 80 | 2.4 min | shard 13 |
| `admin-translations-data.spec.ts` | 10 | 2.3 min | shard 16 |
| `admin-audit.spec.ts` | 18 | 2.2 min | shard 9 |
| `admin-guides.spec.ts` | 24 | 2.2 min | shard 14 |
| `admin-categories-home.spec.ts` | 10 | 2.1 min | shard 10 |
| `legal-certify.spec.ts` | 50 | 2.0 min | shard 9 |
| `admin-categories-images.spec.ts` | 6 | 1.8 min | smoke, webkit, shard 10 |
| `sage-tiers.spec.ts` | 52 | 1.8 min | webkit, shard 8 |
| `admin-shell.spec.ts` | 12 | 1.7 min | shard 2 |
| `phone-frame.spec.ts` | 28 | 1.5 min | shard 7 |
| `press.spec.ts` | 22 | 1.5 min | shard 1 |
| `ad-page-doors.spec.ts` | 90 | 1.5 min | shard 7, repeat |
| `user-guides.spec.ts` | 20 | 1.4 min | shard 10 |
| `admin-listings-detail.spec.ts` | 12 | 1.2 min | shard 1, repeat |
| `admin-screening-reject.spec.ts` | 10 | 1.1 min | shard 12 |
| `my-listings-promote.spec.ts` | 10 | 1.1 min | shard 5 |
| `screening-pipeline.spec.ts` | 46 | 1.1 min | smoke, shard 8 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 9 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.1 min | shard 3 |
| `my-listings-page.spec.ts` | 24 | 1.0 min | webkit, shard 11 |
| `sage-shell.spec.ts` | 80 | 1.0 min | shard 3 |
| `locations-tree.spec.ts` | 8 | 1.0 min | shard 7 |
| `sage-cards.spec.ts` | 40 | 1.0 min | webkit, shard 11 |
| `staff-gate.spec.ts` | 6 | 0.9 min | shard 4 |
| `screening-words.spec.ts` | 8 | 0.9 min | shard 1 |
| `my-listings-screening.spec.ts` | 14 | 0.9 min | shard 15 |
| `house-style.spec.ts` | 18 | 0.9 min | shard 4 |
| `admin-errors.spec.ts` | 12 | 0.8 min | shard 11, repeat |
| `posting-routes-catalog.spec.ts` | 18 | 0.7 min | shard 8 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 13 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 14 |
| `my-listings-levels.spec.ts` | 28 | 0.7 min | shard 5 |
| `permissions-move.spec.ts` | 6 | 0.7 min | shard 16 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 8 |
| `messages-deny.spec.ts` | 48 | 0.6 min | shard 13, repeat |
| `legal-doors.spec.ts` | 34 | 0.6 min | smoke, shard 2 |
| `settings.spec.ts` | 16 | 0.6 min | shard 4 |
| `primitives-law.spec.ts` | 24 | 0.6 min | shard 1 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 16 |
| `account-saved.spec.ts` | 12 | 0.6 min | shard 7, repeat |
| `ad-translation-counts.spec.ts` | 42 | 0.6 min | smoke, shard 11, repeat |
| `post-wizard-details.spec.ts` | 8 | 0.6 min | shard 15 |
| `ad-translation-jobs.spec.ts` | 48 | 0.5 min | smoke, shard 11, repeat |
| `shell-bands.spec.ts` | 16 | 0.5 min | smoke, shard 12 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 16 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 7 |
| `notifications-core.spec.ts` | 20 | 0.5 min | shard 12 |
| `screening-readings.spec.ts` | 14 | 0.4 min | shard 3 |
| `supabase-door.spec.ts` | 12 | 0.4 min | shard 13 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 5 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 5 |
| `my-listings-doors.spec.ts` | 28 | 0.4 min | shard 2 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 9 |
| `admin-ai-calls.spec.ts` | 6 | 0.4 min | shard 4, repeat |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 6 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 14 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 3 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 4 |
| `breadcrumbs.spec.ts` | 6 | 0.3 min | shard 9 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 15 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 10 |
| `screening-judge.spec.ts` | 24 | 0.3 min | shard 2 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 10 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 4 |
| `auth-signin-errors.spec.ts` | 6 | 0.3 min | shard 3 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 6 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 16 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 8 |
| `notice-control.spec.ts` | 14 | 0.2 min | shard 5 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 16 |
| `messages-judge.spec.ts` | 18 | 0.2 min | shard 13, repeat |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 6 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 2 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 12 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 13 |
| `ad-page-layout.spec.ts` | 6 | 0.2 min | shard 3, repeat |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 9 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 6 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 12 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 5 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 14 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 1 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 10 |
| `category-image-routes.spec.ts` | 12 | 0.1 min | shard 14 |
| `posting-routes-identity.spec.ts` | 4 | 0.1 min | shard 11 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 7 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 15 |
| `fonts.spec.ts` | 6 | 0.1 min | shard 9, repeat |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 3 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 14 |
| `auth-google.spec.ts` | 6 | 0.1 min | shard 6, repeat |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 8 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 9 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 6 |
| `offline.spec.ts` | 2 | 0.1 min | shard 16 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 2 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 13 |
| `feed-bench-path.spec.ts` | 2 | 0.0 min | shard 2 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 14 |
| `geo.spec.ts` | 10 | 0.0 min | shard 12 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 8 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 295.0 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 133.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 124.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 104.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 87.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 82.1 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 77.9 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 74.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 74.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 72.9 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 66.1 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 65.5 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-75 /admin/legal/$versionId as staff: loads clean and says every failed read | mobile-360 | 64.0 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 62.0 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 59.7 s |

## Post-test errors: smoke

smoke: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 1, fresh 7)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 8 user(s) owned by process 50467426307-localproof
```

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 50467426307-local-email
```

## Post-test errors: webkit

webkit: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 2, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 4 user(s) owned by process 50467426307-local-webkit
```

## Post-test errors: shard 1

shard 1: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 17 (pool 4, fresh 13)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 13 user(s) owned by process 50467426307-local-1
```

## Post-test errors: shard 2

shard 2: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 3, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 50467426307-local-2
```

## Post-test errors: shard 3

shard 3: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 27 (pool 4, fresh 23)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 25 user(s) owned by process 50467426307-local-3
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 5 (pool 3, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 50467426307-local-4
```

## Post-test errors: shard 5

shard 5: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 44 (pool 4, fresh 40)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 43 user(s) owned by process 50467426307-local-5
```

## Post-test errors: shard 6

shard 6: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 20 (pool 4, fresh 16)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 17 user(s) owned by process 50467426307-local-6
```

## Post-test errors: shard 7

shard 7: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 51 (pool 4, fresh 47)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 75 user(s) owned by process 50467426307-local-7
```

## Post-test errors: shard 8

shard 8: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 59 (pool 4, fresh 55)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 55 user(s) owned by process 50467426307-local-8
```

## Post-test errors: shard 9

shard 9: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 16 (pool 4, fresh 12)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 13 user(s) owned by process 50467426307-local-9
```

## Post-test errors: shard 10

shard 10: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 2, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 50467426307-local-10
```

## Post-test errors: shard 11

shard 11: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 10 (pool 4, fresh 6)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 50467426307-local-11
```

## Post-test errors: shard 12

shard 12: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 48 (pool 4, fresh 44)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 47 user(s) owned by process 50467426307-local-12
```

## Post-test errors: shard 13

shard 13: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 57 (pool 3, fresh 54)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 81 user(s) owned by process 50467426307-local-13
```

## Post-test errors: shard 14

shard 14: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 18 (pool 4, fresh 14)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 33 user(s) owned by process 50467426307-local-14
```

## Post-test errors: shard 15

shard 15: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 9 (pool 4, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 50467426307-local-15
```

## Post-test errors: shard 16

shard 16: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 50467426307-local-16
```

## Post-test errors: repeat

repeat: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 79 (pool 2, fresh 77)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 114 user(s) owned by process 50467426307-local-repeat
[e2e:teardown] accounts signed in this run: 10 (pool 1, fresh 9)
[e2e:teardown] deleted 10 user(s) owned by process 50467426307-local-repeat
```

## Server errors: shard 5

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport ×2
```

## Client errors: shard 5

No `[client-error]` lines in the `shard 5` log (or no log was uploaded).

## Server errors: shard 12

No `[ssr-error]` lines in the `shard 12` log (or no log was uploaded).

## Client errors: shard 12

No `[client-error]` lines in the `shard 12` log (or no log was uploaded).
