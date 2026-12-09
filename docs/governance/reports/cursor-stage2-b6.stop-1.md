MIGRATION — cursor-stage2-b6 part A+B: six migrations — a doubted photo read by the second AI (files 1 to 5) and the translate door's `flagged` answer (file 6)
DONE: steps 0, 1, 2 and 3 — the lane (branch `cursor/stage2-b6` from `origin/dev` `8c48dedca`, the brief and its data file saved, roadmap line 3 names the brief; commit `5e77466a0`); the census (below); the six migrations (commits `9183fee4c`, `7b172b5d0`); the pre-stop scan, `check-migrations.sh`, the whole laws and `bun run db:proof --fresh`, all on the final tree.
LEFT: steps 4 to 7 — the app side in the second chat after the supervisor's `continue` (the types patch, `readObject` with SOR-1 to SOR-5, the worker's `photos` dependency, the tasks' images and version 2, instructions from the data JSON, the answer's `photos` word, the `photos` box and the stand-in, the translate route counting `flagged` from its writes, SDP-1 to SDP-12, RFL-4 and RFL-5, CF-RDP-1 to CF-RDP-3, CF-STORAGE-READ-1 to CF-STORAGE-READ-3, the rules-version bump, `bun run checks`, the report). Nothing of the app side is started.
CI: base `8c48dedca` (`origin/dev`, not moved since the brief's base: `git diff --name-only 8c48dedca origin/dev` is empty) — `ci-status.md` first six lines: Commit `8c48dedca59f90dc36f9c6d84e057d023c20c564` (short `8c48ded`); Conclusion **SUCCESS**; Completed (UTC) 2026-12-09T16:27:28Z; Run https://github.com/tesfayekb/ethio-marketplace/actions/runs/48346886887. No pull-request run exists yet; this branch has not been pushed before this stop.
FILES (`git diff --name-only 8c48dedca`, plus this report, which is committed on its own):
docs/governance/briefs/cursor-stage2-b6-data.json
docs/governance/briefs/cursor-stage2-b6.md
docs/governance/reports/cursor-stage2-b6.stop-1.md
roadmap.md
supabase/migrations/20261209174000_f3f8167d-7eb6-4227-89be-bcc4b24991c5.sql
supabase/migrations/20261209174100_1b227e86-bb43-43a6-a9de-3f55c058864c.sql
supabase/migrations/20261209174200_e5900dd6-4e27-46c2-b339-a9dcde5068d7.sql
supabase/migrations/20261209174300_09c05624-871e-4790-8aef-fc0fef2a82e5.sql
supabase/migrations/20261209174400_5c2a5a25-0ee0-45be-aab3-100f593282bb.sql
supabase/migrations/20261209174500_cfa6ec5f-6282-4103-b943-af8bc06948e7.sql

## What I ask of the supervisor

`continue` for the app side, after reading CORRECTIONS C1 to C7 and the three DEPARTURES below. Nothing in them blocks the build; C1 (a sixth file the brief did not list) and C2 (a one-time change of every photo-carrying ad's fingerprint) are the two that need a ruling on the record, not only a read.

---

## THE SIX FILES

Every file: one concern, self-marking (the mark is the last statement, after the REVOKE/GRANT closers), a pre-check that reads the previous mark and the live md5 of every body it redeclares, a post-check that PUTS THE NAMED CHANGES BACK in the new body and requires the old md5, and one `DO $proof$` block on scratch rows under a sentinel rollback. All bodies are written out whole, `replace(…, chr(13), '')`-stripped on both sides, no compared literal spanning a raw line break. No file is applied by me anywhere; the only database any of them touched is `bun run db:proof`'s throwaway 127.0.0.1 stack.

| # | file | sha256 | mark |
|---|---|---|---|
| 1 | `20261209174000_f3f8167d-7eb6-4227-89be-bcc4b24991c5.sql` | `f1fe869ef6e3056dda57c98b25968c302917e04788370464cd72ec17d0cad080` | 20261209190000 |
| 2 | `20261209174100_1b227e86-bb43-43a6-a9de-3f55c058864c.sql` | `d68abcad6c47f4d15af8dfd82fe056b2a81cf4bc9b13cfe395d8d2fc781de052` | 20261209190100 |
| 3 | `20261209174200_e5900dd6-4e27-46c2-b339-a9dcde5068d7.sql` | `5a26ac544f327c461d0502b4937e034625f36defdb9ad536bfc75415d26986bf` | 20261209190200 |
| 4 | `20261209174300_09c05624-871e-4790-8aef-fc0fef2a82e5.sql` | `4d936f83d8d44fbabff62b6df2ee19077603c846db2802e767774bfd429333e7` | 20261209190300 |
| 5 | `20261209174400_5c2a5a25-0ee0-45be-aab3-100f593282bb.sql` | `944044ca9187984ff2af04e4a05236a75fd7b1b48d9524b16e6c41c469f84f9f` (after CORRECTION R1; it was `a4c1d8340b652f66ad5ebd9ea9136d0189d3964815e3a883d3b3818907354a43` at `3a506064d`) | 20261209190400 |
| 6 | `20261209174500_cfa6ec5f-6282-4103-b943-af8bc06948e7.sql` | `eb00c38dc0eb6581c3ff47fdf5a82dd14cad620998d5d6315fdec081e703e7c0` | 20261209190500 |

(sha256 from `sha256sum` over the committed files at `7b172b5d0`; the ledger's newest mark before this stop is `20261209070600`, each pre-check of file 1 names it.)

### Apply pairing lines

```
apply f3f8167d → expect mark 20261209190000
apply 1b227e86 → expect mark 20261209190100
apply e5900dd6 → expect mark 20261209190200
apply 09c05624 → expect mark 20261209190300
apply 5c2a5a25 → expect mark 20261209190400
apply cfa6ec5f → expect mark 20261209190500
```

Apply them in file-name order; each pre-check refuses an out-of-order apply by naming the mark it needs.

### Old and new md5 of every redeclared body (the pre-check requires the old; the post-check puts the named change back and requires the old again; the new is what a later file's pre-check reads)

| file | function | old md5 (newest declaration) | new md5 |
|---|---|---|---|
| 1 | `screening_fit_ok(jsonb)` | `19e1d03f4e705e93a71feff2d4c20d42` (`20261209050100_c1a10001-…`, C-1 file 1, its only declaration) | `7d0f890338915028dff0cb6515c83b5a` |
| 2 | `screening_material(text, uuid)` | `c390f06bd0688e3dee43cd73f82323f4` (`20261203150100_c4f51cd8-…`) | `969fd7e39ceb5eb31d0a04e64195e263` |
| 4 | `screening_record(…)` | `ee043849b6c77b67c578ced287dfa520` (`20261209050400_c1a10004-…`, C-1 file 4) | `e0ea7f93eb7367253b7fb074a118c24d` |
| 5 | `screening_apply(uuid, uuid)` | `78aa26d4162f36b9d7fbb238c39ded95` (`20261209050400_c1a10004-…`, C-1 file 4) | `d005967889ef6626705882867a81b360` (after CORRECTION R1; it was `e49bb6473e63f7c91be64baecc9e7c4c` at `3a506064d`) |
| 6 | `admin_machine_translation(text, text, text)` | `f4d4637aac17e1c5bac162fe8723c077` (`20261114113500_1dd7586c-…`, F1-3) | `9bf4bb40691a77a149306919afede5ca` |

File 3 redeclares no body (a CHECK). Every old md5 was reproduced locally by reversing the named change on the new body before any file was committed; no later migration redeclares record, apply or the door (checked: C-1 file 4 and F1-3 are the newest declarations). File 5's body was unchanged by the deparse fix below (only its pre-check changed); ruling 1's CORRECTION R1 then changed the body once more, so its new md5 is `d005967889ef6626705882867a81b360` and the earlier `e49bb647…` no longer applies; the post-check passed on the corrected tree.

### Per file: objects, proofs

**File 1 — `screening_fit_ok(jsonb)` (the fit rule; the verdicts CHECK follows it).** Redeclared whole: the keys allowed are `category` and `photos`; `category` is required, `photos` is optional and one of yes / no / unsure; any other key and any other photos value (null, array, number, boolean, another word) is refused, and a fit past 256 octets is refused as before. The `screening_verdicts` CHECK calls the function, so it widens with it and needs no statement of its own (C6). Proofs: (a) the object (closed to browser roles, immutable, search path pinned, body the one declared, the CHECK stands and is validated); (b) the rule by what it accepts and refuses — category alone, category with photos in each of the three words, and the refused shapes listed in the file; (c) the CHECK agrees with the function on a scratch verdict, row by row (an accepted fit is written, a refused one raises 23514 and writes nothing).

**File 2 — `screening_material(text, uuid)`.** Each photo in the judge part gains `doubted` (an OPEN review whose label is not `held`: `r.photo_id IS NOT NULL AND r.decided_at IS NULL AND r.label <> 'held'`, from a LEFT JOIN to `listing_photo_reviews`), and a doubted photo alone carries `card` (`{partition, key}` from its stored `paths.card`, `null` when the path is absent or not text; extra stored keys are not carried). A photo that is not doubted has no `card` key. Proofs: (a) the object; (b) one scratch ad with seven photos covering doubted (unsure) with a card, doubted (not_right) with no card in its paths, held (not doubted), a decided review (not doubted, its label still the check), no review, doubted (fail, a stored code), doubted with a card whose key is not text — each photo's object compared key for key, the judge part keeps its eight keys and the material its two, an ad with no photo holds an empty list; (c) the fingerprint moves when a review is decided (the photo stops being doubted), is stable between two reads, and the claim's material carries the same photos.

**File 3 — the decision CHECK (census correction C1; not in the brief's list).** `listing_photo_reviews_decision_check` dropped and made again as `CHECK (decision IN ('allowed', 'approved_with_ad', 'second_ai'))`. `listing_photo_reviews_decided_check` (time and word null together) is untouched. Pre-check: file 2's mark, the table, the decision CHECK read by its catalog COLUMNS (validated, on the `decision` column alone — see the deparse note below), the decided CHECK. Proofs: (a) the CHECK stands, validated, on the decision column alone; the decided CHECK stands; the table's grants are unchanged in kind (no INSERT / UPDATE / DELETE for anon or authenticated, ALL for the service role); (b) by value, one scratch photo's review row at a time: each of the three words accepted with a time; `second_ai` accepted with `decided_by` null; a stranger refused 23514; a word with no time and a time with no word refused by the decided CHECK (23514).

**File 4 — `screening_record`.** One block after the `badValue:code` check: a code whose box is `photos` is admitted only at the passes `second` and `appeal`, and only when its evidence is exactly `photo N` of a photo the material marks doubted; anything else answers `badValue:evidence` with nothing written (the job and the verdict count unchanged). A code of another box is recorded as before; `fit.photos` is carried as sent. Proofs: (a) the object; (b) admitted — on a scratch ad with five photos, a photos code naming photo 1 and one naming photo 4 recorded at second and at appeal (the verdict holds the codes and `fit.photos` as sent, the job moves to apply); a code of another box naming photo 2 as evidence recorded as before; a fit with photos yes / no / unsure recorded, a photos word that is none of the three or photos without category `badValue:fit`; (c) refused, each `badValue:evidence` with the job's row and the verdicts exactly as they were — a held photo, a never-reviewed one, a decided one, a label no photo holds, the label with another case, spacing, zero padding or a line break, a bare number, an empty text, one good code beside one bad one, and the doubted label itself at the passes `rules` and `first`; a photos code that is not on the rulebook is `badValue:code` (the earlier check answers first, order proven).

**File 5 — `screening_apply`.** One block after the hold block, before the `screening.apply` audit: when the applied verdict is of pass `second` or `appeal`, its decision is `pass` or `reduce` and its fit holds the photos word (CORRECTION R1: `coalesce(v_verdict.fit ? 'photos', false)`), every doubted photo of the ad that no `photos` code names by its label is shown — `listing_photos.unscreened = false`, its review row decided now (`decision = 'second_ai'`, `decided_by` NULL) — and one audit row `screening.photos_shown` names the verdict, the job and the shown photo ids. A photo a code names stays hidden with its review open. The shadow branch returns above and changes no photo; a refusal, a hold, the first judge's pass, a person's pass and a verdict whose fit holds no photos word show nothing (R1). Proofs, with the switch on and a service-role caller (every verdict planted with a fit holding a photos word, the three words yes, no and unsure spread over the cases, except the four no-word cases of R1 below): second pass with no code (photos 1 and 4 shown); naming photo 1 (4 shown, 1 hidden and open); naming photo 4; naming both (none shown, the ad still moves live); a code of another box; reduce; refuse; hold; first pass; a person's pass; an ad with no photos; an appeal job (overturned); and the shadow and stale branches (no photo changes). A photo-state string `order:unscreened:review` is compared whole. The audit row is checked to be written once.

**File 6 — `admin_machine_translation` (Part B, INC-1561).** The answer on success becomes `{ok: true, flagged: <the row's flagged after this write>}`, read from `ui_translations` for the key and language in the same call after the core has set it. Refusals are unchanged (`baseLocked`, `permissionDenied`, `unknownKey` — the manifest line and the generated door codes need no edit). Grants restated: closed to PUBLIC and anon, open to authenticated and the service role. Proofs: (a) the object; (b) as a scratch staff holder of `translations:machine` with a second-factor session: a write that keeps the base text's placeholders answers `flagged: false` and the row reads false; a write that drops one answers `flagged: true` and the row reads true with its note; a clean write after it answers false (the row's flag after this call, never the earlier one); the answer holds exactly the keys `flagged` and `ok`; the `translation.machine` audit row of each write is written once; (c) refusals stand with no `flagged` key, no row written and no revision: the base language (`baseLocked`), a key the base language does not hold (`unknownKey`), a caller with no role (`permissionDenied`).

### The pre-stop scan (rule 30), on every file

`pre-stop scan: 7 of 7, f3f8167d, 1b227e86, e5900dd6, 09c05624, 5c2a5a25, cfa6ec5f`

Points 1 to 3 (statement order, scratch keys against their CHECK patterns, literal types) are also what a clean apply on `db:proof`'s stack proves for these files, twice. Point 4: the one real singleton a proof touches is the base language in file 6, read through `language_code('base')` and used only as an argument (the expectation is the door's own refusal code, not that row's value); no proof's expectation is a real row's value. Point 5: every proof draws once (`gen_random_uuid()` into `v_hex`) and derives its tags from it; the scratch country and currency are the fixed `XZ` / `XTS` (K4, recorded in each file header). Point 6: files 1, 2, 4, 5 and 6 read the live md5 of each body they redeclare and the previous mark; file 3 (a CHECK) reads the previous mark and the constraint's columns. Point 7: every compared literal and the live body are `replace(…, chr(13), '')`-stripped, no literal spans a raw line break, one-line literals are joined by `chr(10)`; `check-migrations.sh`'s spanning-literal and raw-md5 guards ran green.

### Guard lines (`bash scripts/check-migrations.sh`, exit 0, on the final tree)

```
Born-closed guard OK (floor 20261007143529).
Definer guard OK.
Self-marking guard OK (floor 20260817054246).
Public-surface guard OK (floor 20261003215043).
Real-row proof guard OK (floor 20261007000000).
Spanning-literal guard OK (floor 20261109000000).
Raw-md5 guard OK (floor 20261205090000).
Random-text guard OK (floor 20261115000000).
Migration guard OK.
```

(Each guard's self-test lines also printed OK. None of the six files is named in any allowlist or in the guard's printed exceptions; I added no allowlist line.)

### `bun run db:proof --fresh` on the final tree (two passes, both PASS)

```
db:proof PASS — applied 654/654, acceptance check OK (143 write doors), CLI 2.120.0, cold, 79 s
db:proof PASS (production-shaped) — applied 654/654, the turn's 6 file(s) applied after the reference rows were planted, acceptance check OK (143 write doors), CLI 2.120.0, cold, 81 s
```

Last line: `db:proof PASS (production-shaped) — applied 654/654, the turn's 6 file(s) applied after the reference rows were planted, acceptance check OK (143 write doors), CLI 2.120.0, cold, 81 s`.

Proof is not vacuous: every file carries 14 to 24 `RAISE EXCEPTION` assertions and none carries a `NOTICE` or an early `RETURN`; and one planted failure — a single expected photo-state flipped in file 5's proof, on a working copy restored afterwards from `git show` — made `db:proof` answer `FAIL`, naming `file 5 proof (b) second pass naming photo 4: the photos are 1:f:second_ai|2:t:open|3:t:none|4:t:open|5:t:allowed (wanted …)`. The restored tree is byte-identical to the commit (`git status --short` empty, the sha256 list above computed after).

### The whole laws on the final tree (`bunx vitest run scripts --maxWorkers=2`)

First run on `9183fee4c`: one red — `scripts/conformance/proof-readers.test.ts` PRF-5 ("no DO block of a migration at or past the floor asserts a `pg_get_*def` text by LIKE"), five findings: file 3 lines 24 and 67 (three LIKEs) and file 5 line 30. Fixed at the root in `7b172b5d0` (below), not allowed: the law says no allowance exists. Last line of the run on the final tree:

```
 Test Files  193 passed (193)
      Tests  1154 passed | 1 skipped (1155)
```

No red at all, the staging preflight included.

---

## CORRECTIONS (to the brief's plan and to my own first drafts)

- **C1 — a sixth file the brief does not list.** The census (`definition`) found `listing_photo_reviews.decision` limited to two words by a CHECK written inline at the table's creation (`20261015113334_76db3ae0-…`: `allowed`, `approved_with_ad`), no later migration touching it. File 5's `UPDATE … decision = 'second_ai'` would be refused by it at the first shown photo (23514, the whole apply rolled back). File 3 widens the CHECK by the one word. The brief's covered item 5 asks for exactly this decision word, so the file serves the brief; the brief's list of migrations simply did not name it. Every reader of the table asks `decided_at IS NULL`, none reads the word (census below), so the widening changes no reader.
- **C2 — one-time change of every photo-carrying ad's fingerprint.** The fingerprint is the sha256 of the material, and file 2 adds `doubted` (and for doubted photos `card`) to every photo's object. So when file 2 applies, every ad with at least one photo gets a new fingerprint once. A job recorded or claimed under the old one answers `staleJob` and is closed stale / re-made by the existing paths; an appeal job whose content changed closes the appeal `upheld` with no verdict (DEC-564, `20261209050300` :91-98 and `20261209050400` :244). I did not read any database; the expectation that this touches no real appeal rests on the dial `auto_decide.listing` being seeded 0 for every market (`20261203150000_e2677799-…`) so no automatic refusal can have applied and no appeal can exist. The supervisor's read on ethio-staging and production settles it; the order of apply (file 2 before the app side) is the brief's.
- **C3 — `screening_apply` shows photos only for a verdict of pass `second` or `appeal` with decision `pass` or `reduce` (and, after ruling 1's CORRECTION R1, whose fit holds the photos word).** Defence in depth: through the routing a flagged answer is a refusal, so a live decision that names a photo is a planted or a later one; the door keeps the rule so that no route change can show a photo a code named. The doubted photos it shows come from `screening_material` (file 2) — the one definition of "doubted" — not from a second query, and the job's fingerprint match above them proves the list is the one the judge read.
- **C4 — `screening_record` refuses a `photos` code at any pass except `second` and `appeal`**, and at those only when its evidence is exactly `photo N` of a doubted photo. The refusal is `badValue:evidence`; `badValue` is a code the door already holds, `evidence` is a new DETAIL under it (the old body has no `door_refuse('badValue', 'evidence')`; the new one has exactly one). The record door is service-only and has no manifest line, so no manifest or generated-codes edit. Its callers, and the order they reach it: the worker (`src/server/screening/worker.ts` :51 first/second/appeal, :93 rules, :137, through `src/server/screening/doors.ts`) and the browser helpers (`e2e/helpers/screening-moves.ts`, `screening-judge.ts`), which record only `title`-box codes today, so nothing existing meets the new refusal. On any refusal the worker logs `screening job <id> <pass> refused <code>` and leaves the job; its lease then passes (`worker.ts` :40-42).
- **C5 — no types patch needed in this stop and no signature changes.** All six files keep every signature, return type, flag and comment; `src/integrations/supabase/types.ts` stays as it is until the app side's own patch step.
- **C6 — the verdicts CHECK widens through `screening_fit_ok`.** The brief's "the fit rule with the CHECK" is one statement here: the CHECK calls the function, so redeclaring the function is the widening (file 1's proof (c) shows the CHECK agreeing with it row by row). No `ALTER TABLE` on `screening_verdicts`.
- **C7 — `screening_claim` is unchanged.** It builds its answer from `screening_material`, so the doubted photos reach the claim by file 2 alone (proved in file 2 (c)).

## DEPARTURES

- **D1 — the deparse law cost one fix commit.** My first drafts of files 3 and 5 asserted the CHECK's deparsed text (`pg_get_constraintdef(…) LIKE '%second_ai%'`). PRF-5 refused them. `7b172b5d0` replaces it with catalog COLUMNS: file 3's pre-check and proof (a) require a validated CHECK of that name whose `conkey` is the `decision` column alone, and the three words are proven by VALUE in (b); file 5's "file 3 landed" check reads file 3's mark. One consequence to name: file 3's pre-check no longer reads that the old CHECK is the two-word one (the catalog has no column for a CHECK's words); the replacement is a drop and add of the whole CHECK, harmless if it already held the third word.
- **D2 — the marks were chosen at the first commit, not the second.** `9183fee4c` (the six files) is dated 17:52:50 UTC, so its marks are the hour rounded up (18:00) plus one hour (19:00) with +100 per file, as above. The fix commit `7b172b5d0` is after 18:00 UTC (the deparse law's red surfaced in the whole-laws run) and leaves every mark as it was; I did not re-stamp. If the supervisor reads rule 30 (G39) as asking for new marks for the fix commit, say so and I re-stamp all six files and re-run `db:proof` before the push — nothing has been pushed.
- **D3 — file sizes.** Rule 30: "a very large migration (about 25 KB or more) is split by concern into ordered parts". File 4 is 37.0 KB and file 5 47.4 KB after R1 (it was 42.0 KB) (file 1 15.4, 2 22.8, 3 12.5, 6 16.6; `wc -c`). Each is one function (one concern) whose body must be written out whole and whose proofs must sit in the same self-marking file; the bulk is the whole body and the proof. The same lane's landed files are larger (`20261209050400` 49.9 KB, `050500` 54.1 KB, `050600` 69.2 KB). A split of a function's proof from its body is not possible under "proofs in the file that declares". Reported for a ruling, not hidden.

---

## CORRECTION R1 — ruling 1, point 2: the apply door shows a doubted photo only on a verdict whose fit holds the photos word

Made in place in file 5 (applied nowhere, so no seventh file), by the first chat, after the supervisor's ruling `docs/governance/briefs/cursor-stage2-b6-ruling-1.md` (saved by scripted copy, sha256 `9afc9f50ff06c0489eb3f3336f773efb4495ad6ef69fe111ea19c0925422cb0f`, equal to the carrier's; commit `628501c13`). The rule: the door shows a doubted photo only when the verdict's judge was given the photos, and the record of that is the photos word in the verdict's fit (any of yes, no, unsure: the word records that the photos were read and is never a verdict on a photo). A second-judge or appeal pass whose fit holds no photos word moves the ad exactly as before and shows no photo: the doubted photos stay hidden with their reviews open and no `screening.photos_shown` row is written. This makes the brief's safety law (a photo the second judge did not see stays hidden) hold at the door itself, whatever worker recorded the verdict.

**The patch** `cursor-stage2-b6-file5.patch` (sha256 `f2e18c6b04a217f6bc97545a2bd276fbf4f6b1adfbe8ef2e16eee927bc9160c6`, equal to the ruling's) was applied with `git apply` from this repository (`git apply --check` first; the patch file is in the ruling's folder and is not in the repository). It changes: the block's IF line gains `AND coalesce(v_verdict.fit ? 'photos', false)`; the block's comment says the rule; the post-check's two put-back literals carry the same two lines; every copy of the body's md5 (the header, the post-check, proof (a)) is now `d005967889ef6626705882867a81b360` (three copies; none of the old `e49bb647…` remains). No other line of the body changed; the post-check still puts the named change back and requires the old md5 `78aa26d4162f36b9d7fbb238c39ded95`.

**Mine, in the same commit.** (a) The proofs: a helper `pg_temp.b6_fit(word)` plants a fit (the category alone when the word is null), `b6_live` and `b6_expect` take the verdict's fit, and every case now plants it explicitly. Every case that shows a photo holds a photos word, the three words spread over the cases (yes: second pass no code, naming both, appeal round 1; no: naming photo 1, a code of another box; unsure: naming photo 4, a reduce); the cases that show nothing for their own reason (refuse, hold, first pass, a person's pass, no photo, the shadow and the stale branch) also hold a word, so they still prove their own rule and do not pass for want of a word. The new no-word cases: a second-judge pass whose fit is null, one whose fit is the category alone, and a second-judge reduce whose fit is the category alone — each moves the ad (active, active, reduced), shows no photo, writes no `screening.photos_shown` row and leaves both doubted photos hidden with their reviews open (`1:t:open|2:t:open|3:t:none|4:t:open|5:t:allowed`); and an appeal pass with no photos word (the appeal block is now two rounds on two ads) closes the appeal overturned, lifts the ad live and shows none. (b) The file header's words (item 1 and a paragraph "THE VERDICT'S FIT MUST HOLD THE PHOTOS WORD"), the proof's own description, and the function's COMMENT (its own statement, outside the body's md5).

| | before (`3a506064d`) | after R1 |
|---|---|---|
| file 5 sha256 | `a4c1d8340b652f66ad5ebd9ea9136d0189d3964815e3a883d3b3818907354a43` | `944044ca9187984ff2af04e4a05236a75fd7b1b48d9524b16e6c41c469f84f9f` |
| `screening_apply` new md5 | `e49bb6473e63f7c91be64baecc9e7c4c` | `d005967889ef6626705882867a81b360` |
| mark (ruling 1, point 1, D2: no re-stamp) | 20261209190400 | 20261209190400 |
| apply pairing line | `apply 5c2a5a25 → expect mark 20261209190400` | unchanged |

**The scan and the checks, on the corrected tree** (files 1 to 4 and 6 are byte-identical to the stop's; their sha256 above stand):

`pre-stop scan: 7 of 7, 5c2a5a25` — the new statements are the proof's helper and cases (scratch rows only, one random draw, fits that pass `screening_fit_ok`, no real row's value as an expectation, the pre-check still reads the previous mark, file 3's mark and the live md5, no literal spanning a raw line break).

`bash scripts/check-migrations.sh`, exit 0:

```
Born-closed guard OK (floor 20261007143529).
Definer guard OK.
Self-marking guard OK (floor 20260817054246).
Public-surface guard OK (floor 20261003215043).
Real-row proof guard OK (floor 20261007000000).
Spanning-literal guard OK (floor 20261109000000).
Raw-md5 guard OK (floor 20261205090000).
Random-text guard OK (floor 20261115000000).
Migration guard OK.
```

`bun run db:proof --fresh`, both passes, PASS (run twice on these bytes; the second after the planted failure below, so that its last line is the one after the restore):

```
db:proof PASS — applied 654/654, acceptance check OK (143 write doors), CLI 2.120.0, cold, 86 s
db:proof PASS (production-shaped) — applied 654/654, the turn's 6 file(s) applied after the reference rows were planted, acceptance check OK (143 write doors), CLI 2.120.0, cold, 86 s
```

Last line: `db:proof PASS (production-shaped) — applied 654/654, the turn's 6 file(s) applied after the reference rows were planted, acceptance check OK (143 write doors), CLI 2.120.0, cold, 86 s`.

The new case bites: with the expectation of "second pass, fit null (no word)" flipped on a working copy (restored afterwards from a byte copy; its sha256 equal), `db:proof` answered FAIL with `second pass, fit null (no word): the photos are 1:t:open|2:t:open|3:t:none|4:t:open|5:t:allowed (wanted 1:f:second_ai|2:t:open|3:t:none|4:f:second_ai|5:t:allowed)` — the door left both doubted photos hidden.

Whole laws, `bunx vitest run scripts --maxWorkers=2`, on the final tree with nothing else running:

```
 Test Files  193 passed (193)
      Tests  1154 passed | 1 skipped (1155)
```

An earlier run of the same command, started while `db:proof`'s Docker stack was also running, had one red: `scripts/ci/lane-weights.test.ts` LWM-8 timed out at 5373 ms against its 5000 ms limit (a timeout, not an assertion; I changed nothing under `scripts/ci`). That file alone passes (11 of 11 in 3.8 s) and the whole run above is green; I name it rather than hide it, and I did not change the test or its limit. Reported as a finding: that test is sensitive to machine load.

The sections above ("The six files", "The whole laws on the final tree", "db:proof on the final tree") describe the stop at `3a506064d`; for file 5 this section supersedes them.

---

## STEP 1 — THE CENSUS

Commands run on the tree at `7b172b5d0` (`HEAD` of `cursor/stage2-b6`), which is the base `8c48dedca` plus the brief, roadmap line 3 and the six files; where a hit total is given it excludes the six files unless stated. I read no database and no staging project; where the brief names "the supervisor's read on ethio-staging", I read the repository's own newest declarations instead and say so.

**consumers (a)** — `rg -n "photos|forced_second|screening_fit_ok" src/server supabase/migrations e2e`: 1889 lines (src/server 100; e2e 389; supabase/migrations 1237 outside the six files). The readers that matter, by file:
- the material's photos, server side: `src/server/screening/claim-shape.ts:33` (type `photos: readonly { check: string | null }[]`), `:103` (`Array.isArray(value["photos"])`), `:120` (`photos.map(…)` — the claim's reader keeps `check` and drops every other key, so `doubted` and `card` are ignored until the app side widens it); `src/server/screening/rules-check.ts:104` (`judge.photos.some(photo => photo.check !== null && photo.check !== "")` — `forced_second`); `src/server/screening/worker.ts:95` (`forced_second: answer.forced_second`); `src/server/screening/judge-material.ts:24` (the photos never reach the judges' text).
- `forced_second`'s other readers are tests: `src/server/screening/rules-check.test.ts` (SJC-7 and neighbours, :99-:258), `worker.test.ts` (:191, :408-:437 SJW-12), `judge-material.test.ts:64`.
- `screening_fit_ok`: created by cursor lane C-1 file 1 (`20261209050100_c1a10001-…` :114, its only declaration before file 1 of this task); the files naming it or `forced_second` are `20261203150000`, `20261203150100`, `20261203150200`, `20261203150300`, `20261206150543`, `20261207075500`, `20261207075510`, `20261207075520`, `20261207075540`, `20261208025000`, `20261208025100`, `20261208140200`, `20261209050100` to `050400`, and this task's files 1, 4 and 5 (`rg -l "screening_fit_ok|forced_second" supabase/migrations`). No e2e file names `screening_fit_ok` or `forced_second` (e2e hits for `photos` are the upload and ad-page specs, not the judges).
- the judge answer's shape: `src/server/screening/judge-answer.ts` (`fit: z.object({ category: … }).strict()` — no `photos` word yet; its box pattern is `JUDGE_BOXES`, which has no `photos` box: `src/server/screening/judge-fields.ts:60-67` lists title, description, answers, price, place, category). Until the app side adds the word and the box, a judge answer carrying either is refused by the worker's own schema before it reaches the door; the door's new behaviour is not reached by any current worker path.

**consumers (b)** — `rg -n "flagRead|flagged" src e2e`: 215 lines. The readers of the translate route's answer: `src/routes/api/translate.ts:49` (the answer's doc), `:252-280` (the count and `flagRead`); the service `src/features/admin/translations/translations-service.ts:591-647` (`aiTranslate`: `flagged: number | null`, `flagRead === "failed"` or a non-number → null); the bar `src/features/admin/translations/ai-bulk-bar.tsx:91,142-181,305-309` (sums `flagged`, shows "?" for null); their tests `translations-service.test.ts:182-216`, `ai-bulk-bar.test.tsx:283,331`, `strings-page-states.test.tsx:175-179`, `src/routes/api/translate.route.test.ts` (TRR-6b :545, RFL-2 :553 and the `flagged: 0` answers at :323,354,387,525,606,775,791,858). Readers of the DOOR's answer: the route (`translate.ts:215`; only `error` is read today, and the route test's fake door answers `data: null` on success, `translate.route.test.ts:77-81`, so the app side's fake must answer `{ok: true, flagged}`), `translations-service.ts:1211-1217` (`requireDone`: only `ok !== true` is refused, an added key is harmless), `e2e/admin-translations-governance.spec.ts:1624` (TR-47, `doorAnswer`, reads the answer as a whole and the rows by value). Nothing asserts the door's exact keys (`rg "admin_machine_translation" src e2e scripts`: the route, the service, TR-47, the allowlists, the manifest, the permission register — none pins `{ok: true}`).

**definition** — the functions that read `listing_photo_reviews`, each at its last declaration in this repository, and what it does with a decision `second_ai`: `admin_allow_listing_photo_core` (`20261118012100_bc29ea76-…` :64-75) reads `WHERE r.photo_id = … AND r.decided_at IS NULL FOR UPDATE` and writes `decision = 'allowed'`; `admin_listing_photos` (`20261130162100_c4197d5c-…` :91-93) and `admin_photo_reviews` (`20261123020600_4a43af42-…` :69-73, :123-128) return `label, code, evidence, decided_at` and the open queue is `WHERE r.decided_at IS NULL`; `listing_photos_approved_with_ad` (`20261015113334_76db3ae0-…` :276-283) keeps hidden a photo with an open review whose label is not `held`, and decides `held` ones `approved_with_ad`; `register_listing_photo` (`20261117040300_e79b19f6-…` :175) and `replace_listing_photo` (`20261019140533_709c3922-…` :184, :268) only INSERT a review row; `screening_material` (`20261203150100_c4f51cd8-…`, now file 2) joined the review for the label. NONE reads the decision word; all ask `decided_at IS NULL`, and a `second_ai` decision has a time, so a decided photo leaves every queue exactly as `allowed` does. The only reader of the word is a landed proof (`20261118012300_6aaba954-…` :263, `decision = 'allowed'`), which is unaffected.

**tests** — `rg -n "fit|unscreened|flagged" src/server src/routes e2e --glob "*.test.*" --glob "*.spec.ts"`: 204 lines (the per-file counts are in the census file I keep under `/tmp/ethio-scratch/cursor-stage2-b6/census-tests-counts.txt`, not part of the repository). Those that assert the three subjects, each with what it reads after this task:
- the judge answer's fit: `src/server/screening/judge-tasks.test.ts:63,:125` (`fit: { category: … }`, "maybe" refused), `worker.test.ts:103,184,498`, `src/server/jobs/screening-run.test.ts:46` — category-only answers stay valid (the new `photos` word is optional); `judge-tasks.test.ts:41` pins the second judge's instruction sha (`BRIEF_SHA.screening_second`), which the app side's instruction edit re-points, as the brief says.
- a photo's showing (`unscreened`): `e2e/photo-pipeline.spec.ts` PP-29 (:1844-:1874) and :2087-:2107, `e2e/admin-listings-detail.spec.ts:94-138`, `e2e/admin-screening.spec.ts` (:779-:924, SC-22 :1123-:1277), `e2e/ad-page-doors.spec.ts:131-144`, `e2e/feed-route.spec.ts:397` — they set or read the column directly or through the upload/admin doors; none drives a second-judge `apply` with a doubted photo, so they read the same values after this task. SDP-9 to SDP-12 are the new ones.
- the route's `flagged`: `src/routes/api/translate.route.test.ts` — TRR-6b and RFL-2 are re-pointed by the app side (RFL-2: a write's answer without a flag says null, never 0); RFL-4 and RFL-5 are new. `e2e/admin-translations-console.spec.ts` (TR-35 :760-:883) and `admin-translations-governance.spec.ts` read the `ui_translations` row by value, not the door's answer.

