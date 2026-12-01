QUESTION — turn c10 part C: waiting for ruling 3
DONE: part A (pull request 156, verified); part B finished — the migration (applied on ethio-staging by the operator, mark `20261201120000`), ruling 2's edits (types patch, lints baseline and SLB-9, STK-7's allowance reason), the gate, the self-review
LEFT: part C (the door moves), which is ruling 3: it starts after Lovable's PL1 merges into dev and the operator updates this branch on GitHub, so its first step is `git merge --ff-only origin/cursor/bundle-c10`. This branch takes no other commit until then.
CI: this push's run has not completed. Last completed run read: pull request 156 at `2fba1e680` (Part A's last commit), every check green.
FILES: `git diff --name-only 2fba1e680` at this push
```
docs/features/admin-roles.md
docs/governance/briefs/cursor-bundle-c10-ruling-1.md
docs/governance/briefs/cursor-bundle-c10-ruling-2-types.patch
docs/governance/briefs/cursor-bundle-c10-ruling-2.md
docs/governance/reports/cursor-bundle-c10.stop-1.md
docs/governance/reports/cursor-bundle-c10.stop-2.md
roadmap.md
scripts/conformance/provider-errors-allowlist.txt
scripts/security-lints-baseline.json
scripts/security-lints.test.ts
src/integrations/supabase/types.ts
supabase/migrations/20261201104800_bc5b236c-be5a-4c71-80de-4a477010b589.sql
```

## 1. Ruling 2, applied

- Saved by scripted copy (`cp`) from the carrier: `docs/governance/briefs/cursor-bundle-c10-ruling-2.md` (sha256 `e24883c416b24d69b5ca32cc58c4316b5df6d9341e3082a80e0c07294573ffc9`) and `docs/governance/briefs/cursor-bundle-c10-ruling-2-types.patch` (sha256 `aefcd22abebcfaeac5e27e63b5ca16cea434b41c72c1ece029aa08efaee21dde`), both equal to `expected.txt`. Roadmap line 3 names the ruling after ruling 1 (`bunx prettier --check roadmap.md` clean). Commit `e76fc83eb`.
- The types: `git apply docs/governance/briefs/cursor-bundle-c10-ruling-2-types.patch`; `src/integrations/supabase/types.ts` sha256 `e2664e10e03756068c4f47687a391c546bacc9cd87e0966124da8309d5af7f86`, equal to the ruling's.
- The lints baseline: `scripts/security-lints-baseline.json` gains `permission_held_not_live`, `custom_role_holds_reserved`, `member_role_overreach`, each `0`; sha256 `45df0f299d929df26542c9980b83b31587e057467f79a2ae5f2fadd9b853ebea`, equal to the ruling's. SLB-9 (`scripts/security-lints.test.ts`): the title is the ruling's (`… the database's nine names; one role reaching impersonation, or one role holding a row that is not live, fails`), the committed key list has the eight baseline names, the `live` list carries the three new lints at 0, and a planted `permission_held_not_live` count of 1 is read to contain `::error::permission_held_not_live 1 is above its baseline 0`. The assertion that changed shape: the key list (five names → eight); the new expectation is additive.
- STK-7: its authored answer, its fixture and its test are untouched. The allowance line in `scripts/conformance/provider-errors-allowlist.txt` keeps its key; its reason and `until` are the ruling's words exactly, `until INC-1432`.
- Commit `4f4cbce54` `cursor-bundle-c10 part B: lints baseline, types, STK-7's reason`. Touched tests (`scripts/security-lints.test.ts`, `scripts/conformance/provider-errors.test.ts`, `scripts/e2e-migration-preflight.test.ts`): 3 files, 23 passed; `bun run typecheck` clean.

## 2. THE CHECKS (rule 00 step 6), once, on the final code tree (`4f4cbce54`)

`bun run checks`, fast line and last line:

```
checks: 39 PASS · 0 FAIL · 26 NOT RUN · 763s
exit 0
```

The 26 NOT RUN, by reason: the browser lanes' merge (6) needs GitHub's artifacts; the dependency install (4) is skipped because the sandbox's dependencies are installed and a package change is its own turn; the main promotion (4) is CI's alone (DEC-020); the migration comparison with ethio-staging (4) needs staging credentials the script never holds; the dependency audit (2) cannot reach the advisory service; the scope lookup (2) reads the Actions API; gitleaks and actionlint (2) are pinned linux/x64 binaries and this machine is darwin/arm64; the SARIF upload and its warning (2) are GitHub's. The migration's own proof, which `checks` does not run, was `bun run db:proof --fresh` at Part B's stop: PASS in both passes (581/581). The earlier full laws run (`bunx vitest run scripts`, 180 files, 1035 passed) was before this ruling's three test-adjacent edits; the touched tests above and `checks` (whose laws run first) cover them. Browser check: no test id was added or changed, so none is run.

## 3. THE SELF-REVIEW (rule 80) over Part B's whole diff, `git diff 2fba1e680..HEAD`

