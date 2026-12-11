# Lane LS2F — Stage 2 client fixes (plan, A0)

Branch `lovable/next`, head `855d9e480` (= dev), clean. Nothing changed but this plan file, which goes back to its base copy at the build turn's write-back.
Searched: `rg` for each concern's mechanism and its callers (shown per item). New English strings: **none**. No CLOSED file is touched. One build turn, then a runs turn if you want browser runs.

## 1. INC-1576: the server's language gate keeps its last good list
- Cause confirmed: `src/routes/__root.tsx` :203–:220. `languages` starts as `[]`, and both failure branches (`[ssr-error] … failed` :216 and `… threw` :219) leave it empty.
- New `src/lib/language-gate-memory.ts`, a pure module with no server import: `keepGateList(rows, now)` and `gateFallback(now): rows | null`. The life is `GATE_MEMORY_MS`; I propose 5 min (question Q1).
- In `__root.tsx`, a good read is kept. On failure or timeout with a kept list, the page answers from the kept list and logs one `log.warn("[ssr-gate] answered from the list kept <age>s ago:", errorText(e))`. With nothing kept, the `[ssr-error]` lines stay exactly as they are.
- Test `src/lib/language-gate-memory.test.ts`:
  - LGM-1: a planted slow read (`upstream` rejects with its timeout) is answered from the kept list, with one warn and no error line.
  - LGM-2: an empty memory still logs `[ssr-error] /__root gate fetch threw`.
  - LGM-3: a list past its life is not used.
- To prove LGM-1/2 through the handler, the loader's read moves into an exported `readLanguageGate(project, deps)` in the same new file. `__root.tsx` calls it and only passes `upstream` and `log` in, so nothing under `src/server/` changes.

## 2. INC-1553: on-demand failure lines go through `logOnDemandFailure`
The mechanism is `src/lib/on-demand-failure.ts` :68.
- `src/components/ui/overlay-loader.ts` :36 moves to `logOnDemandFailure("the overlay primitives", error)`; the rethrow stays.
- `src/i18n/compiled-catalog.ts` :136 (warming) moves to `logOnDemandFailure(\`the ${layer} strings for ${code}\`, error)`.
- `src/i18n/provider.tsx` :724 and the language part of the same loader move to `logOnDemandFailure` (the English and language strings parts). The `reportOnDemandFailure` notice path stays.
- `src/lib/error-report.ts` :29 (`sender.load()` rejected) moves to `logOnDemandFailure("the error report sender", error)`.
- `src/lib/error-report.ts` :32 stays: it is a synchronous throw from `sendReport`, not a load. It gets an allowance line saying so.
- `src/lib/supabase-door.ts` :367 stays, with an allowance line `src/lib/supabase-door.ts | INC-1553, Cursor's file; owner cursor-stage2-b12 | <until>`.
- Census in `scripts/conformance/on-demand-failure.test.ts`, **ODC-8 "every console call in a `.load()` / loader failure path goes through logOnDemandFailure or has its allowance line; a planted copy is refused"**. It uses the kit's allowlist (`key | reason | until`) in a new `scripts/conformance/on-demand-log-allowlist.txt` with the two lines above.
- Tests: the existing `overlay-loader`, `compiled-catalog` and `error-report` tests are updated to expect the one line. A planted leaving page gets no line (one case each).

## 3. INC-1554: one language-name reader for member and staff
- Cause confirmed: `my-legal-page.tsx` :80–:82 has its own branch, and `languageRowName` (`format-locale.ts` :21) falls back to the bare code.
- Mechanism: `useLanguageName` (`src/features/admin/language-name.ts`) moves to `src/i18n/language-name.ts`, so a member file does not import from admin. Its order stays: the words, the row's own name, then `formatLanguageName`. The six staff callers change only their import.
- **Layer conflict (Q2):** the hook's words are `admin.legal.lang.en/am`, which are in the admin layer only. A member page needs `legal.lang.en/am` (`en-member.ts` :644; admin pages load the member layer too). The one reader would read `legal.lang.*`, which leaves `admin.legal.lang.*` unread. Retiring them touches `en-admin.ts`/`am-admin.ts`, which are CLOSED.
- `languageRowName` is retired. Its test cases in `format-locale.test.ts` move to the hook's test, and the deletion has no file line.
- Census LNM-C1 widens: no file outside the reader builds a `*.lang.${…}` key or calls `languageRowName`, and a planted member-page copy is refused. LNM-C2 follows the new path.
- Tests: `my-legal-page` component test for en, am and om (row name) and an unknown code (`formatLanguageName`), in both languages.

