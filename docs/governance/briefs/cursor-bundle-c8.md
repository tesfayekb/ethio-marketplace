CURSOR BUNDLE C8 — the dependency audit is green again: cross-spawn moves to its patched release in the lockfile. Base: dev 0efc30475

Stem: `cursor-bundle-c8` (brief `docs/governance/briefs/cursor-bundle-c8.md` (new); report `docs/governance/reports/cursor-bundle-c8.report.md` (new)). Tier B (a package change in a build tool). FLAGS: no-migration, no-new-string, no-agents-change. A PACKAGE TURN (G42, rule 13): this turn changes `bun.lock` and nothing else of the app; no other work rides in it. NO PLANNING STOP (card A5). NO MIGRATION STOP.

**MODEL — Claude Sonnet 5.5, in a NEW Cursor chat.**

WHY NOW: a new critical advisory, GHSA-ghv9-86vm-4v8m (cross-spawn `>=7.0.0 <7.1.0`, command injection on Windows when spawning batch files), turns CI's dependency audit red on every push, dev included, so main is not promoted until it is fixed (C7's report, §11; the audit's log on run 46580933625). cross-spawn reaches us only through eslint, a lint tool run on Linux, so nothing is exposed; the audit is right to refuse it all the same, and a patched release exists, so the fix is the release, not a hold-out line.

THE SYSTEM (G0)
CONCERN: the lockfile resolves no package with a high or critical advisory that has a patched release.
MECHANISM: the job `dependency-audit` (`.github/workflows/ci.yml:543`, `bun audit` with the hold-out list `scripts/audit-exceptions.txt` read by `scripts/audit-exceptions.ts`) and CF-LOCK-1 (`scripts/conformance/lockfile-hosts.test.ts`, every lockfile URL on registry.npmjs.org).
THE CHANGE: `bun.lock` line 746, the entry `"cross-spawn": ["cross-spawn@7.0.6", …]`, becomes cross-spawn 7.1.2, which eslint's own range `^7.0.6` admits. Read at the registry by the supervisor: 7.1.2 has the same three dependencies as 7.0.6 (`path-key ^3.1.0`, `shebang-command ^2.0.0`, `which ^2.0.1`), the same publisher, the same repository; its integrity is `sha512-8BPK2r+sKWC8sDinRwLwrFMq2lXTBBwzYYEB9LiCznfMurOi4FOvQflq3XOLGG+HPdMSVpe+k/s96+AtDEOgPg==`. So the new line is exactly:
`    "cross-spawn": ["cross-spawn@7.1.2", "https://registry.npmjs.org/cross-spawn/-/cross-spawn-7.1.2.tgz", { "dependencies": { "path-key": "^3.1.0", "shebang-command": "^2.0.0", "which": "^2.0.1" } }, "sha512-8BPK2r+sKWC8sDinRwLwrFMq2lXTBBwzYYEB9LiCznfMurOi4FOvQflq3XOLGG+HPdMSVpe+k/s96+AtDEOgPg=="],`
Make it by replacing that one line with the Edit tool, then prove the lockfile whole with the repository's own bun (the version CI pins): `bun install --frozen-lockfile` passes and leaves `git status --short` showing only `bun.lock`. `package.json` does not change; no override is added; the lockfile's version line does not change. If bun refuses the one-line form, STOP with its message.
CONFORMANCE GUARD: the job `dependency-audit` (`.github/workflows/ci.yml:543`) and CF-LOCK-1 (`scripts/conformance/lockfile-hosts.test.ts`); `bun audit` run locally after the change reports no high or critical finding beyond the held-out picomatch line.
EXCEPTIONS: none; no line joins `scripts/audit-exceptions.txt`.
FIVE LENSES — security: the patched release closes the advisory; nothing else moves. Performance: none. Failure modes: an install that changes more than the one line is a STOP. Consistency: one version of cross-spawn in the tree. Future growth: none.

SCOPE: `bun.lock`; `docs/features/dependency-audit.md` (one dated line: the advisory, the release, this turn). Nothing else, by the package rule.

