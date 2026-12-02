RULING — cursor-bundle-c11, ruling 1: stop 2 answered; the operator resolves the one conflicted line on GitHub after your report is pushed. Base: cursor/bundle-c11 e9a05c4cf

**MODEL — unchanged: Claude Sonnet 5.5, in this same Cursor chat.** Save this ruling as `docs/governance/briefs/cursor-bundle-c11-ruling-1.md` (new) by scripted copy (its sha256 line is in `expected.txt`) and name it on roadmap line 3 after the brief.

FLAGS (the lane's, unchanged): no-new-string, no-package-change, no-agents-change.

RULES NO CODE: this ruling chooses your option (a) with one change to how the line is resolved, and orders the steps your LEFT line already names; it prescribes no new code.

FIRST: `git fetch origin`, then `git merge --ff-only origin/cursor/bundle-c11` (nothing moved since your push; the command proves it).

RP-7 (your Departure 9): accepted. The editor answers only live rows since item 0, so `profiles:create` and `profiles:delete`, planned, are no rows; the test reads each slug's status through the service client and asserts both branches, a row for a live slug and no row for a planned one, and it keeps the `impersonation:use` grant check. The failure it fixes is the only one in run 46797235223: six failures, all `admin-roles.spec.ts › U2 roles console › RP-7` (read: this lane's e2e failure file on the ci-evidence branch).

THE CONFLICT, ruled: the operator keeps dev's line for `/admin/roles_/$roleId` alone (290, PL2's note), not a line with both causes. I built dev `6d28e0bc7` merged with `b5d8fe1c8`, that line taken from dev and your three other ceiling lines kept (lock-exact install): the bundle budget passed, and `/admin/roles_/$roleId` measured 288.692 KiB local, the value PL2's note already states; your +18 B on that page does not appear on the merged tree. Your other measured pages there: `/admin/legal` 298.585 / 300, `/admin/translations_/$lang` 325.637 / 327, `/admin/users_/$userId` 306.594 / 308. `564f67099` changes a browser spec and a docs file only, so the first downloads of your head are the ones I measured. You do not re-check them after the merge: CI's budget job judges the merge commit.

THEN, in order:
1. The report as written, with these changes: the Departures section gains a line "Ruling 1: option (a); the operator kept dev's `/admin/roles_/$roleId` line (290, PL2's note) on GitHub; my note for that page is not in the merged file, because the supervisor's build of the merge measured 288.692 KiB, PL2's own value"; the CI section says "this landing's run has not completed"; the header's final commit stays `564f67099` (your last code commit).
2. Commit it on its own (`cursor-bundle-c11: report`), then push once.
3. End the turn. Do not comment on the pull request and do not merge anything. After your push, the operator merges `dev` into the pull request on GitHub, keeping dev's line; CI runs on that merge commit; I read it. If that run has a red whose failure names a path your lane changed, my next ruling starts with `git merge --ff-only origin/cursor/bundle-c11`, which takes the operator's merge commit.

CHECKED (cursor ruling, base e9a05c4cf): `trial merge of dev 6d28e0bc7 with cursor/bundle-c11 b5d8fe1c8: one conflict, scripts/route-budgets.mjs, the /admin/roles_/$roleId line, 290 on both sides; my build of that merge with dev's line (merge commit 3387aaa59, lock-exact install): Bundle budget OK, /admin/roles_/$roleId 288.692 / 290, /admin/legal 298.585 / 300, /admin/translations_/$lang 325.637 / 327, /admin/users_/$userId 306.594 / 308; files changed from b5d8fe1c8 to 564f67099: docs/features/admin-roles.md, e2e/admin-roles.spec.ts; run 46797235223: 6 gating failures, all RP-7`
