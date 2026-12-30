RULING — cursor-judges-net, stop 1: the two files applied on ethio-staging and read back; the client types patch; your departures accepted; continue with STEP 4. Base: cursor/judges-net 599863959

**MODEL — Claude Sonnet 5.5, in a NEW Cursor chat.** First read, in this order: `docs/governance/briefs/cursor-judges-net.md`, `docs/governance/reports/cursor-judges-net.stop-1.md`, this ruling. It is the `continue`; work from STEP 4 to the end in this one chat.

Save this ruling byte for byte as `docs/governance/briefs/cursor-judges-net-ruling-1.md` (new; scripted copy, saved bare; sha256 equal to `expected.txt`'s). Tier A.

1. CONTINUE. Stop 1 is read and accepted. Both files were read whole before the apply; their sha256 are your report's. They are on ethio-staging (the operator's run of the Apply migrations workflow, 30 Dec) and read back: the marks `20261230140000` and `20261230140100`, each by its own value; all ten bodies' md5 as your report gives them; `anon` executes none of the ten; the dropped door is gone; the three price rows stand; no names row and no scratch row stands; the policy versions of two markets are what they were before the apply.

2. STEP 4, two commits. First `git apply` the file `cursor-judges-net-types.patch` from this ruling's folder (sha256 47ee4758525a0a007e519746485f83b684498bb65ea6e1fd340f139c1adc0558); it changes `src/integrations/supabase/types.ts` alone. Then `git apply` the file `code.patch` from the same folder (sha256 31bbb95413dac0ec508b71c5194e149d82416ce552a0b8127b7deb0ad7215b4e, the brief's own file, unchanged). Both apply on 599863959 without a hunk moved, in the supervisor's run. The censuses that name the client types, `scripts/conformance/catalogue-readers.ts`, `scripts/conformance/executor-hooks.test.ts`, `scripts/conformance/mail-sender.test.ts` with `scripts/conformance/mail-sender.ts`, and `scripts/conformance/type-casts.test.ts`, pass on that tree.

3. YOUR DEPARTURES 1 to 6 are accepted as written, with the MINOR of your review.
   - The staff notice stays `yes`: a code's meaning and a forcing word stand beside it as settings that are told (`scripts/notices/audit-actions.txt`).
   - The price door's lock on its own row stands: the upsert takes the same row, and the lock makes the audit row's old values true.

4. STEP 5 is the brief's. With SNM-1, SNM-2 and AMP-1 written, each of the three doors has a caller in `e2e/`, so the three `grant-without-caller` lines and their comment line leave `scripts/doors/allowances/standing-allowlist.txt` in the same commit (`scripts/doors/check-doors.ts` calls a line stale otherwise). The two lines of `scripts/conformance/uncalled-writers-allowlist.txt` stay, and `scripts/conformance/uncalled-writers.test.ts` reads them so: no screen calls those doors yet. Names, reasons and models in the tests are made-up words.

5. NUMBERS for section 14, Records, word for word beside your own bullets:
   - "INC-1959 a, b and c closed in code: an AI call is priced by the tokens its provider counted, the first AI is a wide net, and it knows each market's own names. The proof is the next test runs on ethio-prod, which start by themselves on the new rules version. Item d is left, only if misses remain after them."
   - "INC-1969 closed: `admin_set_country_exclusions` is dropped; the categories console writes the whole scope through `admin_set_category_markets`."

6. The lane's run of your stop, [52767770047](https://github.com/tesfayekb/ethio-marketplace/actions/runs/52767770047), failed one job, the staging preflight, which the apply answers. Dev has not moved from your base.

STOP REDS: none. Every file of this lane is on ethio-staging, so the preflight passes on your final push.

SEEDED GATES: no dial, switch or setting stands between SNM-1, SNM-2 and AMP-1 and their outcomes: each uses its own scratch market, code, model and staff member, removed in `afterEach` (G27).

GATE REACH: each outcome is opened by the test itself, by the scratch role it grants (`screening:policy`, `services:manage`, `services:view`) and that person's second factor. The tests call the doors through the harness's staff callers and open no admin page; one that did would also grant `ADMIN_PANEL_PERMISSION`.

EVERY MARKET: no text, check or default here names a country, a language or a currency; the tests' markets are their own scratch rows.

CHECKED (cursor, base 599863959, head 599863959+edits): `871 test files run, Tests  6454 passed (6454);typecheck, format check and lint OK on the whole tree;Semgrep OK (pinned 1.179.0, 24 changed files, no ERROR)` — `presend.sh` on a worktree of 599863959 holding the types patch and `code.patch`; the read-back of ethio-staging after the apply. Not run by the supervisor: the browser tests of STEP 5, which are yours; CI judges them.
