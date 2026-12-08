RULING — cursor-stage2-b5, final report: accepted with one fix — INC-1536, your MAJOR finding, at its mechanism: a listed word is cleaned as the ad's text is; the constant to 4 (DEC-598); then #184 marked ready. Base: cursor/stage2-b5 67696f8d6

**MODEL — Claude Sonnet 5.5, in the same Cursor chat that wrote the report.** It first reads this ruling whole.

Save this ruling byte for byte as `docs/governance/briefs/cursor-stage2-b5-ruling-2.md` (new; scripted copy, saved bare; sha256 equal to the carrier's). Tier A.

FLAGS (the lane's, unchanged).

1. THE REPORT, read and checked. The diff `0cbfe1392..094226d83` holds ruling 1's items 2 to 8 and the brief's STEPS 4 to 7: `src/integrations/supabase/types.ts` equals the types patch applied on 0cbfe1392, byte for byte; the reset-map line is ruling 1's (`e2e/helpers/pool-reset-map.ts` :70, :71); the four migration files are unchanged since 0cbfe1392, at the sha256 your table gives; the two `grant-without-caller` lines are gone. Run 48129930982 on 094226d83 (CI, pull request): success; the jobs that did not run are the three a draft skips (`E2E lanes`, `First-paint bundle budget (gzipped ceiling)`, `Promote to main (fast-forward on green)`). Run 48134497544 on the report commit 67696f8d6: success. The md5 correction (`821e63cbd75529426c18a9f126b89da9`) is accepted; the stop report stays as committed. Your departures (SJC-10 to SJC-14, SJW-12, SJW-13, MGR-27; the stamp gate of the real-row lint; the spec-size line; the commit red on its own and fixed by the next) are accepted.

2. YOUR MAJOR FINDING (13.1), INC-1536 — corrected and widened, then fixed now, in this lane. Read on ethio-staging (8 Dec, 19:0xZ, `screening_word_ok` called on each form): a tab and a line break inside a word are REFUSED (the control range of file `3b1f6a9e` :43), and so are a no-break and an ideographic space (NFKC, :40); four forms are ACCEPTED that the cleaning rewrites — a run of spaces (`ab  cd`), four spaced single letters (`s p a m`), dotted single letters (`s.p.a.m`) and a Cyrillic `а` inside a Latin word (`pаy`) — because `cleanForJudge` (`src/server/screening/clean.ts` :145) folds white space, joins a run of single letters (:137) and folds look-alike letters (:123). Each such word could never match the cleaned text, so it never forced the second AI. CAUSE (mine, S1097): my brief stored a word "in its cleaned, lower-case form" (brief line 19) and let an SQL predicate stand in for the JS cleaning: one concern, two definitions. FIX, at the mechanism and with no migration: the rules check cleans every listed word with the same function as the ad's texts (EDIT 1, 2 in `src/server/screening/rules-check.ts`), so every word the predicate accepts is compared in the form the text takes. PREVENTION: SJC-15 (EDIT 3 to 5 in `src/server/screening/rules-check.test.ts`) plants the four forms as listed words, each must force, and a word inside a longer one still must not. Red first, in my worktree of 67696f8d6 with EDIT 3 to 5 alone: `AssertionError: q u i l l f r o s t: expected { codes: [], forced_second: false } to deeply equal { codes: [], forced_second: true }`; green with EDIT 1 and 2. The predicate stays as it is.

3. THE CONSTANT, DEC-598 (mine): `RULES_CONSTANT` (`src/server/screening/rules-version.ts` :24) goes from 3 to 4 with the fix (EDIT 6), and `scripts/conformance/screening-rules-hash.txt` takes `constant 4` and the digest CF-SCW-2 (`scripts/conformance/screening-rules.test.ts` :71) names for the rules modules after EDIT 1 and 2 (EDIT 7; my run of CF-SCW-2 on the edited tree names `42caa98f1027fc5be700ae0c0a6b0d9815df02bcd98701a3a705e01b4e987b0e`). Why 4 and not a new digest under 3: the record's own comment asks a raise with any change to a rules module, and no exception is made; no verdict was recorded under 3 outside scratch rows, and ethio-prod holds none.

4. THE FEATURE DOCUMENT: EDIT 8 to 10 in `docs/features/screening-pipeline.md` (the table's word, the match, the constant).

5. YOUR MINOR FINDINGS (13.2 to 13.4): as ruling 1 (7b) and your report say; no change here.

6. THEN, in order: the ten edits, exact, as ONE commit `cursor-stage2-b5: INC-1536, a listed word cleaned as the text is`; the checks the fix can affect, each its own command: `bun run typecheck`, `bun run lint`, `bunx vitest run src/server/screening scripts/conformance/screening-rules.test.ts`, and the whole `bunx vitest run scripts`; the push; then `gh pr ready 184` — this is my word that the draft ends; then CI with its lanes, `gh pr checks 184 --watch --interval 60`, every red read as rule 40 says. When every check is green on the fix commit, the report's sections 3, 5, 9 (no change), 10, 11, 13 and 14 gain the fix: in 14 the report's INC line is replaced by the INC line below, and the two lines below are added, word for word; commit the report on its own (`cursor-stage2-b5: report`) and push.
   "INC-1536 (cursor-stage2-b5 ruling 2): a listed word in a form the cleaning rewrites — a run of spaces, spaced or dotted single letters, a look-alike letter inside a Latin word — passed `screening_word_ok` and could never match the cleaned text, so it never forced the second AI (a tab or a line break inside a word is refused by the predicate's control range). Cause: the brief stored a word in its cleaned form and let an SQL predicate stand in for the JS cleaning. Fix: the rules check cleans each listed word with the same function as the ad's texts (`src/server/screening/rules-check.ts`). Prevention: SJC-15, the four forms planted as listed words."
   "DEC-598 (the supervisor's, cursor-stage2-b5 ruling 2): RULES_CONSTANT raised from 3 to 4 with INC-1536's fix to the rules check (CF-SCW-2 as written); no verdict was recorded under 3 outside scratch rows, and ethio-prod holds none."

GUARDS (rules modules): `scripts/conformance/screening-rules.test.ts` (CF-SCW-2; read at 67696f8d6). The word's predicate: unchanged.
CALLERS: `rulesCheck` is called by `src/server/screening/worker.ts` (:86) alone outside tests; `RULES_CONSTANT` is read by `codeRulesVersion` (`src/server/screening/rules-version.ts` :35), whose caller `src/server/jobs/screening-run.ts` (:101, :145) hands it to the jobs as their code version and changes nothing here, and by `src/server/screening/rules-version.test.ts`, which reads the constant by its name (:21, :32) and does not change; no browser test names a rules version's code half.
THE BASE'S RUN: run 48134497544 on 67696f8d6, success (1).
OWED RUN: none beyond the brief's; SWL-1 to SWL-4 read the doors and the claim, which this fix does not touch, and the lanes run them once the pull request is ready.
SEEDED GATES: none; the fix reads no switch.

EDIT 1 in src/server/screening/rules-check.ts
-----FIND (it occurs once)-----
 * version (the active words of its market and of every market), each in its cleaned, lower-case form.
-----WITH-----
 * version (the active words of its market and of every market), each as `screening_word_ok` accepts it; a word is
 * cleaned here as the texts are, both sides compared in one form.
-----END EDIT 1-----

EDIT 2 in src/server/screening/rules-check.ts
-----FIND (it occurs once)-----
  const lowered = texts.map(([, text]) => text.toLowerCase());
  const wordForced = words.some((word) => lowered.some((text) => holdsWord(text, word)));
-----WITH-----
  const lowered = texts.map(([, text]) => text.toLowerCase());
  // INC-1536: each listed word goes through the same cleaning as the texts, so a word the cleaning would rewrite (a run
  // of spaces, spaced or dotted single letters, a look-alike letter in a Latin word) is compared in the form it takes.
  const forms = words.map((word) => cleanForJudge(word, DESCRIPTION_MAX).toLowerCase());
  const wordForced = forms.some((word) => lowered.some((text) => holdsWord(text, word)));
-----END EDIT 2-----

EDIT 3 in src/server/screening/rules-check.test.ts
-----FIND (it occurs once)-----
 * labelled photo. The forcing word list (cursor-stage2-b5, SJC-10 to SJC-13): a listed word, whole,
 * forces the second judge in any script; the cleaning applies; a longer word does not; the claim's
 * list is the only source.
-----WITH-----
 * labelled photo. The forcing word list (cursor-stage2-b5, SJC-10 to SJC-13 and SJC-15): a listed word,
 * whole, forces the second judge in any script; the cleaning applies, to the ad's text and to the listed
 * word alike (INC-1536); a longer word does not; the claim's list is the only source.
-----END EDIT 3-----

EDIT 4 in src/server/screening/rules-check.test.ts
-----FIND (it occurs once)-----
describe("the forcing word list (SJC-10 to SJC-13)", () => {
-----WITH-----
describe("the forcing word list (SJC-10 to SJC-13, SJC-15)", () => {
-----END EDIT 4-----

EDIT 5 in src/server/screening/rules-check.test.ts
-----FIND (it occurs once)-----
      expect(claim(bad), JSON.stringify(bad)).toBeNull();
    }
  });
});
-----WITH-----
      expect(claim(bad), JSON.stringify(bad)).toBeNull();
    }
  });

  it("SJC-15 a listed word the cleaning would rewrite still forces: a run of spaces, spaced or dotted single letters, a look-alike letter in a Latin word; each listed form is cleaned as the ad's text is (INC-1536)", () => {
    const spaced = LATIN_WORD.split("").join(" ");
    const dotted = LATIN_WORD.split("").join(".");
    const lookalike = LATIN_WORD.replace("o", "\u043E");
    const twoWords = `${LATIN_WORD}  ${ETHIOPIC_WORD}`;
    // each listed form below is one that screening_word_ok accepts and cleanForJudge rewrites
    for (const [listed, title] of [
      [spaced, `buy ${LATIN_WORD} now`],
      [dotted, `buy ${LATIN_WORD} now`],
      [lookalike, `buy ${LATIN_WORD} now`],
      [twoWords, `buy ${LATIN_WORD} ${ETHIOPIC_WORD} now`],
      [twoWords, `buy ${LATIN_WORD}   ${ETHIOPIC_WORD} now`],
    ] as const) {
      expect(rulesCheck(judgePart({ title }), LISTED, [listed]), listed).toEqual({
        codes: [],
        forced_second: true,
      });
    }
    // the cleaning never makes a word match inside a longer one
    expect(
      rulesCheck(judgePart({ title: `buy x${LATIN_WORD} now` }), LISTED, [spaced]).forced_second,
    ).toBe(false);
  });
});
-----END EDIT 5-----

