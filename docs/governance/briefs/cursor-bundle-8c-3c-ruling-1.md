RULING — cursor-bundle-8c-3c, stop 1: the routing, the four pages, the reader's wait, the title reader, and the premises corrected. Base: cursor/bundle-8c-3c c1e1e6131

**MODEL — Claude Sonnet 5.5, in the SAME Cursor chat.**

Save this ruling as `docs/governance/briefs/cursor-bundle-8c-3c-ruling-1.md` (new), by scripted copy (sha256 in `expected.txt`).

PREVENTION (G70)
- Class (S848, mine): the GO stated three user cases, and the closing of INC-1278, from the manifest's row text and the list's own allowlist, without reading the app or the other allowlists. Your census refuted all four (P1 to P4).
  - Instructions: changed, in force now. A user case in a GO cites the code that produces it (a `src/` path), never only a manifest row; a premise that something closes names every file that still cites it.
  - Repository: for the next rules turn, a check-go law that a `user-cases` line's SOURCE names a `src/` path.
  - Cursor rules, Knowledge: not needed.
- Class (S847, mine): the GO you saved is the first package (sha256 `6f3fefe2…fb77`). Its TWO LANES OPEN gives UF-4 three files for INC-1359, and its DEC-508 text names INC-1359. INC-1359 is not a defect: those five switches are link gates, held `permanent` in `scripts/conformance/door-permissions-allowlist.txt` (read by `scripts/conformance/door-permissions.test.ts`) lines 23 to 28 by INC-1281's design. It is closed. Decision 9 corrects both.
  - Instructions: changed, in force now. A switch finding is checked against that allowlist's link gates before it is registered.
  - Repository, Cursor rules, Knowledge: not needed.
- Class (P5): the four page lines cite "Cursor bundle 6's user-cases list", which was never written; DEC-501's text is not in the tree (F5). Repository: the R19 records turn imports DEC-501 word for word. Nothing else here.

DECISIONS

1. FIX A, THE ROUTING (Q1): your table is accepted as written, each row with its route and file.
   - P2, S2.9 and S7s8.9: test what the app does (DEC-196): the return from `/legal/accept?next=` to the ad, then the second press of Show contact or Publish completes it.
   - P3, S1.21 and S7.16: test what the app does (DEC-279): a session ended elsewhere leaves the page in place with `session.expired` and a Sign in link carrying `return`, and the return lands back; an idle or absolute expiry lands on "/".
   - P4, A7.6: test what the app does: the editor draws, the save is refused, nothing is written. The gap is INC-1363 (decision 10). No app change.
   - New tests go to a spec file within rule 20's size; when the area's file is over it (F6), to a smaller sibling or a new file by area.

2. THE FOUR PAGES (Q2): option (a), with every row written.
   - Screens S15 `/auth`, S16 `/auth/callback`, S17 `/auth/reset` and S18 `/settings`, built from the code and the specs as your census lists them.
   - Every row your census names "with no test" is written into the manifest AND gets its test in this lane, `same_password` on `/auth/reset` included. No row the pages hold is left out of the manifest, and no new dated line is added.
   - The four `page` lines go.

3. FIX E, THE WAIT (Q3): E1.
   - `failureReasonOf(notice)` in `src/test/failure-reason.ts` (new), beside `src/test/provider-errors.ts`: it waits for the reader, then for the notice's reason, and answers it.
   - Every `data-failure-reason` assertion in a `*.test.tsx` moves onto it, safe ones included, so there is one way.
   - The census `scripts/conformance/failure-reason-reads.ts` with `scripts/conformance/failure-reason-reads.test.ts` (both new), through `kit.ts`, wired in `scripts/conformance/wired.test.ts`. Its allowlist `scripts/conformance/failure-reason-reads-allowlist.txt` (new) holds `src/components/shell/failure-notice.test.tsx` and `src/components/shell/failure-reason.test.ts`, each `permanent`, because they test the mechanism itself.
   - Red first: TD-8's line 208 as it stood at 3dc448dc3.

4. FIX C, THE TITLE READER (Q4): your grammar is accepted.
   - One `titlesIn` in `scripts/test-ids.ts`, with `TITLE_CALL`'s call rule, each title answered with its call's line and its title's line.
   - `idsIn` reads the ids at a title's start by `ONE_ID`; its anywhere form stays.
   - `scripts/conformance/user-facing.ts` imports `titlesIn` and reads ids by `ONE_ID`; `TEST_ID` goes.
   - Before the switch, read every id in the manifest against both grammars and name any that differs.

5. FIX C, THE TWIN RULES (Q5): the eight more are in scope.
   - They move onto `isCardTwin`: `e2e/admin-screening.spec.ts` line 1150; `e2e/admin-screening-reject.spec.ts` lines 103, 170 and 203; `e2e/admin-audit.spec.ts` line 45; `e2e/name-check-queue.spec.ts` lines 28 and 37; `e2e/admin-ai-calls.spec.ts` line 23. A spec file is edited by hand.
   - CF-HELPERS-15 is widened as your census words it, planted on `e2e/admin-services.spec.ts` line 285 as it stands at 6493ccfff.

6. FIX B, DLG-E12 (Q6): `src/components/select-list.tsx` joins SCOPE for the blur rule only.
   - The blur closes the list only when focus moves to a node that is neither inside the rows nor an ancestor of them.
   - Red first: DLG-E12 on webkit-1280 on this computer. Also a component test beside the file: focus falling to an ancestor of the rows keeps the list open; focus moving to an unrelated node closes it.
   - A page's first download grows only by a named cause the report lists chunk by chunk; an unexplained growth is a STOP.
   - INC-1273 is fixed by this. CI's WebKit lane judges the rest.

