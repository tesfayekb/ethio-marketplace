# Guards & build — last failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53196228019
- Commit: `5c2ac67b32f992db54515a5e2d147fb70ddb9cd6`
- Attempt: 1
- Written (UTC): 2027-01-01T20:54:07.256Z

## Warnings (non-gating steps that ran, INC-492)

No warning step ran in this run.

## Lovable branch guard ran (INC-1460) — failure

### Evidence lines

```text
##[error]the Lovable branch guard's newest run (2027-01-01T20:37:19Z) ended failure, not success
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

HEAD is now at 65bd02b Merge 5c2ac67b32f992db54515a5e2d147fb70ddb9cd6 into 296c4ba9c3831f72cfa5a7714fd9dbc4b40a320a
##[endgroup]
[command]/usr/bin/git log -1 --format=%H
65bd02b5b4d81503f436b0de0cee75824211b567
##[group]Run oven-sh/setup-bun@v2
with:
  bun-version: 1.3.14
  no-cache: false
  token: ***
##[endgroup]
Cache hit for: bun-fR4r1tsFeXfPQkusQwkKD2kGnsE=
Received 33843767 of 33843767 (100.0%), 39.8 MBs/sec
Cache Size: ~32 MB (33843767 B)
[command]/usr/bin/tar -xf /home/runner/work/_temp/06d7b02c-06eb-49e6-80af-e4e6f43482a8/cache.tzst -P -C /home/runner/work/ethio-marketplace/ethio-marketplace --use-compress-program unzstd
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
  HEAD_SHA: 5c2ac67b32f992db54515a5e2d147fb70ddb9cd6
##[endgroup]
lovable-guard-ran: read 1: the newest guard run (2027-01-01T20:37:19Z) is in_progress
##[error]the Lovable branch guard's newest run (2027-01-01T20:37:19Z) ended failure, not success
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/867b7971-ae44-4087-982a-9e54d561e5ea' before making global git config changes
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
