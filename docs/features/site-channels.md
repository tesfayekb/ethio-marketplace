# Our own channels (cursor-stage3-x3, ACT-007)

The site posts live ads into channels that staff add, one market each. Every row ships empty and
the channel service is off until staff fill and check a channel.

## The store

- `site_channel_kinds`: the services a channel can stand on (`telegram` alone).
- `site_channels`: the public name, the market, a category and a place (either may be null), a
  language of the site, `off` or `on`, the last good check and the moment it posts from.
- `channel_posts`: one row for each channel and ad, never two, with what was posted, marked or
  removed, and the last failure's code.
- `channel_objections`: the people whose ads staff stopped from being posted.

The service role alone reads these tables; staff go through the doors.

## The staff doors

- `admin_site_channels()` (`services:view`): each channel with the last seven days' counts and its
  last failure.
- `admin_site_channel_set(...)` (`services:manage`, second sign-in, audited): `badName` for a name
  of a wrong form, `channelNotChecked` when switched on without a good check in the past day.
- `admin_site_channel_posts(...)` (`services:view`): the posts of one channel, keyset paged.
- `POST /api/admin/site-channels/check` (`services:manage`): asks the service whether the bot may
  post, edit and delete there, and stores the answer.
- `GET` / `POST /api/admin/site-channels/telegram-webhook` (`services:manage`, cursor-stage3-set1):
  is the bot connected to the site, and connect it (`notifications-core.md`, "Connecting the bot").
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

## The staff page (lovable-lx6 item 6)

`/admin/channels` (section `siteChannels`, the menu group AI and safety, after AI features, and a
page of that area's link row) is `src/features/admin-channels/channels-page.tsx`.

- The list is one read of `admin_site_channels`: the name without @, the market, the category or
  "All", the place or "The whole market", the language, on or off, the last good check, the last
  seven days' four counts and the last failure in words. A code with no word is shown as it came.
- Add and Change open one editor (`channel-editor.tsx`). A new channel is saved off. A change sends
  every stored field back, those the lists no longer hold too, and whether the channel is on.
- Check posts the id to `/api/admin/site-channels/check`. Switch on is offered only inside 24 hours
  of a good check of the same name; the door decides (`channelNotChecked`). Switch off needs none.
- Posts opens one channel's posts in the address (`?channel=`), a keyset list
  (`channel-posts.tsx`): the ad as a link, or a dash once it is gone, its state, its failure, when.
- One person's ads: on the person's page in Users one button, "Posting in channels", opens one
  dialog with both choices, neither chosen, and the reason (`channel-objection.tsx`,
  `admin_channel_objection_set`). No read tells the page which stands, so it claims no state; the
  door's `nothingChanged` says "This is already so. Nothing was changed."
- The refusals are worded once in `channel-refusals.ts`; every write runs through the second
  sign-in.

## Guards and tests

`scripts/conformance/site-channels.ts` (CF-SCH-1: the post reads only the public document's allowed
keys, the doors are called from their own files, no table is read directly). Browser: SCB-1, SCB-2
(`e2e/site-channels.spec.ts`).

## What the operator sets

The bot and its two secrets (`docs/features/notifications-core.md`); each channel made, with the bot
as its admin; its row filled and checked; then switched on.
