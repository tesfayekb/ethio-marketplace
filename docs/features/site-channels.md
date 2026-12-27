# Our own channels (cursor-stage3-x3, ACT-007)

The site posts live ads into channels that staff add, one market each. Every row ships empty and
the channel service is off until staff fill and check a channel.

## The store

- `site_channel_kinds`: the services a channel can stand on (`telegram` alone).
- `site_channels`: the public name, the market, a category and a place (either may be null), a
  language of the site, `off` or `on`, the last good check and the moment it posts from.
- `channel_posts`: one row for each channel and ad, never two, with what was posted, marked or
  removed, and the last failure's code.
- `channel_post_objections`: the people whose ads staff stopped from being posted.

The service role alone reads these tables; staff go through the doors.

## The staff doors

- `admin_site_channels()` (`services:view`): each channel with the last seven days' counts and its
  last failure.
- `admin_site_channel_set(...)` (`services:manage`, second sign-in, audited): `badName` for a name
  of a wrong form, `channelNotChecked` when switched on without a good check in the past day.
- `admin_site_channel_posts(...)` (`services:view`): the posts of one channel, keyset paged.
- `POST /api/admin/site-channels/check` (`services:manage`): asks the service whether the bot may
  post, edit and delete there, and stores the answer.
- `admin_channel_objection_set(p_person, p_on, p_reason)` (`privacy_requests:work`, audited): the
  person's posts are deleted and none is made.

## The posts

The job `channel-posts` (`src/server/jobs/channel-posts.ts`, every minute) reads the switch
`channel_posts` before every call, then posts at most `channel_posts_minute` per channel a minute
and `channel_posts_day` a day, newest first; a row older than a day is skipped. An ad closed and
reopened within a day is not posted again.

A post is the ad's first photo, its title, its price in the reader's form, its place's name and one
button to the ad's public address. `src/server/channels/post-content.ts` reads the public document
alone: never a phone number, a seller's name or a contact. A sold ad's post gains "Sold"; an ad no
longer shown there has its post deleted, and where the service no longer lets the bot delete it, its
text becomes "No longer available". An edited title or price updates the post once an hour at most.
A first post that times out is recorded failed (`timeout`) and is never sent again.

## Guards and tests

`scripts/conformance/site-channels.ts` (CF-SCH-1: the post reads only the public document's allowed
keys, the doors are called from their own files, no table is read directly). Browser: SCB-1, SCB-2
(`e2e/site-channels.spec.ts`).

## What the operator sets

The bot and its two secrets (`docs/features/notifications-core.md`); each channel made, with the bot
as its admin; its row filled and checked; then switched on.
