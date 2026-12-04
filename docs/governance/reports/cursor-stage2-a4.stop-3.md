STOP — cursor-stage2-a4 part C: MIGRATION (file 10, the lock order, and the proofs' remaining site rows, ruling 2 on stop 2), by the brief docs/governance/briefs/cursor-stage2-a4.md and the ruling docs/governance/briefs/cursor-stage2-a4-ruling-2.md
DONE: ruling 2 answers 2 and 3 (the ruling saved at `ab2dfcc4d`, sha256 `682e20bdebe67d5e1caed792772b658c1cad0d096f4b0dabc8b350eb17248f6a` equal to the message's; the seven corrected proofs at `b8f38d961`; file 10 at `07b3d42a2`); answers 4 to 6 are read and nothing is built for them
LEFT: steps 4 to 7 of the brief (the types patch, the lists with the regenerated door codes, Part D's census, Part E's helpers and tests, Part F's four findings, the feature document, the checks, the browser ids, the report), after the supervisor's `continue`
CI: not yet run on this push. The run the ruling names for `5c6290a3a` stays the last one read; its expected reds stay (`Build, typecheck, lint` at the door guard's static check, `Lane smoke` at the door guard live, CF-SHK-1, CFRR-10, DOORS-4, DOORS-6, E2E preflight STAGING BEHIND, the E2E verdict job). No job is re-run to turn an expected red green.
FILES: `git diff --name-only 5c6290a3a` at the head of this push (this report comes in the commit after it):
docs/governance/briefs/cursor-stage2-a4-ruling-2.md
supabase/migrations/20261204060100_cde62b62-59e9-43da-9f34-680722576476.sql
supabase/migrations/20261204060200_1d840609-2446-4d57-87a5-15cb764df6d0.sql
supabase/migrations/20261204060300_5e85fd7f-a89a-40de-a02a-a57caa297038.sql
supabase/migrations/20261204060400_7b3c1e52-90a4-4d68-8f2e-6a1d5c0b9e41.sql
supabase/migrations/20261204060500_c4d8a7f3-2b1e-4a96-bd05-3e7f9a1c6d28.sql
supabase/migrations/20261204060600_e1a97b34-5c60-4d28-9f3e-8b2d4c7a1f05.sql
supabase/migrations/20261204060700_f29c6d18-7a43-4b05-8e1d-0c5a9b3e7d62.sql
supabase/migrations/20261204060900_444008ad-b7d0-4a05-bcb7-9991e6a68941.sql
docs/governance/reports/cursor-stage2-a4.stop-3.md

Nothing was applied anywhere but the local stack (`bun run db:proof`). Files 1 and 9 are untouched since `5c6290a3a` (`git diff --stat 5c6290a3a` over both is empty; file 9's sha256 is still `6d029ca75f10f0e6b585c6de756058a4bb97a55ed1dec97170dc4d4ebb1d6a22`).

## File 10 — answer 2

`supabase/migrations/20261204060900_444008ad-b7d0-4a05-bcb7-9991e6a68941.sql`
- sha256 `ed9cdfbc16541c236cba290a764f2449fbea3d67c62ebdf387fcd94ad535608e`; mark `20261204070900`; chained on `20261204070800` (its `DO $pre$` refuses without that mark, and unless each live body has the md5 the ruling names).
- `admin_decide_appeal(uuid,text,text)`: md5 before `7cbafacb9d7fdb67782b5d4463635c06`, after `9b4bc5cd2461c0b9bdf48f25cd798fa4`. Its first read of the appeal takes no lock and also reads the appeal's ad; after the door's own input checks it locks the ad's row, then the appeal's row; everything after is file 9's text. Redeclared whole; `REVOKE ALL … FROM PUBLIC, anon` and `GRANT EXECUTE … TO authenticated, service_role` restated.
- `appeal_to_person(uuid)`: md5 before `c1b2a0ea0a7dea8d3a9089009854f45f`, after `83488a7425644d41825dcb9769ebf9e2`. It reads the appeal's ad and appellant with no lock; an appeal no row holds, or one whose appellant is not the caller, is refused `notYourAppeal` before any lock; then it locks the ad's row, then the appeal's row, then asks `screening_ask_check` as before. Same grants restated. The answer of every case is the one the door gave before (the stranger's answer is the one `screening_ask_check` gave first).
- Proofs, on scratch rows under the sentinel rollback, one line each:
  - (a) both bodies' md5 are the ones written; both keep their grants (no PUBLIC, no anon; authenticated and service_role); in the decision door's text the lock on `public.listings` stands before the lock on `public.screening_appeals`; in the ask door's text the ownership refusal (`v_who IS DISTINCT FROM v_uid`) stands before the ad's lock, which stands before the appeal's lock, which stands before `screening_ask_check`.
  - (b) the decision door as in file 9's (c) and (d): an overturn by a person closes both appeals with the person's verdict; a stale `overturned` is refused `staleAppeal` with nothing written; a stale `upheld` closes the appeal with no verdict and its audit row says stale; a live `upheld` writes the person's verdict, its audit row with no stale key.
  - (c) the ask door: a first ask answers ok and writes the level 2 row; a second answers `alreadyAsked` and writes nothing; a stranger and an unknown appeal answer `notYourAppeal` and write nothing; an ask whose ad has left `rejected` answers `notRefused` and writes nothing.
  - the market rows it relies on (its switch, off; `appeal.window_days`) are planted by the proof; it reads no site row.
- Red-first (scratch variants of the file, each judged by `bun run db:proof --fresh`, the file restored byte for byte, sha256 `ed9cdfbc16541c236cba290a764f2449fbea3d67c62ebdf387fcd94ad535608e` before and after): the decision door without the ad's lock fails (a); the ask door that lets a stranger lock fails (a); the ask door without the ad's lock fails (a); the ask door that writes for an ad that left `rejected` fails (c) (`notRefused`). Output kept at `/tmp/ethio-scratch/cursor-stage2-a4/red10.out`.
- `apply 444008ad → expect mark 20261204070900`

## `proof-site-rows` — answer 3, the census first

Command, on `5c6290a3a`'s nine files, every line after a file's `DO $proof$` that is not a comment and matches `INSERT INTO public.screening_dials | UPDATE public.screening_dials | DELETE FROM public.screening_dials | admin_set_screening_dial | admin_seal_screening_dial | admin_open_screening_market | admin_stop_screening | screening_dial( | admin_screening_dials() | admin_screening_overview()` (script `/tmp/ethio-scratch/cursor-stage2-a4/psr.ts`, output `psr.out`; the file stamp `2026120406NNNN` is shortened to `NNNN`; the file numbers 1 to 9 are stamps 0000 to 0800):

HITS 110. Classes: planted key 13 | scratch market's own row 38 | a read no value decides 26 | parked (DEC-350) 2 | site row's value expected 4 | site row written 27

```
planted key: 0000: 208; 0400: 578 659 667 679; 0500: 578 582; 0800: 698 704 705 706 718 723
scratch market's own row: 0100: 623; 0200: 514 545 556 572 574 608 616; 0300: 652 682 692 705 710 719 728; 0400: 649 730; 0500: 519 524 528 542 544 585 592 627 628 636 641 642; 0600: 419 432; 0700: 515 517 632; 0800: 512 653 662 730
a read no value decides: 0400: 410 586 613 619; 0500: 313 314 316 445 458 477 478 479 480 481 482 483 484 485 486 487 488 489 615 616 617; 0800: 379
parked (DEC-350): 0400: 577 661
site row's value expected: 0400: 651 669; 0500: 629 644
site row written: 0500: 442 443 444 446 447 448 449 450 451 452 453 454 455 456 457 459 460 461 462 463 464 511 532 537 540 589 605
```

What the corrections did, per class (inside `DO $proof$` only, the hunk lines below):
- `site row written` (27): every call of a dial door that named a real key (`tries.max`, `auto_decide.listing`, `first.pass_mark.new`, `second.pass_mark`) in file 6 now names a planted key: `e2e_mig_s2a46_tries` (site row 3, limits 1 to 5, sealed), `e2e_mig_s2a46_switch` (site row and the two scratch markets' rows, off; on in the stop's case), `e2e_mig_s2a46_pass_mark` (site row unsealed). The unknown-dial cases name `e2e_mig_nope`. The two `second.pass_mark` seal and the seal of the real `first.pass_mark.new` are gone; the real pass-mark rows are parked sealed by one statement (DEC-350, a number drawn at run time, never read back) before (f), and file 5 already parks them. The two lines of `admin_stop_screening` (589, 605) stay: see Findings 1.
- `site row's value expected` (4): file 5's overview read no longer expects the site's switch off (it expects the key `site` to be there) and its dial listing now expects a planted plain dial (`e2e_mig_s2a45_plain`: 3, 1 to 5, sealed) where it expected the seeded `tries.max` and `appeal.window_days`; file 6's (f) reads the site's switch once, after the stop, and expects it unchanged (`v_site_sw`) where it expected 0; "no dial row anywhere is unsealed" is no longer asserted (the open door's own `passMarkUnsealed` refusal is what the parked rows answer).
- `scratch market's own row` (38): not a site row, but each scratch market's `auto_decide.listing` row was absent until a proof switched it on, and an absent market row answers the site's value. Every scratch market now has its own row planted off right after its `markets` row (files 2 to 8; file 9 already did), and every later `INSERT` or `DELETE` of it is an `UPDATE` to 1 or 0. File 8's `autoOff` case reads that planted 0.
- `planted key`, `parked`, `a read no value decides`: as classed; nothing to change (`a read no value decides` are door lists and refusal tables, and one md5 list).

Each corrected file, its new sha256 and the line that proves every hunk against `5c6290a3a` lies inside its `DO $proof$` block (`git diff -U0 5c6290a3a -- <file>` hunk header lines read against the line of `DO $proof$`, by `/tmp/ethio-scratch/cursor-stage2-a4/hunks3.sh`):

- `20261204060100_cde62b62-59e9-43da-9f34-680722576476.sql` — sha256 `e7392a63d7d12fa76b2052c3ccf1078086b1dac514f7b68ee49ca3940101953c`; `DO $proof$` at line 355; every hunk (new-file line 444, 626) is inside
- `20261204060200_1d840609-2446-4d57-87a5-15cb764df6d0.sql` — sha256 `4b19d548c8b7c55047e4a06008f31d59d14f9699a565da15369e9aab897ad240`; `DO $proof$` at line 364; every hunk (new-file line 437, 517, 548, 559, 611, 619) is inside
- `20261204060300_5e85fd7f-a89a-40de-a02a-a57caa297038.sql` — sha256 `deb9d0e548a8b401ab801465d06515491fda85ae6d95d8394a11c0b76e259353`; `DO $proof$` at line 509; every hunk (new-file line 576, 655, 685, 695, 708, 713, 722, 731) is inside
- `20261204060400_7b3c1e52-90a4-4d68-8f2e-6a1d5c0b9e41.sql` — sha256 `1e7b095b23dce5afef78189183ff0df8e1573b2ba101542e856f13676b3efa80`; `DO $proof$` at line 355; every hunk (new-file line 442, 582, 643, 652, 676) is inside
- `20261204060500_c4d8a7f3-2b1e-4a96-bd05-3e7f9a1c6d28.sql` — sha256 `240ff92c549bed926e3ca1c641679a9235ee05c3ccf23a482a19b7434bdd685f`; `DO $proof$` at line 269; every hunk (new-file line 298, 336, 443, 453, 522, 524, 526, 530, 535, 543, 545, 548, 550, 552, 557, 559, 588, 598, 603, 605, 607, 609, 616, 621, 637, 652) is inside
- `20261204060600_e1a97b34-5c60-4d28-9f3e-8b2d4c7a1f05.sql` — sha256 `16489dd62a572a40ad7c2af02c175e4e6ab0e8dc8bb8da5861fe45d385c765c7`; `DO $proof$` at line 144; every hunk (new-file line 224, 422) is inside
- `20261204060700_f29c6d18-7a43-4b05-8e1d-0c5a9b3e7d62.sql` — sha256 `779212abd657325090799c5a90e7ba50e2cc598535d055ba335999593887fcef`; `DO $proof$` at line 270; every hunk (new-file line 377, 635) is inside

No schema statement, mark, grant or md5 constant of any of the seven files changed, and none was applied anywhere but the local stack.

## Checks

- `bun run db:proof --fresh`: `db:proof PASS (production-shaped) — applied 606/606, the turn's 17 file(s) applied after the reference rows were planted, acceptance check OK (134 write doors), CLI 2.120.0, cold, 62 s` (its first line: `db:proof PASS — applied 606/606, acceptance check OK (134 write doors), CLI 2.120.0, cold, 61 s`).
- `bash scripts/check-migrations.sh`: last line `Migration guard OK.`
- `bunx vitest run scripts --maxWorkers=2`: `Test Files  3 failed | 182 passed (185)`, `Tests  4 failed | 1073 passed | 1 skipped (1078)`: DOORS-4, DOORS-6, CFRR-10 and CF-SHK-1 only, the lists step 4 owes; no failure names a path this round changed. CFRR-10's list of codes in no class gains one, `notYourAppeal` (file 10's `appeal_to_person` now raises it by its own `door_refuse`), for step 4's list.
- Typecheck, lint, the i18n usage map, the first-download check and the browser ids: not run; this round changed SQL files and a brief only (step 4 onward owns them).

## Findings

1. `admin_stop_screening` closes every switch row that is on, the site's own `auto_decide.listing` row included. Lines 589 and 605 of file 6 call it; the proof's expectations (`closed` at least 5, then 0 on the second call, the planted rows' states) rest only on planted rows and hold whatever the site's switch is, but the door itself would write the site's row inside the rolled-back proof when it is on. Not changed (the door is the thing under proof); named for the supervisor.
2. File 1's proof (c) counts the site's rows (`count(*) … WHERE country_code IS NULL` is 6): a count of rows the proof did not plant, not matched by the census pattern. It holds on the database file 1's `DO $pre$` accepts (the four seeded dials and the two it adds). Not changed; a judgment call for the supervisor. File 1's line 208 (`screening_dial('appeal.window_days')`) reads the two rows that same file inserts at its line 123, so it is classed `planted key`.
3. File 10 reads the appeal's ad for the lock from `screening_appeals.listing_id`; the table's check makes it non-null exactly for listing items (the only kind today), so an appeal of another kind would lock nothing. Named, not changed.
4. Step 4's two gains (answer 6, (v) and (vi)) are read; nothing is built. For (v): a search of the ten files (`rg --pcre2 "admin_(set|seal)_screening_dial\(''?(?!e2e_mig_)[a-z]"`) finds no call of a dial-writing door whose dial literal does not start `e2e_mig_`; `admin_open_screening_market` and `admin_stop_screening` take no dial argument. For (vi): not checked here; step 4's census owns it. `screening_appeal_close_core`'s callers all hold the ad's lock after file 10 by the ruling's own census; not re-read here.

## Records

INC-1480 — the decision door locked an appeal before its ad, the reverse of every writer, and the ask door opened an appeal with no lock on the ad; found by the executor (F2) and by the supervisor's lock census; FIXED by file 10; its prevention is file 10's proof of the order and step 4's `lock-order` rule (answer 6). INC-1478's remainder — proofs of files 5, 6 and 8 still wrote or expected a site row; FIXED by answer 3; its prevention is step 4's rule (answer 6). DEC-566 — the lock-order law of answer 2 and the allowance of answer 4.
