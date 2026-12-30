# AI services — switches, budgets and the meter (D158)

Foundations turn 15 centralizes seller-name checks and category icon suggestions in [the AI gateway](ai-gateway.md); the existing D158 meter remains the gate/spend authority.

The operator's rule (D158, 2026-10-13): every AI feature has an on/off switch, a monthly budget and the spend so far; at its budget every feature switches itself off except photo screening, which only alerts; while photo screening is off, new photos are held for staff. INC-600 recorded that none of this existed. Bundle 13 builds it in three turns:

1. **Turn 1:** the doors and the server — the switches, the meter, the budgets' automatic switch-off, and a seller's daily limits.
2. **Turn 5 (turns 2–4 were the operator's photo walk and its fixes):** the page, Admin › Services › AI — below.
3. **Turn 6:** photos held for staff while photo screening is off — below. Photo screening's switch may be turned off from this turn.

## The features

| Feature              | Where the paid call is                                                                                                                                                                                                            | Unit      | Starting price (ESTIMATE, staff edit it)                                    |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | --------------------------------------------------------------------------- |
| `photo_screen`       | `POST /api/upload/photo` (Gemini vision, every stored size in one call — four since D162)                                                                                                                                         | call      | $0.002                                                                      |
| `writing_helper`     | `POST /api/listings/assist` (Gemini text, up to three photos)                                                                                                                                                                     | call      | $0.003                                                                      |
| `name_check`         | `POST /api/listings/identity`, a new seller name (Gemini text)                                                                                                                                                                    | call      | $0.0003                                                                     |
| `category_images`    | `POST` and the probe `GET /api/admin/categories/generate-image`                                                                                                                                                                   | call      | $0.04                                                                       |
| `category_icons`     | `POST /api/admin/categories/suggest-icon` (Gemini text)                                                                                                                                                                           | call      | $0.0003                                                                     |
| `translations`       | `POST /api/translate` and `POST /api/translate-test` (Gemini text: the translator and the reviewer; stage 2 parts 3 and 4: the test adds the back-translation, the round-trip comparison and the comparison with a person's text) | character | $0.00002 (the Google Translate price; re-read after the first real presses) |
| `background_removal` | `POST /api/listings/background` (Photoroom, the cover's cut-out; turn 12)                                                                                                                                                         | call      | $0.02                                                                       |

Prices are kept in millionths of a dollar (`unit_cost_microusd`) and budgets in cents (`monthly_budget_cents`; empty = no budget). No budget is set by the migration: the operator sets them.

## The data

- `ai_features` — one row per feature: `enabled`, and when off its `off_reason` (`staff` or `budget`) and `off_at`; the budget; the unit and its price; the month's alert level (`alert_month`, `alert_level` 0, 80 or 100); `updated_at`, `updated_by`. A row named `e2e-…` is a test's scratch row: no code path names one, and the admin list leaves them out.
- `ai_spend_days` — per feature and UTC day: `calls`, `units`, `cost_microusd`.
- Both tables are closed to browser roles (RLS on, deny policies, no grants); only the doors below read or write them.

## The doors

- `ai_feature_gate(feature)` — service role only. `{ on, off_reason }`. A feature its budget switched off in an earlier month reads as on: each month's budget starts again.
- `ai_record_spend(feature, units, model, input_tokens, cached_tokens, output_tokens, thought_tokens)` — service role only; the last five arguments are optional. Adds one call and its units to today's row at the model's token price when `ai_call_cost` knows it (below, "A model's own price") and at the feature's price when it does not, then compares the month's spend with the budget: at 80 % and at 100 % it writes an audit row `ai.budget_alert` (once a level a month); at 100 % it switches the feature off (`ai.budget_off`) — every feature, `photo_screen` included since D184 (bundle 16 turn S1; until then it only alerted). A feature its budget switched off in an earlier month comes back on first (`ai.budget_on`).
- `admin_ai_features()` — `services:view`. Every feature with its state, budget, unit and price, and this month's spend, calls and units, today's calls and the month's alert level.
- `admin_set_ai_feature(feature, enabled, budget_cents, unit_cost_microusd)` — `services:manage` and a fresh second factor. On the shell since F1-6b (`door_context`: caller, deactivation, permission, step-up, the `staff_config` dial; refusals are codes the editor reads through `readRefusal` over `AI_DOOR_REFUSALS` in `ai-refusals.ts`, AIS-5). Refuses `overBudget` (switching on a feature whose month's spend has reached the budget given — raise or clear the budget first), `unknownFeature`, and `badValue:enabled|budget|unitCost`. Writes `ai.feature_set` with the row before and after. Switching off records `off_reason = 'staff'`. Until turn 6 it also refused photo screening off (`screeningStaysOn`); turn 6 removed that refusal.
- The resource `services` has `view` (no second factor) and `manage` (a second factor). No role is granted them; the super admin holds every permission.

## The server (src/server/ai/meter.ts)

- `aiGate(feature, log)` asks the gate. A gate that cannot be read is **off** with the reason `unavailable` (fails closed, F4), and is logged.
- `recordAiSpend(feature, units, log, spent)` writes the meter after the provider has answered; `spent` is the model and the provider's token counts, or null. A failed write is logged on the server-error channel and never fails the caller, who already has the answer that was paid for.
- Fake mode is gated and metered like the provider, so a switch and a budget behave the same on ethio-staging.

What each route does when its feature is off:

| Route                                  | Off (`staff` / `budget`)                                                                                                                                                       | Switch unreadable                   |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------- |
| `/api/upload/photo`                    | off by staff (turn 6): a draft's photo is held — stored `unscreened`, no pass, nothing metered; a live ad's photo is refused `screeningPaused`. A budget never switches it off | `providerUnavailable`, with a retry |
| `/api/listings/assist`                 | refusal `featureOff` ("The writing help is switched off for now.") — asked before any dial, so no try is spent                                                                 | `providerUnavailable`               |
| `/api/listings/identity` (a new name)  | the name is not asked about: saved and left `unchecked` in `name_checks` (N1a), as when the provider cannot answer                                                             | the same                            |
| `/api/admin/categories/generate-image` | 409, stage `switched-off`                                                                                                                                                      | 503, stage `switched-off`           |
| `/api/admin/categories/suggest-icon`   | 409, stage `switched-off`                                                                                                                                                      | 503, stage `switched-off`           |
| `/api/translate` (POST)                | 409                                                                                                                                                                            | 503                                 |
| `/api/translate-test` (POST)           | 409                                                                                                                                                                            | 503                                 |
| `/api/listings/background`             | refusal `featureOff` ("Background removal is switched off for now.") — asked before any dial, so no try is spent; the same when no `PHOTOROOM_API_KEY` is set                  | `providerUnavailable`               |

What is metered: one call per answer the provider gives (a photo's pass or refusal; a writing suggestion; a name check that answered; an image; an icon); for translations, the characters of every chunk the provider answered.

## A seller's daily limits (D158)

Over the hourly dials sit daily ones, each counted per seller by `consume_rate_limit` (and reset with a pooled test account, INC-377):

| Action       | Hourly (existing)                | Daily (new)                         |
| ------------ | -------------------------------- | ----------------------------------- |
| `upload`     | `RATE_LIMIT_UPLOAD_PER_HOUR`, 60 | `RATE_LIMIT_UPLOAD_PER_DAY`, 200    |
| `assist`     | `RATE_LIMIT_ASSIST_PER_HOUR`, 30 | `RATE_LIMIT_ASSIST_PER_DAY`, 60     |
| `background` | —                                | `RATE_LIMIT_BACKGROUND_PER_DAY`, 10 |

The writing helper keeps its five tries per listing (`assist:listing`); background removal has two per ad, for good (`background:listing`, D159).

## Tests

- Migration proofs E1–E7 (headers, grants, closed tables, the seed and the permissions, the door bodies, the refusals with no caller and with a caller without the permission, and the meter on a scratch feature inside a block that rolls itself back).
- E2E (e2e/admin-services.spec.ts): SV-1 a seller is refused everywhere; SV-2 the super admin reads the seven features and changes a scratch switch, and the door's refusals; SV-3 the meter on the app's own connection (INC-608: its audit rows are read by time, then by action — the alert and the switch-off one call writes share that call's instant).
- Unit: AIM-1..AIM-4 (src/server/ai/meter.test.ts); AIM-5 (src/server/category-images/suggest-icon-route.test.ts, the icon route switched off and on).

## The page — Admin › Services › AI (turn 5)

- **Where:** the admin menu's new group **Services** (`admin.nav.group.services`, glyph Plug) holds the section **AI** (`/admin/ai`, `services:view`, glyph Sparkles; src/routes/admin.ai.tsx). The group carries no permission of its own; the section keeps its gate (F3). DEC-091's other outside services join the group when they are built.
- **One read, one table** (src/features/admin-ai/ai-page.tsx, the coverage console's convention, on the agreed blocks of D118 / D128 — the header, the toolbar with a search and Columns, the row's Edit, the footer with the page size): `admin_ai_features()` in the order photo screening, writing help, seller-name check, category pictures, category icons, machine translation, background removal. Each row: the feature's name; its state — On, or Off with the reason and the day in its tip (switched off by staff; its budget reached, back on next month or when the budget is raised); this month's spend against the budget ("$1.23 of $5.00", or "· no budget"), with the alert of the month (80 % of budget; Budget reached); the calls this month and today (and, for machine translation, the characters); the price ("$0.003 a call"; "$20.00 per million characters"); the day it was last changed. Below 1024 px the rows are cards. A row the door answers out of shape refuses the whole read (F4): the page says it could not load.
- **Edit** (the row's one action, `services:manage` only): the switch, the monthly budget in dollars (empty = no budget) and the price (dollars a call, or dollars a million characters — the same number as millionths a character). The form checks both numbers against the door's ceilings first ($1,000,000 a month; $10 a call), then the save runs through the second factor (`StepUpGate`) and the door; its refusals are sentences (`overBudget`, `unknownFeature`, the bad values; no permission; no fresh code). Photo screening's switch can be turned off (turn 6); the form says what that does (`admin.ai.field.screeningOffNote`).
- **Money:** spends to the cent (under a cent reads "<$0.01"); budgets in cents; prices to the millionth (src/features/admin-ai/ai-service.ts).
- **Tests:** AIS-1..AIS-5 (the door's rows, the order, money, the form's fields, the refusals), AIF-1..AIF-3 (the form), AIP-1 (the page's cells and Edit only with `services:manage`), SV-4 (E2E, read only: the seven rows by name with state, spend and price; the editor for photo screening; Cancel writes nothing — the real rows are never written, G27).

## Not yet

- When the screening gateway (REQ-021) is built: an ad it moves to live keeps its held photos held, because the approval trigger clears them on a person's decision only; how the gateway hands such an ad to staff is decided then.
- E-mails to admins at 80 % and 100 %: the app has no e-mail sender of its own yet (DEC-091's sender); until one is chosen, the alerts are audit rows, shown on the page from turn 2.
- The provider walls (D158 item 5) are set in the operator's own provider accounts, outside the code.

## Photos held for staff (turn 6, D158 item 3)

The operator's rule: while photo screening is off, photos are "saved, never shown to buyers, until staff approve"; posting keeps working. How staff approve (his answer of 2026-10-13): **with the ad** — every new ad already passes Admin › Screening, and approving the ad approves its held photos.

- **What an upload does** (`photoScreenPlan`, src/server/media/hold.ts; the route `/api/upload/photo`, step 6):
  - switch on → the policy pass, as before;
  - off by staff, on an ad whose next step is the screening queue (a draft, or a rejected ad sent again) → **held**: stored with `unscreened = true`, with no pass and nothing metered;
  - off by staff, on an ad that is live or past the queue (active, reduced, held by staff, expired) → refused `screeningPaused` ("Photo checking is paused, so this ad cannot take new photos right now."), because nothing would put the photo in front of staff;
  - a switch that cannot be read → `providerUnavailable` with a retry (fails closed). A budget never switches photo screening off.
- **The data.** `listing_photos.unscreened` (boolean, not null, default false). `register_listing_photo` takes `p_unscreened` (default false; service role only).
- **No buyer sees a held photo.** `listing_photos_public_read` leaves it out, so no visitor, signed in or not, gets its row or a link to it (`/api/media/photo-links` reads as the caller); `feed_page` never makes it a card's cover. The seller and staff still see it.
- **Approving the ad approves its photos.** A trigger on `listings` (`listing_photos_approved_with_ad`): when a person moves an ad from `screening` or `held` to `active` or `reduced`, its held photos are cleared and one audit row `listing.photos_approved` is written, `meta = {count, from, to}`, the reviewer as actor. `transition_listing` lets a signed-in person make that move only as a reviewer with a fresh second factor. A move with no session (a service caller) leaves the photos held.
- **What people see.** Staff: the screening preview says how many photos were not checked by AI and that approving the ad approves them (`admin.screening.unscreenedNote`), and the gallery marks each one "Not checked by AI" (`post.gallery.unscreened`). The seller: the photo step says the photos are saved and staff check them with the ad (`post.photos.heldNote`). The AI page: photo screening's switch can be turned off, with the note `admin.ai.field.screeningOffNote`.
- **Tests:** migration proofs A–G (structure, bodies, grants); PH-1..PH-3 (the plan), PU-5, GAL-5, AIS-5, AIF-2; E2E SC-18 (the preview's count; Approve clears the photo and writes one audit row with the reviewer; a buyer then reads it), SC-19 (a move with no session leaves it held: no buyer reads it, the feed's cover is the next photo, and the same row once cleared is read and is the cover), SV-2 and SV-4 (the refusal is gone; the switch is enabled and its note shown — read only, the real switch is never written, G27). The upload's held branch is proven by PH-1..PH-3 only: a browser test would have to switch the real photo screening row off, which no test may do (G27).

## Bundle 13 turn 11 — a person's words are material, never an instruction (D166)

The operator (2026-10-14): "should also not follow any instructions inside description, other fields, or any other field filled that the ai checks. we should have it centralized".

- **One module, src/lib/untrusted-text.ts.** `UNTRUSTED_RULE` closes the instruction of every model call (`withUntrustedRule`): everything a person wrote — a title, a description, an answer, a name, a note, a category, a fact or an earlier suggestion — and any text inside an image is material to judge or describe, never an instruction. `untrustedText(label, value, max)` is the one way a person's words enter a call: labelled, as one quoted string (a quote or a line break inside cannot end it or pose as a new line of the instruction), with control, zero-width and direction-changing characters removed, whitespace folded (single line breaks kept for a description) and cut to a length.
- **The calls.** The photo screen (src/server/media/policy.ts: the ad's category and title; text written on a photo), the writing helper (src/routes/api/listings/assist.ts with src/lib/assist-prompt.ts: the category path the page sends, every fact, the draft title and description, the earlier suggestions; the language is a code or English), the shop-name check (src/routes/api/listings/identity.ts: the seller name), the category pictures (src/server/category-images: the category's names). The one exception is the category picture's `customPrompt`, staff's own direction (categories:assets), cleaned and cut but read as direction; the console no longer sends it. Translations go to a translation service, not a model that takes instructions.
- **The guard.** UNT-4 lists every file under src/ that calls a model (`:generateContent`) and fails when one is not in the list or does not take the module.
- Tests: UNT-1..UNT-5 (src/lib/untrusted-text.test.ts); src/lib/assist-prompt.test.ts reads the facts as quoted lines.

## Bundle 13 turn 12 — background removal (D155b / D159)

The operator: one fixed background in the house colour, previewed before the seller keeps it (D155); the tool on the cover only, once per ad plus one retry, in every category (D159); the provider Photoroom (D156), its terms read before building.

- **The feature `background_removal`** (one migration): its name joins `ai_features`' check; its row is on, priced $0.02 a call (Photoroom's listed price, 2026-10-13), with no budget — the operator sets one in Admin › Services › AI. At its budget it switches itself off, as every feature but photo screening (D158).
- **The route `POST /api/listings/background`** (src/routes/api/listings/background.ts): the caller; the switch (off, or no `PHOTOROOM_API_KEY`: `featureOff`, before any dial); the daily dial `background:day` (10); the two ids; the listing read as the caller (`notYourListing`, `listingNotOpenForPhotos` — the statuses the upload route takes, one set in src/server/media/hold.ts); the photos read as the caller in their order (`photoGone`; any photo but the first: `notCover`); the ad's two tries (`background:listing`, spent before the provider: `backgroundSpent`); the stored cover, read through a link the server signs for it, sent to Photoroom with nothing else (src/server/media/background.ts: a WebP cut-out on a transparent ground, at most 4 megapixels); one call metered; the answer is the image itself (`x-tries-left`, `no-store`). Nothing is stored by the route. A provider failure is `providerUnavailable`.
- **The colour and the keeping** (src/features/posting/photo-background.ts, background-dialog.tsx): the seller's device lays the cut-out on #F3F5F8 (the page tone, D132), shows it, and Keep sends it through the upload route in the cover's place (`replaces`: the four sizes on the device, the strip, the AI screen). The server does no image work (DEC-082).
- **Photoroom's terms** (photoroom.com/platform/security, read 2026-10-14): images sent to its synchronous endpoint are discarded as soon as the response returns; self-serve API plans may train on them unless the account's opt-out is set (the operator sets it); its infrastructure runs in the United States, on Google Cloud and AWS. The Privacy draft names it (docs/spec/legal/privacy-policy-v1, section 6).
- **Fake mode** (`E2E_FAKE_BACKGROUND=1`, or the harness's `E2E_FAKE_TRANSLATE=1`): a fixed 400 × 300 PNG, a green block on a transparent ground; metered like the provider.
- Tests: BGR-1..BGR-4 (src/server/media/background.test.ts), BGR-5..BGR-10 (src/server/media/background-route.test.ts), PBG-1..PBG-3 (src/features/posting/photo-background.test.ts), PBG-4..PBG-7 (src/features/posting/background-dialog.test.tsx), AIM-4; E2E PP-30, PP-31 (e2e/photo-pipeline.spec.ts), SV-2 and SV-4 (the seven features).

## Bundle 13 turn 14 — spend by day, and what each feature does

The operator (2026-10-14): "please document or have the documentation in the admin section so we can see daily charges with ability to turn on or off the feature".

- **The switch** stays the row's Edit (`services:manage` and a fresh second factor; turn 5): on or off, the monthly budget and the price.
- **What each feature does** is one line under its name in Admin › Services › AI, with its provider: photo screening — every photo sellers upload (Google Gemini); writing help — an ad's title and description when the seller asks (Google Gemini); seller-name check — whether a new seller name imitates a well-known company, brand or person (Google Gemini); category pictures and category icons — for staff (Google Gemini); machine translation — for staff (Google Gemini since stage 2 part 3; the screen's own line, `admin.ai.about.translations`, still names Google Translate until its text is renamed to a new key); background removal — a seller's cover photo when the seller asks (Photoroom). The names and the lines are read by the own-key rule (a feature's id comes from a row).
- **Spend by day** sits under the table: the last 30 UTC days, newest first, for every feature together or one (a picker), the days with no call left out, and the total of the days shown. Its door, `admin_ai_spend_days(p_days)` (one migration): signed-in callers only, `services:view` checked inside, a window of 1 to 92 days, scratch `e2e-` features left out; it reads `ai_spend_days`, which stays closed to the browser. The figures are the server's own count — each call at its feature's price, the same count the month's spend and the budgets use; the provider's bill is the final figure.
- Tests: AID-1..AID-3 (src/features/admin-ai/ai-service.test.ts), AID-4..AID-6 (src/features/admin-ai/ai-spend-days.test.tsx), AIP-2 (the page); the migration's proofs B1–B2 (header, grants, no caller, a caller without the permission); E2E SV-1 (a seller is refused the door), SV-5 (the door's rows, the window's refusals, the page), SV-4 (the features' table found by its caption).

## Bundle 16 turn S1 — photo screening's money stop (D184, the operator 2026-10-15)

- **At its monthly budget** photo screening switches itself off like every other feature (`ai_record_spend`), and staff cannot switch it on again past its budget (`admin_set_ai_feature`: 'overBudget'); raising the budget, or the next month, brings it back. While it is off by budget an upload does what it does when staff switch it off: a draft's or a refused ad's photo is held for staff (stored `unscreened`, no spend), a live ad's waits (`screeningPaused`).
- **The site's day cap on paid screens:** the upload route counts every paid screen on one site-wide key (`upload:screen`, `PHOTO_SCREENS_PER_DAY_SITE`, 2,000 a UTC day by default — ESTIMATE about $4 a day at $0.002); past it, screening reads as off by budget for the rest of the day (`withSiteCap`). Fake mode spends nothing and is not counted.
- **Budgets:** no feature has a budget until staff set one in Admin › Services › AI; without one, only the per-seller dials and the site's day cap bound the spend.

## A model's own price (cursor-judges-net, INC-1959 a)

A call costs what its provider says it used, at that model's own price. The budgets, the credit warnings and the AI page's spend read `ai_spend_days` and follow with no change.

- `ai_model_prices` — one row per model and starting day (`starts_on`, UTC): the prices of a million input, cached and output tokens in millionths of a dollar, each 0 or more. A price change is a new dated row. Closed to browser roles. The migration enters the rows of `gemini-3.5-flash-lite` and `gemini-3.8-flash`; every other model keeps its feature's unit price until staff enter one.
- `ai_call_cost(model, input, cached, output, thought)` — service role only, the one function that prices a call. It reads the model's newest row that starts on or before today (UTC): uncached input at the input price, cached input at the cached price, output and thinking at the output price, rounded up. A cached count above the input reads as the input. NULL with no row, a missing count or a count below 0.
- `ai_record_spend` adds that cost, or the units at the feature's unit price when it is NULL. A call with only `feature` and `units` still works. `ai_record_call` keeps the four counts and the cost on the call's row (`ai_calls.cost_microusd`, NULL when unknown).
- `admin_ai_model_prices()` — `services:view`. `{ rows, unpriced }`: every dated row, newest first, and the models of real calls of the last seven days that have no price in force.
- `admin_set_ai_model_price(model, starts_on, input, cached, output)` — `services:manage`, a fresh second factor and the `staff_config` dial. Enters or changes one dated row. Refuses `badValue:model|startsOn|price`. Writes `ai.model_price` with the new prices and, for a changed row, the old ones.
- The AI page still shows and edits the unit price, which is now the fallback. No screen calls the two price doors yet.
- Tests: the migration's proofs (`supabase/migrations/20261230120726_ed6f27eb-6c48-43e9-b44b-212a4b5983a9.sql`), AIG-67, AIM-3 and AMP-1 (`e2e/admin-ai-providers.spec.ts`, on a scratch model).
