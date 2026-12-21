# Guards & build — last failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50748863999
- Commit: `c01356ad454e029fb620e791a3a64b67c8efc3f3`
- Attempt: 1
- Written (UTC): 2026-12-21T07:28:45.244Z

## Warnings (non-gating steps that ran, INC-492)

No warning step ran in this run.

## Red law: no third push after two reds (INC-1681) — failure

### Evidence lines

```text
##[error]Process completed with exit code 1.
```

### Tail (last 60 lines)

```text

If you want to create a new branch to retain commits you create, you may
do so (now or later) by using -c with the switch command. Example:

  git switch -c <new-branch-name>

Or undo this operation with:

  git switch -

Turn off this advice by setting config variable advice.detachedHead to false

HEAD is now at c01356ad4 LX1 part 1: final platform write-back from deba126ea (ruling 2)
##[endgroup]
[command]/usr/bin/git log -1 --format=%H
c01356ad454e029fb620e791a3a64b67c8efc3f3
##[group]Run oven-sh/setup-bun@v2
with:
  bun-version: 1.3.14
  no-cache: false
  token: ***
##[endgroup]
Cache hit for: bun-fR4r1tsFeXfPQkusQwkKD2kGnsE=
Received 0 of 33843767 (0.0%), 0.0 MBs/sec
Received 33843767 of 33843767 (100.0%), 16.5 MBs/sec
Cache Size: ~32 MB (33843767 B)
[command]/usr/bin/tar -xf /home/runner/work/_temp/e424937b-0ca3-4ff6-8305-9d340ea398eb/cache.tzst -P -C /home/runner/work/ethio-marketplace/ethio-marketplace --use-compress-program unzstd
Cache restored successfully
[command]/home/runner/.bun/bin/bun --revision
1.3.14+0d9b296af
Using a cached version of Bun: 1.3.14+0d9b296af
##[group]Run bun scripts/ci/check-red-law.ts
[36;1mbun scripts/ci/check-red-law.ts[0m
shell: /usr/bin/bash -e {0}
env:
  GH_TOKEN: ***
  REPO: tesfayekb/ethio-marketplace
  EVENT_NAME: pull_request
  HEAD_REF: lovable/next
  HEAD_SHA: c01356ad454e029fb620e791a3a64b67c8efc3f3
  BASE_REF: dev
##[endgroup]
error: Module not found "scripts/ci/check-red-law.ts"
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/2c519cf8-02f5-41e6-a2d7-3fe6f2408a84' before making global git config changes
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

## Hardcoded string scan (enforcing) — failure

### Evidence lines

```text
 ENFORCING: hardcoded string scan — findings FAIL the run
FAIL finding: src/features/messages/message-composer.test.tsx:115:        step: <a href="/settings">step</a>,
FAIL: user-visible strings must use i18n keys (law D1).
##[error]Process completed with exit code 1.
```

### Tail (last 60 lines)

```text
##[group]Fetching the repository
[command]/usr/bin/git -c protocol.version=2 fetch --no-tags --prune --no-recurse-submodules --depth=1 origin +95160c92e243b2e1771755919a276efb9abe343b:refs/remotes/pull/244/merge
From https://github.com/tesfayekb/ethio-marketplace
 * [new ref]         95160c92e243b2e1771755919a276efb9abe343b -> pull/244/merge
##[endgroup]
##[group]Determining the checkout info
##[endgroup]
[command]/usr/bin/git sparse-checkout disable
[command]/usr/bin/git config --local --unset-all extensions.worktreeConfig
##[group]Checking out the ref
[command]/usr/bin/git checkout --progress --force refs/remotes/pull/244/merge
Note: switching to 'refs/remotes/pull/244/merge'.

You are in 'detached HEAD' state. You can look around, make experimental
changes and commit them, and you can discard any commits you make in this
state without impacting any branches by switching back to a branch.

If you want to create a new branch to retain commits you create, you may
do so (now or later) by using -c with the switch command. Example:

  git switch -c <new-branch-name>

Or undo this operation with:

  git switch -

Turn off this advice by setting config variable advice.detachedHead to false

HEAD is now at 95160c9 Merge c01356ad454e029fb620e791a3a64b67c8efc3f3 into 71d6b30ca6c2e16971db1deb10aebedabea08224
##[endgroup]
[command]/usr/bin/git log -1 --format=%H
95160c92e243b2e1771755919a276efb9abe343b
##[group]Run bash scripts/check-hardcoded-strings.sh
[36;1mbash scripts/check-hardcoded-strings.sh[0m
shell: /usr/bin/bash -e {0}
##[endgroup]
================================================================
 ENFORCING: hardcoded string scan — findings FAIL the run
================================================================
self-test: bad fixture findings=1 (expect >=1), good fixture findings=0 (expect 0)
FAIL finding: src/features/messages/message-composer.test.tsx:115:        step: <a href="/settings">step</a>,
findings: 1
FAIL: user-visible strings must use i18n keys (law D1).
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/c1715574-16ab-4d60-b062-a7f6a0476a17' before making global git config changes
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
