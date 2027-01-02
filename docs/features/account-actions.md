# Account actions: suspend, ban, lift (Stage 2; cursor-s2f1)

Staff stop an account and give it back with one action; the account's ads follow it; a banned
person's details are refused when they come back. This file is the database and server half; the
screens are lane LS2F1's.

## The record

`account_actions` holds every stop: the person, `suspend` or `ban`, the reason, a suspension's end
(1 to 90 days), who made it, from which case, and who ended it, when and why. At most one row is open
for a person. No visitor and no member reads it; an erasure of the person keeps the row without the
name. `profiles.account_status` keeps its two values: an open row means `deactivated`.

The under-18 close keeps its own record (`minor_pauses`) and writes no row here. An account is
stopped by either.

## One door and one core

- `account_action_apply` is the one writer of a suspension, a ban and a lift: the record, the
  account's status, the Auth service's ban and sessions, the ads, the audit row and the notice.
- `admin_account_action(p_person, p_action, p_days, p_reason, p_case)`: staff with
  `profiles:update`, a second step, the dial `staff_moderation`. It answers the action and how many
  ads moved.
- `admin_account_action_preview(p_person)`: the open action, the last 20 before it, the ads a
  suspension would hide and how many a ban would remove, and whether the under-18 rule closed it.
- `admin_set_account_status` (today's screen: `deactivated` is a 90-day suspension, `active` a
  lift) and `admin_standing_decide` go through the same core and ask the same permission
  (`account_action_permit`).

Nobody acts on themselves or on a super admin. A suspended account can be banned; a banned one can
only be lifted.

## The ads follow the account

They move through `transition_listing_core` alone, one ad named at a time in `account.move`, which
the core alone sets and the state machine alone reads.

- A suspension pauses the live ads (`active`, `reduced`), keeps their clock and the place they held,
  and marks them `listings.stopped_by`.
- A ban removes every ad but drafts, refused and held ones, which stay as evidence.
- While the account is stopped no move makes an ad of it live, and no judge reads one.
- At a suspension's end the marked ads go to review where the market decides by itself, else back
  to the place they held. An ad with no free place left stays paused for its seller to open.
- A lifted ban brings no ad back by itself.

## A lift beside the under-18 close

The close stands while an open, closed `minor_pauses` row has its person in the erasure queue. While
it stands, a lift that ends an open action ends that action alone (the record, its appeal's case, a
ban's marks, the Auth service's ban): the account stays `deactivated`, its ads stay paused with
their mark, no `account.restored` notice goes, and one `account.lift` audit row is written. A lift
by staff with no open action gives the account back and brings the ads still paused with the mark of
an ended action.

## The end by time

The job `suspension-end` (every 15 minutes, on the job mechanism with its heartbeat) runs
`account_action_expire_core`, which lifts each suspension whose end has passed through the same
core, each in its own block.

## What the person is told, and their two doors

The notices `account.suspended` (the reason's action and the end) and `account.restored` cannot be
switched off. A suspended person signs in and reads:

- `my_account_state()`: `{ state: "active" }`, `{ state: "closed" }` for an under-18 close (its own
  appeal road stays), or `{ state: "stopped", kind, reason, from, until, number, appealed,
appealOpen }`.
- `my_account_appeal(p_sentence)`: for an open suspension, once for an action; the sentence is
  cleaned and bounded, a link off the site is refused, and it opens one `account` case on the
  `standing` desk. The case closes with its action, whoever ends it.

These two are the only doors that answer a stopped account (`door_context`'s class `stopped`, whose
dial is counted by `rate_gate_core`). Every other door refuses it `accountDeactivated`.

## A banned person's sign-in

A ban sets the Auth service's ban (a far date) and ends the person's sessions in the same
transaction; a lift clears it. A call with an access token issued before the ban is refused
`accountDeactivated`.

## The ban list

`account_bans` holds one keyed mark (HMAC-SHA-256 under the closed `account_ban_secret`) for each
detail of a banned person: e-mail addresses, phone, Google identity, linked Telegram chat, and every
contact of the profile and of the ads. No plain value is stored and no grant reads a mark.
`mailbox_providers` rows name the providers whose dots or `+` tag spell the same box; a phone is
compared in its international form.

A ban writes the marks; a lift deletes them; an erasure of the person keeps a standing ban's marks.
`ban_mark_hit(kind, value)` is the one reader, and counts each hit by day and kind
(`account_ban_hits`, no person and no value), which staff with `profiles:view` read through
`admin_ban_hits(p_days)`.

## Where the list is read

- The sign-up hook (`hook_before_user_created`) answers `signupRefused` and creates nothing.
- An identity added to an account, and an e-mail address or phone changed on one, are refused by
  triggers on the Auth tables.
- `telegram_link_take` links no banned chat.
- `publish_listing` and `edit_my_listing` answer `{ field: "contact", reason:
"contactNotAccepted" }`, write nothing of the ad, and open one `ban_return` case for the person.
  Staff `ban` or `allow` it; `allow` removes the matched mark. The machine stops no account.

## Levels and a new seller's day

`seller_level` answers `restricted` (a live strike on the posting track, or an action that stands or
ended within 180 days), `new`, `trusted` or `established`, from data alone; no answer to a member
names it. A restricted seller's ad is always read by the second judge. A `new` seller publishes at
most `posts_per_day.new` ads (dial, by market) in 24 hours, counted by an ad's first publish; the
next is refused `{ field: "slots", reason: "dailyCap" }` with the time one frees.

## Guards and tests

`scripts/conformance/account-stops.ts` (CF-STOP-1 to 6): the account status's one writer, the two
doors that answer a stopped account, the ban list's writers and reader, the report's one closer,
`account.move`, and that app code names no stop store or function and writes no report. Browser
tests: `e2e/account-stops.spec.ts` (S2F1-A), `e2e/account-bans.spec.ts` (S2F1-B). Each migration
carries its own proofs on scratch rows.
