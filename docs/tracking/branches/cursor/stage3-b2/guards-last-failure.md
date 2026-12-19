# Guards & build — last failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50431317651
- Commit: `5ed71f9a2031a178cd9089b71755eec76adac5a8`
- Attempt: 1
- Written (UTC): 2026-12-19T02:38:14.776Z

## Warnings (non-gating steps that ran, INC-492)

No warning step ran in this run.

## E2E preflight (migration parity, staging) — failure

### Evidence lines

```text
##[error]Process completed with exit code 1.
```

### Tail (last 60 lines)

```text
  - 20261219010300_5ac71272-f68c-4753-bd30-512ef3eb7019.sql
STAGING BEHIND: apply 20261219010300_5ac71272-f68c-4753-bd30-512ef3eb7019.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 23 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261219010300_5ac71272-f68c-4753-bd30-512ef3eb7019.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261219010200_704dbce2-ead1-4979-a615-6136d66ab4e1.sql
  - 20261219010300_5ac71272-f68c-4753-bd30-512ef3eb7019.sql
STAGING BEHIND: apply 20261219010300_5ac71272-f68c-4753-bd30-512ef3eb7019.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 24 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261219010300_5ac71272-f68c-4753-bd30-512ef3eb7019.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261219010200_704dbce2-ead1-4979-a615-6136d66ab4e1.sql
  - 20261219010300_5ac71272-f68c-4753-bd30-512ef3eb7019.sql
STAGING BEHIND: apply 20261219010300_5ac71272-f68c-4753-bd30-512ef3eb7019.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 25 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261219010300_5ac71272-f68c-4753-bd30-512ef3eb7019.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261219010200_704dbce2-ead1-4979-a615-6136d66ab4e1.sql
  - 20261219010300_5ac71272-f68c-4753-bd30-512ef3eb7019.sql
STAGING BEHIND: apply 20261219010300_5ac71272-f68c-4753-bd30-512ef3eb7019.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 26 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261219010300_5ac71272-f68c-4753-bd30-512ef3eb7019.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261219010200_704dbce2-ead1-4979-a615-6136d66ab4e1.sql
  - 20261219010300_5ac71272-f68c-4753-bd30-512ef3eb7019.sql
STAGING BEHIND: apply 20261219010300_5ac71272-f68c-4753-bd30-512ef3eb7019.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 27 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261219010300_5ac71272-f68c-4753-bd30-512ef3eb7019.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261219010200_704dbce2-ead1-4979-a615-6136d66ab4e1.sql
  - 20261219010300_5ac71272-f68c-4753-bd30-512ef3eb7019.sql
STAGING BEHIND: apply 20261219010300_5ac71272-f68c-4753-bd30-512ef3eb7019.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 28 of 28)
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/05ea28a3-0e74-4f79-af90-982f4e0acc3d' before making global git config changes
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
