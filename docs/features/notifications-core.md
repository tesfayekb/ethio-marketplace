# Notifications — the core (Stage 2 b10)

The database half of telling people what the product did: seven tables, ONE function that writes a
notice, four triggers that raise the screening events, four doors that read them, and a retention
job. Nothing in this part sends anything (the e-mail sender is Stage 3 a2's, below); the screens
that draw it (LS2H) are described under "The screens" below.

Stage 3 a1 adds the events' control data (group, priority, panel, a site-wide switch and a lock),
three doors for the panels, two for a person's own settings and four for the super admin's control
page: "The control data", "The panel doors", "The settings doors" and "The control doors" below. No
screen draws them yet (LS3A's).

Stage 3 a2 adds the e-mail sender: streams, a scheduled job, one mail adapter, a signed route for the
provider's delivery reports, a one-step off link and a suppression list ("The sender" below). The
channel still ships off.

## The one writer

`notify_emit(p_event, p_user, p_country, p_cause, p_facts)` is the only function that writes
`notices` or `notice_outbox` (CF-NTC-1 judges every function's last declaration). It is a SECURITY
DEFINER function the service role alone may execute; the four trigger functions below call it, and
nothing else does.

- The event is a row of `notice_events`; an unknown event, a member event with no person or with a
  country, and a staff event with a person each raise (a programming fault fails the cause's own
  transaction).
- An event whose `enabled` is false answers NULL straight after its row is read and writes nothing,
  for the list and for every channel at once: the emergency stop. The switch stops new notices only:
  a notice already written records what happened and stays in its panel's list and count.
- At most one notice for each `(event, cause, person)`: the unique index `notices_once_idx` treats a
  null person as one value (`NULLS NOT DISTINCT`). The same cause answers the same id and writes
  nothing.
- At most `hourly_cap` notices of one event in the last hour for one recipient: a member's own
  notices, or a staff event's notices of one country (no country is its own group). Over the cap the
  answer is NULL and nothing is written.
- For each enabled channel of the event (`notice_event_channels` whose own `enabled` is true, joined
  to `notice_channels` whose `enabled` is true) one `notice_outbox` row: for a member, unless the
  channel `may_mute` and the person's `profiles.notification_prefs -> event ->> channel` is `false`;
  for staff, one row for each holder of the event's permission whose scope
  (`has_permission_scoped_core`, mode `filter`) names the notice's country, or has no country scope,
  unless the holder's `profiles.notification_prefs -> 'staff' ->> channel` is `false` (the one staff
  switch).

## The tables (all born closed: row level security on, four deny policies, the service role alone)

| Table                   | Holds                                                                                                                                   |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `notice_events`         | the sixteen events: audience, the permission a staff event is told to, the hourly cap, and (a1) group, priority, panel, switch and lock |
| `notice_channels`       | the channels as data (`email`, off)                                                                                                     |
| `notice_event_channels` | which channel carries which event, whether a person may mute it, and (a1) its own switch                                                |
| `notice_audit_actions`  | the screening audit actions that are a changed setting                                                                                  |
| `notices`               | the list: one row for each cause; `facts` closed by `notice_facts_ok`                                                                   |
| `notice_outbox`         | one row for each notice, channel and recipient; b11's sender reads it                                                                   |
| `notice_seen`           | when a person last marked a list read: `member`, `staff`, or (a1) a panel: `account`, `selling`, `admin`                                |
| `notices_prune_runs`    | one row for each run of the retention job                                                                                               |

`notice_facts_ok(jsonb)` is the whole of what a notice may hold: an object whose keys are `listing`,
`appeal`, `job`, `decision`, `state`, `level`, `kind`, `action` and (a1, for the messages, questions,
cases and shops of later phases) `conversation`, `question`, `case` and `shop`, and whose every value
is a string of `[a-z0-9_.:-]`, 1 to 64 long. No person's words, no number of a dial, no word of a list
is storable.

## The events (`scripts/notices/events.txt`, judged against the table)

Member (cap 20 an hour): `listing.needs_edits`, `listing.refused`, `listing.held`,
`listing.person_decision`, `appeal.result`. Staff (cap 200): `staff.severe_hold`
(`screening:decide`), `staff.item_failed` (`screening:view`), `staff.setting_changed`
(`screening:switch`). The audit actions that raise `staff.setting_changed` are the `yes` lines of
`scripts/notices/audit-actions.txt` (one line for every `screening.` action of the door manifest). The
one dated allowance of the census (`key | reason | until`, CF-NTC-4) lives beside the other
conformance allowlists, in `scripts/conformance/notice-events-allowlist.txt`, so a Lovable lane can
retire its lines (DEC-396). A line whose key is an event name (not a file) names an event whose
database row lands before its list lines, its kind row and its words (INC-1675, cursor-stage3-b2:
`messages.received`; cursor-stage3-x1 retired it and its list lines, kind rows and words landed with
its eight successors in one commit, so the allowance holds no such event now): `pendingEvents` reads those names, CF-NTC-4
(`pendingEventErrors`) holds each line to a reason, an end date not passed and the event's absence
from `scripts/notices/events.txt` (a line whose event joins the file fails with "remove its line"), and
NTC-10, NCT-4 and NCT-7 read the same names: the table holds the file's rows plus those events, a
member's settings list the file's member events (the pending event's own row is read by NTC-10 and
NCT-7, not NCT-4), and every channel row is enabled except the e-mail row of a pending event, which
must be disabled.

## The control data (Stage 3 a1)

Every reader of an event (the emit, a panel's list, a person's settings, the control page) reads its
group, priority, panel, switch and lock from its one row of `notice_events`. The columns are NOT NULL
with CHECKs, so a row without them cannot stand.

| Column     | Holds                                                                                                         |
| ---------- | ------------------------------------------------------------------------------------------------------------- |
| `grp`      | `messages`, `ads`, `account`, `community` or `staff`                                                          |
| `priority` | `urgent`, `important` or `routine`                                                                            |
| `panel`    | `account`, `selling` or `admin`: a staff event's panel is `admin`, a member event's is `account` or `selling` |
| `enabled`  | the site-wide switch (default true)                                                                           |
| `locked`   | true: the site-wide switch cannot go off                                                                      |

`notice_event_channels.enabled` (default true) is the switch of one channel of one event;
`notice_channels.enabled` stays the channel's own. The eight events of a1, and the eight that
cursor-stage3-x1 adds (`messages.received`, the one event of cursor-stage3-b2, is retired and its
notices removed; an unlocked member event's e-mail row may be muted, a locked event's may not):

| Event                       | Group       | Priority  | Panel     | Locked |
| --------------------------- | ----------- | --------- | --------- | ------ |
| `ads.saved_gone`            | `ads`       | routine   | `account` | no     |
| `ads.saved_news`            | `ads`       | routine   | `account` | no     |
| `appeal.result`             | `ads`       | important | `selling` | yes    |
| `listing.held`              | `ads`       | important | `selling` | yes    |
| `listing.needs_edits`       | `ads`       | important | `selling` | yes    |
| `listing.person_decision`   | `ads`       | important | `selling` | yes    |
| `listing.refused`           | `ads`       | important | `selling` | yes    |
| `messages.received_buying`  | `messages`  | important | `account` | no     |
| `messages.received_selling` | `messages`  | important | `selling` | no     |
| `messages.report_closed`    | `messages`  | routine   | `account` | no     |
| `questions.published`       | `community` | routine   | `account` | no     |
| `questions.to_answer`       | `community` | important | `selling` | no     |
| `staff.item_failed`         | `staff`     | important | `admin`   | no     |
| `staff.setting_changed`     | `staff`     | routine   | `admin`   | no     |
| `staff.severe_hold`         | `staff`     | urgent    | `admin`   | no     |
| `standing.limit`            | `account`   | urgent    | `account` | yes    |
| `standing.strike`           | `account`   | urgent    | `account` | yes    |

Every event and every event-channel row is enabled; the channel `email` stays off. Later events
(messages, questions, shops, cases) are rows with their group and panel; a new channel is a row.

Where the lock holds: in the setter `admin_notice_event_set` alone, which answers `notEditable` for
switching a locked event off. No CHECK or trigger ties `locked` to `enabled`, so the service role and
a migration are not bound by it (a table CHECK is filed for task a2, which writes these tables next).
A locked event's channel may be switched off: the in-app notice still stands.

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

## The panel doors (Stage 3 a1, DEC-659)

Each panel (Account, Seller, Admin) shows the notices of its own panel, with one unseen count for each
panel and a mark on its own list that touches no other panel's. The three doors stand beside the
audience doors above, which stay until every screen has moved to them (phase 1's Cursor task retires
`my_notices`, `my_notices_unseen` and `my_notices_seen` and folds the `member` and `staff` marks of
`notice_seen` into the panels' marks). The caller is `auth.uid()` alone.

| Door                                                    | Class                     | Answer                                                                                                                     |
| ------------------------------------------------------- | ------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `my_unseen()`                                           | signed-in reader          | `{panels: {account: {notices, messages}, selling: {notices, messages}, admin: {notices} or null}}`, each count at most 100 |
| `my_panel_notices(p_panel, p_group, p_limit, p_before)` | signed-in reader          | `{items, next, unseen}`; each item `{id, event, group, priority, facts, country, created_at, seen, listing}`               |
| `my_panel_seen(p_panel)`                                | owner, dial `notice_seen` | `{seen_at}`; writes the caller's own `notice_seen` row whose `audience` is the panel's word                                |

A member panel counts and lists the caller's own notices whose event's `panel` is that panel; `listing`
is the caller's own ad a fact names, and `country` is null. The `admin` panel is the staff notices
`notices_staff_scope` reaches for the caller (the one reading of what staff may read), its `country`
the notice's; `admin` is null in the count, and the list is empty, for a caller the scope reaches
nothing for. A notice is `seen` when it is no newer than the later of the caller's marks for that panel
and for the older audience word (`member` for a member panel, `staff` for `admin`), so a list already
marked read stays read. `notice_panel_unseen(uuid, text)` is the one counting both doors use (the
service role's alone). `p_panel` not one of the three, `p_group` not one of the five groups, `p_limit`
outside 1 to 50, and a `p_before` that is not a notice this call would answer (the caller's own, in
that panel and group) answer `badValue`. Paging is keyset by (`created_at`, `id`) on the table's two
existing indexes.

## The settings doors (Stage 3 a1, DEC-664)

A person reads which notices they can switch and sets their own switch; a required notice cannot be
muted; staff have one switch for staff notices. Both doors read and write the caller's own
`profiles.notification_prefs` through no user id.

| Door                                           | Class                                    | Answer                                                                                                        |
| ---------------------------------------------- | ---------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `my_notice_prefs()`                            | signed-in reader                         | `{events: [{event, group, priority, panel, channels: [{channel, on, may_mute}]}], staff: {channels} or null}` |
| `my_notice_pref_set(p_event, p_channel, p_on)` | owner, dial `notice_pref` (60 in 3600 s) | `{event, channel, on}`                                                                                        |

`events` holds every enabled member event, sorted, with the channels whose event-channel row and whose
channel are both enabled, so while the channel `email` is off every `channels` list is empty. `on` is
false only when the row's `may_mute` is true and the caller's `notification_prefs -> event ->> channel`
is the text `false`: the emit and the reader compute "on" by that one rule. The writer stores `false`
at `event -> channel` and, for `true`, removes that key (and the event's object when it empties), so
the column holds only what a person switched off. A `p_on` of NULL, a channel that is no row, an event
that is neither a member event with a channel row for that channel nor the word `staff`: `badValue`; a
row whose `may_mute` is false: `notEditable`. A key stored for a row that is switched off is harmless
(the emit never reads it) and is kept for when the row is switched on again.

The staff switch: `staff` is null unless `notices_staff_scope` reaches a row for the caller; it lists
every enabled channel (not only the channels a staff event uses), and `my_notice_pref_set('staff', …)`
takes any existing channel from such a caller (`badValue` from any other). The emit reads it as
`notification_prefs -> 'staff' ->> channel`.

## The control doors (Stage 3 a1, DEC-686)

The super admin's control page reads one matrix and changes one switch at a time. They ask the
Services area's permissions (a notice channel is an outside service's switch, like an AI feature's):
`services:view` and `services:manage`, whose cell is `global` (the control data has no country). The
three tables' owner in `scripts/doors/permission-register.txt` is the resource `services`.

| Door                                                            | Class                                                        | Answer                                                                                                                                                                                                                         |
| --------------------------------------------------------------- | ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `admin_notice_matrix()`                                         | staff reader, `services:view`                                | `{channels: [{channel, enabled, queued, failed_24h}], events: [{event, audience, group, priority, panel, enabled, locked, hourly_cap, permission, channels: [{channel, enabled, may_mute}]}]}`, both lists sorted by their key |
| `admin_notice_event_set(p_event, p_enabled, p_priority)`        | staff, `services:manage`, step-up `row`, dial `staff_config` | `{event, enabled, priority}`; audit action `notices.event_set`                                                                                                                                                                 |
| `admin_notice_event_channel_set(p_event, p_channel, p_enabled)` | the same                                                     | `{event, channel, enabled}`; audit action `notices.event_channel_set`                                                                                                                                                          |
| `admin_notice_channel_set(p_channel, p_enabled)`                | the same                                                     | `{channel, enabled}`; audit action `notices.channel_set`                                                                                                                                                                       |

`queued` counts a channel's outbox rows in the states `queued` and `claimed`, `failed_24h` those
`failed` and updated in the last 24 hours; `permission` is `<resource>:<action>` for a staff event and
null for a member event. The setters are the only writers of the switches after the seed, each on the
form of `admin_set_ai_day_budget`: the door gate, validation, the row held `FOR UPDATE`, the
comparison, the update, then `log_audit`. The audit row carries the names and values set and a
`before` object (names and booleans only, never a person's words); a refused attempt leaves no row.
`badValue` for an unknown name or a NULL, `nothingChanged` for a value as it stands, `notEditable` for
switching a locked event off (its priority and channel rows may change).

## The sender (Stage 3 a2, DEC-656, DEC-686, DEC-700)

The e-mail channel's sender: a scheduled job that sends what the outbox holds, one mail adapter, a
signed route for the provider's delivery reports, a one-step off link and a suppression list. The
channel stays OFF (`notice_channels.enabled` is false for `email`): nothing here sends until the
operator has set what "What the operator sets" names and switched the channel on in the control
page. Every browser test runs under the stand-in (`E2E_FAKE_MAIL`, `src/server/mail/stand-in.ts`),
which exists only in the E2E build.

**Streams.** `mail_streams` (born closed, the service role alone) holds one row for each stream of
mail: `stream`, `kind` (`transactional` or `marketing`), `from_name`, `from_address`, `reply_to` and
`daily_budget` (0 to 100000, default 100). `notice_channels.stream` names a channel's stream; the
seed row is `notices` (transactional) and `email` points at it. A stream whose `from_address` is null
sends nothing. `admin_mail_streams()` (`services:view`) reads every stream with `sent_today` (rows
sent since the UTC midnight); `admin_mail_stream_set(p_stream, p_from_name, p_from_address,
p_reply_to, p_daily_budget)` (`services:manage`, second sign-in) sets one, audit action
`notices.stream_set`, and a refused call leaves no row.

**The job `notice-send`** (`src/server/jobs/notice-send.ts`, every minute through `job_run`'s
route kind, the jobs route's signature and lease first) takes up to 20 rows of the channel with
`notice_outbox_claim(p_channel, p_limit)`, renders each in the person's language
(`src/server/mail/mail-words.ts`, `render.ts`: the words are catalogue keys, a missing word fails
the row `noWords`), sends it through the one adapter (`src/server/mail/resend.ts`, the only
reader of `RESEND_API_KEY`) and records the outcome with `notice_outbox_record`. The claim decides
each row in the database: a row older than 24 hours is `skipped` `stale`, a switch thrown after the
notice was written `off`, a muted kind `muted`, an unconfirmed or missing address `noAddress`, a
suppressed address `suppressed`; the rest are leased for two minutes with the address, the language
and the stream's sender. It answers `why: noSender` (the stream has no from address) or `why:
budget` (the day's `sent` rows reached `daily_budget`) with no rows. A send is `sent`, `retry`
(five minutes after the first try, ten after the second, `failed` on the third) or `failed`. A
provider's 401 or 403 is `not_authorised`, a missing key `not_configured`: neither says anything
about a row, so the job records nothing, stops claiming and the leases pass (the first ends the
run ok, the second failed, INC-1662). The job's switch over the adapter's closed list of outcomes
has no default, so an outcome added later without a decision for the row does not compile. A log
line names a row's id and a typed outcome, never an address, a subject, a word or a provider's text.

**The delivery route** `POST /api/public/mail-events` (`src/routes/api/public/mail-events.ts`)
takes the provider's report. It is a `raw` route (`defineRoute`'s `raw: true` part: the handler
gets the exact bytes the signature was made over, strict UTF-8, under the part's byte ceiling) and
checks the provider's Svix signature (`src/server/mail/svix.ts`, the only reader of
`RESEND_WEBHOOK_SECRET`, five minutes of clock) before it reads a word of the body. A bad signature,
a missing header, a stale time and no secret are one constant 401. The report's shape is read by
`src/server/mail/delivery-report.ts` and keeps `type`, `created_at`, `data.email_id` and a bounce's
type alone; the recipient's address and the subject in the payload are never read, stored or
logged. `email.delivered` sets `delivered_at`; `email.bounced` of the Permanent kind closes the row
`failed` `bounced` and suppresses the address; `email.complained` closes it `failed` `complained`
and suppresses the address with the reason `complaint`; any other report (a transient bounce, `email.failed`, `email.suppressed`, an unknown
kind) answers 200 and is counted as ignored with one log line naming its kind. All of it goes
through `notice_delivery_record(p_provider_id, p_kind, p_at)`, which is idempotent: the same report
twice leaves one suppression row and the answer 200.

**The suppression list** is `mail_suppressions` (the service role alone): the SHA-256 of the
lower-cased address, the reason (`bounce` or `complaint`) and when. It holds no address. The claim
skips a suppressed address `suppressed` and the outbox row stores only the address's hash.

**The off link** (`src/server/mail/link-token.ts`, the only reader of `MAIL_LINK_SECRET`). A mail of
a kind a person may mute carries one link, and the `List-Unsubscribe` and `List-Unsubscribe-Post`
headers (RFC 8058) carry the same one. The token names a person, an event and a channel and nothing
else (no address), is signed with an HMAC, and stops working 60 days after the notice was written.
`GET /api/public/unsubscribe?t=…` changes nothing and answers 303 to the confirm screen
`/notifications/off?t=…` (a screen of Lovable's lane); `POST /api/public/unsubscribe?t=…` (no body
is declared or read, dial `mailUnsubscribe`, 30 calls an hour for one address, before anything is
parsed) calls `notice_unsubscribe(p_user, p_event, p_channel)`, which stores `false` at
`notification_prefs -> event -> channel` (the `staff` slot for a staff event) and answers
`{done: true}`. A token for a fixed row (a
channel the person may not mute) answers 200 `{ok: false, reason: "notEditable"}`; every other
refusal, a body over the ceiling aside (the mechanism's own 413), is the same 400 `badLink`.

### What the operator sets

Nothing is sent until each of these is set; the channel ships off.

- `RESEND_API_KEY`: the provider account's key, a server secret.
- `RESEND_WEBHOOK_SECRET`: the signing secret the provider shows for the webhook (it starts
  `whsec_`), a server secret.
- `MAIL_LINK_SECRET`: a long random value of the operator's own, a server secret. Changing it
  makes every link already sent refuse (`badLink`).
- In the provider: a webhook to `<the site>/api/public/mail-events` for the events
  `email.delivered`, `email.bounced` and `email.complained`.
- On the stream `notices` (Admin, Notification control, Senders: `admin_mail_stream_set`): the
  sender's name and address (a verified domain at the provider) and the stream's `daily_budget`.
  The budget is the guard against the provider's own quota: a provider's `daily_quota_exceeded` or
  `monthly_quota_exceeded` is `retry` `rateLimited` and the row is `failed` after the third try, so
  the budget is set under the provider's plan.
- In the legal settings: `operator_name` (an empty name stops a send, the row is retried
  `noFooter`) and `operator_address` (an empty address does not stop a send; a marketing stream's
  task decides whether the footer law needs one).
- Last, the channel itself: `admin_notice_channel_set('email', true)` from the control page.

## The screens (Stage 2, LS2H part 2; Stage 3, LS3A turns 1 and 2)

Every screen reads the panel doors through one typed service, `src/features/notices/notices-service.ts`:
a failed read is a typed `ReaderError`, an answer out of shape is `malformed`, and a staff notice's
`country` is null when it was written for no market. No screen calls `my_notices`,
`my_notices_unseen` or `my_notices_seen` any more (census UNR-3).

- Each panel has its own Notifications page: Account (`/account/notifications`), Seller Centre
  (`/my-listings/notifications`) and Admin (`/admin/safety/notices`, shown only to a caller who may
  call `admin_screening_notices`, the section's door under PL1). Each reads `my_panel_notices` for
  its own panel, marks only that panel seen once after the first read that succeeds (`my_panel_seen`,
  `use-mark-seen-once.ts`; a failed mark changes nothing on the page) and pages its list through
  `use-notice-pages.ts`. The five member events belong to the Seller panel, so the Account list is
  empty for now and says where the ad notices are. The account page's card reads the Account panel.
- One count read (`my_unseen`, `use-unseen-notices.ts`) serves every mark: there is no bell. A panel
  holding something unseen carries ONE panel-level red dot (LS3B, INC-1659): on its name in the top
  tabs from 768 px and on its bottom-bar item below it (`panel-dot.tsx`, `use-panel-dots.ts`); the
  control's name carries the panel and the count. The side panel's head, its switcher's list and
  the menu button draw none. A panel's Notifications row carries the count (`NavItem.unseen`), and a
  row whose Notifications row is out of sight (a group that opens a side panel, a closed sub-menu)
  carries the dot `rail-group-dot` with the panel and the count in its name, so the dot always
  leads to the notices. A failed count draws the shared failed mark, never a zero. Guard:
  `src/components/shell/panel-dot.census.test.ts` (DOT-1 to DOT-3); the group's dot: RNC-7. The tab's title
  carries the sum of the panels' counts. `notice-panels.ts` is the one map from a shell panel to
  the doors' word.
- The notice settings sit in a Settings page, as its Notifications section (LS3B, INC-1658,
  DEC-702; `notice-settings.tsx`, `my_notice_prefs`, `my_notice_pref_set`), never under a list:
  My settings (`/settings`) and Seller settings (`/my-listings/settings`); nothing personal lives
  in Admin. What each page's section holds is one rule, `notice-settings-rows.ts`. The section, anchored at
  `#notifications`, draws a row for every kind of notice of the panel: its name, one line of what it
  tells, and "In the app" with a lock and "Required", never a switch; a channel that is on for the
  site adds its cell, a switch where the notice may be muted and the lock where it may not. With no
  channel on the rows are still drawn, with no sentence in their place. Each row is a list item
  with no role; the kind's group and its name sit on the item's one child (INC-1665; guard LIR-1,
  `src/components/ui/list-items.census.test.ts`). My settings holds the Account panel's kinds (none
  today) and, while the door answers `staff` not null, the group "Staff work"
  (`notice-settings-staff-work`): the door's one staff switch first when it lists a channel, then
  the staff kinds of the client's own list (`STAFF_NOTICE_KINDS` in `notice-words.ts`; the door
  answers no staff event). A page with no row and no group draws no section. Each Notifications
  page keeps one link under its list, in every state of the list, to the section that holds its
  panel's own kinds (`notice-settings-link.tsx`): the Seller Centre's to Seller settings, always;
  the Account's and the Admin's to `/settings#notifications`, drawn while My settings has rows for
  them (an Account kind; `staff` not null). A failed read is said in the link's place, one line with
  Retry (`notice-settings-link-failed`, INC-1666), never a silent gap. Guard:
  `notice-settings.census.test.ts` (NSS-1, NSS-3), NSS-2 in `notice-settings.test.tsx`, NSLK-4 in
  `notice-settings-link.test.tsx`, and the failure crawl's rows of the Notifications pages.
- The Admin panel's Notifications row is the staff notices section (`safetyNotices` in
  `src/features/admin/sections.ts`): the menu says Notifications (`nav.notifications`) and carries
  the Admin panel's count (`unseen: "admin"`), while the section's gate stays
  `admin_screening_notices`, because the panel doors ask no permission (PL1). LS3B (INC-1659): it
  is a top row the menu places first (`rail-items.ts`; the sections' list keeps its order), in no
  group and with no AI and safety tab, and its page is titled "Notifications" too; its address
  stays `/admin/safety/notices`. The menu's last row is the group "Admin settings" (DEC-702), whose
  first area is Notification control.
- The control page (`/admin/notices`, section `noticeControl` in the Admin settings group, `src/features/admin-notices/`) reads
  `admin_notice_matrix` once through its own typed service (`notice-control-service.ts`) and draws
  two tables in the one console shape: the channels (switch, waiting, failed in 24 hours) and the
  kinds (name, group, panel, priority, the site switch, one switch per channel), with a group filter
  that offers every group the table allows. Each control names the door it calls (`useMayCall`);
  without `services:manage` the state is drawn in words. A write goes through the second sign-in
  (`StepUpGate`), reads the matrix again and says Saved; `nothingChanged` and `notEditable` draw
  their own words through the one refusal reader and read the matrix again. A locked kind that is on
  draws "Always on" and no site switch; its priority and its channels may still change. A group,
  priority or panel outside the tables' lists is a malformed answer, never a half-read row.

Every sentence and label comes from `notice-words.ts`; the control page's own labels are
`admin.notices.*`. Unit tests: `src/features/notices/` (NSV, UUN, NPS, SLN, NSET, NSS, NSLK, SSET, NRT, SNLS, UNR,
MSC), `src/components/shell/` (PND, UNB, UBD, RNC), `src/config/panels.test.ts` (PNL),
`src/features/admin-safety/notices-page-states.test.tsx` (SNPG), `src/features/admin-notices/` (NCSV,
NCP, ASET), `src/routes/` (SSRT, ASRT, SNSC) and `src/features/admin/` (NCS-1, AMR-5, AMR-6); the failure crawl rows FCR-94, FCR-95,
FCR-97, FCR-99 and FCR-100.

### The admin menu's marks say their reason (INC-1598)

A menu mark is never colour or shape alone. `navMarkWords` (`src/components/shell/admin-nav-layer.ts`)
is the one reader of a mark's words: which check raised it, or that it could not be checked. A
marked row draws them beside its name (`RowMarkReason`, `rail-alert-reason`) in the rail and in the
phone menu; a side panel's row says them in its own name; the folded rail and the closed menu's
button keep the mark alone, their accessible name carrying the words. The Operations page names the
jobs the mark points at above its jobs table (`admin-operations-jobs-marked`). The census
`src/features/admin/nav-alerts.census.test.ts` (NAR-1 to NAR-4) fails when an alert has no words in
both base catalogues, when another file names a mark's key, or when a mark is built without its
reason.

## The Telegram channel (cursor-stage3-x3, DEC-673, DEC-694)

**A person's link.** `my_telegram()`, `telegram_link_start()` (a `https://t.me/<bot>?start=<code>`
address with a one-time code, stored as its hash, ending after `telegram_code_minutes`, dial
`telegram_link`) and `telegram_unlink()`. One link per person and one person per chat. A link is
never a way to sign in (CF-TG-2).

**The webhook**, `POST /api/public/telegram`: 64 KB ceiling; the header
`X-Telegram-Bot-Api-Secret-Token` is compared in constant time with `TELEGRAM_WEBHOOK_SECRET`
before the body is parsed (the route reads the bounded body first), and a wrong, missing or unset
secret is one 401. It reads a private chat's text message and the bot's own membership change;
everything else answers 200 and does nothing. `/start <code>` links, `/stop` and a blocked bot end
the link, other text gets one fixed sentence. Dial `telegram_chat` per chat.

**Sending.** Six events carry the channel, each one a person may mute. The notice writer writes a
`telegram` row only for a linked person, and the claim answers the chat under the bot's name. The
job `telegram-send` (every minute) sends one fixed sentence for the event and one button to the
notice's place: no person's words, no name, no ad title (CF-TG-1). The adapter
`src/server/telegram/bot.ts` is the one reader of `TELEGRAM_BOT_TOKEN` and of the provider's host,
with the mail adapter's stand-in form (CF-TG-3).

**Connecting the bot** (cursor-stage3-set1, INC-1767). The provider is told the webhook's address
and secret by one function, `registerWebhook` (`src/server/telegram/webhook-register.ts`; CF-TG-4:
nothing else calls `setBotWebhook`), with two callers:

- **The button** (Admin, Our channels; the screens' lane draws it) calls
  `POST /api/admin/site-channels/telegram-webhook` with `{}`: staff with `services:manage`. It
  registers the site's published origin (`CANONICAL_ORIGIN`, `src/server/site-origin.ts`), never an
  address a request names, and answers `{ connected: true }` or `{ connected: false, code }` with
  `notConfigured` (no token, or no usable secret), `providerRefused` or `providerUnavailable`. Each
  call is audited `site_bot.connect` with its outcome (`site_bot_audit`, service only). `GET` on the
  same address answers `{ connected }` by asking the provider which address it holds, and 503
  `providerUnavailable` when the provider gives no answer. Neither answer, no log line and no audit
  row holds the token, the secret or the provider's own words.
- **The script**, the second way: `bun scripts/notices/telegram-webhook.ts <https origin>` reads both
  secrets from the environment, registers the address and prints one line with neither.

A new published address (the domain's change) needs one more press.

Tests: TGA (adapter and words, TGA-7 in `webhook-register.test.ts`), TGW (webhook), TGN (send job),
CF-TG-1 to CF-TG-4, SET1-1 to SET1-5; browser TGL-1 to TGL-3 and TGD-1, TGD-2.

### What the operator sets for Telegram

The bot made at the provider and its name; `TELEGRAM_BOT_TOKEN` and `TELEGRAM_WEBHOOK_SECRET` in the
secret store; the bot connected once, by the button or the script above; the bot's public name as the sender name of the stream
`telegram` (Admin, Notification control, Senders: `admin_mail_stream_set`, no address); the channel switched on in the control page. Until
then nothing is sent.

## Retention

`notices_prune()` (job `notices-prune`, daily at 04:53 UTC through `job_run`) deletes every notice
older than 180 days (its outbox rows go with it by the cascade), writes one `notices_prune_runs` row
and keeps those of the last 14 days.

## Guards and lists

`scripts/conformance/notice-events.test.ts` (CF-NTC-1 to CF-NTC-4; CF-NTC-1 judges the redeclared
emit as the one writer of `notices` and `notice_outbox`); the door manifest, its generated lists, the
permission register, the public-surface and acceptance allowlists, the screening-hook list,
`market-columns.txt` (`notices.country_code`, residency), the pool reset map (the three person-keyed
tables are exempt: a pooled account is never deleted) and the job census. The nine a1 doors have
their manifest lines (`scripts/doors/check-doors.ts` reconciles each with its body); the events file
and CF-NTC-1 compare four columns of `notice_events` and say nothing of the five control columns.

The sender's guards (a2): `scripts/conformance/mail-sender.ts` (CF-NSEND-1 to CF-NSEND-4: each of
`RESEND_API_KEY`, `RESEND_WEBHOOK_SECRET` and `MAIL_LINK_SECRET` and the provider's host have one
reader file; each service-role door has its one caller; the renderer's input type and imports;
an address is never in a log line or an answer of the three files), each proven on a planted
second reader. Unit tests: `src/server/mail/` (MSD-1 svix, MSD-2 adapter, MSD-3 link token, MSD-4
renderer, MSD-8 open link, MSD-9 words), `src/server/jobs/notice-send.test.ts` (MSD-5),
`src/routes/api/public/mail-events.test.ts` (MSD-6), `unsubscribe.test.ts` (MSD-7),
`src/server/route.test.ts` (the `raw` part) and `src/lib/dials-machine.test.ts` (the
`mailUnsubscribe` line). The two routes are in the generated door-permission list
(`src/features/permissions/door-permissions.generated.ts`; both answer anonymous callers by design:
the provider's signature and the link's token are their authority) and in the screening-hook list.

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

`e2e/notice-control.spec.ts` (NCT-1 to NCT-7; its readers of the nine doors' answers, contract 1's
table and the refused-ad fixture live in `e2e/helpers/notice-panel-paths.ts`), on scratch rows only:
a person's refusal counted under the seller's `selling` panel and marked read without touching the
`member` mark (NCT-1); the panel list with its group, priority and listing, the group filter and
every `badValue` (NCT-2); a hold read through the `admin` panel by a staff holder scoped to a scratch
market, counted and marked (NCT-3); a person's settings, a fixed row's `notEditable` and the staff
switch stored and removed (NCT-4); the control page's matrix and the setters' refusals (NCT-5); the
deny census over the nine doors (NCT-6); and the control data of every event of the events file
(NCT-7). No test switches an event or a channel: they are real reference rows (G27), so the setters'
effects, the emit's obedience to the switches and a mutable setting are proven by the migration
files' own proofs on scratch rows, and the setters' refusals are called with a value as it stands
whenever the call passes the gate, so an answered call would still write nothing. The nine
`grant-without-caller` lines of `scripts/doors/check-doors-allowlist.txt` left with the spec, and
`scripts/e2e-select.ts` runs it with the screening area.

`e2e/mail-sender.spec.ts` (MSD-10 to MSD-14; its scratch stream and channel, the signed report and the
token live in `e2e/helpers/mail-scratch.ts`), on scratch rows only: a scratch member event is told,
claimed with the person's address, language and sender, recorded sent and counted in `sent_today`
for the scratch stream (MSD-10); the delivery route over HTTP with a body signed by the E2E build's
own test secret: a permanent bounce closes the row and suppresses the address, the next row is
skipped `suppressed`, the same report again leaves one suppression and a bad signature answers 401
and changes nothing (MSD-11); the off link over HTTP: the GET changes nothing, the POST stores
`false` and the next notice writes no row for the channel, a fixed row answers `notEditable` and an
altered token answers 400 (MSD-12); the deny census over the four service functions, the two tables
and the two staff doors (MSD-13); and a stream with no sender, claimed from by nobody (MSD-14).

The tests join a scratch channel to the real event `listing.held` instead of making a scratch event,
because NTC-10 and NCT-4 read the event tables whole; the channel is enabled only for the moment of
an emit or a claim and switched off again in `finally`. The job itself (its dispatch through
`job_call` and the jobs route's secret) is not driven by a browser test: its claim and record doors
are (MSD-10, MSD-14) and the job's own suite (MSD-5) holds the rest. The two
`grant-without-caller` lines of the stream doors in `scripts/doors/check-doors-allowlist.txt` left
with the spec, and `scripts/e2e-select.ts` runs it with the screening area (SEL-8).

## A question's notice leads somewhere by its own words (lovable-lx2 part 1)

The panel doors answer `listing` null for `questions.to_answer` and `questions.published` (their fact is the ad's public id, and an answer's reader does not own the ad), so a link that waits for the ad's title was never drawn. `noticeLine` (`src/features/notices/notice-words.ts`) answers a `place` for the two: the Seller Centre's Messages page with `view=questions` and the words "See questions", and the ad by its public id (`/l/$slug`) with "View ad"; a fact that is no public id gives none. `notice-row.tsx` draws the ad's title as the link when the row has one, and the place's own words otherwise (`notice-row-place`). Every other event's row is as before.

The place is a field of its own beside `link`, which keeps its two shapes: the mail's address builder (`src/server/mail/open-link.ts`) reads `link` alone, so a mail of these two events still opens the panel's notifications page until that builder takes the place too.

Tests: `notice-words.test.ts` NW-14; `notice-row.test.tsx` NRW-1 to NRW-3. Rows S21.10, S22.8, and the changed S21.5 and S22.4.

## Where a member's notice leads (lovable-lx2 part 2b, INC-1746)

Every member event of `src/lib/notice-events.ts` has a place, or a written reason for having none: `src/features/notices/notice-places.test.ts` is the table (NPL-1 fails on an event missing from it, NPL-2 on a row that no longer says what `noticeLine` does).

- `cases.answered` leads to its request, `/account/requests?r=<case>` ("Open request", from its fact `case`).
- `messages.received_buying` leads to its conversation in Account's inbox, `/account/messages?c=<conversation>`; `messages.received_selling` to the Seller Centre's, `/my-listings/messages?c=<conversation>` ("Open conversation", from the fact `conversation`). A message's notice no longer carries the ad's link.
- `standing.paused` (a track closed for good included), `standing.limit` and `standing.strike` lead to `/account` ("Open account"), where the person's standing and the pause's own section are. A standing notice about an ad draws the ad's link and the place, both: the row draws `link` (the ad's title) and `place` side by side.
- A fact that is missing or of another shape leads to the place's list, never to an address built from it (NPL-3).

The mail's address builder (`src/server/mail/open-link.ts`) still reads `link` alone; these events' mails open the Notifications page until the server reads `place` (reported, not changed here).

## The mails' words (lovable-lx2 part 2b, decisions D and E)

The words of every mail are a strings layer of their own, `mail` (`src/i18n/locales/en-mail.ts`, `am-mail.ts`), last in `STRINGS_LAYERS`: `mail.<event>.subject` and `mail.<event>.body` for every notice event and for the Contact road's two letters (`case.confirm`, `case.reply`), and `mail.open`, `mail.footer.why`, `mail.footer.off`. The server reads them through `shippedCatalogues` (`src/server/mail/mail-words.ts`), and so does Sync keys. No route and no gate may declare the layer, so no page downloads it: `scripts/conformance/strings-layers.ts` (`astray`, CF-SL-1 and CF-SL-8) refuses a page or a gate that names it, a key of its file without the `mail.` prefix and a `mail.` key in any other file.

`src/i18n/mail-words.census.test.ts` (MWC-1 to MWC-5) holds that every event and both letters have a subject and a body and the frame its three words, that a subject holds at most 60 characters on one line and a body one or two sentences, that a word names a fact as a slot `{name}` only where the census lists it for its event (none in this part), that the shipped catalogues carry every word, and that no file outside the catalogue's own imports the layer or names a mail key outside `src/server/`.
