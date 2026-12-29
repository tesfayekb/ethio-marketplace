RULING — cursor-wider-market-files, final report: accepted, AT-62 included; one proof made short enough for ethio-prod (INC-1967, the supervisor's miss), one push. Base: cursor/wider-market-files 320b9c5c9

**MODEL — Claude Sonnet 5.5, in the SAME Cursor chat.** One patch, one proof run, one push.

Save this ruling byte for byte as `docs/governance/briefs/cursor-wider-market-files-ruling-3.md` (new; scripted copy, saved bare; sha256 equal to `expected.txt`'s). Tier A.

1. AT-62: ACCEPTED. The task widened the row that the test reads, so the red was this task's own, and ruling 2 item 6 gave it to you. The pattern is as strict as before. The rest of the report is accepted as read.

2. WHY THERE IS ONE MORE STEP. File 14's proof builds the examples answer about 17 times with the builder of file 14. On ethio-staging the whole file took 23.8 s. On ethio-prod one build takes 12.4 s (read again on 29 Dec), so the proof would run for about 211 s, and a statement ends there at 120 s: the apply would stop with thirteen files in and two out. The fifteenth file replaces the builder one file too late to help. Your estimate for file 15 (about 50 s) agrees with the supervisor's.

3. THE CORRECTION, one commit: `git apply` the file `file-14-proof.patch` from this ruling's folder (sha256 3be821496c0d29884fb6f0f20a1d2df61c3688345008cc8c2a443d8e55746970). It adds nine lines to the proof of `supabase/migrations/20261229151300_8a1a9bac-a6bd-4529-88b9-ffd342d8a332.sql` and nothing else; the file's sha256 is then `d6872cf508a9b9319d840bbdfc156284fccc0c5289594ab6147ff66c91e7ee67`. After the first comparison with the real builder over the whole tree, the proof narrows the builder to its own scratch category, inside the block that rolls back, and refuses when the narrowing did not take. The hold is what the later steps prove, and they prove it as before. DEC-345 allows it: every schema statement, the mark and every grant stay byte for byte, and ethio-prod does not hold the file. ethio-staging holds the file already and is not touched; the mark there stands.

4. `bun run db:proof --fresh` with the corrected file. A red whose cause is the patch is a STOP, with the failing line; change no other SQL.

5. THE REPORT, in place, before the push: section 9, row 14's sha256 and the two last lines of the new db:proof; section 10, one line (file 14's proof corrected under DEC-345, ruling 3); section 11, a line that this push's run is read in the pull request; section 12, the sentence on file 14's time; section 14, item 7 below. Prettier on the touched documents.

6. ONE push, the ruling, the patch and the report together; then `gh pr checks 284 --watch --interval 60`. Say the task is done when every check is green. No report commit follows it. Dev has moved to 469d84482; your branch merges with it without a conflict, so do nothing for it.

7. RECORDS, word for word beside your own bullets:
   - "INC-1967 opened and closed by ruling 3: file 14's proof ran the old examples builder about 17 times, about 211 s on ethio-prod against a statement's 120 s; it now runs it over the whole tree twice."
   - "S1578: the supervisor held both numbers, the builder's cost on ethio-prod and the file's time on ethio-staging, and did not multiply them; `apply-time.py` of the supervisor refuses an ethio-prod apply without each file's time."
   - slip: the push hook twice refused a push because the report was not committed yet; neither push went out.

SEEDED GATES: none — the proof runs on its own scratch rows and no dial or switch stands before it.

EVERY MARKET: no text or check here names a country, a language or a currency.

CHECKED (cursor, base 320b9c5c9, head 320b9c5c9+edits): `301 test files run, Tests  1570 passed (1570);typecheck, format check and lint OK on the whole tree` — `presend.sh` on a worktree of 320b9c5c9 holding the patch; `scripts/check-migrations.sh` passes on the corrected file; the nine lines run on a scratch database of the supervisor's own (output: `full builder walked|169`, then `narrowed builder walked|1`); your run [52428182436](https://github.com/tesfayekb/ethio-marketplace/actions/runs/52428182436) judged the branch merged with dev 469d84482, every job green. `bun run db:proof` is yours: the supervisor cannot run it.
