RULING — cursor-audit-parse5, stop 1: the lockfile's two lines travel as a patch you apply; no package command is run. Base: cursor/audit-parse5 bb345931c

**MODEL — Claude Sonnet 5.5, in the same chat.** Save this ruling byte for byte as `docs/governance/briefs/cursor-audit-parse5-ruling-1.md` (new; scripted copy, saved bare; sha256 equal to the carrier's). Tier B.

FLAGS: no-agents-change, no-new-string, no-migration.

RULES NO CODE: the change is the patch file; nothing else is written but the records the brief names.

1. Your stop is right and the fault is mine: the brief ordered a command the hook refuses in every turn (`.cursor/hooks/judge-packages.ts:51`). This ruling replaces STEP 1's change and STEP 2's first proof; the rest of the brief stands.

2. THE CHANGE: `git apply cursor-audit-parse5-lock.patch` (in this ruling's folder; sha256 c41d4f79507445378f37ae7e40c7c1a5841e0b322bcb93919b11146077538fd0). It changes two lines of `bun.lock` and nothing else: the `parse5` line to 8.1.1 with its dependency `entities` at `^9.0.0`, and the `entities` line to 9.0.0, each with its registry address and integrity. After it the file's sha256 is aa4a26e32eca172710891ddcfca399d04f9beac4f4dfbdba6f8feb2415eb2b77. A patch that does not apply is a STOP with the refused hunk.

3. THE PROOFS: `bun install --frozen-lockfile` (no package named, so the hook admits it) exits 0 and brings the two packages in; no `rm -rf`. Then `bash scripts/audit-gate.sh` passes with the recorded exception only, and `bun run checks` on the final tree. A unit test that fails is a STOP with its failure.

4. Then STEP 3 as the brief writes it: mark the pull request ready FIRST, then ONE push, the report.

CI ON THE BASE: pull request #250 is a draft holding the brief and your stop report; its audit job is red for the advisory this ruling closes.

CHECKED: the patch was made by `git diff` on a worktree of dev 4d521258a after the two lines were written there, and `git apply --check` passes on `bun.lock` of bb345931c; on that worktree the frozen install succeeded, `bash scripts/audit-gate.sh` passed, and presend's line was `checks: 36 PASS · 0 FAIL · 32 NOT RUN`.
