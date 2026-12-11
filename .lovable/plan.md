# LS2G plan — base b7acd3bfc (lovable/next = dev), plan only

Read this turn at b7acd3bfc: my-legal-page.tsx :80–82, admin/language-name.ts, format-locale.ts :21, error-capture.ts :18–38, error-page.ts :20–30, error-text.ts :28–98, error-text.test.ts census, error-text-allowlist.txt :3, code-list.tsx, meaning-editor.tsx :49, policy-page.tsx :281, listing-settings.tsx :43–52 and :99, translator-card.tsx :59, supabase-door.ts :93 and :337, vendor-seams-allowlist.txt :12/:13/:23/:24. `/tmp/ls2f-item5-dw9.patch` is gone (sandbox restart); item 5 is rebuilt from the LS2F report.

## Item 1 — INC-1554, one language-name reader
- Move `src/features/admin/language-name.ts` → `src/i18n/language-name.ts` (`useLanguageName`), keys `legal.lang.en/am` (member layer), then the row's own name (`name_en` for passed rows, `name_native` from `publicLanguages`), then `formatLanguageName`. Mechanism: the hook itself (language-name.ts :13), `ownValue` (src/lib/own-key).
- Callers re-pointed (import line only): error-reports-page, listing-page, languages-page, log-page, quality-page, test-set-acts, test-set-import, legal-editor-form, legal-version-view, user-legal-card, kit-import.
- `my-legal-page.tsx` :78–82 becomes `language: languageName(row.language)`; ids unchanged.
- Retired: `languageRowName` (format-locale.ts :21 and its DEC-229 test block in format-locale.test.ts :35–47); keys `admin.legal.lang.en`, `admin.legal.lang.am` (en-admin :2539–2540, am-admin :2371–2372). Readers outside locales (rg): language-name.ts, language-name.test.tsx, log-page-states.test.tsx :247, kit-import.test.tsx :151, legal-version-states.test.tsx :207, listing-page-states.test.tsx :230 — all re-pointed to `legal.lang.*` (same words in both languages).
- Tests: `src/i18n/language-name.test.tsx` (moved, keys updated, adds a member-page case: `ti` with no row names by `formatLanguageName`, never `ti`); `my-legal-page` test asserts the Afaan Oromoo row name and an unknown code's formatted name.
- Census: `src/i18n/language-name.census.test.ts` (moved) — LNM-C1 "only the one reader builds a `*.lang.` key or names a language by a row, and a planted member-page copy is refused"; reads every `.ts/.tsx` under src for `` `….lang.${ `` builders and `languageRowName(`; `unread-keys.census.test.ts` :90 builder entry re-pointed to `src/i18n/language-name.ts`.
- Deletions: `src/features/admin/language-name.ts`, its test and census (moved). Needs the supervisor's exact lines for `docs/tracking/intentional-deletions.txt` (Q1).

## Item 2 — the two error helpers on the shared reader
- `error-capture.ts` `describeError`: Error test via `errorStack(current) !== undefined`; the line = the stack when non-empty, else `${errorName(current)}: ${errorText(current)}`; cause chain, status, limits unchanged.
- `error-page.ts` `describe`: an Error → `${errorName(error)}: ${errorText(error)}`; string and JSON branches kept.
- Dependency-free law: `error-text.ts` imports nothing and runs no init beyond regex constants, so the page still cannot be broken by another module's init. Kept by a new guard ERRT-11 "error-text.ts imports nothing (error-page.ts's dependency-free law)" and the header amended to name it. `error-text-allowlist.txt` :3 removed (a removal).
- ERRT-12 "error-capture.ts and error-page.ts read a caught error only through errorText, errorStack and errorName" (a planted `.message` in each refused).
- Conflict with "print exactly what they print today" (Q2): byte-identity holds for every Error whose name is letters only (≤40) with a non-empty message and stack. It differs for (a) an empty-message Error (today `Error: `, shared reader `Error: Error`), (b) a name with digits/symbols (shared reader `Error`), (c) a message carrying an HTML error page (shared reader names it), (d) an Error with `stack === ""` (today an empty line). Existing tests of both files pin the common case; the four differences would be asserted as new rows.

## Item 3 — AI page wording
- `admin.ai.about.translations` in en-admin.ts :502 and am-admin.ts :478 set by script from the ruling's text: `Machine-translates text for staff.` / `ለሠራተኞች ጽሑፍን በማሽን ይተረጉማል።`. No other change; read by ai-service.ts :97.

## Item 4 — INC-1567 (a), one safety code cell
- New `src/features/admin-safety/code-cell.tsx` `SafetyCodeCell({ code, inline? })`: the word (`POLICY_WORDS` via `ownValue`) or `admin.safety.policy.code.unknown`, and the code as a quiet second line (`<code>` muted). Used by code-list.tsx :12–22, policy-page.tsx :281–286, meaning-editor.tsx :49–50; every test id kept (`safety-policy-pinned-*` stays in policy-page; `safety-meaning-*` untouched).
- New key, both admin layers, by script: `admin.safety.policy.code.unknown` — `Unknown code` / `ያልታወቀ ኮድ`.
- Tests: `code-cell.test.tsx` — "uf:<row> a known code draws its word with the code beneath", "an unknown code draws Unknown code and the code, never the code alone" (EN and AM). Manifest rows needed from the supervisor (Q3).
- Census MCC-1 (`code-cell.census.test.ts`): "safety screens draw a model code only through SafetyCodeCell; a planted `{entry.code}` is refused".

## Item 5 — INC-1567 (b), two door calls into their services
- `listing-policy.ts` gains `readPolicy` and `setListingPolicy`; `setListingPolicy` calls `rpc("admin_set_listing_policy", …)` from supabase-door.ts :337. `readPolicy` is a TABLE read (`.from("listing_policy")`, listing-settings.tsx :44), which `rpc` cannot serve: proposed through the door seam's `getSupabase()` (supabase-door.ts :93), not named in USES (Q4). Either way no vendor-seams line is added.
- `translations-service.ts` gains `fetchTranslatorScope` (body moved verbatim, `ReaderError` import added); it already holds its allowlist line :23.
- `vendor-seams-allowlist.txt`: remove exactly line 12 and line 24.
- DW-9 in `scripts/conformance/door-words.test.ts` (+ `componentDoorCalls` in door-words.ts): "no component calls a door itself (`.rpc(`); a planted component `rpc(` is refused". K2 table reads stay reported.
- Settings page bytes: measured from `bun run build` in the build turn, before and after (no build is run in plan mode).
- Browser ids unchanged: `listings-settings*`, `user-translator-card`, `translator-*`.

## Browser tests (Cursor's, not edited)
legal-history.spec.ts `my-legal-acceptance` (count only); admin-services.spec.ts `safety-meaning-${code}*` (dialog ids unchanged); admin-listings.spec.ts :2043–2085 `listings-settings*`; admin-translations-console.spec.ts :532 `user-translator-card`. Each still passes: ids and roles unchanged; only words and module homes move.

## Questions
- Q1 deletion lines for the three moved files under src/features/admin/.
- Q2 item 2: accept the four documented differences, or keep exact output by not routing the name through errorName.
- Q3 manifest rows for SafetyCodeCell and the two new owner-cell ids from LS2F.
- Q4 item 5: `readPolicy` through `getSupabase()`, or it stays in the component (then line 12 cannot be removed).

## Turns
One build turn after the ruling: items 3, 1, 4, 2, 5 in that order, each commit with its tests; then `bun run checks` (named NOT RUNs), write-back from b7acd3bfc of platform paths, list, commit.

## K2 (reported, not touched)
- account-overview.tsx :89, routes/settings.tsx :235 — component table reads `supabase.from`.
- listing-settings.tsx :50 — `throw new Error("listing_policy: malformed answer")`, not a `ReaderError` (fixed by the move if Q4 yes, as `ReaderError` malformed).
- use-admin-listing.ts, use-admin-listings.ts, use-listing-reports.ts (vendor-seams :13–15) — direct client use.
