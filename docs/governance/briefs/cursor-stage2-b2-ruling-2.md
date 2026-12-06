RULING — cursor-stage2-b2, stop 2: the operator updates the branch with dev; one set of screening helpers. Base: cursor/stage2-b2 6c4d3c43b

I read your stop report, `docs/governance/reports/cursor-stage2-b2.stop-2.md`, and ran a trial merge of dev 538feac99 into 6c4d3c43b (`git merge-tree`). The only conflict is `roadmap.md` (line 3); `e2e/helpers/screening-paths.ts` merges by itself. Pull request #177 (cursor/stage2-b2) has this conflict with dev, and GitHub runs no CI on it until the branch is updated. That was my error: I planned to resolve line 3 at merge time.

1. NO RE-LAND. Rule 00 §Git's own path applies. The operator updates #177 with dev on GitHub and resolves the one conflict by keeping this lane's line 3. When he says so, you run `git fetch origin` and `git merge --ff-only origin/cursor/stage2-b2`. Nothing else changes: the branch, the pull request, the six migration files and their staging apply all stay as they are.
2. ROADMAP LINE 3, after the fast-forward, written by script. It is the text `The brief in force: docs/governance/briefs/cursor-stage2-b2.md (Stage 2, pull request B, part 2: the judge in the shadow, first half). Previous: ` followed, byte for byte, by line 3 of `git show 538feac99:roadmap.md`. Every other line of the file is dev's.
3. ONE SET OF SCREENING HELPERS (G0.2, K1; your self-review's MAJOR). The new `e2e/helpers/screening-ads.ts` repeats exports of dev's `e2e/helpers/screening-paths.ts`:

   | In `screening-ads.ts` | Dev's export it repeats |
   | --- | --- |
   | `Bed`, `newBed` | `ScreeningReap`, `screeningReap` |
   | `placeSeller` | `withPlace` |
   | `reapAds`, `reapPlaces` | `reapScreening` |
   | `seedAd` | `seedAd` |

   After the fast-forward, delete `e2e/helpers/screening-ads.ts`. It is new in this lane and has never been on dev, so it gets no line in the deletions list. Its three readers that dev has no copy of (`jobsOf`, `verdictsOf`, `listingRow`) move into `e2e/helpers/screening-paths.ts`. `e2e/screening-judge.spec.ts` and `e2e/screening-pipeline.spec.ts` then take every screening helper from `e2e/helpers/screening-paths.ts`. You decide how each caller maps onto dev's helpers; name the mapping under Departures.

   Leave alone the older copies that `e2e/screening-pipeline.spec.ts` keeps on dev (`heldAd`, `refusedAd`, `asked` and the spec's own seller helpers), except where item 3 needs them. Moving them onto the shared helpers is Lovable's item B5, and it waits for this lane's merge.
4. CHECKS AND RUNS. Run `bun run checks` once on the final tree. Then run, on ethio-staging with `--retries=0`, the owed browser run of your report again, because its helpers changed: `--grep "SJB-|SPM-1|SCD-7|SC-19|SV-2|SV-4|SV-5"` over the four specs your report names. Then make the one push. Its `CI` run judges, and your report's CI section names it. STEP 6 then goes on as the brief says.
5. NIGHTLY. This ruling adds no migration file and no lint name. The six migration files are already on ethio-staging.

OWED RUN: `e2e/screening-judge.spec.ts` and `e2e/screening-pipeline.spec.ts`, "2 specs import" the two helper files at the Base. Each is run by the ids of item 4; CI runs both whole.
E2E CENSUS: `git grep -n -E "newBed|placeSeller|reapAds|reapPlaces|screening-ads" 6c4d3c43b -- e2e` finds the helper file and the two specs above, and nothing else (`placeSellers` in `e2e/post-wizard-details.spec.ts` is a local list, not a reader). The report's only "no longer" (INC-1518, the aimed claim) is a behaviour this ruling leaves as it is.

CAUSE: I planned to resolve a known conflict (roadmap line 3) at merge time, and I never read that GitHub starts no `pull_request` run on a pull request that conflicts with its base. FIX: items 1 and 2. PREVENTION: my message and ruling gates now trial-merge every open lane with dev before sending. A lane that conflicts must be ruled by name, before its final push (`gate/lane-conflict.py`).

RULES NO CODE: this ruling orders an update by the operator, a line written from two named sources, and helpers moved by behaviour; it gives no code text.

CHECKED (cursor, base 6c4d3c43b): `git merge-tree --write-tree origin/dev 6c4d3c43b` shows one conflict, `roadmap.md`, with `e2e/helpers/screening-paths.ts` auto-merged. The exports of both helper files were listed at 6c4d3c43b and 538feac99. Line 3 of 538feac99's `roadmap.md` is 1,508 bytes. `gate/lane-conflict.py` names #177 cursor/stage2-b2 as conflicting.
