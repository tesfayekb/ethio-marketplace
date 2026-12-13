# Notifications — the core (Stage 2 b10)

The database half of telling people what the product did: seven tables, ONE function that writes a
notice, four triggers that raise the screening events, four doors that read them, and a retention
job. Nothing here sends anything (the senders are b11's); the screens that draw it (LS2H) are
described under "The screens" below.

## The one writer

`notify_emit(p_event, p_user, p_country, p_cause, p_facts)` is the only function that writes
`notices` or `notice_outbox` (CF-NTC-1 judges every function's last declaration). It is a SECURITY
DEFINER function the service role alone may execute; the four trigger functions below call it, and
nothing else does.

- The event is a row of `notice_events`; an unknown event, a member event with no person or with a
  country, and a staff event with a person each raise (a programming fault fails the cause's own
  transaction).
- At most one notice for each `(event, cause, person)`: the unique index `notices_once_idx` treats a
  null person as one value (`NULLS NOT DISTINCT`). The same cause answers the same id and writes
  nothing.
- At most `hourly_cap` notices of one event in the last hour for one recipient: a member's own
  notices, or a staff event's notices of one country (no country is its own group). Over the cap the
  answer is NULL and nothing is written.
- For each enabled channel of the event (`notice_event_channels` joined to `notice_channels`) one
  `notice_outbox` row: for a member, unless the channel `may_mute` and the person's
  `profiles.notification_prefs -> event ->> channel` is `false`; for staff, one row for each holder of
  the event's permission whose scope (`has_permission_scoped_core`, mode `filter`) names the notice's
  country, or has no country scope.

## The tables (all born closed: row level security on, four deny policies, the service role alone)

| Table                   | Holds                                                                               |
| ----------------------- | ----------------------------------------------------------------------------------- |
| `notice_events`         | the eight events: audience, the permission a staff event is told to, the hourly cap |
| `notice_channels`       | the channels as data (`email`, off)                                                 |
| `notice_event_channels` | which channel carries which event, and whether a person may mute it                 |
| `notice_audit_actions`  | the screening audit actions that are a changed setting                              |
| `notices`               | the list: one row for each cause; `facts` closed by `notice_facts_ok`               |
| `notice_outbox`         | one row for each notice, channel and recipient; b11's sender reads it               |
| `notice_seen`           | when a person last marked their member or staff list read                           |
| `notices_prune_runs`    | one row for each run of the retention job                                           |

`notice_facts_ok(jsonb)` is the whole of what a notice may hold: an object whose keys are `listing`,
`appeal`, `job`, `decision`, `state`, `level`, `kind` and `action`, and whose every value is a string
of `[a-z0-9_.:-]`, 1 to 64 long. No person's words, no number of a dial, no word of a list is
storable.

## The events (`scripts/notices/events.txt`, judged against the table)

Member (cap 20 an hour): `listing.needs_edits`, `listing.refused`, `listing.held`,
`listing.person_decision`, `appeal.result`. Staff (cap 200): `staff.severe_hold`
(`screening:decide`), `staff.item_failed` (`screening:view`), `staff.setting_changed`
(`screening:switch`). The audit actions that raise `staff.setting_changed` are the `yes` lines of
`scripts/notices/audit-actions.txt` (one line for every `screening.` action of the door manifest). The
one dated allowance of the census (`key | reason | until`, CF-NTC-4) lives beside the other
conformance allowlists, in `scripts/conformance/notice-events-allowlist.txt`, so a Lovable lane can
retire its lines (DEC-396).

## The triggers (none locks or updates a row of the table it listens to)

- `notify_listing_decision` — a deferred constraint trigger after an update of `listings.status`
  that changes it, so it reads the verdict the screening wrote in the same transaction. A status that
  is not one of the four decisions (`active`, `reduced`, `rejected`, `held`), an ad whose newest
  verdict of its present fingerprint does not agree with the status, and a verdict that answers an
  appeal each raise nothing. A person's verdict raises `listing.person_decision` alone. A hold raises
  `listing.held` and `staff.severe_hold`. A refusal raises `listing.needs_edits` when it carries at
  least one code and every code is of a fixable kind, otherwise `listing.refused`. The machine's pass
  or reduce raises nothing.
- `notify_appeal_result` — an appeal leaving `open` raises `appeal.result` with the state.
- `notify_job_failed` — a screening job set `failed` raises `staff.item_failed`, once for each job.
- `notify_screening_setting` — an `audit_log` row of a `yes` action raises `staff.setting_changed`.

## The doors

| Door                                         | Class                                     | Answer                                                                             |
| -------------------------------------------- | ----------------------------------------- | ---------------------------------------------------------------------------------- |
| `my_notices(p_limit, p_before)`              | signed-in reader                          | `{items, next, unseen}`; each item `{id, event, facts, created_at, seen, listing}` |
| `my_notices_unseen()`                        | signed-in reader                          | `{member, staff}`, each at most 100; `staff` is null without `screening:view`      |
| `my_notices_seen(p_audience)`                | owner, dial `notice_seen` (300 in 3600 s) | `{seen_at}`; `p_audience` is `member` or `staff`                                   |
| `admin_screening_notices(p_limit, p_before)` | staff reader, `screening:view`            | `{items, next, unseen}` of the staff notices the caller may read                   |

`p_limit` is 1 to 50; a bad limit, a bad audience, and a `p_before` that is not a notice the caller
may read answer `badValue`. `notices_staff_scope(uuid)` is the one reading of which staff notices a
person may read (each staff event with the countries where they hold its permission); both staff
reads use it, and the service role alone may call it.

## The screens (Stage 2, LS2H part 2)

Three screens read the doors through one typed service, `src/features/notices/notices-service.ts`: a
failed read is a typed `ReaderError`, an answer out of shape is `malformed`, and a staff notice's
`country` is null when it was written for no market. The member's Notifications page
(`/account/notifications`) and the account card read `my_notices`; the staff Notices page
(`/admin/safety/notices`, shown only to a caller who may call `admin_screening_notices`) reads the
staff door. Each page marks its audience seen once, after the first read that succeeds
(`my_notices_seen`; a failed mark changes nothing on the page), and pages its list through
`src/features/notices/use-notice-pages.ts` (a refetch of the first page drops the further pages held
from the old one). Every sentence comes from `noticeLine`. The header's bell, a phone's dot and the
staff tab's unseen mark (`my_notices_unseen`, `readUnseen`) follow in a later lane. Unit tests:
`src/features/notices/` (NSV, NPS, NRT, SNLS) and `src/features/admin-safety/notices-page-states.test.tsx`
(SNPG); the failure crawl rows FCR-94 and FCR-95.

## Retention

`notices_prune()` (job `notices-prune`, daily at 04:53 UTC through `job_run`) deletes every notice
older than 180 days (its outbox rows go with it by the cascade), writes one `notices_prune_runs` row
and keeps those of the last 14 days.

## Guards and lists

`scripts/conformance/notice-events.test.ts` (CF-NTC-1 to CF-NTC-4); the door manifest, its generated
lists, the permission register, the public-surface and acceptance allowlists, the screening-hook
list, `market-columns.txt` (`notices.country_code`, residency), the pool reset map (the three
person-keyed tables are exempt: a pooled account is never deleted) and the job census.

## The browser tests

`e2e/notifications-core.spec.ts` (NTC-1 to NTC-10; the lists' shape guards and the market-scoped
staff holder live in `e2e/helpers/notice-paths.ts`), on scratch rows only: what a person's refusal,
a pipeline refusal for a fixable or a rule code, a hold, a pass and a person's answer to an appeal
tell the seller and staff (NTC-1 to NTC-5); marking a list read, for staff and for the seller
(NTC-1, NTC-6); keyset paging and its `badValue` refusals (NTC-7); the deny census over the four
doors and the seven tables (NTC-8); a closed audience (NTC-9); and the rows of `notice_events` and
`notice_audit_actions` against their files (NTC-10). The four `grant-without-caller` lines of
`scripts/doors/check-doors-allowlist.txt` left with the spec, and `scripts/e2e-select.ts` runs it
with the screening area.

Not proven by a browser test: the outbox row, the job's event and the audit's event (the migration
files' own proofs), and the e-mail channel, which ships off. A scratch market's staff notices
outlive the market until the 180-day prune, and its code can be drawn again, so the tests read
staff notices by the fact `listing` and judge a staff count as a difference from before the act.
