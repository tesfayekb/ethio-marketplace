RULING — cursor-s5-e, stop 1: your two MAJOR findings and finding C are right; file 2 is corrected before any apply. Base: cursor/s5-e 0a569fc290d48865fc55b8e94dd09d6f89eb3c7a

**MODEL — Claude Sonnet 5.5, in the same Cursor chat.**

RED LAW: rule 00's THE RED LAW governs this push: `bun run checks` whole before it; at most one fix push after a red; a test that existed at the base is not edited to turn it green; no retry, planted row or raised timeout in place of a named cause.

FLAGS: the brief's stand; `migration` for the corrected file.

continue

PREVENTION
- CAUSE (MAJOR A; class: a loop's bound taken from a list that may be NULL): `LEAST` passes over a NULL, so a search with no word to ask began the phrase loop with no words. FIX: the bound reads an empty list as none. PREVENTION: a line of file 2's proof asks six such searches; the supervisor's own tool now asks every function a visitor's words reach with odd shapes before a task that redeclares one is sent.
- CAUSE (MAJOR B; class: a new kind of answer its reader does not drop): a word whose category has no ad was called `category`, and `search_page` drops the kind `none` alone. FIX: such a word, and such a phrase, is read on by the older rules, as if no category named it, so it is corrected, found by its beginning, or dropped as before. PREVENTION: three rows of the proof read its kind, and one asks `search_page` for that word beside a word an ad holds.
- CAUSE (finding C; class: a loop's variable read after the loop that set it): a held phrase's size was read from a variable the word loop writes. FIX: the size is kept beside the held words.

DECISIONS
1. `c5w-2-words-fix.patch` (sha256 e6d075d8f97ece03f6a3b9834fef7f8495e63cfb659d91227d12caf95b1c9d08) changes two files: `supabase/migrations/20261229100100_b94e7a13-08d6-4f2c-9a51-e3c7206fb85d.sql` in place (its new sha256 feaf5904f626802ac4d9f012ede16f7cc40df5db7177722ab5f1fa5c10f36afa; the mark stays 20261229120100; `search_query(text)` becomes f19c7a478f692b99ff1bb8631100b7ba, every other body stays) and one sentence of `docs/features/search.md`. In place, because no file of this lane has been applied anywhere but on throwaway databases. Files 1 and 3 do not change.
2. Finding D stands as built: `live` says an active ad stands in the category in any market. A screen that offers a category counts its ads itself; a category with nothing in the place looked at and ads farther out is meant to stay (DEC-868).
3. Finding E is INC-2028, for the next lane that opens `src/server/route.ts`: no dial read before the body carries `only` today.
4. Findings F and G change nothing: each file holds one concern, and a later file of a concern already split would read a half-made finder.
5. You ran nothing against staging and changed no file at STEP 2. Both were right.

STEPS
1. `git fetch origin`; the branch stands at the Base. Save this ruling as `docs/governance/briefs/cursor-s5-e-ruling-1.md` (new) by the scripted copy.
2. `git apply --check c5w-2-words-fix.patch`, then `git apply c5w-2-words-fix.patch`, one commit. A hunk that does not apply is a STOP with the refused hunk.
3. `bun run db:proof --fresh`: PASS with three files. A difference is a STOP.
4. STOP 2, a migration stop: `docs/governance/reports/cursor-s5-e.stop-2.md` (new) with db:proof's last line, the new md5, file 2's new sha256 and the pairing lines "apply 6d0c2b8f → expect mark 20261229120000; apply b94e7a13 → expect mark 20261229120100; apply 2f71c5e8 → expect mark 20261229120200"; push; STOP. The apply on ethio-staging and its read-back follow, then `continue`.
5. After `continue`: the brief's STEP 4 and the OWED RUN, as written.
6. The brief's STEP 5.

STOP REDS at STOP 2: the staging preflight alone, until the apply; no other red.

THE BASE'S RUN: CI run 52205000605 on the Base ended failure in one job, `E2E preflight (migration parity, staging)`, which waits for the three files. It is the red the brief named, and it is not re-run.

OPEN PULL REQUESTS: none beside #279. #278 merged into dev since your census (dev is 048be6974); it shares no file with this lane and the trial merge is clean.

NUMBERS: INC-2025 (MAJOR A), INC-2026 (MAJOR B), INC-2027 (finding C) and INC-2028 (finding E), assigned here, in the report's Records with this ruling's decisions. The lane writes none into a shared ledger (DEC-346).

EVERY MARKET: nothing here names a country, a language or a currency; a word of one market still asks for that market's ads alone.

Also read by the supervisor: The branch at 0a569fc29 equals the packaged patch but for the brief, the stop report and the roadmap's line. Both faults were reproduced on a schema replayed from the Base's migrations; there the corrected file ran with its proofs between files 1 and 3, and the odd-shape reads of the search's functions were all answered. The patch applies to the Base and gives the judged files. Not run here: the browser tests.

CHECKED (cursor, base 0a569fc29, head 0a569fc29+edits): `297 test files run, Tests  1560 passed (1560);bun run checks --no-tests: checks: 38 PASS · 0 FAIL · 32 NOT RUN · 745s · --no-test`
