# Guards & build — last failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47334718102
- Commit: `a1975144f10fb68f8a23d30ca074e8dde04df91a`
- Attempt: 1
- Written (UTC): 2026-12-04T12:50:17.183Z

## Warnings (non-gating steps that ran, INC-492)

No warning step ran in this run.

## Semgrep (enforcing on ERROR) — failure

### Evidence lines

```text
Complete job name: Semgrep (enforcing on ERROR)
[36;1m  --config /tmp/semgrep-rules/javascript --severity ERROR --json \[0m
[36;1m  --severity ERROR --severity WARNING \[0m
[36;1m# ERROR, WARNINGs outside test code, no reviewed (suppressed) site.[0m
Self-test OK: an ERROR in test code is kept; a WARNING in test code is dropped; a suppressed result is dropped; a WARNING in product code is kept.
Semgrep counts: ERROR=1 WARNING kept=13 WARNING dropped as test code=83 suppressed=10
##[error]Semgrep: 1 ERROR finding(s). Bodies are not printed in this log (DEC-132 rule 2). Reproduce locally with the pinned version and rules, or read Security → Code scanning (branch dev, tool Semgrep).
##[error]Process completed with exit code 1.
```

### Tail (last 60 lines)

```text
 • Scan skipped: 
   ◦ Matching --exclude patterns: 2
   ◦ Files matching .semgrepignore patterns: 27
 • Scan was limited to files tracked by git
 • For a detailed list of skipped files and lines, run semgrep with the --verbose flag
Ran 234 rules on 2248 files: 97 findings.
Self-test OK: an ERROR in test code is kept; a WARNING in test code is dropped; a suppressed result is dropped; a WARNING in product code is kept.
Semgrep counts: ERROR=1 WARNING kept=13 WARNING dropped as test code=83 suppressed=10
##[error]Semgrep: 1 ERROR finding(s). Bodies are not printed in this log (DEC-132 rule 2). Reproduce locally with the pinned version and rules, or read Security → Code scanning (branch dev, tool Semgrep).
##[error]Process completed with exit code 1.
##[group]Run github/codeql-action/upload-sarif@v3
with:
  sarif_file: semgrep.sarif
  category: semgrep
  checkout_path: /home/runner/work/ethio-marketplace/ethio-marketplace
  token: ***
  matrix: null
  wait-for-processing: true
env:
  SEMGREP_VERSION: 1.179.0
  SEMGREP_RULES_SHA: a84ff9cc2453ca91d581380de4b8b3f272f6f4be
  pythonLocation: /opt/hostedtoolcache/Python/3.12.16/x64
  PKG_CONFIG_PATH: /opt/hostedtoolcache/Python/3.12.16/x64/lib/pkgconfig
  Python_ROOT_DIR: /opt/hostedtoolcache/Python/3.12.16/x64
  Python2_ROOT_DIR: /opt/hostedtoolcache/Python/3.12.16/x64
  Python3_ROOT_DIR: /opt/hostedtoolcache/Python/3.12.16/x64
  LD_LIBRARY_PATH: /opt/hostedtoolcache/Python/3.12.16/x64/lib
##[endgroup]
Job run UUID is 8be39ef8-35d4-4d31-9c0e-ab4173a863e2.
##[warning]CodeQL Action v3 will be deprecated in December 2026. Please update all occurrences of the CodeQL Action in your workflow files to v4. For more information, see https://github.blog/changelog/2025-10-28-upcoming-deprecation-of-codeql-action-v3/
Post-processing sarif files: ["semgrep.sarif"]
Validating semgrep.sarif
Adding fingerprints to SARIF file. See https://docs.github.com/en/code-security/reference/code-scanning/sarif-support-for-code-scanning#data-for-preventing-duplicated-alerts for more information.
##[group]Uploading code scanning results
Uploading results
Successfully uploaded results
##[endgroup]
##[group]Waiting for processing to finish
Analysis upload status is complete.
##[endgroup]
Post job cleanup.
##[group]Uploading combined SARIF debug artifact
##[endgroup]
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/d6086296-d5c2-47c0-b0af-cecb7a7e7d3b' before making global git config changes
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
##[warning]Node.js 20 is deprecated. The following actions target Node.js 20 but are being forced to run on Node.js 24: actions/setup-python@v5, github/codeql-action/upload-sarif@v3. For more information see: https://github.blog/changelog/2025-09-19-deprecation-of-node-20-on-github-actions-runners/

```
