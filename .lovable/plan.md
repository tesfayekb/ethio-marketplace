# UF-4 — the last three screening switches name their doors (INC-1310, DEC-507)

Base: lovable/next = dev 6493ccfff (verified present). Branch lovable/next. One build commit, then the write-back.

## Findings read in the code as built
- `screening-page.tsx` 140-155: `useMayCall` already on the page; `mayReview` (admin_review_listing, 141), `mayAllowPhoto` (admin_allow_listing_photo, 143), `mayListingPhotos` (admin_listing_photos, 144).
- `photo-reviews.tsx:50-62`: one prop `mayReview` enables `usePhotoReviews` (rpc admin_photo_reviews) and gates the section (`if (!mayReview) return null`); Allow (`allow` → guard → `allowListingPhoto` → rpc admin_allow_listing_photo) has no switch of its own.
- `photo-changes.tsx:46-59`: same shape; read admin_photo_changes; "Mark reviewed" button (testid `admin-photo-change-review`, line ~135) → `reviewPhotoChange` → rpc admin_review_photo_change. The Photos toggle (`admin-photo-change-photos`) only sets state; the ad Link writes nothing.
- Guard (`switch-doors.ts`): a region is quiet when it reaches its own door or no write. `if (!s) return` makes the rest of the function the region; the rest reads `reviews`/`changes`, whose initialiser reaches the read door, so a read-door switch there is quiet. A `<Child prop={s}>` region is the child's uses of the prop.
- Manifest: admin_photo_reviews, admin_photo_changes, admin_allow_listing_photo, admin_review_photo_change and admin_review_listing all ask `listings:review`; admin_listing_photos asks `listings:view`. `mayCall` answers from the door's manifest permission.

## Each switch: where it lives, its door, what it reaches
Switches stay on the page (it already holds `useMayCall`; the sections stay plain props, so their existing tests keep mocking nothing new and the page test drives them through one mock).

| Switch (page) | Door | Reaches |
|---|---|---|
| `mayPhotoReviews` (new) | admin_photo_reviews | `<PhotoReviews mayRead>`: the read's `enabled` and the section's `if (!mayRead) return null` |
| `mayAllowPhoto` (existing, line 143) | admin_allow_listing_photo | `<PhotoReviews mayAllow>`: each row's Allow button, `mayAllow ? <Button … onClick={allow}> : null` |
| `mayPhotoChanges` (new) | admin_photo_changes | `<PhotoChanges mayRead>`: read `enabled` + section gate |
| `mayMarkChange` (new) | admin_review_photo_change | `<PhotoChanges mayMark>`: each row's Mark reviewed button |
| `mayListingPhotos` (existing) | admin_listing_photos | preview's photos block (ListingPhotos; its Allow keeps `mayAllow={mayAllowPhoto}`) |
| `mayReview` (existing) | admin_review_listing | preview's held-photos note only |

Props: `PhotoReviews({ mayRead, mayAllow, guard })`, `PhotoChanges({ mayRead, mayMark, guard })`; `mayReview` prop removed from both.

## Preview (line 897)
The union gate goes. Before the return, inside the page body:
- `previewPhotos = previewRow !== null && mayListingPhotos ? <div>…<ListingPhotos …/></div> : null`
- `previewHeld = mayReview && heldCount > 0 ? <p data-testid="admin-screening-preview-unscreened">…</p> : null`
- `staff={previewPhotos !== null || previewHeld !== null ? <>{previewPhotos}{previewHeld}</> : undefined}`
Each block is now its own region under its own switch; markup, test ids, words and the comments move unchanged. No `mayCall(` line and no footer control (930+) is touched.

## Who sees what — before and after
- Photo reviews section: before listings:review (via admin_review_listing); after listings:review (via admin_photo_reviews). No change.
- Allow on a photo review: before listings:review; after listings:review (admin_allow_listing_photo). No change.
- Photo changes section and Mark reviewed: before listings:review; after listings:review. No change.
- Preview photos block and held note: same switches as today. No change.
No control's audience changes today; it would change only when a door's manifest permission changes, and then it follows that door (DEC-507). The doors re-check every call (F3).