**lists** — what the change joins: `JUDGE_BOXES` (`src/server/screening/judge-fields.ts:60`; the app side adds `photos`); the upload check's codes as the record door's data — the door takes any rulebook code as the earlier `badValue:code` check allows, the upload check (`photo_screen`, `src/server/ai/tasks.ts:569`) is a task, not a list the door holds; the door manifest and `src/lib/door-codes.generated.ts` — `scripts/doors/manifest.txt:90` (`admin_machine_translation … baseLocked,permissionDenied,unknownKey`) and `door-codes.generated.ts:252` need NO edit (no new door code, file 6 adds a key to the success answer), and `screening_record` / `screening_apply` have no manifest line (service-only; `rg -c` = 0); the AI page's exact lists in `e2e/admin-services.spec.ts:113-114` (`screening_first`, `screening_second`) — no feature is added, nothing to join; the real-row lint's tables — no table is added.

**old-file-readers** — not applicable — no message or sentence is folded to a code.

**second-readers** — `rg -n "judgeMaterial|appealMaterial|screening_second|screening_appeal" src`: 91 lines. The callers of the judges: `src/server/screening/worker.ts:2,112,114,184` (`appealMaterial`, `judgeMaterial`, the second gate), `src/server/jobs/screening-run.ts:49-50,64-65,79` (`aiCall("screening_second", …)` and `("screening_appeal", …)`), `src/server/ai/tasks.ts:913,915,936,938` (the two tasks; the appeal's `feature` is `screening_second`), `src/server/ai/meter.ts:46`, `src/server/screening/rules-version.ts:37-38` (the rules version names both stamps — the app side bumps `screening_second`'s version), and the admin AI screens `src/features/admin-ai/ai-service.ts:65,77,94`. Tests: `judge-tasks.test.ts`, `judge-material.test.ts`, `rules-version.test.ts`, `worker.test.ts`, `gateway.test.ts`, `meter.test.ts`, `response-schema.test.ts`, `ai-*.test.tsx`. All of them are the app side's to extend; no migration touches them.