1. SCOPE — every changed file is in the list above and in ruling 1's or ruling 2's scope or the standing allowance (`docs/features/**`, `docs/governance/briefs/**` and `reports/**`, line 3 of `roadmap.md`); `scripts/security-lints-baseline.json`, `scripts/security-lints.test.ts` and the allowance line by ruling 2; the types by the supervisor's patch. `e2e/` and `scripts/conformance/*.test.ts` are unchanged: the census (stop report 1 §3) found no test that counts, drives or grants one of the eighteen rows. None outside.
2. BEHAVIOUR CONTRACT — no door, route or screen body changed. The database changes are the ruling's, plus the one widening ruled in point 1 (every role's grant of the eighteen rows leaves, with audit rows). None beyond.
3. BANNED PATTERNS — none: no secret (`git diff --cached` read before each commit); no sentinel default; no `any`, `!`, `as unknown as`, `@ts-*` in the TypeScript touched (a test and generated types); one proof plant writes a scratch grant row onto the real member role inside the rolled-back block (ruling 2 point 6: inside the tolerance); no real row is used as a fixture.
4. ONE MECHANISM PER CONCERN — the life of a permission is a new mechanism built as one migration with its standing lints in `security_lints()` and its baseline guard (`scripts/security-lints.ts`, SLB-9) updated in the same push (K3: the guard is the existing lints guard, extended; the planted-fault proof is in the migration and in SLB-9). Siblings that bypass it: none found; the next inserter of a permission row is born planned (stop report 1 §3).
5. TESTS — SLB-9 proves the claim (a planted `permission_held_not_live` count fails by name and level); the migration's proofs raise on failure and prove the refused side effect did not happen (no grant row, no unchanged-row change). No `.first()`, `waitForTimeout` or `test.only` touched.
6. MIGRATIONS — born closed (two new functions, `REVOKE ALL … FROM PUBLIC, anon, authenticated`, `GRANT ALL … TO service_role`); `security_lints()` redeclared whole from its live definition with the md5 pre- and post-check; closers in-file; the mark `20261201120000` above the ledger's `20261130180000`; proofs on scratch rows that raise; no new table, so no `profiles(user_id)`, `home_country_code` or pool-reset-map line applies.
7. DOCS AND RECORDS — `docs/features/admin-roles.md` updated; the records are in §5 below (and in stop report 1 §4), not in the shared ledgers; the allowance line has its reason and `until`; no deletion; no i18n key moved, so the usage maps do not change.
8. SECURITY — no input is parsed by new code; no provider or database text reaches a client. See MINOR 2.

Findings: MINOR 1 — the migration is 37 KB, over rule 30's 25 KB line (accepted by ruling 2, named under Departures). MINOR 2 — the file and the feature doc say the admin role held the reserved `user_roles:view` (INC-1419) while ethio-prod has not yet applied the file: the fact is the supervisor's own record and is a read grant, not a write path, but rule 50 words a fix as an instruction until it is live; the sentence can be reworded after the production apply. No BLOCKER and no MAJOR.

Review: READY · 0 BLOCKER · 0 MAJOR · 2 MINOR · on 4f4cbce

## 4. Departures

- The migration's size, 37 KB over rule 30's 25 KB line: one concern, its proofs beside what they prove (accepted, ruling 2).
- Part B's revoke step takes every role's grant of the eighteen rows, not only the admin role's three (ruled, ruling 2 point 1). On ethio-staging it removed the admin role's `listings:update` and `user_roles:view` and the moderator role's `listings:update`, each with its audit row; ethio-prod holds the admin role's `listings:create`, `listings:update` and `user_roles:view`.
- STK-7's answer is still authored, with the allowance line moved to `INC-1432` (ruling 2 point 3).
- The self-review ran once, on the tree the gate ran on; no fix followed it.

## 5. Records (for the report's §14, no numbers)

- INC — INC-1419 FIXED: every role's grant of the eighteen planned rows removed (ethio-staging: the admin role's `listings:update` and `user_roles:view`, the moderator role's `listings:update`; ethio-prod: the admin role's `listings:create`, `listings:update` and `user_roles:view`), a lint from now on.
- DEC — DEC-538 C5 built (every permission has a state).
- register row — the life of a permission: `permissions.status`, `permissions_state_guard`, `role_permissions_live_only` and the three lints (`permission_held_not_live`, `custom_role_holds_reserved`, `member_role_overreach`); `docs/features/admin-roles.md`.
- changelog — cursor bundle C10 part B: every permission row has a state (planned, live, retired); a role holds only a live row; a row is never deleted or renamed; `security_lints()` counts three more errors and the lints baseline holds nine names.
- slip — the migration is one file of about 37 KB (the ruling asked for one).
- slip — ruling 1 did not say that its migration and Part C's words are inside the lane's `no-package-change` and `no-agents-change` flags (the supervisor's own record).

## 6. The question

Part C (the door moves) is ruling 3. I wait for it; the first step is `git merge --ff-only origin/cursor/bundle-c10` once the operator has updated this branch on GitHub after Lovable's PL1 merges into dev.
