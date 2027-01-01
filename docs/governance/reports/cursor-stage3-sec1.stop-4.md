MIGRATION — cursor-stage3-sec1 part G: the strike of an ad acts only while the switch of the ad's market is on (DEC-550, ruling 4)
DONE: parts A to G; ruling 4's points 1 to 3; steps 0 to 6
LEFT: the apply on ethio-staging; a green run; the report's section 11; the pull request comment
CI: last read before this push:
- Commit: `ef719021983371b1226476f50111e3b67bfcd5ed` (short `ef71902`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2027-01-01T02:34:42Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53074532146
- Lanes: skipped: draft pull request
The last run with lanes is stop 3's red, 53071781906 on 8f742e2.
FILES: (`git diff --name-only 855cf75b8`)
docs/features/conversations.md
docs/features/staff-desks.md
docs/governance/briefs/cursor-stage3-sec1-ruling-1.md
docs/governance/briefs/cursor-stage3-sec1-ruling-2.md
docs/governance/briefs/cursor-stage3-sec1-ruling-3.md
docs/governance/briefs/cursor-stage3-sec1-ruling-4.md
docs/governance/briefs/cursor-stage3-sec1.md
docs/governance/reports/cursor-stage3-sec1.report.md
docs/governance/reports/cursor-stage3-sec1.stop-1.md
docs/governance/reports/cursor-stage3-sec1.stop-2.md
docs/governance/reports/cursor-stage3-sec1.stop-3.md
docs/governance/reports/cursor-stage3-sec1.stop-4.md
e2e/messages-safety.spec.ts
e2e/messages-seller-tools.spec.ts
e2e/shops-deny.spec.ts
roadmap.md
scripts/conformance/dial-decisions.test.ts
scripts/conformance/dial-decisions.ts
scripts/conformance/holds.test.ts
scripts/conformance/holds.ts
scripts/conformance/messages-callers-allowlist.txt
scripts/conformance/pause-switches.test.ts
scripts/conformance/pause-switches.ts
scripts/conformance/wired.test.ts
scripts/doors/allowances/standing-allowlist.txt
scripts/doors/permission-register.txt
src/integrations/supabase/types.ts
src/server/age/age-quote-fixture.json
src/server/age/age-run.test.ts
src/server/age/age-words.test.ts
src/server/messages/judge.test.ts
src/server/messages/judge.ts
supabase/migrations/20261231101500_30c88cc6-7854-4ccd-9cff-1427ed2e1861.sql
supabase/migrations/20261231101501_68e460c4-8f9e-4eb0-b0b8-4ad15bd1e62a.sql
supabase/migrations/20261231101502_b5543bf4-2cc6-4b56-a5eb-296c80b43e8d.sql
supabase/migrations/20261231101503_29df78ab-ebba-40a6-93cc-fc97a5011949.sql
supabase/migrations/20261231101504_447e0dbf-1270-4d6b-b7d5-81bfee8cb665.sql
supabase/migrations/20261231101505_0b207e7e-ad1b-4518-b156-040623e8ca4c.sql
supabase/migrations/20261231101506_7f4b5bc6-2e0f-4610-b00f-30a139f9aa33.sql
supabase/migrations/20261231153500_f983ace0-98f5-483b-8658-e2b7da4e2a0a.sql
supabase/migrations/20270101025500_1d016b80-4fb8-4862-a237-e6c3425af3ae.sql
Review: READY · 0 BLOCKER · 0 MAJOR · 1 MINOR · on 2bfa3b3 · tree 3d668a6137ebab043f5825928dc36d62b2546dec

The MINOR was the report's lines that stated the stop without the switch; this commit changes them.

## The migration

| File (`supabase/migrations/`) | sha256 | Mark |
| --- | --- | --- |
| `20270101025500_1d016b80-4fb8-4862-a237-e6c3425af3ae.sql` | `5bdf1828ef33f0a4db9b8f7aee3e7b2e71cfb0c4ebe658f010cceb2006acf95a` | 20270101050000 |

apply 1d016b80 → expect mark 20270101050000

It chains after the mark 20261231230000.

| Function | | md5 before | md5 after, `md5(replace(prosrc, chr(13), ''))` |
| --- | --- | --- | --- |
| `message_frozen(uuid)` | redeclared | a41c8375be577ec0bae917916c45f76e | 662be4c4b863722f9beda99fa4492a11 |

A diff of the old body against the new shows the ruled `AND` clause and its comment, nothing else. No signature changes, so no types patch follows.

Proofs, on scratch rows under a sentinel rollback: before any strike, not stopped; the ad's severe strike with the ad held and no severe mark, so the strike's branch alone answers: stopped, not stopped, stopped as the switch goes on, off, on; lifted: not stopped, switch on or off; a message's severe strike: stopped with the switch off; the ad's row removed: the strike's own market's switch decides, on then off.

The ad is in scratch market `XZ` and the strike's own market is a second scratch market, `XY`, always set the other way, so each read shows whose switch decided.

pre-stop scan: 8 of 8, 1d016b80

Guard lines of `bash scripts/check-migrations.sh`: Born-closed, Definer, Self-marking, Public-surface, Real-row proof, Spanning-literal, Raw-md5, CF-SQLC-1/2/3, Random-text, Mark and EXPLAIN-text guards OK; `Migration guard OK.`

## Checks

- `bun run db:proof --fresh`, both passes, last line: `db:proof PASS (production-shaped) — applied 832/832, the turn's 9 file(s) applied after the reference rows were planted, acceptance check OK (231 write doors), CLI 2.120.0, cold, 233 s`. The first run failed on my own proof: the second scratch country had no market row.
- `bun run checks` on 697940f: `checks: 40 PASS · 0 FAIL · 30 NOT RUN · 1156s`; fast line `checks (fast): 28 PASS · 0 FAIL · 1067s`. NOT RUN, as at stop 2.
- The one commit after it (2bfa3b3) is a sentence of `conversations.md`; after it, prettier and `bunx vitest run scripts --maxWorkers=2`: `Test Files  239 passed (239)`, `Tests  1378 passed | 1 skipped (1379)`.
- `bun run typecheck` and `bun run lint`: exit 0.

## SCD-10, SCD-15, SIB-4

Not run on this computer, on either project. The harness stops before any test: `STAGING BEHIND: apply 20270101025500_1d016b80-4fb8-4862-a237-e6c3425af3ae.sql to ethio-staging before E2E can pass`. Ruling 4's point 4 asked for them green before the push; that cannot be done before the apply. CI's lanes, on temporary backends that hold the file, judge all three on this push. The pull request is set ready so the lanes run.

Expected red until the apply: the staging preflight.

## Limits

- INC-1794: no door lets a person decide a severe hidden message or question.
- INC-1795: the two minor findings of stop 2.
- `origin/dev` (62d7b163b) is not merged, as ruled.
- NEAR notes of `bun run checks` on four admin pages (`/admin/inbox_/drafts`, `holds`, `reports`, `/admin/safety_/quality`), each grown 0.2 to 0.3 KiB since 593e3380; CI's bundle-budget job judges them.