**chunk-graph** — not applicable — no client file changes.

**environments** — no new secret and no new setting; `readObject` (app side) reads the provider settings `putObject` reads (`src/server/media/storage.ts` :69-79, :199: `R2_BUCKET` / `MEDIA_BUCKET` fall back to `listing-photos`). The six migrations add no setting row.

**mechanisms** — the storage mechanism's put and delete in `src/server/media/storage.ts` (the read joins them); the upload check's image call (`src/server/ai/tasks.ts:569`, `photo_screen`) whose image rules the judges' follow; the route mechanism `defineRoute`; on the SQL side the door shell (`door_context` / `door_refuse` / `door_refused`, `scripts/doors/manifest.txt`), the claim/record/apply trio, `screening_material` as the ONE definition of a doubted photo (consumed by the claim, the record door's check and the apply door's showing — no second local definition), and `language_code('base')` for the base language.

**first-download** — not applicable — no page changes.

**premises** — (1) CONFIRMED in the repository: a doubted photo stays hidden after its ad goes live — `listing_photos_approved_with_ad` (`20261015113334_76db3ae0-…` :276-283) decides only `label = 'held'` reviews and leaves a photo with any other open review hidden; (2) CONFIRMED: `screening_material`'s photos carried a decided review's label too — its LEFT JOIN had no decided filter (`20261203150100_c4f51cd8-…`); file 2 keeps that `check` and adds `doubted` on top; (3) CONFIRMED: `rg "\.download\(" src/server` has no hit at `8c48dedca` (and none at `7b172b5d0`); (4) CONFIRMED against the newest repository declarations (not against ethio-staging): `admin_machine_translation`'s body (md5 `f4d4637a…`, `20261114113500_1dd7586c-…`) answers `{ok: true}` only and its core sets `flagged`; file 6's pre-check requires that very md5, so an apply on a database whose body differs refuses with the md5 named.

