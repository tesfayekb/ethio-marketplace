RULING — cursor-bundle-c1, stop 3: seven page ceilings measured on the merge of this lane with dev; this lane lands them; no merge of dev; no change to the act reader. Base: cursor/bundle-c1 78dfbce5a.

**MODEL — the same chat, Claude Sonnet 5.5**

Stem: `cursor-bundle-c1-ruling-3` (saved as `docs/governance/briefs/cursor-bundle-c1-ruling-3.md` (new)). It answers `docs/governance/reports/cursor-bundle-c1.stop-3.md`. Everything the brief and rulings 1 and 2 say stands, except what the numbered items below change.

1. THE CEILINGS (your question 1): seven pages, not four, and this lane lands them.
   - I built the merge of 78dfbce5a with dev 4c288b0a1, the tree your pull request's CI builds, and measured each page to three decimals against dev itself:

     | page | dev | merge | growth | ceiling |
     |---|---|---|---|---|
     | /admin/countries | 320.589 | 320.743 | +0.154 | 321 → 322 |
     | /admin/legal_/edit | 295.571 | 295.708 | +0.137 | 296 → 297 |
     | /admin/listings_/$listingId | 341.467 | 341.620 | +0.153 | 342 → 343 |
     | /admin/monetisation | 324.554 | 324.707 | +0.153 | 325 → 326 |
     | /admin/roles | 304.562 | 304.702 | +0.140 | 305 → 306 |
     | /admin/users | 302.532 | 302.675 | +0.143 | 303 → 304 |
     | /my-listings_/$listingId | 326.582 | 326.603 | +0.021 | 327 → 328 |

   - Why seven: CI judges without the 0.1 KiB local allowance, so it flagged the four whose gap is under 0.3 KiB. DEC-296's `ceilingForLocal` and your `bun run checks` judge with the allowance, and there all seven sit inside the band. Rule 10 §Speed and SEO raises every page your change leaves inside the band.
   - The growth is this lane's own, chunk by chunk: `admin.js` +130 B (INC-1363's act reader in the /admin layout: `src/features/permissions/route-acts.ts` and `src/routes/admin.tsx`), and `index.js` +8 B (the edit page's acts declaration and the router's nonce option). The rest is renamed chunk addresses. dev alone leaves every one of the seven outside the band.
   - HOW: the folder holds `route-budgets-lines.txt` (the seven lines, cause written on each in DEC-296's form) and `apply-ceilings.mjs`. From the repository root, run `node <the folder>/apply-ceilings.mjs`. It replaces the seven lines whole, refuses if any line is not found once at the ceiling above, and prints the file's sha256, which must be `a75302f03f902e80b1ca5f354594945a6f7ba269c6317752f37a0521561df8c2`. No other edit to the file.
   - Commit it alone: `cursor-bundle-c1: seven ceilings measured on the merge with dev`. The lines are in SCOPE as the brief says ("only with the supervisor's text"); this ruling is that text. The records turn does not carry them.

2. THE DEV MOVE (your question 2): do not merge dev. Rule 00 §Git stands.
   - Your pull request's CI already builds the merge of the branch with dev, and that merge is the tree the ceilings above were measured on.
   - `git merge-tree` of your branch with these lines against dev 4c288b0a1: no conflict. dev's twelve ceiling edits touch none of the seven lines.
   - If dev moves again before your push, the run judges the new merge. A red there is a stop with its job's lines, as today.

3. NO CHANGE TO YOUR CODE (your question 3).
   - The growth is named, and it sits where it must: the layout reads a page's acts before the page opens, so the reader is in the layout's chunk on every staff page.
   - The lane's content is fixed (the operating card, A6). Moving the reader off the layout's chunk is a design change the brief does not ask for, and it would save at most those 130 B.

4. THE LANE SPREAD (+26 %, over the 25 % limit): name it in the report's §13 as a finding of the merged tree, not of this lane. I record it and give it to C3's test-and-CI part, which re-weights the lanes from their measured times. No change here.

5. THEN: the report's §5 (the seven pages' figures from item 1), §10 (this ruling's items), §11 and §12; `bun run checks` on the final tree, its last line in the report; one push of the ceilings commit and the report commit together; the pull request comment. The judged commit is the ceilings commit, the last code commit.

Save this ruling by a scripted copy and prove its sha256 (INC-1076).

CHECKED on cursor/bundle-c1 78dfbce5a with `apply-ceilings.mjs` run: the file's sha256 as above; a second run refuses; prettier clean; the pre-send gate passed (every test file that reads the changed file, `scripts/route-budgets.test.ts` and `scripts/bundle-closure.test.ts` among them, all green); `git merge-tree` with dev 4c288b0a1: no conflict; on my build of the merge (78dfbce5a with dev 4c288b0a1), `node scripts/check-bundle-size.mjs` with the merged file: "Bundle budget OK.", with and without the local allowance.
