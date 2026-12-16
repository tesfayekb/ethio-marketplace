RULING — cursor-stage3-a1, after the final report: one commit so pull request #226 can merge after pull request #227. Base: cursor/stage3-a1 5efb98725

**MODEL — Claude Sonnet 5.5, in a NEW Cursor chat.** It reads only this ruling. No other step of the brief runs again.

Save this ruling byte for byte as `docs/governance/briefs/cursor-stage3-a1-ruling-2.md` (new; scripted copy, saved bare; sha256 equal to the carrier's). Tier C (one guard data file).

FLAGS (the lane's, unchanged).

1. WHY. Your final report is read and the lane is verified (#226 at 5efb98725; the code tree proven by CI run 49529676546). The operator merged the Stage 2 chat's pull request #227 into dev at 018a4a6f8. That pull request raised the same two ceiling lines in `scripts/route-budgets.mjs` that this lane raised (`/admin/categories` to 375 and `/admin/translations_/$lang` to 337), with its own measurement notes, so #226 now conflicts with dev in that file and nothing else. The values are the same; dev's lines win.

2. THE ONE CHANGE. On your branch `cursor/stage3-a1`, make `scripts/route-budgets.mjs` equal to dev's file at 018a4a6f8, by script:
   `git fetch origin dev`
   `git show 018a4a6f8:scripts/route-budgets.mjs > scripts/route-budgets.mjs`
   Its sha256 must then be cb9c48b53401d70326f5691c1b008b07263cea69b21f7699b030e13fbe700203 (`shasum -a 256 scripts/route-budgets.mjs`). Any other value is a STOP.

3. NO OTHER FILE except this ruling's saved copy and one paragraph appended to your report `docs/governance/reports/cursor-stage3-a1.report.md`, headed "Ruling 2", giving the sha256 line of step 2 and the commit's id. `git diff --name-only HEAD` before the commit lists exactly these three paths.

4. THE CHECK. `bunx vitest run scripts/route-budgets.test.ts` passes. Nothing else is run: CI judges the merged tree. My own build of the tree that #226 with this commit would make on dev 018a4a6f8 passed `node scripts/check-bundle-size.mjs` ("Bundle budget OK."; `/admin/categories` 374.0 / 375 KiB, `/admin/translations_/$lang` 336.0 / 337 KiB, one build).

5. COMMIT AND PUSH. One commit titled `cursor-stage3-a1 ruling 2: the budget lines as dev 018a4a6f8 holds them`, then `git push origin cursor/stage3-a1` (no force). Then END THE TURN: your report is the paragraph of step 3. Do not merge, rebase or open anything.

CALLERS: the readers of `scripts/route-budgets.mjs`, read at 5efb98725: scripts/check-bundle-size.mjs :47 and scripts/bundle-closure.test.ts :41 and scripts/conformance/card-tiers.test.ts :6 import it; scripts/bundle-closure.mjs :184 names it in a refusal; scripts/budget-band.mjs :12, scripts/chunk-modules-plugin.mjs :11, scripts/conformance/wired.test.ts :436 and scripts/ci/turn-checks.test.ts :411 name it in comments; scripts/ci/lovable-branch-guard.sh :19 and scripts/ci/lovable-branch-guard.test.ts :184 name its path for Lovable's ceiling lines. The file of step 2 is dev's own at 018a4a6f8, where every one of these ran green (dev's run 49704160054); the change touches no export they read, only ceiling values and their notes.

RECORDS: this ruling assigns no number.

LAYOUT READS: none — no component changes.
GATE REACH: none — no gate, door or test changes.

READ: at cursor/stage3-a1 5efb98725 and dev 018a4a6f8, fetched fresh (#227's merge; dev's run 49704160054 green, every job (job-read.py); main promoted; lovable/next at dev). `git merge-tree` of #226 onto 018a4a6f8: one conflict, scripts/route-budgets.mjs, the two ceiling lines only; with the change of step 2 made on a worktree of 5efb98725, the same trial merge is clean. That merged tree built and checked: `node scripts/check-bundle-size.mjs` "Bundle budget OK." with the two lines of step 4. presend.sh on the worktree: every test reading the changed file passed; typecheck, format check and lint OK on the whole tree; Semgrep OK (pinned 1.179.0, no ERROR).

CHECKED (cursor, base 5efb98725, head 23b49431f+edits): `240 test files run, Tests  1351 passed (1351);typecheck, format check and lint OK on the whole tree;Semgrep OK (pinned 1.179.0, 1 changed files, no ERROR)`
