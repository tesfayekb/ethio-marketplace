# Guards & build — last failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49426633316
- Commit: `61aaf52750fecb4558fa134e84234d4b04dd4b57`
- Attempt: 1
- Written (UTC): 2026-12-15T00:29:55.271Z

## Warnings (non-gating steps that ran, INC-492)

No warning step ran in this run.

## Lovable branch guard ran (INC-1460) — failure

### Evidence lines

```text
##[error]the Lovable branch guard's newest run (2026-12-15T00:10:59Z) ended failure, not success
##[error]Process completed with exit code 1.
```

### Tail (last 60 lines)

```text
state without impacting any branches by switching back to a branch.

If you want to create a new branch to retain commits you create, you may
do so (now or later) by using -c with the switch command. Example:

  git switch -c <new-branch-name>

Or undo this operation with:

  git switch -

Turn off this advice by setting config variable advice.detachedHead to false

HEAD is now at abf8bdd Merge 61aaf52750fecb4558fa134e84234d4b04dd4b57 into 89e055bea4d2b1b488f965c36c5b211a0007b8d1
##[endgroup]
[command]/usr/bin/git log -1 --format=%H
abf8bddd9d55f850cb9c45b7c1d3944b7529c411
##[group]Run oven-sh/setup-bun@v2
with:
  bun-version: 1.3.14
  no-cache: false
  token: ***
##[endgroup]
Cache hit for: bun-fR4r1tsFeXfPQkusQwkKD2kGnsE=
Received 33843767 of 33843767 (100.0%), 131.7 MBs/sec
Cache Size: ~32 MB (33843767 B)
[command]/usr/bin/tar -xf /home/runner/work/_temp/eb990234-a428-46b6-bbf4-599eda2dd21a/cache.tzst -P -C /home/runner/work/ethio-marketplace/ethio-marketplace --use-compress-program unzstd
Cache restored successfully
[command]/home/runner/.bun/bin/bun --revision
1.3.14+0d9b296af
Using a cached version of Bun: 1.3.14+0d9b296af
##[group]Run bun scripts/ci/check-lovable-guard-ran.ts
[36;1mbun scripts/ci/check-lovable-guard-ran.ts[0m
shell: /usr/bin/bash -e {0}
env:
  GH_TOKEN: ***
  REPO: tesfayekb/ethio-marketplace
  EVENT_NAME: pull_request
  HEAD_REF: lovable/next
  HEAD_SHA: 61aaf52750fecb4558fa134e84234d4b04dd4b57
##[endgroup]
lovable-guard-ran: read 1: the newest guard run (2026-12-15T00:10:59Z) is in_progress
##[error]the Lovable branch guard's newest run (2026-12-15T00:10:59Z) ended failure, not success
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/81db87ed-2628-4400-aa00-99921ef5c700' before making global git config changes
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
