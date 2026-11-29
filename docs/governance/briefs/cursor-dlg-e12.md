CURSOR DLG-E12 — the filter row's browser test reads a select's choice from its text and its name from its label, true before and after Lovable L4 (INC-1401). Base: dev cbb0c1f5b

Stem: `cursor-dlg-e12` (brief `docs/governance/briefs/cursor-dlg-e12.md` (new); report `docs/governance/reports/cursor-dlg-e12.report.md` (new)). Tier C (one browser test's assertion; no app code). FLAGS: no-migration, no-new-string, no-package-change, no-agents-change.

**MODEL — Claude Sonnet 5.5, in a NEW Cursor chat.**

THE ORDER (the operator's word, 29 Nov 12:0x): this one-line lane runs now, while Cursor C2b waits at its migration stop. C2b's branch `cursor/bundle-c2b` is pushed and clean; this lane does not touch it. C2b keeps roadmap line 3, so this lane LEAVES `roadmap.md` untouched. It runs every check with `TURN_BASE=cbb0c1f5b` and `CHECKS_BASE=cbb0c1f5b` in the environment (rule 00 step 2, a lane that runs while a feature lane is open). When this lane's pull request is open, the operator sends C2b's ruling in C2b's chat, which first switches back to `cursor/bundle-c2b`.

PREVENTION (G70): a browser test read a control's accessible name that a Lovable lane changed, and the change's readers were found by Lovable's unit run alone · Repository: this lane · Instructions: none · Cursor rules: not needed · Knowledge: not needed. The supervisor's gate `task-lists.py` check 7 now refuses a ruling that changes a role or an accessible name without its e2e readers named.

THE SYSTEM (G0)
CONCERN: a select's accessible name is its label, and its chosen value is its own text (the ARIA 1.2 select-only combobox); a test reads each where it is.
MECHANISM: the select-list trigger, whose `aria-labelledby` (`src/components/select-list.tsx` :158) on dev names it from its label and its own text; Lovable L4 (pull request #138 on `lovable/next` at `638154437`) names it from its label alone, its text unchanged.
CONSUMERS (e2e readers of a select's accessible name, `rg -n "toHaveAccessibleName" e2e/` on dev cbb0c1f5b, narrowed to select triggers): `e2e/dialogs.spec.ts` :797 (`toHaveAccessibleName(/^Colour/)`, the label first: holds on both trees); `e2e/dialogs.spec.ts` :839 (`toHaveAccessibleName(/Large/)`, the choice inside the name: holds on dev only, and L4's CI run `46285536313` fails it in the webkit lane and lane 12); `e2e/admin-screening.spec.ts` :1502 (`tierSelect`, a prefix of the label: holds on both trees).
COVERED HERE: `e2e/dialogs.spec.ts` :839, and nothing else. LEFT: none; L4's run failed no other test.
e2e readers: in `e2e/dialogs.spec.ts` lines 797 and 839, and in `e2e/admin-screening.spec.ts` line 1502, found by `rg -n "toHaveAccessibleName|getByRole" e2e/` on dev `cbb0c1f5b` narrowed to the select triggers' test ids.
CONFORMANCE GUARD: `e2e/dialogs.spec.ts` (DLG-E12 itself) — enumerates nothing new; fails when the choice is not shown or the label does not lead the name; no allowlist. The supervisor's gate `task-lists.py` check 7 (named in PREVENTION) guards the class.
EXCEPTIONS: none.
FIVE LENSES — security: none · performance: none · failure modes: the test fails if the choice is not shown or the label does not lead the name · consistency: the select's name and value are read where every select keeps them · future growth: none.
FORWARD-SCAN: L4 merges after this lane. REGISTER: none.

SCOPE, by area: `e2e/dialogs.spec.ts` (line 839 only); the records files of the standing allowance. Never `roadmap.md`, `.claude/`, `CLAUDE.md`, `supabase/migrations/`, any app file.

THE CHANGE (exact): `e2e/dialogs.spec.ts` :839, `      await expect(size).toHaveAccessibleName(/Large/);`, becomes these two lines, with the same indentation:
`      await expect(size).toHaveAccessibleName(/^Size/);`
`      await expect(size).toHaveText(/Large/);`
Both hold on dev, where the name is the label and the text and the text shows the choice. Both hold on L4's tree, where the name is the label alone and the text is the choice. L4's unit tests FP-U39 and FP-U40 assert the exact name and value.

THE TURN, IN THIS ORDER
STEP 0 — fetch; `git switch -c cursor/dlg-e12 origin/dev`; `git status --short` empty. Save this brief byte for byte as `docs/governance/briefs/cursor-dlg-e12.md` (new; scripted copy, saved bare; sha256 equal to the carrier's). Leave `roadmap.md` as it is (THE ORDER). Run `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-dlg-e12.md --at cbb0c1f5b` and keep its output for the report. Commit `cursor-dlg-e12: task saved`.
STEP 1 — THE CENSUS, the supervisor's above, confirmed or corrected:
<!-- CENSUS-ITEM: consumers -->
- consumers — the three readers above, confirmed by `rg -n "toHaveAccessibleName" e2e/` on the tree.
<!-- CENSUS-ITEM: definition -->
- definition — every e2e assertion on a select trigger's accessible name, by the trigger's test ids; the difference from the list above, if any.
<!-- CENSUS-ITEM: tests -->
- tests — DLG-E12 alone.
<!-- CENSUS-ITEM: lists -->
- lists — not applicable: no name joins a list.
<!-- CENSUS-ITEM: old-file-readers -->
- old-file-readers — not applicable: nothing is moved or renamed (readers of the changed assertion across `e2e/`: none but DLG-E12).
<!-- CENSUS-ITEM: second-readers -->
- second-readers — not applicable.
<!-- CENSUS-ITEM: chunk-graph -->
- chunk-graph — not applicable: no browser code.
<!-- CENSUS-ITEM: environments -->
- environments — CI's lanes on temporary backends; ethio-staging for `e2e:local`.
<!-- CENSUS-ITEM: mechanisms -->
- mechanisms — `SelectList`, `src/components/select-list.tsx` :158.
<!-- CENSUS-ITEM: first-download -->
- first-download — not applicable: no page changes.
<!-- CENSUS-ITEM: premises -->
- premises — any premise above you find wrong.
  - SOURCE: L4's CI run `46285536313`, its `e2e-last-failure.md` on ci-evidence under `branches/lovable/next/` (DLG-E12, `Expected pattern: /Large/`, `Received string: "Size"`).
  - CONTROL: INC-1401 — the new form holds on dev (your `e2e:local` run below) and on L4's tree (its pull request's run after the operator merges dev into `lovable/next`). SOURCE: `src/components/select-list.tsx` on dev and on `lovable/next` (the trigger's text shows the chosen values on both).
<!-- CENSUS-ITEM: callee-codes -->
- callee-codes — not applicable: no door.
<!-- CENSUS-ITEM: whole-app-calls -->
- whole-app-calls — not applicable.
<!-- CENSUS-ITEM: findings -->
- findings — what the census finds beyond the task, file:line.
<!-- CENSUS-ITEM: gate-reach -->
- gate-reach — not applicable: no gate changes.
<!-- CENSUS-ITEM: user-cases -->
- user-cases — not applicable: no screen changes.
<!-- CENSUS-ITEM: queued -->
- queued — `rg "DLG-E12|INC-1401"` across docs/governance/briefs, docs/governance/reports and roadmap.md; each item built here | left.
STEP 2 — THE CHANGE above; `bunx prettier --check e2e/dialogs.spec.ts`; commit `cursor-dlg-e12: DLG-E12 reads the choice from the select's text`.
STEP 3 — `bun run typecheck`; `bun run lint`; `bun run e2e:local -- e2e/dialogs.spec.ts --grep "DLG-E12"` (both projects, no retries; paste the count line); `bun run checks` with `TURN_BASE=cbb0c1f5b CHECKS_BASE=cbb0c1f5b`, its last line pasted.
STEP 4 — ONE push; open the pull request into dev; `gh pr checks <number> --watch --interval 60`.
STEP 5 — the report while CI runs (rule 60's headings; §14 Records word for word).

DECIDE-AND-NAME: nothing beyond THE CHANGE.

RECORDS: INC-1401 FIXED (its test half; L4 lands the select's naming).

TOLERANCES (G60), by defect: a red whose failure names `e2e/dialogs.spec.ts` is a STOP; another red is named under Limits and CI judges.

FINDINGS (G64): anything major beyond this task goes in §13 with file:line; a security hole is a STOP at once, described in the chat only.

LIMITS TO STATE: this lane's run proves the new form on dev; L4's pull request run proves it on L4's tree.

CHECKED on dev cbb0c1f5b (29 Nov, New York): `check-go` on this task at cbb0c1f5b, no finding; `bare-counts.py`, none; `task-lists.py`, pass; `route.py` printed `ROUTING: 0 of 1 files are Lovable's (0%); 1 force Cursor`; THE CHANGE applied on a worktree of dev cbb0c1f5b: prettier check passed, and presend printed `126 test files run, Tests  622 passed (622);covers: dev cbb0c1f5b with DLG-E12's two lines`; L4's failure read from run `46285536313` (webkit lane and lane 12, DLG-E12 only); `src/components/select-list.tsx` read on dev and on `lovable/next` `638154437`.
