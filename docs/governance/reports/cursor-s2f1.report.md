# Stage 2, Cursor's task s2f1: people and reports — report

Base: 7525d8814 · Final commit: not yet (work continues after this push) · Brief: docs/governance/briefs/cursor-s2f1.md (sha256 07a637c47869f5db5b856c6e3c209a73fbe690bb001eafcaa6b8ffef33d7dc4c)
Review: READY · 0 BLOCKER · 0 MAJOR · 1 MINOR · on 69e06a5 · tree e101f13073ffe6958bc1c18e52110e57a9f89c03

This is the report of the early push ruling 2 asks for (file 18). Every section is completed at the
end of the turn.

## 1. Done / not done, by part and step

Done: parts A and B's migrations (applied on ethio-staging at stops 1 and 2), Part A's server,
ruling 2's corrections A (file 18) and B (the minute run). Left: STEP 6's guards, STEP 7's browser
tests, contract 20's documents, STEP 8.

## 2. Files changed

Written at the end of the turn.

## 3. Behaviour contract

Written at the end of the turn.

## 4. Censuses

Written at the end of the turn.

## 5. Tests

`bun run checks` on the tree of 69e06a5: `checks (fast): 28 PASS · 0 FAIL · 1097s`, then
`checks: 40 PASS · 0 FAIL · 30 NOT RUN · 1205s`. The NOT RUNs are the steps that only GitHub, the
staging credentials or a linux/x64 binary can run; the full list is in the final report.

## 6. K2 — siblings that bypass the mechanism

Written at the end of the turn.

## 7. Allowlists and guards

Written at the end of the turn.

## 8. Strings

Written at the end of the turn.

## 9. Migrations

File 18: `supabase/migrations/20270102040800_d88379c1-19d1-44e4-a70e-43221bbfc4b5.sql`, sha256
622038b600f24912453b7abf9325949ed560ff4123991b633d276d5283034bad, mark 20270102060000,
apply d88379c1 → expect mark 20270102060000. The redeclared `account_action_apply`:
md5 before 73d2f716ccbd4306c945bba21edcb4ea, after 90af499d6253b2dae1a899cb49e6b1c3.

`bun run db:proof` on the tree with file 18:
`db:proof PASS — applied 856/856, acceptance check OK (237 write doors), CLI 2.120.0, cold, 248 s`
`db:proof PASS (production-shaped) — applied 856/856, the turn's 18 file(s) applied after the reference rows were planted, acceptance check OK (237 write doors), CLI 2.120.0, cold, 260 s`

## 10. Departures

- File 18 reads the under-18 close as standing only while the person waits in the erasure queue
  for it, so an account staff have given back is suspended and lifted as any other.
- File 18 changes the cause of `account.restored` for a lift with no open action: the former one
  was longer than `notices_cause_check` allows, so that road failed.
- The review before this push read the commits after stop 2's reviewed tree; the review before the
  final push reads the whole diff.
- The rest are written at the end of the turn.

## 11. CI

Written at the end of the turn.

## 12. Limits

- Two commands were refused by the hook (rule 50) in this chat and nothing ran: one that read the
  environment in a form the rule refuses, and one that handed code to an interpreter as a string.
- The push judge refused one command that committed this report and pushed in one line: it reads
  HEAD before the command runs. The report was then committed alone and pushed, as its message says.
- The rest are written at the end of the turn.

## 13. Findings

- MINOR: `my_account_state` (file 16) and `admin_account_action_preview` (file 10) read the
  under-18 close from `minor_pauses` alone, so an account staff have given back and then suspended
  is answered `closed`. Ruling 2 limits file 18 to `account_action_apply`.
- The rest are written at the end of the turn.

## 14. Records

Written at the end of the turn.
