RULING — cursor-bundle-c11, ruling 2: the merge's run found seven reads that say nothing on a wrong-shaped answer; record them as allowlist lines, prove the nine crawl specs, push once. Base: cursor/bundle-c11 b6f225e4d

**MODEL — unchanged: Claude Sonnet 5.5, in this same Cursor chat.** Save this ruling as `docs/governance/briefs/cursor-bundle-c11-ruling-2.md` (new) by scripted copy (its sha256 line is in `expected.txt`) and name it on roadmap line 3 after ruling 1.

FLAGS (the lane's, unchanged): no-new-string, no-package-change, no-agents-change.

FIRST: `git fetch origin`, then `git merge --ff-only origin/cursor/bundle-c11`. It takes the operator's merge commit `b6f225e4d` (dev `6d28e0bc7` merged into your branch on GitHub, the conflicted line resolved to dev's, as ruling 1 said).

WHY. Run 46804438638 on `b6f225e4d` had seven gating failures, all in the failure crawl, each "the read failed and the screen said nothing (no failure notice)" for the wrong-shape probe (read: this lane's e2e failure file on the ci-evidence branch). Your change made the probe go to the first of a page's own reads in key order (`malformedProbe`, as my brief told you), so on many pages the probe now meets a read the timing order never gave it. Seven of those reads draw nothing when their answer has the wrong shape. These are real silent failures of the INC-1383 class, already in the code, not caused by your lane; the crawl now finds them on every run, which is the point of item 2. The webkit lane died before any test while installing its system libraries (class INFRA, no code finding); your push gives it a new run.

THE CHANGE: in `scripts/conformance/failure-crawl-allowlist.txt`, seven lines in the file's own grammar, each with its reason naming the reader's file and line as you read them at your head (what the screen does with an answer of the wrong shape), until `INC-1436`. Place each beside its page's other `read` lines. The keys, exactly:
- `read /my-listings/$listingId api /api/locations/:country (malformed)`
- `read /my-listings/$listingId/edit api /api/locations/:country (malformed)`
- `read /admin/listings/$listingId api /api/locations/:country (malformed)`
- `read /admin/listings/$listingId/edit api /api/locations/:country (malformed)`
- `read /admin/ auth user (malformed)`
- `read /admin/translations api /api/translate (malformed)`
- `read /admin/users/$userId rpc admin_get_translator_scope (malformed)`

A `(malformed)` line keys the map as `<read> (malformed)`, so `malformedProbe` does not skip it: the probe stays on the same read, and `isAllowed` excuses it (read: `e2e/helpers/failure-crawl-judge.ts:193`). No line moves a probe to another read. The four place-tree lines share their reader with the standing line `read /l/$slug api /api/locations/:country`, keyed `INC-1278`; follow its reason's form.

OWED RUN: every spec that imports the crawl helper (directly or through `e2e/helpers/failure-crawl-tests.ts`) runs whole, both projects, before the push: `bun run e2e:local -- e2e/failure-crawl-admin-catalog.spec.ts e2e/failure-crawl-admin-content.spec.ts e2e/failure-crawl-admin-legal.spec.ts e2e/failure-crawl-admin-people.spec.ts e2e/failure-crawl-admin-system.spec.ts e2e/failure-crawl-member-account.spec.ts e2e/failure-crawl-member-listings.spec.ts e2e/failure-crawl-member-public.spec.ts e2e/failure-crawl-public.spec.ts`; paste each count line. If one more page fails only because its probed read is silent on a wrong-shaped answer, add its line in the same form and with the same until, name it in the report, and run that spec again. Any other kind of failure (a page error, a blank page, raw failure words, a forced failure other than the wrong shape) is a STOP with its body.

THE COMMITS: (1) the allowlist lines alone, `cursor-bundle-c11: seven reads silent on a wrong-shaped answer recorded (INC-1436)`, after `bunx vitest run scripts/conformance/failure-crawl.test.ts src/test/failure-crawl.test.ts` (its Tests line pasted); (2) the report, its own commit: the header's final commit names commit (1); the Tests section gains the nine count lines; the Allowlists section gains the file's read-line count before and after with each new line; the Departures section gains "Ruling 2: seven `(malformed)` lines until INC-1436" and any further line by name; the CI section names run 46804438638 (seven crawl failures and the webkit INFRA lane) and says this landing's run has not completed; the Records section gains the line below, word for word. Then one push, and end the turn.

"INC-1436 (the supervisor's record) — seven page reads say nothing when their answer has the wrong shape, found when the crawl's probe moved to a fixed order (C11 item 2): the market's place tree on four ad pages, the admin shell's user read on /admin/, the translations console's machine-translation read, the user page's translator scope; recorded as allowlist lines until fixed (read: e2e/helpers/failure-crawl.ts:370; e2e/helpers/failure-crawl-judge.ts:193)."

E2E CENSUS: the only e2e change is the allowlist file the crawl reads; no spec file changes, so no assertion moves.

CHECKED (cursor, base b6f225e4d, head b6f225e4d+edits): `touched tests only (S920): the changed tests and their folders' tests; readers and the full scripts set run at pr-gate and in CI;130 test files run, Tests  655 passed (655)` — and on the same worktree (the seven lines with trial reasons) `bunx vitest run scripts/conformance/failure-crawl.test.ts src/test/failure-crawl.test.ts`: `Tests  19 passed (19)`; run 46804438638: 7 gating failures, every one "(malformed): the read failed and the screen said nothing" at helpers/failure-crawl-tests.ts:44 (FCR-41, FCR-42, FCR-61, FCR-70, FCR-72, FCR-73, FCR-77), plus the webkit lane INFRA at install-chromium-s-system-libraries; e2e/helpers/failure-crawl-judge.ts:193 isAllowed reads allowed.has(read) or allowed.has(read + " (" + forced + ")"); failure-crawl-allowlist.txt holds 59 read lines at b6f225e4d
