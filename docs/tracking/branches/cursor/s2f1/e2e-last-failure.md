# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53255855283
- Commit: `23ad6a0099230c851150fff68000c8b33928ac9c`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-f39f5f2a74a5… (0 read)
- Repeat: 122 of 1926 tests repeated — specs directly changed 3/3, importers of a changed helper 12/170; budget 1213 s
- Measured lane spread (DEC-375 b): mean 642 s, largest 751 s (lane 14, +17 %); within the 25 % limit
- Written (UTC): 2027-01-02T06:16:51.327Z
- Passed: 3979 · Skipped: 500 · Failed: 6
- Gating failures: 6 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 0
- Post-test errors (DEC-059, non-gating): smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat
- Sources without results: none
- Errors outside any test (INC-589): none

## Gating failures

### notice-control.spec.ts › NOTICE CONTROL — the panels' notices, a person's settings and the control page's doors (stage 3, a1) › NCT-4 my_notice_prefs for a member lists the five member events with their group, priority and panel and no channel while email is off, and no staff switch; a fixed row answers notEditable, an unknown event, an unknown channel and the staff word each badValue, and the column is unchanged; a staff holder's staff switch is stored off and removed on

- Source: `shard 1`
- Project: `mobile-360`

```text
Error: NCT-4: each member event with its control data and no channel while email is off

expect(received).toEqual(expected) // deep equality

- Expected  -  0
+ Received  + 14

@@ -1,7 +1,21 @@
  Array [
    Array [
+     "account.restored",
+     "account",
+     "important",
+     "account",
+     Array [],
+   ],
+   Array [
+     "account.suspended",
+     "account",
+     "important",
+     "account",
+     Array [],
+   ],
+   Array [
      "ads.saved_gone",
      "ads",
      "routine",
      "account",
      Array [],
--- further error 1 ---
Error: NCT-4: each member event with its control data and no channel while email is off

expect(received).toEqual(expected) // deep equality

- Expected  -  0
+ Received  + 14

@@ -1,7 +1,21 @@
  Array [
    Array [
+     "account.restored",
+     "account",
+     "important",
+     "account",
+     Array [],
+   ],
+   Array [
+     "account.suspended",
+     "account",
+     "important",
```

Context: context file not found for `notice-control-NOTICE-CONTROL-the-panels-notices-a-person-s-settings-and-the-control-page-s-doors-stage-3-a1-NCT-4-my_notice_prefs-for-a-member-lists-the-five-member-events-with-their-group-priority-and-panel-and-no-channel-while-email-is-off-and-no-staff-switch-a-fixed-row-answers-notEditable-an-unknown-event-an-unknown-channel-and-the-staff-word-each-badValue-and-the-column-is-unchanged-a-staff-holder-s-staff-switch-is-stored-off-and-removed-on-mobile-360` — Playwright's name `notice-control-NOTICE-CONT-3606c-s-stored-off-and-removed-on-mobile-360`; this run carried 0 context file(s); of the same spec: none

### notice-control.spec.ts › NOTICE CONTROL — the panels' notices, a person's settings and the control page's doors (stage 3, a1) › NCT-7 the rows of notice_events hold, for every event of the events file, a group, a priority and a panel of contract 1's words, and every row of notice_event_channels is enabled

- Source: `shard 1`
- Project: `mobile-360`

```text
Error: NCT-7: every event-channel row of a listed event is enabled

expect(received).toEqual(expected) // deep equality

- Expected  -  1
+ Received  + 12

- Array []
+ Array [
+   Object {
+     "channel": "email",
+     "enabled": false,
+     "event": "account.suspended",
+   },
+   Object {
+     "channel": "email",
+     "enabled": false,
+     "event": "account.restored",
+   },
+ ]
--- further error 1 ---
Error: NCT-7: every event-channel row of a listed event is enabled

expect(received).toEqual(expected) // deep equality

- Expected  -  1
+ Received  + 12

- Array []
+ Array [
+   Object {
+     "channel": "email",
+     "enabled": false,
+     "event": "account.suspended",
+   },
+   Object {
+     "channel": "email",
+     "enabled": false,
+     "event": "account.restored",
+   },
+ ]
```