**callee-codes** — after this task: `screening_record` can answer `badShape` (`answer`, `codes`, `forced_second`, `risk`), `badValue` (`blocked`, `code`, `evidence` [new detail], `fit`, `forced`, `language`, `model`, `modelVersion`, `pass`, `reason`, `risk`, `rulesVersion`) and `staleJob`, as every refusal of C-1 file 4 plus `badValue:evidence`; the worker handles every one the same way: `refused()` logs `screening job <id> <stage> refused <code>` and ends `unavailable`, the job left to retry after its lease (`worker.ts:40-42`, :54, :69, :99, :139). `screening_apply` answers `badValue:stage`, `noVerdict:apply`, `staleJob` and the shadow / stale / applied answers — unchanged, file 5 adds no refusal; the same worker handling. `admin_machine_translation` answers `baseLocked`, `permissionDenied`, `unknownKey` — unchanged; the route maps a writer error through `writerReason` (`translate.ts:79`, called at `:223`) into `failed`; the new `flagged` key is read by the route in the app side.

**whole-app-calls** — not applicable — no browser code calls the changed doors in this task.

**findings** — (a) `src/routes/api/translate.ts:252-273`: the route's flag count reads `admin_list_translations(p_status: 'machine', p_flagged: true, p_limit: TRANSLATE_MAX_ITEMS)` and filters by `written.has(row.key)`. Read from the code, not reproduced: when the language already holds flagged machine rows from earlier runs, this run's flagged rows can fall past that one page and not be counted, so the count can be smaller than the true one. It is INC-1561's own subject; file 6 gives the route the exact answer per write, and the app side counts from it. (b) the sibling `admin_machine_entity_translation` (`20261114113600_c0e4a4ff-…`) answers no flag; the route counts only for `scope === "ui"` (`translate.ts:255-258`, "entity names carry no placeholders"), so nothing to add there. (c) `src/server/screening/judge-answer.ts:24` documents "The judges read no photo, so `fit` holds no word about photos" — true today, false after the app side; the comment and `BOX_PATTERN` move together there. (d) the fingerprint note C2 is the only operational finding of this stop.

