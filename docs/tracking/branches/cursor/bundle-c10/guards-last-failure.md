# Guards & build — last failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46681923919
- Commit: `6733097a0caa6152ac1507c036db126d24d64550`
- Attempt: 1
- Written (UTC): 2026-12-01T15:55:34.523Z

## Warnings (non-gating steps that ran, INC-492)

No warning step ran in this run.

## E2E preflight (migration parity, staging) — failure

### Evidence lines

```text
##[error]Process completed with exit code 1.
```

### Tail (last 60 lines)

```text
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 24 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261201144800_754cd574-230b-4358-bf18-1aa67a5bdc5c.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261201144300_cc6d5176-30fd-4e14-b655-20fd5667614c.sql
  - 20261201144400_44bfbb59-ad61-46b3-af66-1b0f4c35a9c7.sql
  - 20261201144500_314bed3b-2379-4fe8-9219-d308943d1f3a.sql
  - 20261201144600_d7e02c17-14c3-4d26-9704-eb85083efd96.sql
  - 20261201144700_6db91e8e-161f-4abb-8ace-5870ee857489.sql
  - 20261201144800_754cd574-230b-4358-bf18-1aa67a5bdc5c.sql
STAGING BEHIND: apply 20261201144800_754cd574-230b-4358-bf18-1aa67a5bdc5c.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 25 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261201144800_754cd574-230b-4358-bf18-1aa67a5bdc5c.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261201144400_44bfbb59-ad61-46b3-af66-1b0f4c35a9c7.sql
  - 20261201144500_314bed3b-2379-4fe8-9219-d308943d1f3a.sql
  - 20261201144600_d7e02c17-14c3-4d26-9704-eb85083efd96.sql
  - 20261201144700_6db91e8e-161f-4abb-8ace-5870ee857489.sql
  - 20261201144800_754cd574-230b-4358-bf18-1aa67a5bdc5c.sql
STAGING BEHIND: apply 20261201144800_754cd574-230b-4358-bf18-1aa67a5bdc5c.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 26 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261201144800_754cd574-230b-4358-bf18-1aa67a5bdc5c.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261201144500_314bed3b-2379-4fe8-9219-d308943d1f3a.sql
  - 20261201144600_d7e02c17-14c3-4d26-9704-eb85083efd96.sql
  - 20261201144700_6db91e8e-161f-4abb-8ace-5870ee857489.sql
  - 20261201144800_754cd574-230b-4358-bf18-1aa67a5bdc5c.sql
STAGING BEHIND: apply 20261201144800_754cd574-230b-4358-bf18-1aa67a5bdc5c.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 27 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261201144800_754cd574-230b-4358-bf18-1aa67a5bdc5c.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261201144600_d7e02c17-14c3-4d26-9704-eb85083efd96.sql
  - 20261201144700_6db91e8e-161f-4abb-8ace-5870ee857489.sql
  - 20261201144800_754cd574-230b-4358-bf18-1aa67a5bdc5c.sql
STAGING BEHIND: apply 20261201144800_754cd574-230b-4358-bf18-1aa67a5bdc5c.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 28 of 28)
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/7d9d6506-5f9d-45ce-8e31-019a4c53edfd' before making global git config changes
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