7. FIX B, SAP-1 (INC-1328): your fix is accepted. `settled(page)` (`e2e/helpers/ui.ts`) waits two animation frames before it lists the animations, then awaits them.
   - Red first: your browser-level proof that a transition begun just before `settled` is awaited, shown red on the base helper.
   - The report names the added wait per call.

8. FIX B, AL-31 AND LGA-21 (Q7):
   - AL-31 (INC-1357): no code change. It runs as the CONTROL in this lane's CI, and the report gives its ledger count since 27 Nov 19:36Z.
   - LGA-21 (INC-1327): `e2e/fixtures.ts` joins SCOPE. The fixture that attaches `client-errors` also records each failed request's method, path only (no query, no fragment) and `failure().errorText`. No retry, timeout or assertion changes. INC-1327 stays open with that evidence.

9. THE OTHER LANE, CORRECTED (S847):
   - Lovable UF-4 edits only `src/features/admin-screening/screening-page.tsx`, `src/features/admin-screening/screening-page-states.test.tsx`, `src/features/admin-screening/photo-reviews.tsx` and `src/features/admin-screening/photo-changes.tsx` with their tests, and three lines of `scripts/conformance/switch-doors-allowlist.txt`. You still edit none of them.
   - `src/features/admin-listings/listing-page.tsx`, `src/features/admin/legal/user-legal-card.tsx` and `src/features/admin-overview/locations-overview.tsx` are not UF-4's. You still need none of them: your rows' tests on those screens are new files or browser specs.
   - DEC-508's record text is replaced by the text under RECORDS below.

10. FINDINGS FILED (G71):
    - INC-1363: the listing editor's route (`src/routes/admin.listings_.$listingId_.edit.tsx`) opens for `listings:view`, and the save is refused only at the door (P4, F1). Owner: the before-launch list. You test it as it is.
    - INC-1364: rule 20's size law for a spec file has no guard, and four spec files are over it (F6). Owner: the before-launch list. You add no test to those four files.
    - INC-1278 stays open (P1): lines in `failure-crawl-allowlist.txt`, `provider-errors-allowlist.txt` and `error-reports-allowlist.txt` still cite it (your census counted them). Owner of those lines: the before-launch list. They are not this lane's.
    - F3 and F4: the rows' lines go, so the stale reasons go with them.
    - F8: `docs/features/settings-surface.md`'s linking and unlinking text is corrected in STEP 5 (DEC-435).
    - F2, F7, F9: answered by decisions 8, 6 and 5.

11. INC-1325: as the GO says. At STEP 4, count the completed dev runs after `f4775290e` again. With ten and no invalid-code staff sign-in failure, apply DEC-488's judge as written; otherwise leave the helper and say so.

12. SCOPE, as this ruling leaves it (each file's tests included): the GO's SCOPE, plus `src/components/select-list.tsx` (the blur rule only), `e2e/fixtures.ts` (the failed-request record only), `src/test/failure-reason.ts` (new), every `*.test.tsx` that reads `data-failure-reason`, the eight twin-rule places, and `docs/features/settings-surface.md`. Never: the files decision 9 gives UF-4; the GO's never-list.

13. THE STEPS from here: STEP 2 onward as the GO says, on Sonnet in this chat. The four pages' rows are part of PART A.

RECORDS (§14), word for word:
- "DEC-508 (the supervisor's, G17, overridable; it amends the operator's split of 28 Nov, 05:31 New York) — Cursor 8c-3c answers every dated row of the user-facing list, S6d.2 included, because its allowlist line sits between two of this lane's rows and two lanes cannot remove neighbouring lines; it also carries LGA-21's retried passes (INC-1327) and the sweep of INC-1360. Lovable UF-4 takes INC-1310's last three switches, which are screen-only. Why: the split follows the files each item touches, and no two open lanes share a file or a neighbouring line."
- "INC-1359 — closed, not a defect (28 Nov): the five switches are link gates, held `permanent` in `scripts/conformance/door-permissions-allowlist.txt` by INC-1281's design (a page, section or link gate reads the page's own permission, not a door's)."
- "INC-1363 — The listing editor's route (`src/routes/admin.listings_.$listingId_.edit.tsx`) opens for a staff member with `listings:view`; the wizard draws, and the save is refused only at the door (found by Cursor 8c-3c's census, P4). Class: a page whose acts a viewer cannot perform opens for that viewer (mechanism: the section gate and `useMayCall`). Owner: the before-launch list. Status: open."
- "INC-1364 — Rule 20's size law for a spec file has no guard, and four spec files are over it: `e2e/shell.spec.ts`, `e2e/ad-page.spec.ts`, `e2e/admin-listings.spec.ts`, `e2e/admin-categories-lifecycle.spec.ts` (found by Cursor 8c-3c's census, F6). Class: a written test law with no guard. Owner: the before-launch list. Status: open."
- INC-1328, INC-1360, INC-1335, INC-1337, INC-1273: fixed (what was built), each with its cause as found. INC-1336's remainder: fixed, the eight more places included. INC-1357: closed, its cause INC-1324's, fixed by the CI-speed lane, with this lane's control. INC-1327: open, with the failed-request record. INC-1325: by DEC-488's judge, as found. INC-1278: open (decision 10).
- The register rows named in THE SYSTEM blocks; one changelog line.
