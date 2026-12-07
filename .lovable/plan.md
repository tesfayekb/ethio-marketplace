# Part C plan: the seller's screening result, the appeal, "Why an ad is refused", INC-1475, INC-1463

Branch `lovable/next`, head `23c49072a` (the sandbox is named `edit/ast-TD34LXC5`). Nothing has changed.

## Premises (what I read at 23c49072a)
- Door manifest lines: `appeal_listing` :184, `my_listing_result` :230, `screening_reasons` :253. The generated codes are in `src/lib/door-codes.generated.ts` :647, :724, :772. The browser grants are in `scripts/public-surface-allowlist.txt` :272–275.
- No screen calls any of the three doors yet. `rg my_listing_result|appeal_listing|screening_reasons src scripts` finds only the generated lists and the allowlists.
- DEC-396 allowance line: `scripts/doors/check-doors-allowlist.txt` :136 (`callee-unread appeal_listing`). It covers the judge's reading of the door's body, not "no screen calls it", so nothing comes off at the first call. `scripts/doors/` is closed to this part in any case (question 1).
- Where the state is read today:
  - My listings reads `my_listings` (`src/features/my-listings/my-listings.ts` :249).
  - The ad page reads `my_listing` (`my-listing.ts` :30).
  - Both draw the state through `stateLine` (`state-line.ts`): `inReview` at :86, `rejected` with `notApprovedBecause` at :87–92. Its callers are `my-listings-page.tsx` and `my-listing-page.tsx`.
  - Neither page reads `my_listing_result` yet.
- Edit page: `src/routes/my-listings_.$listingId_.edit.tsx` has no `validateSearch`. It opens `EditWizard` on Review. The precedent for a search parameter is `admin.listings_.$listingId_.edit.tsx` :71. The one move to a box is `focusField` (`field-refusals.ts` :112).
- Date in the reader's language: `formatDate` (`src/lib/format.ts` :101) through `formatLocale` (`src/lib/format-locale.ts` :9).
- Footer: `src/components/shell/app-footer.tsx`.
  - `ROUTED` at :9–11 is typed `"/terms" | "/privacy"`.
  - The legal section is at :26.
  - Its test is `app-footer-links.test.tsx`.
