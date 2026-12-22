# Guards & build — last failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50933279005
- Commit: `ef59ca989951f308721d3d79c26371ed276308f7`
- Attempt: 1
- Written (UTC): 2026-12-22T00:31:12.373Z

## Warnings (non-gating steps that ran, INC-492)

No warning step ran in this run.

## E2E preflight (migration parity, staging) — failure

### Evidence lines

```text
##[error]Process completed with exit code 1.
```

### Tail (last 60 lines)

```text
STAGING BEHIND: apply 20261221234550_83c110d5-8337-458a-ba92-8cddc1e86977.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261221234510_fb9ead33-c105-47df-834b-99dc3726d5b1.sql
  - 20261221234520_ac3e313e-ac81-4e1e-b0e5-20b554ca62bb.sql
  - 20261221234530_3afac905-aac4-4d87-b679-16272ac7f191.sql
  - 20261221234540_9cad2290-cdce-453a-957a-9f8c73a7363a.sql
  - 20261221234550_83c110d5-8337-458a-ba92-8cddc1e86977.sql
STAGING BEHIND: apply 20261221234550_83c110d5-8337-458a-ba92-8cddc1e86977.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 25 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261221234550_83c110d5-8337-458a-ba92-8cddc1e86977.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261221234510_fb9ead33-c105-47df-834b-99dc3726d5b1.sql
  - 20261221234520_ac3e313e-ac81-4e1e-b0e5-20b554ca62bb.sql
  - 20261221234530_3afac905-aac4-4d87-b679-16272ac7f191.sql
  - 20261221234540_9cad2290-cdce-453a-957a-9f8c73a7363a.sql
  - 20261221234550_83c110d5-8337-458a-ba92-8cddc1e86977.sql
STAGING BEHIND: apply 20261221234550_83c110d5-8337-458a-ba92-8cddc1e86977.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 26 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261221234550_83c110d5-8337-458a-ba92-8cddc1e86977.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261221234510_fb9ead33-c105-47df-834b-99dc3726d5b1.sql
  - 20261221234520_ac3e313e-ac81-4e1e-b0e5-20b554ca62bb.sql
  - 20261221234530_3afac905-aac4-4d87-b679-16272ac7f191.sql
  - 20261221234540_9cad2290-cdce-453a-957a-9f8c73a7363a.sql
  - 20261221234550_83c110d5-8337-458a-ba92-8cddc1e86977.sql
STAGING BEHIND: apply 20261221234550_83c110d5-8337-458a-ba92-8cddc1e86977.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 27 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261221234550_83c110d5-8337-458a-ba92-8cddc1e86977.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261221234510_fb9ead33-c105-47df-834b-99dc3726d5b1.sql
  - 20261221234520_ac3e313e-ac81-4e1e-b0e5-20b554ca62bb.sql
  - 20261221234530_3afac905-aac4-4d87-b679-16272ac7f191.sql
  - 20261221234540_9cad2290-cdce-453a-957a-9f8c73a7363a.sql
  - 20261221234550_83c110d5-8337-458a-ba92-8cddc1e86977.sql
STAGING BEHIND: apply 20261221234550_83c110d5-8337-458a-ba92-8cddc1e86977.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 28 of 28)
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/497a52dd-855a-44f8-9cdc-d93c26e977a1' before making global git config changes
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

## Dependency vulnerability audit (enforcing on high/critical) — failure

### Evidence lines

```text
##[error]High or critical vulnerabilities reported by 'bun audit'.
##[error]Process completed with exit code 1.
```

### Tail (last 60 lines)

```text
+ clsx@2.1.1
+ cmdk@1.1.1
+ date-fns@4.1.0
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

488 packages installed [1.98s]
##[group]Run bash scripts/audit-gate.sh
[36;1mbash scripts/audit-gate.sh[0m
shell: /usr/bin/bash -e {0}
##[endgroup]
##[warning]GHSA-fc5q-39xc-vjpf is held out of the audit until 2027-01-31 (DEC-531, build-only picomatch): picomatch <= 4.0.7: ReDoS through single-branch repeated extglobs; no patched version; a build and test tool only, reading patterns the repository writes
[0.02ms] ".env"
[0m[1mbun audit [0m[2mv1.3.14 (0d9b296a)[0m
parse5  >=7.0.0 <8.1.1
  jsdom › parse5
  high: parse5: denial of service through incorrect low-surrogate pairing - https://github.com/advisories/GHSA-wp8c-jm64-5g84

1 vulnerabilities (1 high)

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
Temporarily overriding HOME='/home/runner/work/_temp/f45bf08b-515a-4990-b219-29e07e4b5329' before making global git config changes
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