THE TURN, IN THIS ORDER
STEP 0 — on the lane: fetch, `git switch -c cursor/bundle-c8 origin/dev`, `git status --short` empty. Save this brief byte for byte as `docs/governance/briefs/cursor-bundle-c8.md` (new; scripted copy, saved bare; sha256 equal to the carrier's). Roadmap line 3: `The brief in force: docs/governance/briefs/cursor-bundle-c8.md (cross-spawn to its patched release; the audit green). Previous: ` + the line as it stands after C7. Commit `cursor-bundle-c8: task saved`.
STEP 1 — THE CENSUS (no stop; it goes in the report). Answer every item by its key word, or write "CENSUS-ITEM <key>: not applicable — <why>":
<!-- CENSUS-ITEM: consumers -->
- consumers — every lockfile entry that depends on cross-spawn (`rg -n "cross-spawn" bun.lock`), with the tool that runs it.
<!-- CENSUS-ITEM: definition -->
- definition — every high or critical finding `bun audit` prints at the base, and after the change.
<!-- CENSUS-ITEM: tests -->
- tests — CF-LOCK-1 and the audit gate's tests (`scripts/audit-gate.test.ts`), each marked affected | not affected.
<!-- CENSUS-ITEM: lists -->
- lists — `scripts/audit-exceptions.txt` (read by `scripts/audit-exceptions.ts`; unchanged); `scripts/conformance/lockfile-hosts-allowlist.txt` (read by `scripts/conformance/lockfile-hosts.test.ts`; unchanged).
<!-- CENSUS-ITEM: old-file-readers -->
- old-file-readers — not applicable: no file is renamed or moved across src/, e2e/ and scripts/.
<!-- CENSUS-ITEM: second-readers -->
- second-readers — not applicable: no output another step reads changes.
<!-- CENSUS-ITEM: chunk-graph -->
- chunk-graph — not applicable: cross-spawn is a lint tool's dependency, never in a page.
<!-- CENSUS-ITEM: environments -->
- environments — CI's install (the pinned bun) and the local install.
<!-- CENSUS-ITEM: mechanisms -->
- mechanisms — the audit job, the hold-out list, CF-LOCK-1.
<!-- CENSUS-ITEM: first-download -->
- first-download — not applicable: no page changes; a page's first download grows only by a named cause the report lists chunk by chunk; an unexplained growth is a STOP; no bare number.
<!-- CENSUS-ITEM: premises -->
- premises — every premise above you find wrong.
  - SOURCE: the audit's log on run 46580933625 (the advisory and its range).
  - SOURCE: the registry's records for cross-spawn 7.0.6 and 7.1.2, read by the supervisor at 01:0x, 1 Dec.
  - OPEN: whether the pinned bun writes the one-line form.
<!-- CENSUS-ITEM: callee-codes -->
- callee-codes — not applicable: no door changes.
<!-- CENSUS-ITEM: whole-app-calls -->
- whole-app-calls — none new.
<!-- CENSUS-ITEM: findings -->
- findings — what the census finds beyond the task, file:line.
<!-- CENSUS-ITEM: permission-owner -->
- permission-owner — not applicable: no door or table is added or regated.
<!-- CENSUS-ITEM: gate-reach -->
- gate-reach — not applicable: no gate changes.
<!-- CENSUS-ITEM: user-cases -->
- user-cases — not applicable: no screen changes.
<!-- CENSUS-ITEM: queued -->
- queued — `rg "GHSA-ghv9-86vm-4v8m|INC-1422"` across docs/governance/briefs, docs/governance/reports and roadmap.md; each item built here | left.
STEP 2 — the change and the doc line; one commit `cursor-bundle-c8: cross-spawn 7.1.2 in the lockfile`.
STEP 3 — `git diff --stat origin/dev -- bun.lock` (one line changed, pasted); `bun install --frozen-lockfile`; `bun audit` (pasted); `bun run lint`; `bun run typecheck`; `bunx vitest run scripts/conformance/lockfile-hosts.test.ts scripts/audit-gate.test.ts`; `bun run checks`; `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-bundle-c8.md --at <STEP 0's commit>`. Then the self-review (rule 80).
STEP 4 — ONE push after the checks and the self-review; `gh pr checks <number> --watch --interval 60`; no comment or other write on GitHub beyond rule 00's own.
STEP 5 — the report while CI runs: rule 60's headings; §14 Records word for word.

DECIDE-AND-NAME: the way bun is made to write the one line — under §10 with its law.

RECORDS: INC-1422 FIXED — a new critical advisory in cross-spawn (through eslint) turned the dependency audit red on every push from 1 Dec; the lockfile moves to the patched release 7.1.2.

TOLERANCES (G60), by defect: a lockfile diff beyond the one line is a STOP; a red whose failure names a path this turn changed is a STOP; another red is named under Limits and CI judges; a page's first download grows only by a named cause the report lists chunk by chunk; an unexplained growth is a STOP; no bare number.

FINDINGS (G64): anything major beyond this task goes in §13 with file:line; a security hole is a STOP at once, described in the chat only.

CHECKED (cursor task, base dev 0efc30475): `bun scripts/brief/check-go.ts` on this text at 0efc30475 — [check-go] no finding; routing: `bun.lock` forces Cursor (a package change, card A1); `bun.lock:746` read on dev 0efc30475 (cross-spawn 7.0.6, eslint the only dependent); cross-spawn 7.1.2 read at registry.npmjs.org (dependencies, publisher, repository, integrity); the audit failure read in run 46580933625's log on ci-evidence.`
