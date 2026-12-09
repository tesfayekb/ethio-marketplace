# Guards & build — last failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/48385826491
- Commit: `1052af2a3e15a00b2e67802ab71f48fdfbb7892b`
- Attempt: 1
- Written (UTC): 2026-12-09T19:48:05.076Z

## Warnings (non-gating steps that ran, INC-492)

No warning step ran in this run.

## E2E preflight (migration parity, staging) — failure

### Evidence lines

```text
##[error]Process completed with exit code 1.
```

### Tail (last 60 lines)

```text
  - 20261209174100_1b227e86-bb43-43a6-a9de-3f55c058864c.sql
  - 20261209174200_e5900dd6-4e27-46c2-b339-a9dcde5068d7.sql
  - 20261209174300_09c05624-871e-4790-8aef-fc0fef2a82e5.sql
  - 20261209174400_5c2a5a25-0ee0-45be-aab3-100f593282bb.sql
  - 20261209174500_cfa6ec5f-6282-4103-b943-af8bc06948e7.sql
STAGING BEHIND: apply 20261209174500_cfa6ec5f-6282-4103-b943-af8bc06948e7.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 25 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261209174500_cfa6ec5f-6282-4103-b943-af8bc06948e7.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261209174000_f3f8167d-7eb6-4227-89be-bcc4b24991c5.sql
  - 20261209174100_1b227e86-bb43-43a6-a9de-3f55c058864c.sql
  - 20261209174200_e5900dd6-4e27-46c2-b339-a9dcde5068d7.sql
  - 20261209174300_09c05624-871e-4790-8aef-fc0fef2a82e5.sql
  - 20261209174400_5c2a5a25-0ee0-45be-aab3-100f593282bb.sql
  - 20261209174500_cfa6ec5f-6282-4103-b943-af8bc06948e7.sql
STAGING BEHIND: apply 20261209174500_cfa6ec5f-6282-4103-b943-af8bc06948e7.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 26 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261209174500_cfa6ec5f-6282-4103-b943-af8bc06948e7.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261209174000_f3f8167d-7eb6-4227-89be-bcc4b24991c5.sql
  - 20261209174100_1b227e86-bb43-43a6-a9de-3f55c058864c.sql
  - 20261209174200_e5900dd6-4e27-46c2-b339-a9dcde5068d7.sql
  - 20261209174300_09c05624-871e-4790-8aef-fc0fef2a82e5.sql
  - 20261209174400_5c2a5a25-0ee0-45be-aab3-100f593282bb.sql
  - 20261209174500_cfa6ec5f-6282-4103-b943-af8bc06948e7.sql
STAGING BEHIND: apply 20261209174500_cfa6ec5f-6282-4103-b943-af8bc06948e7.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 27 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261209174500_cfa6ec5f-6282-4103-b943-af8bc06948e7.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261209174000_f3f8167d-7eb6-4227-89be-bcc4b24991c5.sql
  - 20261209174100_1b227e86-bb43-43a6-a9de-3f55c058864c.sql
  - 20261209174200_e5900dd6-4e27-46c2-b339-a9dcde5068d7.sql
  - 20261209174300_09c05624-871e-4790-8aef-fc0fef2a82e5.sql
  - 20261209174400_5c2a5a25-0ee0-45be-aab3-100f593282bb.sql
  - 20261209174500_cfa6ec5f-6282-4103-b943-af8bc06948e7.sql
STAGING BEHIND: apply 20261209174500_cfa6ec5f-6282-4103-b943-af8bc06948e7.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 28 of 28)
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/a0c0945d-3e98-4025-b720-e57f0a0ed9ba' before making global git config changes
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
