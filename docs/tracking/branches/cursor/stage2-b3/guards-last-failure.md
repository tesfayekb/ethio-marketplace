# Guards & build — last failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47786108950
- Commit: `6f91eb09f8a1fabb889379f69bac71af4c6b97f8`
- Attempt: 1
- Written (UTC): 2026-12-07T09:18:15.956Z

## Warnings (non-gating steps that ran, INC-492)

No warning step ran in this run.

## E2E preflight (migration parity, staging) — failure

### Evidence lines

```text
##[error]Process completed with exit code 1.
```

### Tail (last 60 lines)

```text
  - 20261207075610_e6d73de0-6433-4fd6-b993-9b9937ec5cfb.sql
  - 20261207075620_13a9eb88-82f3-4c74-af87-ec28cedf25a8.sql
STAGING BEHIND: apply 20261207075620_13a9eb88-82f3-4c74-af87-ec28cedf25a8.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 25 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261207075620_13a9eb88-82f3-4c74-af87-ec28cedf25a8.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261207075510_da8c1e6d-9ef2-4d84-adf1-93b1c6f84971.sql
  - 20261207075520_0c3c5898-18c3-4d2b-8974-c69c89643e79.sql
  - 20261207075530_acfe28c5-9dc6-4b92-9d02-7d9be5cb0626.sql
  - 20261207075540_05c5553e-4f36-4216-9f27-00f11bccf155.sql
  - 20261207075550_0421236e-ea25-47e8-ae53-d33ab5c9bea2.sql
  - 20261207075600_89b57bc5-c2c3-48bb-93aa-2ba7adac8723.sql
  - 20261207075610_e6d73de0-6433-4fd6-b993-9b9937ec5cfb.sql
  - 20261207075620_13a9eb88-82f3-4c74-af87-ec28cedf25a8.sql
STAGING BEHIND: apply 20261207075620_13a9eb88-82f3-4c74-af87-ec28cedf25a8.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 26 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261207075620_13a9eb88-82f3-4c74-af87-ec28cedf25a8.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261207075520_0c3c5898-18c3-4d2b-8974-c69c89643e79.sql
  - 20261207075530_acfe28c5-9dc6-4b92-9d02-7d9be5cb0626.sql
  - 20261207075540_05c5553e-4f36-4216-9f27-00f11bccf155.sql
  - 20261207075550_0421236e-ea25-47e8-ae53-d33ab5c9bea2.sql
  - 20261207075600_89b57bc5-c2c3-48bb-93aa-2ba7adac8723.sql
  - 20261207075610_e6d73de0-6433-4fd6-b993-9b9937ec5cfb.sql
  - 20261207075620_13a9eb88-82f3-4c74-af87-ec28cedf25a8.sql
STAGING BEHIND: apply 20261207075620_13a9eb88-82f3-4c74-af87-ec28cedf25a8.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 27 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261207075620_13a9eb88-82f3-4c74-af87-ec28cedf25a8.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261207075530_acfe28c5-9dc6-4b92-9d02-7d9be5cb0626.sql
  - 20261207075540_05c5553e-4f36-4216-9f27-00f11bccf155.sql
  - 20261207075550_0421236e-ea25-47e8-ae53-d33ab5c9bea2.sql
  - 20261207075600_89b57bc5-c2c3-48bb-93aa-2ba7adac8723.sql
  - 20261207075610_e6d73de0-6433-4fd6-b993-9b9937ec5cfb.sql
  - 20261207075620_13a9eb88-82f3-4c74-af87-ec28cedf25a8.sql
STAGING BEHIND: apply 20261207075620_13a9eb88-82f3-4c74-af87-ec28cedf25a8.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 28 of 28)
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/6323dccb-d874-434a-89e2-71edd3ad253d' before making global git config changes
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
