STOP — cursor-stage3-sec1 after the final push: SCD-10 is red, a test that existed at the BASE
DONE: parts A to F, steps 0 to 6 (the checks, the self-review, the one final push)
LEFT: a green run, the report's section 11, the pull request comment
CI: the final push (8f742e291):
- Commit: `8f742e2911a191eb1987aba9d0ef189715b0cba1` (short `8f742e2`)
- Conclusion: **FAILURE**
- Completed (UTC): 2027-01-01T02:12:07Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53071781906
Failed jobs: `E2E lanes / Lane 1 on temporary Supabase`, and `E2E (Playwright, ethio-staging)`, the merged verdict. Every other job passed, the staging preflight included.
FILES: (`git diff --name-only 855cf75b8`)
docs/features/conversations.md
docs/features/staff-desks.md
docs/governance/briefs/cursor-stage3-sec1-ruling-1.md
docs/governance/briefs/cursor-stage3-sec1-ruling-2.md
docs/governance/briefs/cursor-stage3-sec1-ruling-3.md
docs/governance/briefs/cursor-stage3-sec1.md
docs/governance/reports/cursor-stage3-sec1.report.md
docs/governance/reports/cursor-stage3-sec1.stop-1.md
docs/governance/reports/cursor-stage3-sec1.stop-2.md
docs/governance/reports/cursor-stage3-sec1.stop-3.md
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
Review: READY · 0 BLOCKER · 1 MAJOR · 0 MINOR · on 517b71e · tree 468992b36a9cfb891607d931a6bb37c5a506657b

The MAJOR is this red. My self-review on the same tree answered 0 MAJOR and missed it.

## The red

`e2e/screening-pipeline.spec.ts` › SCD-10, `mobile-360` and `desktop-1280` (shard 1). Run totals: 3816 passed, 478 skipped, 2 failed, 1 flaky. No `[ssr-error]` line in shard 1.

```text
Error: [e2e:door] publish: the call failed: postingHeld
   at helpers/door-answer.ts:68
    at e2e/screening-pipeline.spec.ts:1451:7
```

The test name: "a seller with an ad held in a market that decides posts nothing at any posting door, writing nothing; with the switch off or the hold released each door acts as before".

## The cause (read from the code; I ran no probe)

1. The test holds the seller's ad on `child_safety`, so the ladder writes a severe strike.
2. Line 1449 turns the scratch market's `auto_decide.listing` switch off. Line 1450 expects the draft to publish.
3. `screening_posting_gate` skips its held-ad check when the switch is off, then reads `standing_state(...).frozen`, which is `message_frozen`.
4. Since `20261231101502_b5543bf4-...sql` (lines 260 to 262), `message_frozen` is also true for a severe strike neither overturned nor lifted. It reads no switch. So the door answers `postingHeld`.

This is the body contract 5 asks for and ruling 2 point 2 keeps. The test states the older rule. The cause is in an applied migration file, so under the red law I made no fix and no fix push.

My census missed SCD-10 as a reader of the stop, and my browser run was by the new test ids alone.

## The question

Does a severe stop stand when the market's switch is off?

- **A (my recommendation): yes.** A switch is not a person's decision. A ruling names this edit of SCD-10: after `switchTo(market, 0)`, `publish_listing` answers `postingHeld`, the draft is not published, and the title drops "the switch off". The release by a person and the edit after it stay as they are. No migration.
- **B: no.** One further migration file: `message_frozen` leaves out an ad's severe strike while that ad's market has the switch off. SCD-10 stays as written. It needs an apply.

Under A, turning a market's switch off no longer frees a seller that a severe hold stopped. Only a person's decision does.

## Limits

- LGC-7 (`legal-certify.spec.ts`, `mobile-360`, shard 8) was flaky: timed out, then passed on retry. This lane changes neither the test nor the door it calls. The flake ledger holds three lines for it, two of them within seven days.
- INC-1794: no door lets a person decide a severe hidden message or question.
- INC-1795: the two minor findings of stop 2, for the next task.
- `origin/dev` is not merged, as ruled.
- The pull request is back to draft.
