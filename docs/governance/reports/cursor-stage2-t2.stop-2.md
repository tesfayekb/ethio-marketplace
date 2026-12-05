STOP — cursor-stage2-t2, by ruling 1 (docs/governance/briefs/cursor-stage2-t2-ruling-1.md): file 3's md5 reads without the carriage return, the guard that refuses the class
DONE: ruling parts 1, 2, 3 and 5 (the ruling saved at `331493d3a`, sha256 `a4d273fbdcc52146591b9285c0b611851520e682bc59fe0638dda53be6c8c2d0`, equal to the carrier's `expected.txt`; file 3 corrected in place; the guard, its reader, fixtures and tests); part 4 accepted as named, nothing done for it
LEFT: steps 4 to 7 of the brief (the types patch, the five manifest lines, the lint baseline and the test's list, TR-46 and TR-47, the feature document, the checks, the owed browser run, the self-review, the one push, the report with §14 Records), after the staging apply and ruling 2
CI: not yet run on this commit. The last completed run read before the work was the ruling's own: CI run 47499301984 on `23f8f4c17` (the guards job red on check-doors' ten findings, the staging preflight red "STAGING BEHIND", both as the ruling names them); I did not re-read it.
FILES: `git diff --name-only 23f8f4c17` at the head of this push (the stop report itself comes in the commit after it):
docs/features/ci-guards.md
docs/governance/briefs/cursor-stage2-t2-ruling-1.md
scripts/check-migrations.sh
scripts/conformance/migration-reader.test.ts
scripts/conformance/migration-reader.ts
scripts/conformance/wired.test.ts
scripts/fixtures/bad-raw-md5-example.sql
scripts/fixtures/good-raw-md5-example.sql
supabase/migrations/20261205090200_a28bed6c-7122-4964-8d52-7aed48b69105.sql

## 1. Your question (ruling part 1)

(a), as built (DEC-579): nothing changed. Proof (c) c3b stays as written.

## 2. File 3, corrected in place (ruling part 2)

`supabase/migrations/20261205090200_a28bed6c-7122-4964-8d52-7aed48b69105.sql`, new sha256 `b8c3e470e39ffdcbbf692475ff6344f16b0aaa5d4dbe9a0c11e7d81139c93677` (it was `c540c3ccde4bc0dc71997cc4361fe867bd1ef7729405c8a9e6e808562b561ba1`). Files 1 and 2 are unchanged: `4af17039eb26c71a4c66b28381120a16109175d6c6046fb846a5a8993908661c` and `75532862b703acf673024043d7388d09baaf072e0f7cbfcccc721c01253a0c9d`. Marks as before: `20261205100000`, `20261205100100`, `20261205100200`.

The diff against `23f8f4c17` (`git diff -U0 23f8f4c17 -- supabase`), two hunks, nothing else; the two md5 literals, the body, the header, the grants and the mark are as read:

```
@@ -14 +14 @@ BEGIN
-     OR (SELECT md5(p.prosrc) FROM pg_catalog.pg_proc p WHERE p.oid = 'public.security_lints()'::regprocedure) <> 'f0e94187c34303e7a846775f129a42ab' THEN
+     OR (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_catalog.pg_proc p WHERE p.oid = 'public.security_lints()'::regprocedure) <> 'f0e94187c34303e7a846775f129a42ab' THEN
@@ -125,2 +125,2 @@ BEGIN
-    IF md5(v_src) <> '4786ac7af0fdd20ebfc5c2f864b3f5c3' THEN
-      RAISE EXCEPTION '(a) security_lints: the body is not the one this file declares (md5 %)', md5(v_src);
+    IF md5(replace(v_src, chr(13), '')) <> '4786ac7af0fdd20ebfc5c2f864b3f5c3' THEN
+      RAISE EXCEPTION '(a) security_lints: the body is not the one this file declares (md5 %)', md5(replace(v_src, chr(13), ''));
```

The file is generated from the same scratch generator as before (`/tmp/ethio-scratch/cursor-stage2-t2/gen3.ts` and `proof3.sql`, both given the same two edits), so the body is byte for byte the one the 23f8f4c17 file held.

`bun run db:proof --fresh`, last line, on the final tree: `db:proof PASS (production-shaped) — applied 611/611, the turn's 5 file(s) applied after the reference rows were planted, acceptance check OK (137 write doors), CLI 2.120.0, cold, 62 s` (the ordinary pass: `db:proof PASS — applied 611/611, acceptance check OK (137 write doors), CLI 2.120.0, cold, 61 s`).

One more run, my own and not asked for: file 3 rewritten with CRLF line ends (`sed 's/$/\r/'`, 173 carriage returns), the way the SQL editor's paste carries it, then `db:proof --fresh`: both passes green (611/611). The file was put back from the saved copy and `cmp` confirmed it equal to the committed one (sha256 above). I did not run the 23f8f4c17 version of file 3 with CRLF, so that it refused is the ruling's reading, not mine.

## 3. The guard (ruling part 3)

Where it lives: `scripts/check-migrations.sh` (the block after the spanning-literal guard) calls the migration reader's new mode, `bun "$MIGRATION_READER" --raw-md5 <files>`; the reading is `rawBodyMd5s` in `scripts/conformance/migration-reader.ts`. The floor is `RAW_MD5_FLOOR`, default `20261205090000`, read from the file's stamp as `SPANNING_LITERAL_FLOOR` is; files below it (the landed `20261120030200` among them) are not read.

What it reads (comments blanked, `DO` blocks included, since the proofs are in them): every `md5(…)` call; the call is a finding when its argument is not `replace(…, chr(13), '')` AND it is compared with a 32-hex-digit literal, in one of the forms that exist in the tree: the call's own `)` then `<>`, `!=` or `=` then the literal; the `)` of a sub-select the call opens (`(SELECT md5(p.prosrc) FROM … ) <> '…'`, file 3's line 14), cut at the statement's `;`, `THEN` or `LOOP`; or the literal and the operator just before it (`'…' = md5(…)`). An md5 compared with a variable, an md5 that is no comparison, and the words in a comment are not findings. Its output line carries the file, the line and the carrier law's words: `<file>:<line>: an md5 of a body is compared with a literal without removing the carriage return — read md5(replace(<the body>, chr(13), '')): a proof's verdict never depends on how its file is carried (INC-1089, rule 30's carrier law)`.