**gate-reach** — the record door's photos refusals a browser test can reach, all `badValue:evidence`, all SDP-10's: a `photos` code naming a photo that is not doubted (held, never reviewed, decided), a code with a label no photo holds or a malformed label, and a `photos` code at pass `rules` or `first`. SDP-10 drives the door as the harness does today (the service role through `e2e/helpers/screening-moves.ts`), records nothing in each case, and reads the job and verdict rows after. The apply door's show-or-keep outcomes are SDP-11 and SDP-12.

**seeded-gates** — the apply door reads the dial `auto_decide.listing`, seeded 0 for every market (`20261203150000_e2677799-1538-4cc3-949c-3a80c7f3e042.sql`); the judges' switches `screening_first` and `screening_second` are seeded off (`20261206150443_81313935-77b3-40b2-9782-fd1a4c457f53.sql` :50, :51). My proofs open the switch ONLY inside their own rolled-back block on a scratch market; SDP-11 sets its scratch market's dial to 1 inside the test and removes it in the hook (J3); SDP-9 to SDP-12 call no model.

**user-cases** (from the brief, with the SQL source that now stands behind them):
- A translator with machine translation presses the AI button on a page of texts, one comes back with a placeholder missing: the answer names one flagged text and the server writes no error line. SOURCE: `src/routes/api/translate.ts` (its flag count) with file 6's answer. Test: RFL-4, RFL-5.
- The same press when a write's answer carries no flag: the answer says the flag count is not known, never 0. Test: RFL-2 re-pointed.
- A seller's ad whose doubted photo the second AI passes goes live with that photo shown; one it refuses goes to "Needs edits" with the photo still hidden. SOURCE: `screening_apply` after file 5 — a pass shows the unnamed doubted photos; a refusal shows none (proved in file 5 (b)). Test: SDP-11; the seller's screen is Lovable's, already drawn for photo codes.

**permission-owner** — no door is added and no permission changes; `admin_machine_translation` keeps `translations:machine` (`scripts/doors/manifest.txt:90`, `src/features/permissions/door-permissions.generated.ts:85`); `screening_record` / `screening_apply` stay service-role only (born closed, restated in files 4 and 5).

**queued** — what earlier reports and the before-launch list queued for this task: the doubted photo's bytes (cursor-stage2-b5's ORDER, `readObject`, app side); INC-1561 (DEC-610; file 6 and the route); INC-1527's end-to-end proofs stay on the before-launch list (untouched).

---

## What I did not do or cannot claim

- I applied nothing anywhere and read no staging or production database; every "newest declaration" above is the repository's.
- No browser or e2e test was run (this stop adds none and the app side is not built).
- `bun run checks` (the full pre-push gate) is not run: it belongs to step 6 on the final code tree, after the app side.
- The C2 consequence for real appeals is expected nil by the seeded dial, not read.
- Branch state before this report: `cursor/stage2-b6` holds `5e77466a0` (task saved), `9183fee4c` (six files), `7b172b5d0` (the deparse fix); nothing is pushed until this report's own commit.
