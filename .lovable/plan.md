# L3 — typed failures, session reads, refusals from the error, static file read, two censuses

CI: dev 4c288b0a1 run 46233343641 SUCCESS. Branch lovable/next, head 4c288b0a1 (sandbox name edit/<id>). Plan only; nothing changed.

## Part 1 — typed failures in the screens' services (INC-1256)
Each `if (error) throw error;` becomes `if (error) throw readFailed(error);` with `import { readFailed } from "@/lib/reader-failure"` (bundle 7 form). 40 lines removed from `scripts/conformance/refusal-readers-allowlist.txt` (lines 11–26, 28–49, 52; DEC-396). Left: line 50 (permissions/service.ts), line 8 (signed-in-route.ts, its own INC-1256 line, not in the task's 40), INC-1266 lines.

| File (src/features unless noted) | Functions |
|---|---|
| admin-listings/use-admin-listing.ts | editAdminListing, undoAdminListingEdit, setAdminListingTier |
| admin-listings/use-admin-listings.ts | the one read |
| admin-screening/use-name-checks.ts | clearNameCheck, resumeJob |
| admin-screening/use-photo-changes.ts | the one read |
| admin-screening/use-photo-reviews.ts | the one read |
| admin/audit/audit-service.ts | listAudit, listAuditFacets, getAuditStats |
| admin/impersonation/impersonation-service.ts | begin/endImpersonation, getActiveImpersonation, getImpersonatedProfile, listImpersonatedListings |
| admin/roles/roles-service.ts | listRolesDetailed, getRole, create/update/deleteRole, setRolePermission |
| admin/translations/translator-card.tsx | the one read |
| admin/users/admin-users-service.ts | listUsers, getUser, setAccountStatus, listUserActivity, listRoles, assignRole, revokeRole, listCountries, updateProfile |
| legal/legal-reader.ts | myLegalStatus, acceptLegal, myLegalHistory, answers, myLegalVersion, myListingCertification |
| src/lib/read-all-pages.ts | the page read |

Readers reading more than `.message`/`.code`: a search of these folders and their importers for `.details`, `.hint`, `.status`, `instanceof` on these errors finds none. One thing changes: `.name` becomes "ReaderError"; `readRefusal` reads `name` only for StepUpCancelled/StepUpUnavailable, which these errors never carry.

Conflict for ruling (read-all-pages): `src/routes/api/categories.tree.ts:38` (C2's, not edited) wraps a failure as `readFailed(error, 500)`. `readFailed` passes a ReaderError through unchanged, so after this move that route's failure carries the classified status, not 500. Options: (a) move it anyway and have C2 follow up; (b) leave read-all-pages' line for C2. My recommendation is (b), unless you rule (a).

First download: the services are admin-only, apart from `legal-reader.ts`. `/auth` imports it statically (`legalInForceIds`, auth.tsx:21), and so does `/legal/accept` (legal.accept.tsx:4). The bundler may carry reader-failure.ts into those two pages' first download, so I name both to be measured. `impersonation-notice.tsx` loads its service through `loadOnce`, and `level-table-read.ts` (the only public user of read-all-pages) loads on demand, so neither joins a first download. If you rule that /auth must not carry it, the choice is between keeping legal-reader's six lines and moving `legalInForceIds` out. Either needs your ruling.

Tests: TFS-1..12, one new `<service>.typed-failure.test.ts` beside each file (no edits to existing tests). Each mocks one failed call (`{message, code, details, hint}`) and asserts a ReaderError with the same message and code (countries-service.test.ts :59–90 form).

## Part 2 — a failed session read is not "nobody" (INC-1263)
`src/features/posting/pricing-data.ts`:
- `signedInId`: `if (read.failed) throw readFailed(read.error);`
- `readSellerHome`: a profile error becomes `throw readFailed(error)`; a null row or null country stays the empty home. A country error becomes `throw readFailed(country.error)`.
- `useSellerHome`: `.then(found, (error) => { console.error("[client-error] seller home", readerFailure(error).class); })`. home stays null, which means no hint.
- `readLastListingCurrency` already throws through `signedInId`; step-pricing.tsx:250–256 already catches it.

`src/features/posting/step-pricing.tsx:260`: `try { home = await readSellerHome() } catch (error) { console.error("[client-error] seller home", readerFailure(error).class) }`, then on to `readGuessCurrency`.
Log lines: `[client-error] seller home <class>`, used by both callers.
Tests (red first): HSR-1 and HSR-2 go in a new `pricing-data-failure.test.ts`, covering a failed session read and a failed profile read, each rejecting with a ReaderError. HSR-3 goes in a new `step-pricing-home-failure.test.tsx`: a rejected home read still sets the guessed currency and logs exactly one line. `step-pricing.test.tsx` is on the merge's do-not-edit list, so these are new files.

## Part 3 — refusals read from the caught error (ERRT-6)
Each site drops its `message` const and passes `error`:

| Site | Mapper |
|---|---|
| admin-listings/listing-page.tsx :378 | moveErrorText |
| admin-listings/listing-page.tsx :437 | undoErrorKey |
| admin-listings/listing-photos.tsx :127 | photoAllowErrorKey |
| admin-listings/listing-photos.tsx :156 | photoRemoveErrorKey |
| admin-listings/listing-settings.tsx :112 | settingsErrorKey |
| admin-listings/listings-page.tsx :396 | moveErrorText(error); `doorCode(message)` on the next line becomes `doorCode(error)` (doorCode takes `unknown`) |
| admin-screening/photo-reviews.tsx :89 | photoAllowErrorKey |
| posting/use-edit-draft.ts :522 | editErrorKey |

Lines 4–9 of error-text-allowlist.txt are removed after C1's merge.

Can `readRefusal(error)` differ from `readRefusal(message)`? `hear()` reads an object's `message` (same text), but also `reason`, `refusals`, `kind`, `name`, and `code` as the provider code, which is matched against `family.words`.
- move (moveErrorText, both sites) and photoAllowErrorKey (photo-reviews.tsx and listing-photos.tsx :127): their families have no `words`, so the code cannot matter. They differ only if the error carries `reason`, `refusals` or `kind`. Typed door failures (ReaderError, routeFailure) carry none, and a step-up name returns earlier through `stepUpAbortKey`. So they never differ in practice.
- undo, photo-remove, settings and edit: their families have `words`. They would differ only if `error.code` were a key of those words. The database's code is an SQLSTATE such as "P0001", never a camelCase word key, so they never differ in practice.
- `badValueWords` reads `errorText(refusal)`, which gives the same text for the error and for its message.
- A non-object error was "" before, so the default words. `readRefusal` of a non-record is also nothing heard, so the same default words.

Tests: RFE-1..8 in a new `src/features/admin-listings/refusal-from-error.test.ts`, plus one beside use-photo-reviews and one beside edit-listing. Each mapper is given a ReaderError built from a door refusal (`code:detail` message, SQLSTATE code) and asserts the same key or text for the error and for `error.message`.

## Part 4 — the static file through the route mechanism (INC-1142)
`src/lib/route-client.ts` gains:
`readStaticJson<T>(path: \`/${string}.json\`, guard: (value: unknown) => value is T, init?: { signal?: AbortSignal }): Promise<StaticAnswer<T>>`.
- It runs under `CALL_DEADLINES_MS` for the read class.
- `StaticAnswer<T> = { kind: "answered"; status; ok; payload: T | null } | { kind: "unreachable"; reason }`, the same shape as callRoute. A guard that refuses gives `payload: null`.
- There is no auth and no bearer.

`use-translations.ts`: `const answer = await readStaticJson("/i18n-usage.json", isUsageMap)`. If the answer is not ok or the payload is null, it throws `readFailed(new Error("usage map"), status)`, so the query fails and the chips stay absent (E6).
`isUsageMap` checks `{ keys: Record<string, string[]> }`. It lives in use-translations.ts. There is no cast.

Census `src/lib/route-client.census.test.ts` (SJR-1..3):
- It reads every non-test .ts/.tsx under src/, except route-client.ts, src/server/, src/routes/api/ and src/integrations/supabase/ (platform files).
- For each `fetch(`/`fetchWithDeadline(fetch,` it takes the URL argument. A string or template starting "/" is refused. Any other argument must have an allowlist line `file#<argument text> | reason | until`.
- Proven on a planted `fetch("/x.json")`.

How the census sees the K2 sites:
- bundle.ts:159: `bundleUrl(lang)`, an identifier, so the census sees it and it gets a line (same-origin /api route at first paint, where route-client is not loaded; K2).
- provider.tsx:150: `${url}/rest/v1/languages`, the database host, gets a line.
- photo-editor.tsx:137: `sourceUrl`, the storage host, gets a line.
- session-level.ts:119 and supabase-door.ts:301: the database's auth/REST host, each gets a line (Cursor's).
- One more found: leaflet.ts:177 `src` (map tiles) gets a line.

## Part 5 — no allowance keyed by a line number (INC-1379)
`src/test/allowlist-keys.census.test.ts` (NLK-1..2). It reads every `*.test.ts(x)` under src/ and collects each string or line matching `<key> | <reason> | <until>`. It refuses a key ending `:<digits>`, where the key is the part before the first ` | ` with any `#scope` part included. It proves a planted `src/x.ts:12 | r | 2027-01-01` fails and states the count of allowlists it read. The files it reads include the button, loading-state, dialog-footer, listing-detail and failure-notice censuses, error-text.test.ts, failure-crawl.test.ts, gate.test.ts and gateway.census.test.ts (read only).

## Part 6 — a reader's `void` caller handles its failure (INC-849)
`src/test/void-reader-calls.census.test.ts` (VDC-1..2), using the TypeScript parser, already used by src/look-law.test.ts:
- For each `void <call>` in src/ (non-test), it resolves the callee's identifier to its import declaration (an alias path or a relative path), parses that module and finds the exported function.
- It flags the call when that function's body contains `throw readFailed(` outside a `try` block, and the void chain has neither `.catch(` nor a two-argument `.then(`.
- Local functions and IIFEs are not imports, so they are skipped. That clears the four false matches (three local `save` calls; `fetchUiBundle` catches inside its try).
- Limit: it looks one level deep. A function that only awaits a throwing reader is not seen. I'll report each such case as a finding, not fix it.
- It is proven on a planted `void readerThatThrows()` with a fixture module.
- After Part 2, `useSellerHome`'s call is local and carries a two-argument then.

## Files by part
1. The 12 service files, 12 new test files, refusal-readers-allowlist.txt (40 removals).
2. pricing-data.ts, step-pricing.tsx, 2 new tests.
3. listing-page.tsx, listing-photos.tsx, listing-settings.tsx, listings-page.tsx, photo-reviews.tsx, use-edit-draft.ts, 3 new tests, error-text-allowlist.txt (6 removals).
4. src/lib/route-client.ts, use-translations.ts, route-client.census.test.ts (+ an RCS test of readStaticJson inside it).
5. src/test/allowlist-keys.census.test.ts.
6. src/test/void-reader-calls.census.test.ts, plus its fixture under src/test/fixtures/.

None of these is on the 37-file do-not-edit list or C1/C2's lists.

## First downloads to measure
- /auth and /legal/accept: legal-reader.ts may bring reader-failure.ts (Part 1).
- Admin translations: route-client's new function. It is already in that page's chunk.
- No other page.

Test ids TFS, HSR, RFE, SJR, NLK, VDC: each is free in src/, e2e/ and scripts/ (searched, 0 files).
New strings: none.

## Questions for the ruling
1. read-all-pages: (a) move it, or (b) leave it for C2 (recommended).
2. /auth and /legal/accept may carry reader-failure.ts: accept the measured growth, or keep it off those pages?
3. Part 6's one-level limit: acceptable?