Context: context file not found for `notice-control-NOTICE-CONTROL-the-panels-notices-a-person-s-settings-and-the-control-page-s-doors-stage-3-a1-NCT-7-the-rows-of-notice_events-hold-for-every-event-of-the-events-file-a-group-a-priority-and-a-panel-of-contract-1-s-words-and-every-row-of-notice_event_channels-is-enabled-mobile-360` — Playwright's name `notice-control-NOTICE-CONT-17b18-e-event-channels-is-enabled-mobile-360`; this run carried 0 context file(s); of the same spec: none

### notice-control.spec.ts › NOTICE CONTROL — the panels' notices, a person's settings and the control page's doors (stage 3, a1) › NCT-4 my_notice_prefs for a member lists the five member events with their group, priority and panel and no channel while email is off, and no staff switch; a fixed row answers notEditable, an unknown event, an unknown channel and the staff word each badValue, and the column is unchanged; a staff holder's staff switch is stored off and removed on

- Source: `shard 1`
- Project: `desktop-1280`

```text
Error: NCT-4: each member event with its control data and no channel while email is off

expect(received).toEqual(expected) // deep equality

- Expected  -  0
+ Received  + 14

@@ -1,7 +1,21 @@
  Array [
    Array [
+     "account.restored",
+     "account",
+     "important",
+     "account",
+     Array [],
+   ],
+   Array [
+     "account.suspended",
+     "account",
+     "important",
+     "account",
+     Array [],
+   ],
+   Array [
      "ads.saved_gone",
      "ads",
      "routine",
      "account",
      Array [],
--- further error 1 ---
Error: NCT-4: each member event with its control data and no channel while email is off

expect(received).toEqual(expected) // deep equality

- Expected  -  0
+ Received  + 14

@@ -1,7 +1,21 @@
  Array [
    Array [
+     "account.restored",
+     "account",
+     "important",
+     "account",
+     Array [],
+   ],
+   Array [
+     "account.suspended",
+     "account",
+     "important",
```

Context: context file not found for `notice-control-NOTICE-CONTROL-the-panels-notices-a-person-s-settings-and-the-control-page-s-doors-stage-3-a1-NCT-4-my_notice_prefs-for-a-member-lists-the-five-member-events-with-their-group-priority-and-panel-and-no-channel-while-email-is-off-and-no-staff-switch-a-fixed-row-answers-notEditable-an-unknown-event-an-unknown-channel-and-the-staff-word-each-badValue-and-the-column-is-unchanged-a-staff-holder-s-staff-switch-is-stored-off-and-removed-on-desktop-1280` — Playwright's name `notice-control-NOTICE-CONT-3606c-s-stored-off-and-removed-on-desktop-1280`; this run carried 0 context file(s); of the same spec: none

### notice-control.spec.ts › NOTICE CONTROL — the panels' notices, a person's settings and the control page's doors (stage 3, a1) › NCT-7 the rows of notice_events hold, for every event of the events file, a group, a priority and a panel of contract 1's words, and every row of notice_event_channels is enabled

- Source: `shard 1`
- Project: `desktop-1280`

```text
Error: NCT-7: every event-channel row of a listed event is enabled

expect(received).toEqual(expected) // deep equality

- Expected  -  1
+ Received  + 12

- Array []
+ Array [
+   Object {
+     "channel": "email",
+     "enabled": false,
+     "event": "account.suspended",
+   },
+   Object {
+     "channel": "email",
+     "enabled": false,
+     "event": "account.restored",
+   },
+ ]
--- further error 1 ---
Error: NCT-7: every event-channel row of a listed event is enabled

expect(received).toEqual(expected) // deep equality

- Expected  -  1
+ Received  + 12

- Array []
+ Array [
+   Object {
+     "channel": "email",
+     "enabled": false,
+     "event": "account.suspended",
+   },
+   Object {
+     "channel": "email",
+     "enabled": false,
+     "event": "account.restored",
+   },
+ ]
```

Context: context file not found for `notice-control-NOTICE-CONTROL-the-panels-notices-a-person-s-settings-and-the-control-page-s-doors-stage-3-a1-NCT-7-the-rows-of-notice_events-hold-for-every-event-of-the-events-file-a-group-a-priority-and-a-panel-of-contract-1-s-words-and-every-row-of-notice_event_channels-is-enabled-desktop-1280` — Playwright's name `notice-control-NOTICE-CONT-17b18-e-event-channels-is-enabled-desktop-1280`; this run carried 0 context file(s); of the same spec: none