Its test sits beside the reader's: `scripts/conformance/migration-reader.test.ts`, MGR-20 (the planted bad fixture `scripts/fixtures/bad-raw-md5-example.sql`, three findings at lines 8, 11 and 14, one per form; the good fixture `good-raw-md5-example.sql`, none) and MGR-20b (a `replace` that removes another character is found; `chr(13)` is not). The script's own self-test runs both fixtures and a reader that cannot run (INC-1207); `scripts/conformance/wired.test.ts` names the mode's call (K3). `docs/features/ci-guards.md` has a paragraph for it. No pattern is built from text (CF-PATTERN-4 asked for that once, and the reader's patterns are literals now).

RED FIRST. The guard, with file 3 as it stands at `23f8f4c17` (the three guard files in place, the migration file not yet corrected), `bash scripts/check-migrations.sh` exit 1:

```
Raw-md5 guard self-test OK (the bad fixture is refused, the good one passes, a reader that does not finish fails).
Raw-md5 guard FAILED:
supabase/migrations/20261205090200_a28bed6c-7122-4964-8d52-7aed48b69105.sql:14: an md5 of a body is compared with a literal without removing the carriage return — read md5(replace(<the body>, chr(13), '')): a proof's verdict never depends on how its file is carried (INC-1089, rule 30's carrier law)
supabase/migrations/20261205090200_a28bed6c-7122-4964-8d52-7aed48b69105.sql:125: an md5 of a body is compared with a literal without removing the carriage return — read md5(replace(<the body>, chr(13), '')): a proof's verdict never depends on how its file is carried (INC-1089, rule 30's carrier law)
```

GREEN, after part 2, `bash scripts/check-migrations.sh` exit 0, the guard lines as printed:

```
Born-closed guard OK (floor 20261007143529).
Definer guard OK.
Self-marking guard OK (floor 20260817054246).
Public-surface guard self-test OK (a grant whose object a later file drops is no offender; without the drop it is).
Public-surface guard self-test OK (a GRANT then REVOKE in one file is closed; a REVOKE then GRANT is open).
Public-surface guard OK (floor 20261003215043).
Real-row proof guard OK (floor 20261007000000).
Spanning-literal guard self-test OK (the bad fixture is refused, the good one passes, a reader that does not finish fails).
Spanning-literal guard OK (floor 20261109000000).
Raw-md5 guard self-test OK (the bad fixture is refused, the good one passes, a reader that does not finish fails).
Raw-md5 guard OK (floor 20261205090000).
Random-text guard self-test OK (the bad fixture's four lines are refused, the good one passes, a reader that does not finish fails).
Random-text guard OK (floor 20261115000000).
Migration guard OK.
```

Files 1 and 2 read clean by the guard (every md5 they compare reads `replace(…, chr(13), '')`), so it judges nothing but file 3's two lines.

## 4. The checks I ran

- `bun run typecheck`, `bun run lint`: clean.
- `bunx vitest run scripts --maxWorkers=2`: 185 files pass, 1 fails with 2 tests, `DOORS-4` and `DOORS-6` of `scripts/doors/check-doors.test.ts`: red at the base, for the five manifest lines and their callers that the brief's STEP 4 owes (ruling part 4, not re-run to turn them green). One more red showed up in the run before my last edit, `CF-PATTERN-4` (two `new RegExp` in my first reader code); fixed at its root (the patterns are literals) and green in the run above.
- Not run in this stop: `bun run checks` whole, any browser test.

## 5. Findings (reported, not fixed; K2)

- The guard reads an md5 compared with a 32-hex literal; an md5 compared with a literal held in a variable first (`v_expect text := '…'`, then `md5(…) <> v_expect`) is not read, as the ruling's "literal" says. Files 1 and 2 use that form with the stripped argument, so they are right; a later file that wrote the raw argument against a variable would pass the guard. Named, not widened: the census (`git grep` of the raw comparison over `supabase/migrations`, the ruling's own read) found file 3 and one landed file below the floor only.
- New mechanism, K3: the guard is a `check-migrations.sh` block with its reader mode, planted fixtures and test, like the spanning-literal guard it follows; its register row and changelog line go in §14 of the final report (the records turn writes them).

## Scratch (the operator's to remove)

`/tmp/ethio-scratch/cursor-stage2-t2/`: as in stop 1, plus `redfirst/file3.23f8f4c17.sql` (the file as the ruling read it), `redfirst/file3.final.sql`, `redguard.log`, `dbproof-s2.log`, `dbproof-crlf.log`. Browser tests: none run in this stop.

apply 1e9af69c → expect mark 20261205100000
apply 4dccc259 → expect mark 20261205100100
apply a28bed6c → expect mark 20261205100200
