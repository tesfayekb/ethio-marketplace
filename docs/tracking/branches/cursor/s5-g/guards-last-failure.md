# Guards & build — last failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52917912413
- Commit: `0a121a14c084d3f8f5df34d6c1258a7df51ed60a`
- Attempt: 1
- Written (UTC): 2026-12-31T07:06:56.268Z

## Warnings (non-gating steps that ran, INC-492)

No warning step ran in this run.

## Red law: no third push after two reds (INC-1681) — failure

### Evidence lines

```text
##[error]2 red pushes since d48854e (run 52897964069 on 0dcfd8d, run 52895266489 on 27d509e); rule 00, THE RED LAW (2): a second red push is a STOP; push a stop report, never a third fix
##[error]Process completed with exit code 1.
```

### Tail (last 60 lines)

```text

  git switch -

Turn off this advice by setting config variable advice.detachedHead to false

HEAD is now at 0a121a14c Merge branch 'dev' into cursor/s5-g
##[endgroup]
[command]/usr/bin/git log -1 --format=%H
0a121a14c084d3f8f5df34d6c1258a7df51ed60a
##[group]Run oven-sh/setup-bun@v2
with:
  bun-version: 1.3.14
  no-cache: false
  token: ***
##[endgroup]
Cache hit for: bun-fR4r1tsFeXfPQkusQwkKD2kGnsE=
Received 33843767 of 33843767 (100.0%), 33.1 MBs/sec
Cache Size: ~32 MB (33843767 B)
[command]/usr/bin/tar -xf /home/runner/work/_temp/62f65ecd-85b6-40b6-9607-9030450f76b4/cache.tzst -P -C /home/runner/work/ethio-marketplace/ethio-marketplace --use-compress-program unzstd
Cache restored successfully
[command]/home/runner/.bun/bin/bun --revision
1.3.14+0d9b296af
Using a cached version of Bun: 1.3.14+0d9b296af
##[group]Run git worktree add --detach "$RUNNER_TEMP/red-law-base" "origin/$BASE_REF"
[36;1mgit worktree add --detach "$RUNNER_TEMP/red-law-base" "origin/$BASE_REF"[0m
shell: /usr/bin/bash -e {0}
env:
  BASE_REF: dev
##[endgroup]
Preparing worktree (detached HEAD 99da02fa0)
HEAD is now at 99da02fa0 Merge pull request #300 from tesfayekb/cursor/audit-ws
##[group]Run bun scripts/ci/check-red-law.ts
[36;1mbun scripts/ci/check-red-law.ts[0m
shell: /usr/bin/bash -e {0}
env:
  GH_TOKEN: ***
  REPO: tesfayekb/ethio-marketplace
  EVENT_NAME: pull_request
  HEAD_REF: cursor/s5-g
  HEAD_SHA: 0a121a14c084d3f8f5df34d6c1258a7df51ed60a
  BASE_REF: dev
##[endgroup]
##[error]2 red pushes since d48854e (run 52897964069 on 0dcfd8d, run 52895266489 on 27d509e); rule 00, THE RED LAW (2): a second red push is a STOP; push a stop report, never a third fix
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/bd8a6fe0-9a42-4363-bd45-b7839953d1c5' before making global git config changes
Adding repository directory to the temporary git global config as a safe directory
[command]/usr/bin/git config --global --add safe.directory /home/runner/work/ethio-marketplace/ethio-marketplace
[command]/usr/bin/git config --local --name-only --get-regexp core\.sshCommand
[command]/usr/bin/git submodule foreach --recursive sh -c "git config --local --name-only --get-regexp 'core\.sshCommand' && git config --local --unset-all 'core.sshCommand' || :"
[command]/usr/bin/git config --local --name-only --get-regexp http\.https\:\/\/github\.com\/\.extraheader
http.https://github.com/.extraheader
[command]/usr/bin/git config --local --unset-all http.https://github.com/.extraheader
[command]/usr/bin/git submodule foreach --recursive sh -c "git config --local --name-only --get-regexp 'http\.https\:\/\/github\.com\/\.extraheader' && git config --local --unset-all 'http.https://github.com/.extraheader' || :"
[command]/usr/bin/git config --local --name-only --get-regexp ^includeIf\.gitdir:
[command]/usr/bin/git submodule foreach --recursive git config --local --show-origin --name-only --get-regexp remote.origin.url
Cleaning up orphan processes

```