### notifications-core.spec.ts › NOTIFICATIONS CORE — the notices a decision tells and the doors that read them (stage 2, b10) › NTC-10 the rows of notice_events equal the events file and the rows of notice_audit_actions equal the yes-lines of the audit-actions file

- Source: `shard 16`
- Project: `mobile-360`

```text
Error: NTC-10: the table holds the events file's rows

expect(received).toEqual(expected) // deep equality

- Expected  - 0
+ Received  + 2

@@ -1,6 +1,8 @@
  Array [
+   "account.restored | member | -",
+   "account.suspended | member | -",
    "ads.saved_gone | member | -",
    "ads.saved_news | member | -",
    "appeal.result | member | -",
    "cases.answered | member | -",
    "listing.held | member | -",
--- further error 1 ---
Error: NTC-10: the table holds the events file's rows

expect(received).toEqual(expected) // deep equality

- Expected  - 0
+ Received  + 2

@@ -1,6 +1,8 @@
  Array [
+   "account.restored | member | -",
+   "account.suspended | member | -",
    "ads.saved_gone | member | -",
    "ads.saved_news | member | -",
    "appeal.result | member | -",
    "cases.answered | member | -",
    "listing.held | member | -",

  532 |           `${row.event} | ${row.audience} | ${row.resource === null ? "-" : `${row.resource}:${row.action}`}`,
  533 |       );
> 534 |     expect(rows.sort(), "NTC-10: the table holds the events file's rows").toEqual(
```

Context: context file not found for `notifications-core-NOTIFICATIONS-CORE-the-notices-a-decision-tells-and-the-doors-that-read-them-stage-2-b10-NTC-10-the-rows-of-notice_events-equal-the-events-file-and-the-rows-of-notice_audit_actions-equal-the-yes-lines-of-the-audit-actions-file-mobile-360` — Playwright's name `notifications-core-NOTIFIC-90a0f-s-of-the-audit-actions-file-mobile-360`; this run carried 0 context file(s); of the same spec: none

### notifications-core.spec.ts › NOTIFICATIONS CORE — the notices a decision tells and the doors that read them (stage 2, b10) › NTC-10 the rows of notice_events equal the events file and the rows of notice_audit_actions equal the yes-lines of the audit-actions file

- Source: `shard 16`
- Project: `desktop-1280`

```text
Error: NTC-10: the table holds the events file's rows

expect(received).toEqual(expected) // deep equality

- Expected  - 0
+ Received  + 2

@@ -1,6 +1,8 @@
  Array [
+   "account.restored | member | -",
+   "account.suspended | member | -",
    "ads.saved_gone | member | -",
    "ads.saved_news | member | -",
    "appeal.result | member | -",
    "cases.answered | member | -",
    "listing.held | member | -",
--- further error 1 ---
Error: NTC-10: the table holds the events file's rows

expect(received).toEqual(expected) // deep equality

- Expected  - 0
+ Received  + 2

@@ -1,6 +1,8 @@
  Array [
+   "account.restored | member | -",
+   "account.suspended | member | -",
    "ads.saved_gone | member | -",
    "ads.saved_news | member | -",
    "appeal.result | member | -",
    "cases.answered | member | -",
    "listing.held | member | -",

  532 |           `${row.event} | ${row.audience} | ${row.resource === null ? "-" : `${row.resource}:${row.action}`}`,
  533 |       );
> 534 |     expect(rows.sort(), "NTC-10: the table holds the events file's rows").toEqual(
```

Context: context file not found for `notifications-core-NOTIFICATIONS-CORE-the-notices-a-decision-tells-and-the-doors-that-read-them-stage-2-b10-NTC-10-the-rows-of-notice_events-equal-the-events-file-and-the-rows-of-notice_audit_actions-equal-the-yes-lines-of-the-audit-actions-file-desktop-1280` — Playwright's name `notifications-core-NOTIFIC-90a0f-s-of-the-audit-actions-file-desktop-1280`; this run carried 0 context file(s); of the same spec: none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