- Page head: `pageHead` (`src/lib/page-head`). `privacy.tsx` :18 and `terms.tsx` :18 build their heads from matches.
- Lists a public page joins (from `rg -l '"/privacy"'`):
  - `scripts/route-budgets.mjs` :146 (your text)
  - `src/server/sitemap.ts` (closed: `src/server`)
  - `e2e/helpers/crawl-pages.ts` (closed: helpers)
  - `e2e/helpers/failure-crawl.ts` (Cursor's)
  - `src/features/legal/legal-kinds.ts` and its test (legal kinds only; the new page does not join)
- Second audit builder: `e2e/house-style.spec.ts` :22 (`new AxeBuilder`) beside the one audit in `e2e/helpers/a11y.ts` :99.
- Test ids: `rg -n "SSD-" src e2e scripts` returns no hits, so SSD-1 and up are free.
- CANNOT-RUN: the first-download table. A build writes output, and plan mode runs no command that changes state. The measurement opens the first build turn, before any edit: `/my-listings`, `/my-listings/$listingId`, the edit page and `/`, each against its line in `route-budgets.mjs`.

## C1 The result
- One reader, `src/features/my-listings/listing-result.ts`.
  - It calls `rpc("my_listing_result")`, keeps only the answer's known shape, and throws `ReaderError` on a mismatch.
  - Its test is `listing-result.test.ts`.
- The seller's words map, `src/features/screening/seller-words.ts` (a new area).
  - It sits beside the staff map `admin-safety/policy-words.ts`, which stays for staff only.
  - It maps each code to `{ reason, fix }` keys and is read through `ownValue`.
  - A code with no words falls back to `screening.reason.general`.
  - Its census is `seller-words.census.test.ts`: the seed's rule and fixable codes, compared both ways (no missing key, no stale key), proven on a planted missing key and a planted stale one.
- `stateLine` stays as it is. A new `ResultPanel` (`result-panel.tsx`) draws under it:
  - **null:** nothing extra.
  - **hold:** the person-reviews line only, with no codes (DEC-454).
  - **refuse:** each reason with its fix line, who decided, and Fix it. Fix it shows for the boxes title, description, answers, price and place; category and `all` get no Fix it. It also links to `/why-refused`.
  - **reduce:** the live line, reduced reach, and the reasons.
- `notApprovedBecause` stays for a refusal by a person with a removal reason.
- My listings (a row):
  - It draws a compact line with no extra read per row.
  - It reads the result only for rows already in the rejected or review state, one read each when the row comes near the screen (`useNearViewport`). Alternative: only the ad page reads it (question 2).
- The ad page (a panel): one read, beside `my_listing`.
- Fix it travels as `?box=<box>`.
  - The edit route's `validateSearch` keeps only the six known boxes and drops anything else.
  - The wizard opens the step that holds the box: title and description on Details, answers on Specifications, price on Price, place on Location. It then calls `focusField`.
  - The box-to-step map comes from `stepOfField` in the posting field registry (codebase gotcha 1). I will confirm each step name when I build it.

## C2 The appeal (ad page only)
- `appeal-service.ts` calls `rpc("appeal_listing")`. Refusals go through `readRefusal`.
- `appeal-form.tsx`:
  - It opens with the Appeal control and uses the shared `Field`.
  - Sentence box: required, at most 500 characters, with a counter. I will look for an existing counter in the first build turn (B1) before making one.
  - It says what happens next and shows the last day through `formatDate`.
  - On ok, it reads the result again and shows "appeal open".
- Each refusal has its own words and one next step:
  - `alreadyAppealed`: show the appeal's state.
  - `appealWindowClosed`: edit and send again.
  - `severeNoAppeal`: a person reviews the ad.
  - `personDecided`: edit and send again.
  - `autoOff`: staff decide.
  - `notRefused`: Read again.
  - `badValue:sentence`: fix the text.
  - The dial's refusal: try later.
- When an appeal exists, the panel shows its state (open, upheld or overturned) and never offers a second appeal.
- Ask a person: not drawn. It will stand in the panel under the appeal's state once INC-1520 adds the key.

## C3 `/why-refused`
- `src/routes/why-refused.tsx`: SSR, public, head through `pageHead` in the reader's language.
- `src/features/screening/why-refused-page.tsx`:
  - It reads `screening_reasons` with no sign-in.
  - It draws rule codes first, then fixable ones, then what a seller can do.
  - A severe code is filtered out even if the reader answers one, with a test for that.
- Footer: a third legal link. `ROUTED` gets `/why-refused` with testid `footer-why-refused` (question 3).
- Lines I cannot add myself:
  - The sitemap entry in `src/server/sitemap.ts` is closed (question 4).
  - `crawl-pages.ts` and `failure-crawl.ts` rows are Cursor's (`cursor-stage2-b4`). Proposed row text: `{ path: "/why-refused", public: true }`, to be matched to the file's shape.
  - The ceiling line in `route-budgets.mjs` needs your text.

## C4 INC-1475 census
- `scripts/conformance/scratch-market-tables.test.ts`, with its allowlist `scratch-market-tables-allowlist.txt` (`table | reason | until`).
- It takes each table's last declaration from the migrations, picks every foreign key to `countries` or `markets` without ON DELETE CASCADE, and requires a step for each in `e2e/helpers/scratch-market-rows.ts`. It is proven on a planted table.
- The tables it finds missing at the base become allowlist lines that expire with `cursor-stage2-b4`. I will paste them in that turn's report: I cannot list them without running the census.

## C5 INC-1463
- `e2e/house-style.spec.ts`: replace its own builder (:20–22) with `auditPage`.
- New census `scripts/conformance/axe-builder.test.ts`: refuses `new AxeBuilder` under `e2e/` except in `e2e/helpers/a11y.ts`, proven on a planted spec.

## Tests
- Component tests at 360, 768 and 1280, every control pressed at 360:
  - `result-panel.test.tsx`: loading, failed read, null, hold, refuse (automatic or by a person), reduce, a code with no words.
  - `appeal-form.test.tsx`: each of the eight refusals, the counter, empty and over-limit text, each appeal state.
  - `why-refused-page.test.tsx`: loading, failure, grouping, severe code filtered, both languages.
  - Edit route: `?box=` kept for known boxes and dropped for unknown ones, and the focus lands.
- Browser tests in `e2e/screening-pipeline.spec.ts`:
  - SSD-1: the refused ad's reasons and Fix it, and Fix it opens the edit form at the box.
  - SSD-2: appeal sent, the panel says open.
  - SSD-3: a second appeal refused in words.
  - SSD-4: a held ad says a person reviews it.
  - SSD-5: the public page at three widths in both languages.
  - The rows come from `refusedAd`, `heldAd`, `scratchMarket` and `plantVerdict`. No helper is missing. If the spec size census fails, I will name the area spec in the run turn.

## New strings (English placeholders; base layer)
| Key | Where it shows | Placeholder |
|---|---|---|
| myListings.result.held | ad page panel and row | A person is reviewing this ad. Posting is paused until then. |
| myListings.result.reduced | ad page panel and row | Your ad is live with reduced reach because: |
| myListings.result.byAutomatic | ad page panel | Decided by our automatic check |
| myListings.result.byPerson | ad page panel | Decided by our team |
| myListings.result.fixIt | each reason | Fix it |
| myListings.result.whyLink | ad page panel | Why ads are refused |
| myListings.appeal.open | ad page panel | Appeal |
| myListings.appeal.label | appeal form | Why should we look again? |
| myListings.appeal.counter | appeal form | {count}/500 |
| myListings.appeal.next | appeal form | A second check reads your ad again with your sentence. |
| myListings.appeal.lastDay | appeal form | You can appeal until {date}. |
| myListings.appeal.send | appeal form | Send appeal |
| myListings.appeal.state.open | ad page panel | Your appeal is open. |
| myListings.appeal.state.upheld | ad page panel | Your appeal was reviewed; the decision stands. |
| myListings.appeal.state.overturned | ad page panel | Your appeal succeeded. |
| myListings.appeal.refused.* | appeal form | one each for alreadyAppealed, appealWindowClosed, severeNoAppeal, personDecided, autoOff, notRefused, badValueSentence, rateLimited |
| screening.reason.general | result and public page | This ad does not meet our posting rules. |
| screening.reason.<code> / screening.fix.<code> | result and public page | your text, per seed code |
| whyRefused.title, .intro, .rules, .fixable, .whatYouCanDo | public page | placeholders, your text |
| head.whyRefused.title / .description | page head | placeholders |
| footer.whyRefused | footer | Why ads are refused |

No shipped string changes.

## K2: other places that tell a seller why an ad is not live
- `src/features/my-listings/state-line.ts` :86–92: `inReview` and `notApprovedBecause`.
- `src/features/posting/field-refusals.ts`: posting refusals at Next.
- I will run a full `rg` in build turn 1 for anything else.

## Turns
1. C1: the reader, the words map and its census, the panel, the row, `?box`. I measure the first download before any edit.
2. C2: the appeal.
3. C3: the public page and the footer link.
4. C4 and C5: the censuses and `house-style.spec.ts`.
5. Browser runs for SSD-1 to SSD-5 and the house-style spec, each by `--grep`.

Every turn writes back every path outside the part's files from the base before its checks, and again at its end.

## Questions
1. The DEC-396 line :136 is not a "no screen calls it" line, so nothing comes off. Do you agree?
2. Should My listings rows read the result for each row, or only the ad page?
3. Which footer link label, and in which section?
4. Should the sitemap line for `/why-refused` (`src/server/sitemap.ts`, closed) be Cursor's?
5. Is `/why-refused` the final address?
6. Place of the seller's words map: `src/features/screening/`, or beside `admin-safety/`?
