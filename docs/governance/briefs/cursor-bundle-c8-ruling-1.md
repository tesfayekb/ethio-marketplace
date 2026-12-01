RULING — cursor-bundle-c8, stop 1: CI's install is the proof; finish the turn. Base: cursor/bundle-c8 7f201c178

1. THE INSTALL PROOF: your option 1. The job `dependency-audit` (`.github/workflows/ci.yml:543`) installs with the pinned bun from the lockfile and runs `bun audit`, and CF-LOCK-1 runs in the component tests; together they prove what `bun install --frozen-lockfile` would have. Do not run any form of install. The report names the refusal under §10 with the exact command you typed, pasted word for word, and the hook's answer, so the supervisor can see which rule refused it (the hook's package judge, `.cursor/hooks/judge-packages.ts`, passes a bare `bun install --frozen-lockfile`; the supervisor's own pre-check passed it too).
2. THE OTHER CHECKS: run them now on your tree as it is: `bun run lint`, `bun run typecheck`, `bun run checks`, `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-bundle-c8.md --at <STEP 0's commit>`, then the self-review (rule 80). cross-spawn 7.1.2 has the same three dependencies and API surface as 7.0.6, so a lint run on the old copy in `node_modules` still proves that nothing else in the tree broke; the report says the installed copy is 7.0.6.
3. THE REGISTRY: not re-read by you; the report cites the brief's figures as the supervisor's, read at registry.npmjs.org on 1 Dec.
4. THE DOC LINE: keep REMEDIATED; it stands once the job `dependency-audit` is green on this branch, and the report's CI section says so.
5. THE ROADMAP: your form (`Previous: docs/…`, the chain's own form) is right; keep it.
6. DEV MOVED (`eb259e08f`, C7's merge, roadmap line 3 only): no stop; your branch does not touch C7's files beyond that line, and CI's merge run judges it.
7. Then mark the pull request ready, `gh pr checks <number> --watch --interval 60`, and write the report while CI runs.

RULES NO CODE: no code changes from this ruling; the lockfile line is the GO's.

CHECKED (cursor ruling, base 7f201c178): `.cursor/hooks/judge-packages.ts:46-52 read at eb259e08f: a bare bun install with only flags is not refused there; package-task.sh's hook judge passed the GO's commands; ci.yml:543 is the dependency-audit job`
