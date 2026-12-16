Stage 3, Cursor's task a1b: one line of the failure crawl's allowlist, so the panel pages' seen mark may fail quietly (lane LS3A's pull request needs it on dev first). One small task. Base: dev d454cc51c

Stem: `cursor-stage3-a1b` (brief `docs/governance/briefs/cursor-stage3-a1b.md` (new); report `docs/governance/reports/cursor-stage3-a1b.report.md` (new)). Tier B (a conformance list only). FLAGS: no-package-change, no-agents-change, no-new-string, no-migration. NO STOP (card A5). ONE CHAT for the whole task.

**MODEL — Claude Sonnet 5.5, in a NEW Cursor chat (the design is written here, card A5).**

DESIGN: approved by the operator's words of 16 Dec 03:03 and 07:46 New York ("we will do yours"; "cursor is now free, proceed"). Lovable's branch check lets a Lovable branch only remove lines of this list (DEC-396), so the one added line is yours.

THE SYSTEM (G0)
CONCERN: a read that fails on a page is met by a failure notice, unless the page meets it by design and the crawl's allowlist says so with its reason.
MECHANISM: the failure crawl's allowlist `scripts/conformance/failure-crawl-allowlist.txt`, parsed by the crawl's `parseCrawlAllowlist` and judged by its `isAllowed` and `staleReads`.
CONSUMERS: the seen mark `my_panel_seen`, which lane LS3A's three notices pages call through `src/features/notices/use-mark-seen-once.ts` after their first read that succeeds (Account, Seller Centre, Admin); on dev today no page calls it.
COVERED HERE: the one line. LEFT: lines 60 and 61 of the list (`my_notices_seen` on two pages) stay; lane LS3A's branch removes them when its pages stop calling that door.
CONFORMANCE GUARD: `scripts/conformance/failure-crawl.test.ts` (the list's grammar and its rows) and the crawl's own specs in CI; a `read *` line is never called stale (the crawl's `staleReads` skips the every-page lines), so the line may land before a page calls the door.
EXCEPTIONS: the line itself, with its reason, until `permanent`.
FIVE LENSES — security: none touched · performance: none · failure modes: a failed seen mark changes nothing a person sees, and NPS-5 proves it is logged once · consistency: one line for the three pages, in place of one line a page · future growth: a later panel page meets the same line.
FORWARD-SCAN: none. REGISTER: no new row; the failure crawl's row stands.

THE ITEM
Add this one line to `scripts/conformance/failure-crawl-allowlist.txt`, directly after the line that starts `read /admin/safety/notices as staff rpc my_notices_seen`, byte for byte (the file then has sha256 c4a0d3d710b55020ddb1c6397cf9206fba5120c4abfe1b5de824ffe987909e37):

```
read * rpc my_panel_seen | the seen mark of a panel's notices page (src/features/notices/use-mark-seen-once.ts): a failed mark changes nothing on the page — the rows are already drawn and the next visit marks again (NPS-5) | permanent
```

THE TURN, IN THIS ORDER
STEP 0 — the lane (rule 00). `git fetch origin dev main ci-evidence`; `git status --short` empty; `git switch -c cursor/stage3-a1b origin/dev`; save this brief byte for byte as `docs/governance/briefs/cursor-stage3-a1b.md` (new) by a scripted copy, checked against its sha256. Roadmap line 3: `The brief in force: docs/governance/briefs/cursor-stage3-a1b.md (Stage 3 a1b: the crawl's allowlist line for the panel pages' seen mark). Previous: ` + the line as it stands after "The brief in force: ".

STEP 1 — THE CENSUS (no stop; it goes in the report). Answer every item by its key word, or write "CENSUS-ITEM <key>: not applicable — <why>":
- consumers: every caller of `my_panel_seen` by `rg -n "my_panel_seen" src e2e scripts`, the command and its hits pasted.
- definition: an every-page line is one whose key starts `read *`.
- tests: `scripts/conformance/failure-crawl.test.ts`, named with what it reads after this task.
- lists: `scripts/conformance/failure-crawl-allowlist.txt`, read by `scripts/conformance/failure-crawl.test.ts`; no other list moves.
- old-file-readers: not applicable — no file moves.
- second-readers: not applicable — no export moves between modules.
- chunk-graph: not applicable — no file under `src/` changes.
- environments: no new secret and no new setting.
- mechanisms: the failure crawl's allowlist.
- callee-codes: not applicable — no door changes.
- cell-meaning: not applicable — no dial and no country cell changes.
- first-download: not applicable — no file under `src/` changes.
- premises: (1) SOURCE: the crawl judge's `staleReads` skips keys that start with the every-page mark, so the line is not stale on dev; (2) SOURCE: NPS-5 in `src/features/notices/notifications-page-states.test.tsx` proves a refused seen mark changes nothing on the page.
- whole-app-calls: not applicable — no route or screen changes.
- findings: anything major outside the task, file and line.
- gate-reach: as GATE REACH below.
- seeded-gates: as SEEDED GATES below.
- user-cases: not applicable — nothing a person sees changes.
- permission-owner: not applicable — no new door and no new permission.
- queued: nothing earlier is queued for this task.

GATE REACH: no test's outcome is gated by a switch this task changes.

SEEDED GATES: none; this task changes no dial or switch.

STEP 2 — the line, in one commit, checked by `sha256sum scripts/conformance/failure-crawl-allowlist.txt` against the value above.

STEP 3 — `bunx vitest run scripts/conformance/failure-crawl.test.ts`; `bunx prettier --check` on the touched files; `bun run checks` on the final tree; `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-stage3-a1b.md --at d454cc51c` (its output pasted); the self-review (rule 80); mark the pull request ready (`gh pr ready <n>`) FIRST, then ONE push; `gh pr checks <n> --watch --interval 60`; the report's last commit is pushed BEFORE you say the task is done, and you say so only after it is on the pull request.

OWED RUN: on CI, every lane; the crawl's specs read the list through the crawl's helper. No browser test is owed locally: no page on dev calls the door.

STEP 4 — the report while CI runs: rule 60's headings; §14 Records word for word.

DECIDE-AND-NAME: the commit titles; a list a census demands that this brief did not name (in scope, named under Departures, G60).

RECORDS: the changelog line "Stage 3 a1b: the failure crawl allows the panel pages' seen mark to fail quietly (one allowlist line)".

TOLERANCES (G60), by defect: a red whose failure or server log names a path this task changed is a STOP; any other red is named under Limits and CI judges; a local failure is fixed at its cause, never retried or loosened; no timeout is raised.

FINDINGS (G64): anything major beyond this task goes in §13 with file:line; a security hole is a STOP at once, described in the chat only.

LIMITS TO STATE: the line is first exercised by lane LS3A's pull request, whose pages call the door.

CHECKED (cursor, base d454cc51c): `bun scripts/brief/check-go.ts` on this file at d454cc51c; gate/task-lists.py; the line added on a worktree of d454cc51c and run through gate/presend.sh: `touched tests only (S920): the changed tests and their folders' tests; readers and the full scripts set run at pr-gate and in CI;150 test files run, Tests  769 passed (769);typecheck, format check and lint OK on the whole tree`
