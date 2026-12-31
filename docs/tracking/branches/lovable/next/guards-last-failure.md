# Guards & build — last failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52908949171
- Commit: `edadf2169bb384752edc4fe4f3f3eb8c4fdeadb3`
- Attempt: 1
- Written (UTC): 2026-12-31T05:57:08.573Z

## Warnings (non-gating steps that ran, INC-492)

No warning step ran in this run.

## Dependency vulnerability audit (enforcing on high/critical) — failure

### Evidence lines

```text
##[error]High or critical vulnerabilities reported by 'bun audit'.
##[error]Process completed with exit code 1.
```

### Tail (last 60 lines)

```text
+ input-otp@1.4.2
+ jpeg-js@0.4.4
+ leaflet@1.9.4
+ libphonenumber-js@1.11.18
+ lucide-react@0.575.0
+ pngjs@7.0.0
+ qrcode-generator@2.0.4
+ react@19.2.5
+ react-day-picker@9.14.0
+ react-dom@19.2.5
+ sonner@2.0.7
+ tailwind-merge@3.5.0
+ tailwindcss@4.2.4
+ tw-animate-css@1.4.0
+ vaul@1.1.2
+ vite-tsconfig-paths@6.1.1
+ zod@4.6.7

488 packages installed [1235.00ms]
##[group]Run bash scripts/audit-gate.sh
[36;1mbash scripts/audit-gate.sh[0m
shell: /usr/bin/bash -e {0}
##[endgroup]
##[warning]GHSA-fc5q-39xc-vjpf is held out of the audit until 2027-01-31 (DEC-531, build-only picomatch): picomatch <= 4.0.7: ReDoS through single-branch repeated extglobs; no patched version; a build and test tool only, reading patterns the repository writes
[0.02ms] ".env"
[0m[1mbun audit [0m[2mv1.3.14 (0d9b296a)[0m
ws  >=8.0.0 <8.23.2
  @lovable.dev/vite-tanstack-config › @tanstack/devtools-vite › @tanstack/devtools-event-bus › ws
  high: ws: Memory exhaustion DoS via retained backing buffers - https://github.com/advisories/GHSA-rx28-c24h-x234
  high: ws: DoS via uncaught TypeError when parsing WebSocket frames - https://github.com/advisories/GHSA-w7p6-25gg-jppr
  high: ws: DoS via unaborted decompression after payload limit exceeded - https://github.com/advisories/GHSA-8862-65x6-997w
  high: ws: DoS via event loop blocking when parsing WebSocket frames - https://github.com/advisories/GHSA-25qv-j4h4-x525

4 vulnerabilities (4 high)

To update all dependencies to the latest compatible versions:
  bun update

To update all dependencies to the latest versions (including breaking changes):
  bun update --latest

##[error]High or critical vulnerabilities reported by 'bun audit'.
Review docs/features/dependency-audit.md, then remediate or record a ruling.
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/8b9440c8-47c5-41f5-aa5b-740aa113bc29' before making global git config changes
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