EDIT 6 in src/server/screening/rules-version.ts
-----FIND (it occurs once)-----
export const RULES_CONSTANT = 3;
-----WITH-----
export const RULES_CONSTANT = 4;
-----END EDIT 6-----

EDIT 7 in scripts/conformance/screening-rules-hash.txt
-----FIND (it occurs once)-----
constant 3
sha256 e09662dc322dc108dbeaa36f25a32d7f9dbdc3c68b7f553e94add9aede28a017
-----WITH-----
constant 4
sha256 42caa98f1027fc5be700ae0c0a6b0d9815df02bcd98701a3a705e01b4e987b0e
-----END EDIT 7-----

EDIT 8 in docs/features/screening-pipeline.md
-----FIND (it occurs once)-----
word in its cleaned, lower-case form (`screening_word_ok`: 2 to 64 characters, no control character, no
white space at either end), a market or none for every market, active or retired with who and when, one
row per word and market.
-----WITH-----
word in lower case and NFKC form (`screening_word_ok`: 2 to 64 characters, no control or invisible
character, no white space at either end), a market or none for every market, active or retired with who
and when, one row per word and market. The rules check cleans a listed word as it cleans the ad's text, so
a word typed with a run of spaces, spaced or dotted letters or a look-alike letter still matches
(INC-1536).
-----END EDIT 8-----