## 4. INC-1567 (a): codes drawn through the closed list
- `code-list.tsx` :17/:21 draws `entry.code` raw beside its word, and the file's own comment says this is deliberate ("keep their raw identity"). `policy-page.tsx` :281 draws `row.code` under the name. In `listing-photos.tsx` :229 the code already goes through `photoRefusalKey`; I would leave that line alone unless you name another one.
- Fix: the word from `POLICY_WORDS` (`ownValue`), and a code with no word draws the list's one unknown word, never the code. Evidence is not a code and stays as data (F2). **Q3** asks whether the code also stays as a quiet second line for staff.
- Census `src/features/admin-safety/model-codes.census.test.ts`, **MCC-1 "a staff screen draws a model code only through the closed list; a planted `{entry.code}` is refused"**.
- Browser ids `safety-policy-<code>`, `-pinned-`, `-meaning-`, `-refuses-`, `-allows-` are test ids, not text, so they are unchanged and still pass.

## 5. INC-1567 (b): door calls through the feature's family
- `listing-settings.tsx` :45 (`listing_policy` read) and :99 (`admin_set_listing_policy`) move into the listings admin service. `translator-card.tsx` :59 (`admin_get_translator_scope`) moves into `translations-service.ts`. Each gets a `DoorFamily`-typed words entry (`src/lib/door-family.ts`). No new call or argument (E2).
- Census in `scripts/conformance/door-words.test.ts`, **DW-9 "no component (.tsx) calls a door itself; a planted component `rpc(` is refused"**.
- The component tests are updated to mock the service, not the client.

## 6. INC-1562: the owner's name on the name checks list
- The door `admin_name_check_list` answers `name` per row. It is null when the viewer lacks profiles:view, and `name_hidden` is then true (`use-name-checks.ts` :43–:47, :75–:88). This is the profile's own name, so the item can be built.
- The owner cell shows `CutText` of `row.name` beside the id (INC-1529's two halves). A hidden name uses the existing `admin.screening.names.nameHidden`, so there is no new string. The link and `admin-name-check-owner` stay. The "name" column already shows the same name, so **Q4** asks whether the owner shows the name again or only the id half is reworked.
- Census `src/components/shell/id-cells.census.test.ts`, **IDC-1 "no admin table cell draws a field named as an id as its text; a planted `<CutText text={row.profileId} />` is refused"**.

## 7. Two error helpers read through `errorText`
- `error-capture.ts` :18 `describeError` keeps the stack and cause chain through `errorStack` and uses `errorText` for anything that is not an Error. `error-page.ts` :20 `describe` uses `errorText`.
- `error-text.ts` has no imports, so the error page stays dependency-free.
- **Conflict (Q5):** `describe` prints `name: message`, and `errorText` gives no name. Keeping the output needs b8's `errorName`, so this item builds after b8 merges, or keeps its own name read under an allowance.
- The caught-error census is to be confirmed by `rg` at build. It names both files. Their tests keep the exact outputs.

## Browser tests (Cursor's, read only)
- `legal-history.spec.ts` (`my-legal-*` ids): the words are unchanged for en/am.
- `admin-screening.spec.ts` (`admin-name-check-owner`): the id and the link are kept.
- `admin-services.spec.ts` (`safety-policy-*`): ids are unchanged.
- `admin-listings*.spec.ts` and `admin-translations-console.spec.ts`: the screens draw the same answers.

## K2 (reported, not touched)
- `provider.tsx` :162/:171/:180 (gate fetch, not a load).
- `supabase-door.ts` :259/:263.

## Questions
1. Q1: the kept list's life is 5 min?
2. Q2: `admin.legal.lang.*` left unread until after b8, with an unread-keys allowance line; or the reader takes the layer's words?
3. Q3: does the raw code stay as a quiet second line for staff?
4. Q4: does the owner's name repeat beside the id?
5. Q5: item 7 waits for b8's `errorName`?
