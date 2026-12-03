RULING — cursor-stage2-a1, stop 2: continue; the types patch; your three questions; one further file. Base: cursor/stage2-a ca5890cca

**MODEL — Claude Sonnet 5.5, the same chat** (it writes one more migration file).

1. STAGING. The operator applied the six files on ethio-staging and I read them back: the six marks 20261203170000 to 20261203170500 are present; `transition_listing_core` is 1ab08fb019b06f490ef0b54782839926, `admin_edit_listing_core` e374b8bbb201f24497fcdf01b10910a5 and `set_listing_pin` 735db2d566104270b501ca0ae884b408, as your report says; the seven new tables are closed to anon and authenticated; anon executes none of the functions and the worker doors are the service role's alone; the triggers stand; scratch rows 0.

2. THE TYPES PATCH. `cursor-stage2-a1-types.patch` in this folder (sha256 aace77fdc170892fb96cc905d8abf4851dc92ea6989c55c66607429a504c396c). `src/integrations/supabase/types.ts` gains the entries of the seven new tables and of the sixteen new functions the generator lists, and its `screening_verdicts` entry is replaced; every other line stays yours. It is built from your own file and the generator's answer for ethio-staging after the apply, each entry written by your file's older line rule (today's generator adds `ComputedFields: never`, `NonNullable<Json>` and `Record<PropertyKey, never>`, which your file does not hold). Check the sha256, `git apply` it, and commit it with STEP 4's work; the file's sha256 is then 7b9e3de3111da50f063262053551ca6db947b982a2d66c3847fb4f8c4b059b12. With it and item 3's mapping the typecheck has no error on my copy of your head.

3. QUESTION 1 (the typecheck error). You add the mapping, in `src/features/posting/refusal-text.ts`, inside `DRAFT_REASONS`, straight after the line `pinNotEditable: "post.refusal.pinNotEditable",`, exactly:

```ts
  // INC-1468 — the pin door refuses a typed place line on an ad that is not a draft. No screen sends one (the Edit's
  // lines ride its own Save), so it reads as the family's own "not saved".
  notEditable: "post.refusal.unknown",
```

   It is the edit the typecheck demands of your own manifest change, so it is in scope where it falls; name it under Departures. No key is added. The key is a base-layer key (`src/i18n/locales/en-base.ts`), which the layers census needs: a member-layer key there fails `scripts/conformance/strings-layers.test.ts` (CF-SL-1). Lovable's open pull request (#169) does not touch this file.

4. QUESTION 2 (the callee codes). The allowance lines you wrote stay as they are, reasons and date. None of those codes can be answered to a browser caller: `personOnly` and the gate's `autoOff` and `noVerdict` sit behind `v_service` in `transition_listing_core`, `unknownDial` behind the gate's fixed dial name, `badValue` behind the fixed kind the trigger and the core pass. Words for them in six client families would be dead bytes in the first download. No mapping goes to Lovable.

5. QUESTION 3 (the state law reaches six test moves, not two). The command, run on your head: `grep -rnE '(adminClient\(\)|service)\.rpc\(\s*"(transition_listing|admin_review_listing|admin_move_listing)"' e2e` prints eight calls. Six move an ad out of review as the service and are refused `autoOff` after your fifth file (mark 20261203170400):
   - `e2e/posting-routes.spec.ts` :1088 and :1101 (PR-23)
   - `e2e/feed-index.spec.ts` :397 (FE-12)
   - `e2e/my-listings-doors.spec.ts` :531 and :546 (ML-6)
   - `e2e/admin-screening.spec.ts` :897 (SC-19)

   The other two calls leave other states and do not change: `transition_listing` at `e2e/my-listings-ad.spec.ts` :669 and `transition_listing` at `e2e/my-listings-doors.spec.ts` :360. These four spec files join SCOPE. What each becomes:
   - ONE helper, a new file under `e2e/helpers/` that you name, holds both moves, for a test's own scratch ad. The reviewer's move: a scratch person granted `listings:review` through `grantScratchRole` (`e2e/helpers/users.ts` :462) calls `admin_review_listing` as that person, the way `e2e/admin-screening.spec.ts` :311 does. The pipeline's move: the service client through `screening_claim`, `screening_record` and `screening_apply`, in a scratch market whose `auto_decide.listing` row the helper writes and removes. No dial row of a real market is written (rule 20, J3: a real reference row is never edited).
   - PR-23, FE-12 and ML-6 take the reviewer's move. Their subject is what a move to live does, and their assertions stand unchanged.
   - SC-19's subject is a move to live with no session. It takes the pipeline's move, in a scratch market, and its assertions stand unchanged. If its ad cannot be seeded in a scratch market, that is a STOP.
   - The new spec's claim, record and apply (STEP 4) go through the same helper.
   - No assertion is loosened, and no test is removed.

OWED RUN: PR-23, FE-12, ML-6, SC-19, the pin test of item 6 and the tests of your own spec, by id. `e2e/helpers/users.ts` is read and not changed (`119 specs import` it at the Base; a change to it would owe them all).

6. THE PIN'S CALL IN `e2e/legal-certify.spec.ts`. LG-28 (:1012) calls the pin door on a live ad with typed lines; after your sixth file (mark 20261203170500) it is answered `notEditable` before the table guard it is there to prove. Its call sends `p_street: null` and `p_directions: null` beside the pin, so that it reaches the table guard once the file of item 7 is in; its assertions stand unchanged. LG-30 (:1199) calls the door on a draft (`draftOf`, :1195) and does not change.

7. ONE FURTHER FILE (DEC-554): a cleared place line is not typed text. In `set_listing_pin` as your sixth file declares it, the block reads `IF v_street IS DISTINCT FROM v_row.street_address THEN` and `IF v_dirs IS DISTINCT FROM v_row.directions THEN`. So the Edit's Remove pin, which sends the street empty beside the stored directions (`src/features/posting/step-where.tsx` :1947), is refused on every live ad that has a street. A seventh file redeclares the door written out whole (DEC-383), from your generator. The body changes in those two conditions and the comment above them, and nowhere else:

```sql
    IF v_street IS NOT NULL AND v_street IS DISTINCT FROM v_row.street_address THEN
```
```sql
    IF v_dirs IS NOT NULL AND v_dirs IS DISTINCT FROM v_row.directions THEN
```

   - Pre-checks: mark 20261203170500 present; the live body's md5 is 735db2d566104270b501ca0ae884b408. Post-check: the new md5. Grants restated as they stand. The mark by rule 30, above 20261203170500.
   - Proof, on a live scratch ad that holds a street and directions: each line sent NULL alone, and both sent NULL, answers ok and the row holds NULL there, the other line kept; a typed line that differs is still refused `notEditable:street_address` or `notEditable:directions`, nothing written, counted once; a draft still takes new lines. Control: your sixth file's own proof asserts the old answer for the two NULL cases, which is the red-first.
   - The manifest's codes cell does not change. The row of your user cases gains: the seller clears a place line of a live ad at the pin door, saved at once.
   - No second migration stop. The file rides the one final push with db:proof's last line in the report. I apply it on ethio-staging at your final report and read it back. The final push's staging preflight is therefore red for this file alone: expected, named under Limits, never re-run.

8. NUMBERS. DEC-553 (your stop 1: the part is built as written; the screen change is Lovable's and is merged and published before this pull request merges) and DEC-554 (item 7) are the supervisor's records; name them in section 14 beside DEC-550 and DEC-551. INC-1472 (item 9), INC-1459 and DEC-557 (item 10) are the supervisor's records too; your Records section names each with what you did.

9. INC-1472: AW-3 races the page's own registrar (the operator's paste of this ruling is his word for this item). `e2e/app-worker.spec.ts` joins SCOPE; no app file changes.
   - The defect. `AW-3` at `e2e/app-worker.spec.ts` :157 reads the home page, registers the worker by hand and counts one registration (`registrationCount` at `e2e/app-worker.spec.ts` :168). Nothing holds the first read's own registrar: the root downloads it after the first paint (`appWorker` at `src/routes/__root.tsx` :458), and the E2E build's registrar removes every registration (`unregister` at `src/lib/sw-register.ts` :60). When it runs between the hand-made registration and the count, the count reads 0. The flake ledger holds the test's retried passes of 1 to 3 December, and today it failed both attempts on Lovable's pull request (desktop-1280, "the worker is registered before the page is read again").
   - The fix, in the spec alone. The first read's registrar is held by the spec's own `holdRegistrar` (`e2e/app-worker.spec.ts` :47) from before `gotoReady` until the hand-made registration has been counted, so the page's own code cannot remove it meanwhile. The second read's registrar must run: release the hold before that read, or leave the hold's route for it, whichever the route handler's life allows; name the form under Departures. Every assertion stands unchanged.
   - Red-first, shown locally and not committed: with the first read's registrar let through and awaited before the hand-made count, the count reads 0.
   - CI's repeat lane repeats a changed spec, which is this fix's proof beside the lanes.

10. INC-1459: the nightly's parity smoke keeps wrangler's own log (DEC-557; the operator's paste of this ruling is his word for this item). `.github/workflows/nightly-e2e.yml` joins SCOPE for this one step.
   - The defect. The job "Cloudflare parity smoke (wrangler-served)" has failed on the last three nights' runs that ran it (2 December, and twice on 3 December). Each time wrangler's local server wrote its own log and `serve:e2e:built:cloudflare` exited with code 1 (runs 46927946813, 47068305408 and 47153767874). The cause is in that log, which the runner writes under `/home/runner/.config/.wrangler/logs/` and the job does not keep.
   - The change. In that job, straight after the step named "Upload report on failure", add this step, exactly:
```yaml
      - name: Keep wrangler's own log on failure (INC-1459)
        timeout-minutes: 10
        if: failure()
        uses: actions/upload-artifact@v6
        with:
          name: wrangler-log-cf-parity
          overwrite: true
          if-no-files-found: warn
          path: /home/runner/.config/.wrangler/logs/
          retention-days: 7
```
   - No other line of the workflow changes. The step runs only when the job has failed, so this pull request's own CI cannot show it; the workflow lint in `bun run checks` is its check here, and the next red night is its proof. Name that under Limits.
   - DEC-557's rule, frozen now: at the job's next red the artifact is read and INC-1459's cause is named the same day; an empty artifact at that red means the step is corrected in the next Cursor lane.

Then STEP 4 → STEP 7 as the brief says.

CHECKED (cursor, base ca5890cca, head ca5890cca+edits): `touched tests only (S920): the changed tests and their folders' tests; readers and the full scripts set run at pr-gate and in CI;74 test files run, Tests  518 passed (518);typecheck, format check and lint OK on the whole tree; staging read-back by execute_sql (marks, md5 of the three bodies, grants, triggers, scratch rows 0); types patch: the older line rule reproduces 95 untouched table entries and 480 untouched function entries, git apply --check clean on ca5890cca's tree, tsc clean with it and item 3; item 5's command on the lane prints eight calls`