91 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 9 | shard 2, shard 9, shard 12 |
| `definitions badHeader` (quiet) | 8 | shard 11, shard 12, repeat |
| `definitions wrongFile` (quiet) | 8 | shard 11, shard 12, repeat |
| `screening-start screening job [account id] first refused transport` | 6 | shard 2, shard 7 |
| `screening-start screening job [account id] second refused transport` | 5 | shard 7, shard 11, shard 12 |
| `categories badHeader` (quiet) | 4 | shard 10, shard 12 |
| `categories wrongFile` (quiet) | 4 | shard 10, shard 12 |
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
| `screening-start screening job [account id] apply refused transport` | 1 | shard 7 |

Quiet (allowlisted): definitions badHeader ×8 · definitions wrongFile ×8 · categories badHeader ×4 · categories wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 9 · Sources: shard 2, shard 9, shard 12
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · PR-47 the photo storage takes nothing from a seller's own client; only the serve ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 6 · Sources: shard 2, shard 7
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×2 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 5 · Sources: shard 7, shard 11, shard 12
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×2 · LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1 · LG-26 an owed acceptance refuses renew_listing until it is accepted ×1 · LGA-13 Export acceptances saves a CSV of who accepted, never a name or e-mail ×1 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 1 · Sources: shard 7
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 212 of 212

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2027-01-02T05:49:22.225Z | 6.1 min |
| email | 2027-01-02T05:52:08.479Z | 0.3 min |
| webkit | 2027-01-02T05:57:30.517Z | 15.3 min |
| shard 1 | 2027-01-02T05:49:36.368Z | 11.7 min |
| shard 2 | 2027-01-02T05:49:55.836Z | 10.4 min |
| shard 3 | 2027-01-02T05:49:25.693Z | 10.7 min |
| shard 4 | 2027-01-02T05:49:55.981Z | 11.3 min |
| shard 5 | 2027-01-02T05:49:41.572Z | 8.4 min |
| shard 6 | 2027-01-02T05:50:41.285Z | 11.5 min |
| shard 7 | 2027-01-02T05:49:35.985Z | 9.4 min |
| shard 8 | 2027-01-02T05:49:54.867Z | 9.9 min |
| shard 9 | 2027-01-02T05:50:45.444Z | 11.4 min |
| shard 10 | 2027-01-02T05:50:40.342Z | 12.0 min |
| shard 11 | 2027-01-02T05:50:02.065Z | 10.8 min |
| shard 12 | 2027-01-02T05:50:08.514Z | 9.6 min |
| shard 13 | 2027-01-02T05:49:44.582Z | 9.2 min |
| shard 14 | 2027-01-02T05:50:46.001Z | 12.5 min |
| shard 15 | 2027-01-02T05:52:55.952Z | 11.8 min |
| shard 16 | 2027-01-02T05:51:05.504Z | 10.5 min |
| repeat | 2027-01-02T05:51:52.556Z | 21.4 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `ad-page.spec.ts` | 312 | 17.3 min | webkit, shard 14, repeat |
| `failure-crawl-admin-people.spec.ts` | 30 | 11.4 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 20 | 10.5 min | shard 3 |
| `failure-crawl-member-listings.spec.ts` | 18 | 10.2 min | shard 2 |
| `shell.spec.ts` | 234 | 9.6 min | shard 4 |
| `admin-services.spec.ts` | 48 | 8.5 min | smoke, shard 14 |
| `admin-attributes-library.spec.ts` | 42 | 8.0 min | shard 10 |
| `admin-attributes-import.spec.ts` | 132 | 7.6 min | shard 11, repeat |
| `post-wizard-bundle2.spec.ts` | 70 | 7.0 min | shard 9 |
| `admin-translations-console.spec.ts` | 50 | 6.9 min | smoke, shard 11 |
| `dialogs.spec.ts` | 36 | 6.9 min | webkit, shard 1 |
| `auth-signout.spec.ts` | 48 | 6.8 min | webkit, shard 15 |
| `admin-roles.spec.ts` | 32 | 6.5 min | shard 6 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 6.5 min | shard 8 |
| `admin-categories-lifecycle.spec.ts` | 52 | 6.4 min | shard 10 |
| `admin-listings.spec.ts` | 82 | 6.4 min | webkit, shard 5 |
| `admin-screening.spec.ts` | 64 | 6.0 min | webkit, shard 16 |
| `admin-attributes-editor.spec.ts` | 38 | 5.6 min | shard 14 |
| `admin-locations.spec.ts` | 46 | 5.5 min | shard 12 |
| `admin-categories-console.spec.ts` | 36 | 5.5 min | shard 7 |
| `post-wizard-specs.spec.ts` | 82 | 5.3 min | shard 15 |
| `feed-screens.spec.ts` | 42 | 5.2 min | webkit, shard 11 |
| `post-wizard-category.spec.ts` | 54 | 4.9 min | webkit, shard 10 |
| `admin-attributes-links.spec.ts` | 34 | 4.9 min | shard 16 |
| `import-security.spec.ts` | 36 | 4.8 min | shard 12 |
| `failure-crawl-admin-content.spec.ts` | 8 | 4.7 min | shard 6 |
| `failure-crawl-public.spec.ts` | 38 | 4.6 min | shard 13 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.6 min | shard 9 |
| `photo-pipeline.spec.ts` | 74 | 4.6 min | webkit, shard 13 |
| `admin-users.spec.ts` | 28 | 4.5 min | shard 15 |
| `post-wizard-place.spec.ts` | 40 | 4.5 min | shard 7 |
| `admin-translations-governance.spec.ts` | 36 | 4.3 min | smoke, shard 9 |
| `viewing-place.spec.ts` | 22 | 4.2 min | shard 4 |
| `post-wizard-where.spec.ts` | 32 | 4.2 min | shard 8 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.1 min | shard 16 |
| `admin-monetisation.spec.ts` | 34 | 4.0 min | smoke, shard 4 |
| `sage-bands.spec.ts` | 76 | 4.0 min | shard 9 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.0 min | shard 13 |
| `one-line-slots-admin.spec.ts` | 26 | 3.8 min | shard 6 |
| `legal-admin.spec.ts` | 48 | 3.5 min | shard 11 |
| `my-listings-ad.spec.ts` | 38 | 3.5 min | shard 12 |
| `mfa-stepup.spec.ts` | 28 | 3.4 min | webkit, shard 7 |
| `post-wizard-pricing.spec.ts` | 52 | 3.4 min | shard 5 |
| `failure-crawl-member-public.spec.ts` | 20 | 3.3 min | shard 8 |
| `choice-lists.spec.ts` | 96 | 3.3 min | shard 5 |
| `failure-crawl-member-account.spec.ts` | 24 | 3.2 min | shard 3 |
| `admin-attributes-safety.spec.ts` | 18 | 3.1 min | shard 6 |
| `admin-audit.spec.ts` | 18 | 2.9 min | shard 10 |
| `sage-ad-page.spec.ts` | 34 | 2.8 min | webkit, shard 5 |
| `admin-guides.spec.ts` | 28 | 2.7 min | shard 16 |
| `admin-translations-data.spec.ts` | 10 | 2.6 min | shard 14 |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 3 |
| `post-wizard-resets.spec.ts` | 34 | 2.4 min | shard 1 |
| `exchange-rates.spec.ts` | 10 | 2.3 min | shard 15 |
| `posting-routes.spec.ts` | 80 | 2.3 min | shard 2 |
| `search-rules.spec.ts` | 14 | 2.3 min | shard 2 |
| `legal-certify.spec.ts` | 50 | 2.2 min | shard 7 |
| `sage-tiers.spec.ts` | 52 | 2.0 min | webkit, shard 7 |
| `admin-shell.spec.ts` | 12 | 1.9 min | shard 12 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 8 |
| `find-bar.spec.ts` | 14 | 1.8 min | shard 13 |
| `admin-categories-images.spec.ts` | 6 | 1.8 min | smoke, webkit, shard 5 |
| `ad-page-doors.spec.ts` | 90 | 1.5 min | shard 8, repeat |
| `phone-frame.spec.ts` | 30 | 1.4 min | shard 4 |
| `my-listings-promote.spec.ts` | 10 | 1.4 min | shard 11 |
| `saved-searches.spec.ts` | 32 | 1.4 min | shard 8 |
| `screening-pipeline.spec.ts` | 46 | 1.3 min | smoke, shard 15 |
| `press.spec.ts` | 22 | 1.2 min | shard 5 |
| `sage-shell.spec.ts` | 80 | 1.2 min | shard 9 |
| `my-listings-page.spec.ts` | 24 | 1.1 min | webkit, shard 16 |
| `sage-cards.spec.ts` | 40 | 1.1 min | webkit, shard 4 |
| `posting-routes-catalog.spec.ts` | 32 | 1.1 min | shard 13 |
| `search.spec.ts` | 44 | 1.1 min | webkit, shard 1 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 14 |
| `post-wizard-market.spec.ts` | 4 | 1.1 min | shard 6 |
| `house-style.spec.ts` | 18 | 1.1 min | shard 6 |
| `my-listings-levels.spec.ts` | 28 | 1.0 min | shard 9 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 2 |
| `user-guides.spec.ts` | 20 | 1.0 min | shard 3 |
| `staff-gate.spec.ts` | 6 | 0.9 min | shard 12 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 12 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 11 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 14 |
| `layout.spec.ts` | 18 | 0.8 min | webkit, shard 14 |
| `supabase-door.spec.ts` | 12 | 0.8 min | shard 10 |
| `find.spec.ts` | 32 | 0.7 min | shard 16 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 2 |
| `i18n-coverage.spec.ts` | 14 | 0.7 min | shard 14 |
| `my-listings-screening.spec.ts` | 14 | 0.7 min | shard 3 |
| `settings.spec.ts` | 16 | 0.7 min | shard 4 |
| `legal-doors.spec.ts` | 34 | 0.6 min | smoke, shard 2 |
| `post-wizard-finder.spec.ts` | 8 | 0.6 min | shard 9 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 14 |
| `ad-translation-counts.spec.ts` | 42 | 0.6 min | smoke, shard 10, repeat |
| `my-listings-doors.spec.ts` | 36 | 0.6 min | shard 13 |
| `account-saved.spec.ts` | 12 | 0.6 min | shard 12, repeat |
| `permissions-move.spec.ts` | 8 | 0.6 min | shard 1 |
| `ad-translation-jobs.spec.ts` | 48 | 0.6 min | smoke, shard 12, repeat |
| `messages-safety.spec.ts` | 26 | 0.6 min | shard 15 |
| `screening-readings.spec.ts` | 18 | 0.5 min | shard 14 |
| `posting-routes-dials.spec.ts` | 14 | 0.5 min | shard 6 |
| `account-stops.spec.ts` | 24 | 0.5 min | shard 10, repeat |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 15 |
| `breadcrumbs.spec.ts` | 8 | 0.5 min | shard 7 |
| `admin-ai-calls.spec.ts` | 6 | 0.4 min | shard 1, repeat |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 8 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 12 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 11 |
| `report-endings.spec.ts` | 30 | 0.4 min | shard 5, repeat |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 15 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 1 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 12 |
| `messages-seller-tools.spec.ts` | 30 | 0.4 min | shard 13 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 16 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 6 |
| `admin-ai-providers.spec.ts` | 36 | 0.4 min | shard 8, repeat |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 11 |
| `messages-deny.spec.ts` | 26 | 0.4 min | shard 7 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 3 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 1 |
| `notifications-core.spec.ts` | 20 | 0.3 min | shard 16 |
| `auth-callback.spec.ts` | 12 | 0.3 min | shard 2, repeat |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 5 |
| `shops-deny.spec.ts` | 10 | 0.3 min | shard 13 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 9 |
| `account-bans.spec.ts` | 12 | 0.3 min | shard 2, repeat |
| `screening-words.spec.ts` | 8 | 0.3 min | shard 10 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 3 |
| `help-page.spec.ts` | 8 | 0.3 min | shard 9 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 7 |
| `staff-inbox.spec.ts` | 12 | 0.3 min | shard 8 |
| `auth-signin-errors.spec.ts` | 6 | 0.3 min | shard 10 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 13 |
| `error-reports.spec.ts` | 12 | 0.3 min | shard 13, repeat |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `notice-control.spec.ts` | 14 | 0.2 min | shard 1 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 8 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 16 |
| `staff-read-conversations.spec.ts` | 8 | 0.2 min | shard 15 |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 4 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 5 |
| `ad-page-layout.spec.ts` | 6 | 0.2 min | shard 3, repeat |
| `rbac.spec.ts` | 6 | 0.2 min | shard 2 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 16 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 11 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 4 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 6 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 9 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 5 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 3 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 16 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 11 |
| `shops.spec.ts` | 6 | 0.2 min | shard 7 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 7 |
| `desk-writer.spec.ts` | 8 | 0.1 min | shard 4 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 14 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 13 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 6 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 15 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 10 |
| `auth-google.spec.ts` | 6 | 0.1 min | shard 4, repeat |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 15 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 11 |
| `offline.spec.ts` | 2 | 0.1 min | shard 10 |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 6 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 2 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 3 |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 12 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 1 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 7 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 5 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 8 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 9 |
| `telegram-link.spec.ts` | 4 | 0.0 min | shard 4 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 9 |
| `geo.spec.ts` | 10 | 0.0 min | shard 16 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 8 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 327.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 179.0 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 134.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 117.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 105.6 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 103.8 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 93.3 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 89.3 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-78 /admin/translations/$lang as staff: loads clean and says every failed read | mobile-360 | 87.4 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 82.2 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 81.9 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 77.0 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 75.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-112 /admin/search as staff: loads clean and says every failed read | mobile-360 | 73.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 73.4 s |

