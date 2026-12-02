MIGRATION — cursor-bundle-c11 item 0: the role editor reads only live permission rows
DONE: item 0 (steps 0, 1 for item 0's consumers, 2); the brief saved (sha256 8130e7cfb9440c0a498cf3545517bf9fe053e780626948b7d52467b3fa96f080, equal to the carrier's), roadmap line 3
LEFT: items 1 to 8 (steps 3 to 8); the full census of step 1 goes in the final report
CI: dev's newest completed run (ci-status.md, commit 015a442, before the base 8612180db): FAILURE — the dependency audit alone ("High or critical vulnerabilities reported by 'bun audit'"), the class INC-1434 closed in the base's own commit f87d4996b (ws to its patched release); the base's own run is not yet the newest completed. Pull request: not yet opened. Pre-push gate below.
FILES:
docs/governance/briefs/cursor-bundle-c11.md
e2e/admin-roles.spec.ts
roadmap.md
scripts/public-surface-allowlist.txt
supabase/migrations/20261201234700_c8e80c57-da69-4c05-b098-f60fc6e02296.sql

FILE: supabase/migrations/20261201234700_c8e80c57-da69-4c05-b098-f60fc6e02296.sql
sha256: a373a7dd2dc6d8645a95055013462d3e9347749ee08ed5781fb348b53bb9b0d1
declared mark: 20261202010000 (the commit was made at 23:49 UTC on 1 Dec: the hour rounded up is 00:00, plus one hour; above the ledger's newest, 20261201160600, which the file's pre-check requires)
redeclares: public.admin_get_role(uuid), whole, from the attached fragment c11-get-role.sql (sha256 5b28e4eb59217169e023b47a2f5f4a32d590a2cf84d76be1ca347ca42baed5e9, copied byte for byte by script; the lines of the file from its first line to its last are the fragment, and `shasum -a 256` over exactly those lines equals the fragment's). Its live-md5 pre-check 062dff559107ebdaebaab6d9fe3b6427, its new-md5 post-check cca0aacb9d5d945320205f80e8db63bf, its REVOKE ALL … FROM PUBLIC, anon and GRANT EXECUTE … TO authenticated as the fragment has them. The one added line inside the body is `AND p.status = 'live'`. Return shape, door (`door_context('staff-reader', 'roles', 'view', …)`), permission (roles:view) and refusals are unchanged; it creates no table, function or grant that is new.
around the fragment: a header naming the package; the previous-mark check (20261201160600); an `-- e2e-areas: admin-roles` line; the self-mark last.
proof (one DO block, scratch rows only, sentinel rollback): a scratch staff caller holding roles:view with a second-factor session (verified totp factor, aal2 session, totp amr claim; the form of 20261201144700_6db91e8e-161f-4abb-8ace-5870ee857489.sql) calls admin_get_role on its scratch role; a scratch permission is inserted planned inside the sub-block; the answer holds no row whose permission is not live, no row of the scratch planned permission, no row of another role, exactly as many rows as there are live permissions, and the roles:view row granted. Every scratch key is drawn once (CF-PROOF-KEY-1).
pre-stop scan: 7 of 7, c11-get-role.sql (order: nothing seeded, no drop; scratch keys: the role name and the action are free text of the scratch tag; no literal passed to a typed parameter; no real row's value is an expectation — the live count is derived from the table in the same block; one draw of random text; the pre-check reads the live md5 and the previous mark; every compared literal is chr(13)-stripped on the live side and no literal spans a line break)

guard lines (`bash scripts/check-migrations.sh`): Self-marking guard OK (floor 20260817054246). · Public-surface guard OK (floor 20261003215043). · Spanning-literal guard OK (floor 20261109000000). · Migration guard OK.
db:proof (final tree, `--fresh`): db:proof PASS (production-shaped) — applied 589/589, the turn's 1 file(s) applied after the reference rows were planted, acceptance check OK (125 write doors), CLI 2.120.0, cold, 61 s
checks (final tree of this commit): laws-first › scripts/ tests first (INC-1030) PASS (168s) … checks: 39 PASS · 0 FAIL · 26 NOT RUN · 757s. NOT RUN: every one has its reason in the output (the GitHub-only steps, the pinned linux binaries (actionlint, gitleaks), the staging preflight, the advisory service, the browser lanes). A first run of the same gate, made while the proof stack was still up, failed three jobs on their deadlines alone (component-tests 1707 s, migration-lint 1035 s, browse-path-guard 1018 s; 4226 s in all, no test or guard failing); the stack was stopped (`bun run db:proof --stop`) and the gate run again whole: the line above.
`bunx vitest run scripts --maxWorkers=2`: 180 files passed, 1039 tests passed, 1 skipped. `bun run lint`, `bun run typecheck`: clean.

DEPARTURES (mechanical edits a standing guard demands of this change):
- scripts/public-surface-allowlist.txt, one line added at its end: `admin_get_role | authenticated | restated grant (not a new surface); staff reader behind door_context(staff-reader, roles, view), redeclared by cursor bundle C11 to answer only live permission rows (DEC-538)`. The public-surface guard refused the new file without it ("admin_get_role (authenticated)"); the file is outside the brief's scope list; the form is the lines before it (C10 part C's).

RLE-1 (e2e/admin-roles.spec.ts): written; typecheck, lint and format clean. NOT RUN: it reads the database as it stands, and ethio-staging does not hold this mark until you apply it, so its first honest run is after `continue` (against the old body it would fail, which is its job). Its planted-row premise: the planned set read through the service client must be non-empty (Part C's fifteen new rows were born planned; none is promoted in the repository's files).

apply c8e80c57-da69-4c05-b098-f60fc6e02296 → expect mark 20261202010000
