RULING — cursor-stage2-scr, stop 1: the five files applied on ethio-staging and read back; the client types patch; your two questions answered with a ready patch; one further file; continue with STEP 4. Base: cursor/stage2-scr 4949b413a

**MODEL — Claude Sonnet 5.5, in a NEW Cursor chat.** First read, in this order: `docs/governance/briefs/cursor-stage2-scr.md`, `docs/governance/reports/cursor-stage2-scr.stop-1.md`, this ruling. It is the `continue`; work from STEP 4.

Save this ruling byte for byte as `docs/governance/briefs/cursor-stage2-scr-ruling-1.md` (new; scripted copy, saved bare; sha256 equal to `expected.txt`'s). Tier A.

1. CONTINUE. Stop 1 is read and accepted. The five files were read whole before the apply: their sha256 are your report's, and each redeclared body differs from the live one by the briefed lines alone. They are on ethio-staging (the operator's paste, 25 Dec) and read back: the five marks `20261225050000` to `20261225050400`; every body's md5 as your report gives it; the tables closed to browser roles; no scratch row left.

2. THE TYPES (STEP 4): `git apply` the file `cursor-stage2-scr-types.patch` from this ruling's folder, as its own commit. It was generated from ethio-staging and changes `src/integrations/supabase/types.ts` alone. The further file of item 5 changes no signature, so the patch stands after it. The censuses that read that file, `scripts/conformance/executor-hooks.test.ts`, `scripts/conformance/mail-sender.test.ts` (with `scripts/conformance/mail-sender.ts`) and `scripts/conformance/type-casts.test.ts`, pass with the patch in and need no edit.

3. YOUR TWO QUESTIONS: `git apply` the file `cursor-stage2-scr-stop1.patch`, as its own commit. It holds, written and tested by the supervisor:
   - Question 1: the tenth string `admin.operations.jobs.name.ai_credit_review` in English and Amharic, with its line in `src/features/admin-operations/job-names.ts`.
   - Question 2: a second page of notice kinds is right for the console. `src/features/admin-notices/notice-control-page-states.test.tsx` draws the larger page the table itself offers, and `src/features/admin-notices/matrix-answer.fixture.ts` answers the three new kinds as staff kinds. No screen changes.
   - Your finding on `src/server/translation-standing.ts`: its comment is brought level with file 5.
   All six files are in scope. Your review's class for both questions (MAJOR, not BLOCKER) stands.

4. YOUR DEPARTURES are accepted as written. Departure 2 is right: `unknownDial` stays out of the line of `set_usual_role`; the brief's line was the supervisor's mistake.
   OK BRANCHES (set_usual_role): both success answers stand as built, one after a role is stored and one, with `role` null, after it is removed; this ruling changes neither.

5. ONE FURTHER FILE. Write the sixth migration, chained after the mark `20261225050400`, with its own stamp and mark by the house rule and the line `-- e2e-areas: admin-services, seller-profile`. It redeclares two functions whole from `file6-bodies.sql` in this ruling's folder, copied by script and never retyped, each with its REVOKE and GRANT lines restated as files 2 and 4 have them. Pre-check the live md5 and post-check the new one:
   - `ai_provider_call_keep`: `087eed134f26fb66dcd66e59f88dbb00` becomes `a4f9588aa4943c441a0c4025e118b127` (INC-1957). A good answer brings a stopped provider back only when its call began after the stop, so an answer already under way at the stop changes nothing.
   - `seller_role_links`: `6472c86babf51900a8adb3dd3d4fd2ba` becomes `8fec0d8eaf4097e0cd50fc0f86c94894` (INC-1958). It starts from the categories a role question is linked to and those under them. The rows it answers are the same.
   PROOFS, on scratch rows under a sentinel rollback: (a) the headers and grants; (b) a scratch provider stopped one second ago stays stopped after a good answer whose `latency_ms` is 18000, with no `back` event and no notice, and comes back once after a good answer whose `latency_ms` is 1; (c) for a scratch chain of three categories with a role question linked to the middle one, `seller_role_links` answers the middle and the leaf and not the root, and for every group its rows equal those of the same reading taken over all active categories by `effective_category_links`.
   Run `bun run db:proof --fresh` on it. It rides your one final push; there is no second migration stop. Name in the final report its sha256, its mark and the pairing line. The supervisor applies it on ethio-staging as soon as the push is up, so the staging preflight may be red on that run; do not re-run it.
   Dev has moved to b24a99144 (pull request 263); your branch merges with it without a conflict, so do nothing for it.
   APV-3's good call row carries a small `latency_ms` and comes after the stop, so the new rule lets it through.

6. THE NAME CHECK (INC-1956, the operator's yes of 25 Dec, 05:45 New York): `git apply` the file `cursor-stage2-scr-name-check.patch`, as its own commit. A refusal for payment ends the name check's run and stores no pause, because the provider's own state holds the next runs and frees them after payment. It changes `src/server/jobs/name-check-catchup.ts` and NCJ-9 in `src/routes/api/public/jobs.test.ts`, both in scope.
   CALLERS READ, none edited: `src/server/jobs/route.ts` (cited only), `src/server/jobs/job-core.ts` (cited only), `src/server/jobs/screening-run.ts` (cited only), `src/server/jobs/screening-test-run.ts` (cited only), `src/server/jobs/storage-purge.ts` (cited only), `src/server/jobs/ad-translation-run.ts` (cited only), `src/server/jobs/notice-send.ts` (cited only), `src/server/screening/worker-types.ts` (cited only) and `src/server/jobs/name-check-catchup.test.ts` (cited only) take its function or its types, which do not change; `scripts/ci/prepare-local-backend.sh` (cited only), `scripts/conformance/migration-proof-keys-allowlist.txt` (cited only), `scripts/conformance/migration-proof-keys.test.ts` (cited only) and `scripts/conformance/scheduled-jobs.test.ts` (cited only) hold only the job's name. Of `src/server/translation-standing.ts` (cited only), whose comment alone changes: `src/routes/api/translate.ts` (cited only), `src/routes/api/translate-again.route.test.ts` (cited only), `src/server/translation-again.ts` (cited only), `src/server/translation-standing.test.ts` (cited only), `src/server/ai/gateway.census.test.ts` (cited only) and `src/test/translation-mark-writers.census.test.ts` (cited only).

7. NUMBERS for section 14, Records, word for word beside your own bullets:
   - "INC-1957 closed by the sixth file: a call already under way when a provider stopped brought it back."
   - "INC-1958 closed by the sixth file: the role questions' links were read over every active category."
   - "INC-1956 closed by the name-check patch: the name check kept its own pause after a refusal for payment."

8. THEN STEPS 5 TO 7, as the brief writes them. The lane's run of your stop, [51719526759](https://github.com/tesfayekb/ethio-marketplace/actions/runs/51719526759), failed two jobs, the component tests (your two questions) and the staging preflight; both are answered by this ruling.

EVERY MARKET: no text, check or default here names a country, a language or a currency.

CHECKED (cursor, base 4949b413a, head 4949b413a+edits): `730 test files run, Tests  5477 passed (5477);typecheck, format check and lint OK on the whole tree;Semgrep OK (pinned 1.179.0, 9 changed files, no ERROR)` — `presend.sh` on a worktree of 4949b413a holding the three patches of this ruling; both bodies of item 5 created and tried in a scratch PostgreSQL; the read-back of ethio-staging after the paste. Not run by the supervisor: the sixth file's proofs and the browser tests, which are yours to write.