## Existing test lines that change (fixtures only, no assertion)
- `screening-page-states.test.tsx:37` (the ruled line)
  old: `mayCall: ({ door }: { door: string }) => state.may && door === "admin_review_listing",`
  new: `mayCall: ({ door }: { door: string }) => state.may && SCREENING_DOORS.has(door),`
  plus one new line above the mock: `const SCREENING_DOORS = new Set(["admin_review_listing", "admin_photo_reviews", "admin_allow_listing_photo", "admin_photo_changes", "admin_review_photo_change"]);` (hoisted via `vi.hoisted` if needed). Every other door stays false, so every UFA-24 assertion holds byte for byte.
- `photo-reviews.test.tsx:62` (named for the ruling: the prop it passes is renamed)
  old: `<PhotoReviews mayReview guard={guard} />`  new: `<PhotoReviews mayRead mayAllow guard={guard} />`
- `photo-changes.test.tsx:84` (same reason; its `mount({ mayReview })` options and call sites stay)
  old: `<PhotoChanges mayReview={options.mayReview} guard={guard} />`
  new: `<PhotoChanges mayRead={options.mayReview} mayMark={options.mayReview} guard={guard} />`
- `screening-read-failures.test.tsx:48` answers `state.may` for every door: no change needed.
If any assertion would have to change, I stop and name it.

## Files
- `src/features/admin-screening/screening-page.tsx` — two new `mayCall` lines (photo_changes, review_photo_change; photo_reviews a third), the two section mounts (819, 832), the preview staff block (897-927).
- `src/features/admin-screening/photo-reviews.tsx` — props; Allow under `mayAllow`.
- `src/features/admin-screening/photo-changes.tsx` — props; Mark reviewed under `mayMark`.
- New `src/features/admin-screening/photo-reviews-switches.test.tsx` — UFS-1 section absent (no `admin-photo-reviews`, read not enabled) when `mayRead` false; UFS-2 rows drawn, no Allow button by role/name, when `mayAllow` false and `mayRead` true.
- New `src/features/admin-screening/photo-changes-switches.test.tsx` — UFS-3 section absent and read not enabled when `mayRead` false; UFS-4 rows drawn, no Mark reviewed button, when `mayMark` false.
- Test ids UFS-1..4: to verify free across src/e2e/scripts before writing.
- Existing: the three fixture lines above.
- `scripts/conformance/switch-doors-allowlist.txt` — remove the three INC-1310 lines (and only those; their comment lines go with them if the file's census reads comments as stale — otherwise kept).

Red first: the new tests run against the old sections first (they do not type with the new props, so the red run is the old component with the tests' renders; I will show the failure output — props unknown → section drawn / Allow drawn), then green. Guard: `bunx vitest run scripts/conformance/switch-doors.test.ts` passes with the three lines gone.

## First download
The /admin/screening page only: a few bytes (two switch reads, two props, the preview split). No new import, no new read. New strings: none.

## After the commit
A6 list with last lines: `bunx vitest run scripts`, `bun run lint`, `bash scripts/check-hardcoded-strings.sh`, `bash scripts/check-deletions.sh`, prettier and vitest on touched files; if the scripts run fails for sandbox reasons, `switch-doors.test.ts` and `type-casts.test.ts` alone; a cut-off command named not passed. Then the write-back of every non-task path from 6493ccfff and `git diff --name-only 6493ccfff`.

## Question for the ruling
The two section tests' prop lines (`photo-reviews.test.tsx:62`, `photo-changes.test.tsx:84`) are outside line 37; I name them for your word. The alternative — switches inside the sections via `useMayCall` — would instead need a `useMayCall` mock added to both existing files.