## Post-test errors: smoke

smoke: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 1, fresh 7)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 8 user(s) owned by process 53255855283-localproof
```

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 53255855283-local-email
```

## Post-test errors: webkit

webkit: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 2, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 4 user(s) owned by process 53255855283-local-webkit
```

## Post-test errors: shard 1

shard 1: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 35 (pool 3, fresh 32)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 35 user(s) owned by process 53255855283-local-1
```

## Post-test errors: shard 2

shard 2: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 18 (pool 3, fresh 15)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 19 user(s) owned by process 53255855283-local-2
```

## Post-test errors: shard 3

shard 3: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 25 (pool 3, fresh 22)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 27 user(s) owned by process 53255855283-local-3
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 39 (pool 4, fresh 35)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 35 user(s) owned by process 53255855283-local-4
```

## Post-test errors: shard 5

shard 5: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 24 (pool 4, fresh 20)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 29 user(s) owned by process 53255855283-local-5
```

## Post-test errors: shard 6

shard 6: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 22 (pool 4, fresh 18)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 29 user(s) owned by process 53255855283-local-6
```

## Post-test errors: shard 7

shard 7: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 92 (pool 4, fresh 88)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 121 user(s) owned by process 53255855283-local-7
```

## Post-test errors: shard 8

shard 8: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 51 (pool 4, fresh 47)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 53 user(s) owned by process 53255855283-local-8
```