EDIT 9 in docs/features/screening-pipeline.md
-----FIND (it occurs once)-----
the rules check, which sets `forced_second` when the cleaned, lower-cased title, description or answers
hold a word as a whole word (no letter, mark or digit just before or after it).
-----WITH-----
the rules check, which sets `forced_second` when the cleaned, lower-cased title, description or answers
hold a word, cleaned the same way, as a whole word (no letter, mark or digit just before or after it).
-----END EDIT 9-----

EDIT 10 in docs/features/screening-pipeline.md
-----FIND (it occurs once)-----
`RULES_CONSTANT` went from 2 to 3 with the change (CF-SCW-2), so a verdict reached before the list is
judged again.
-----WITH-----
`RULES_CONSTANT` went from 2 to 3 with the change and to 4 with INC-1536's fix (CF-SCW-2), so a verdict
reached before the list is judged again.
-----END EDIT 10-----

CHECKED (cursor, base 67696f8d6, head 67696f8d6+edits): `222 test files run, Tests  1293 passed (1293);typecheck, format check and lint OK on the whole tree;Semgrep OK (pinned 1.179.0, 3 changed files, no ERROR)` — `presend.sh` on a worktree of 67696f8d6 holding EDIT 1 to 10, with its own frozen install. Beside it: SJC-15 red on 67696f8d6 with EDIT 3 to 5 alone and green with EDIT 1 and 2 (`bunx vitest run src/server/screening scripts/conformance/screening-rules.test.ts`: Test Files  8 passed (8), Tests  50 passed (50)); CF-SCW-2 on the edited tree names the digest of EDIT 7; `screening_word_ok` called on ethio-staging for each form in 2; your report read whole; the diff 0cbfe1392..094226d83, the types file against the patch's result (byte for byte), the four migration files' sha256 and runs 48129930982 and 48134497544 read (1); every line cited above read at 67696f8d6 (file `3b1f6a9e` :40, :43; `clean.ts` :123, :137, :145; `rules-version.ts` :24, :35; `worker.ts` :86; `screening-rules.test.ts` :71; `pool-reset-map.ts` :70, :71; the brief :19); SJC-15 free in src, e2e and scripts.