## Post-test errors: shard 9

shard 9: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 24 (pool 4, fresh 20)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 27 user(s) owned by process 53255855283-local-9
```

## Post-test errors: shard 10

shard 10: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 43 (pool 4, fresh 39)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 43 user(s) owned by process 53255855283-local-10
```

## Post-test errors: shard 11

shard 11: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 12 (pool 4, fresh 8)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 21 user(s) owned by process 53255855283-local-11
```

## Post-test errors: shard 12

shard 12: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 36 (pool 4, fresh 32)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 33 user(s) owned by process 53255855283-local-12
```

## Post-test errors: shard 13

shard 13: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 90 (pool 4, fresh 86)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 103 user(s) owned by process 53255855283-local-13
```

## Post-test errors: shard 14

shard 14: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 37 (pool 4, fresh 33)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 37 user(s) owned by process 53255855283-local-14
```

## Post-test errors: shard 15

shard 15: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 140 (pool 4, fresh 136)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 163 user(s) owned by process 53255855283-local-15
```

## Post-test errors: shard 16

shard 16: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 46 (pool 4, fresh 42)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 45 user(s) owned by process 53255855283-local-16
```

## Post-test errors: repeat

repeat: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 104 (pool 2, fresh 102)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 138 user(s) owned by process 53255855283-local-repeat
[e2e:teardown] accounts signed in this run: 10 (pool 1, fresh 9)
[e2e:teardown] deleted 10 user(s) owned by process 53255855283-local-repeat
```

## Server errors: shard 1

No `[ssr-error]` lines in the `shard 1` log (or no log was uploaded).

## Client errors: shard 1

No `[client-error]` lines in the `shard 1` log (or no log was uploaded).

## Server errors: shard 16

No `[ssr-error]` lines in the `shard 16` log (or no log was uploaded).

## Client errors: shard 16

No `[client-error]` lines in the `shard 16` log (or no log was uploaded).
