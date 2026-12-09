# Guards & build — last failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/48238893125
- Commit: `0b1207d4ec4a9e91a29227ef7635f18c635c7fb6`
- Attempt: 1
- Written (UTC): 2026-12-09T06:03:58.702Z

## Warnings (non-gating steps that ran, INC-492)

No warning step ran in this run.

## Build, typecheck, lint — failure

### Evidence lines

```text
[36;1m  *) echo "::error::actionlint self-test: the bad fixture failed for another reason"; exit 1 ;;[0m
src/features/admin-listings/listing-refusals.ts(68,3): error TS2322: Type '{ readonly nothingChanged: "admin.listings.edit.nothing"; readonly listingRemoved: "admin.listings.edit.error.removed"; readonly categoryFixed: "admin.listings.edit.error.categoryFixed"; ... 5 more ...; readonly noteTooLong: "admin.listings.move.noteTooLong"; }' is not assignable to type 'Words<{ doors: "admin_edit_listing"; unreachable: { badValue: "handled elsewhere: EDIT_BAD_VALUES words the reason; every other key is one editChanges writes from the door's list"; photoNotFound: "the edit never sends remove_photos: the photo removal reads its own family"; }; }>'.
src/features/admin-listings/photo-remove.ts(26,3): error TS2322: Type '{ readonly photoNotFound: "admin.listings.photos.error.gone"; readonly nothingChanged: "admin.listings.edit.nothing"; readonly listingRemoved: "admin.listings.edit.error.removed"; ... 6 more ...; readonly noteTooLong: "admin.listings.move.noteTooLong"; }' is not assignable to type 'Words<{ doors: "admin_edit_listing"; unreachable: { badValue: "handled elsewhere: EDIT_BAD_VALUES words the reason, and remove_photos is always the one photo's list"; categoryFixed: "the photo removal sends only remove_photos, never category_id"; }; }>'.
src/features/admin-listings/undo-edit.ts(36,3): error TS2322: Type '{ readonly listingChanged: "admin.listings.undo.changed"; readonly nothingToUndo: "admin.listings.undo.changed"; readonly photoRemovalFinal: "admin.listings.undo.photoFinal"; ... 8 more ...; readonly noteTooLong: "admin.listings.move.noteTooLong"; }' is not assignable to type 'Words<{ doors: "admin_undo_listing_edit"; unreachable: { badValue: "the undo door replays a revision's stored keys with its own reason, undo"; categoryFixed: "the undo door turns app.listing_undo on for its own call, which lets a category back"; photoNotFound: "a photo removal is never offered for undo, and its door...'.
##[error]Process completed with exit code 2.
```

### Tail (last 60 lines)

```text
+ @radix-ui/react-toggle-group@1.1.11
+ @radix-ui/react-tooltip@1.2.8
+ @supabase/supabase-js@2.110.9
+ @tailwindcss/vite@4.2.4
+ @tanstack/react-query@5.101.1
+ @tanstack/react-router@1.170.46
+ @tanstack/react-start@1.170.0
+ @tanstack/router-plugin@1.170.0
+ @types/pngjs@6.0.5
+ class-variance-authority@0.7.1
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

493 packages installed [5.03s]
##[group]Run bun run typecheck
[36;1mbun run typecheck[0m
shell: /usr/bin/bash -e {0}
##[endgroup]
$ tsc --noEmit && tsc --noEmit -p tsconfig.scripts.json
src/features/admin-listings/listing-refusals.ts(68,3): error TS2322: Type '{ readonly nothingChanged: "admin.listings.edit.nothing"; readonly listingRemoved: "admin.listings.edit.error.removed"; readonly categoryFixed: "admin.listings.edit.error.categoryFixed"; ... 5 more ...; readonly noteTooLong: "admin.listings.move.noteTooLong"; }' is not assignable to type 'Words<{ doors: "admin_edit_listing"; unreachable: { badValue: "handled elsewhere: EDIT_BAD_VALUES words the reason; every other key is one editChanges writes from the door's list"; photoNotFound: "the edit never sends remove_photos: the photo removal reads its own family"; }; }>'.
  Property 'postingHeld' is missing in type '{ readonly nothingChanged: "admin.listings.edit.nothing"; readonly listingRemoved: "admin.listings.edit.error.removed"; readonly categoryFixed: "admin.listings.edit.error.categoryFixed"; ... 5 more ...; readonly noteTooLong: "admin.listings.move.noteTooLong"; }' but required in type '{ readonly listingNotFound: "admin.safety.readings.guide.what" | "admin.safety.readings.guide.how" | "admin.safety.readings.guide.next" | "admin.safety.readings.guide.col.ad" | ... 4229 more ... | "footer.whyRefused"; ... 6 more ...; readonly postingHeld: "admin.safety.readings.guide.what" | ... 4232 more ... | "foo...'.
src/features/admin-listings/photo-remove.ts(26,3): error TS2322: Type '{ readonly photoNotFound: "admin.listings.photos.error.gone"; readonly nothingChanged: "admin.listings.edit.nothing"; readonly listingRemoved: "admin.listings.edit.error.removed"; ... 6 more ...; readonly noteTooLong: "admin.listings.move.noteTooLong"; }' is not assignable to type 'Words<{ doors: "admin_edit_listing"; unreachable: { badValue: "handled elsewhere: EDIT_BAD_VALUES words the reason, and remove_photos is always the one photo's list"; categoryFixed: "the photo removal sends only remove_photos, never category_id"; }; }>'.
  Property 'postingHeld' is missing in type '{ readonly photoNotFound: "admin.listings.photos.error.gone"; readonly nothingChanged: "admin.listings.edit.nothing"; readonly listingRemoved: "admin.listings.edit.error.removed"; ... 6 more ...; readonly noteTooLong: "admin.listings.move.noteTooLong"; }' but required in type '{ readonly listingNotFound: "admin.safety.readings.guide.what" | "admin.safety.readings.guide.how" | "admin.safety.readings.guide.next" | "admin.safety.readings.guide.col.ad" | ... 4229 more ... | "footer.whyRefused"; ... 6 more ...; readonly postingHeld: "admin.safety.readings.guide.what" | ... 4232 more ... | "foo...'.
src/features/admin-listings/undo-edit.ts(36,3): error TS2322: Type '{ readonly listingChanged: "admin.listings.undo.changed"; readonly nothingToUndo: "admin.listings.undo.changed"; readonly photoRemovalFinal: "admin.listings.undo.photoFinal"; ... 8 more ...; readonly noteTooLong: "admin.listings.move.noteTooLong"; }' is not assignable to type 'Words<{ doors: "admin_undo_listing_edit"; unreachable: { badValue: "the undo door replays a revision's stored keys with its own reason, undo"; categoryFixed: "the undo door turns app.listing_undo on for its own call, which lets a category back"; photoNotFound: "a photo removal is never offered for undo, and its door...'.
  Property 'postingHeld' is missing in type '{ readonly listingChanged: "admin.listings.undo.changed"; readonly nothingToUndo: "admin.listings.undo.changed"; readonly photoRemovalFinal: "admin.listings.undo.photoFinal"; ... 8 more ...; readonly noteTooLong: "admin.listings.move.noteTooLong"; }' but required in type '{ readonly listingNotFound: "admin.safety.readings.guide.what" | "admin.safety.readings.guide.how" | "admin.safety.readings.guide.next" | "admin.safety.readings.guide.col.ad" | ... 4229 more ... | "footer.whyRefused"; ... 8 more ...; readonly postingHeld: "admin.safety.readings.guide.what" | ... 4232 more ... | "foo...'.
##[error]Process completed with exit code 2.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/fa01c899-194d-4712-bf6e-a4e3cb480801' before making global git config changes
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

## E2E preflight (migration parity, staging) — failure

### Evidence lines

```text
##[error]Process completed with exit code 1.
```

### Tail (last 60 lines)

```text
  - 20261209050600_c1a10006-a283-405f-81cc-5f60718293a6.sql
  - 20261209050700_c1a10007-b394-4160-92dd-60718293a4b7.sql
STAGING BEHIND: apply 20261209050700_c1a10007-b394-4160-92dd-60718293a4b7.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 25 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261209050700_c1a10007-b394-4160-92dd-60718293a4b7.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261209050100_c1a10001-5d3e-4b1a-9c77-0a1b2c3d4e51.sql
  - 20261209050200_c1a10002-6e4f-4c2b-8d88-1b2c3d4e5f62.sql
  - 20261209050300_c1a10003-7f50-4d3c-9e99-2c3d4e5f6073.sql
  - 20261209050400_c1a10004-8061-4e4d-8faa-3d4e5f607184.sql
  - 20261209050500_c1a10005-9172-4f5e-90bb-4e5f60718295.sql
  - 20261209050600_c1a10006-a283-405f-81cc-5f60718293a6.sql
  - 20261209050700_c1a10007-b394-4160-92dd-60718293a4b7.sql
STAGING BEHIND: apply 20261209050700_c1a10007-b394-4160-92dd-60718293a4b7.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 26 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261209050700_c1a10007-b394-4160-92dd-60718293a4b7.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261209050100_c1a10001-5d3e-4b1a-9c77-0a1b2c3d4e51.sql
  - 20261209050200_c1a10002-6e4f-4c2b-8d88-1b2c3d4e5f62.sql
  - 20261209050300_c1a10003-7f50-4d3c-9e99-2c3d4e5f6073.sql
  - 20261209050400_c1a10004-8061-4e4d-8faa-3d4e5f607184.sql
  - 20261209050500_c1a10005-9172-4f5e-90bb-4e5f60718295.sql
  - 20261209050600_c1a10006-a283-405f-81cc-5f60718293a6.sql
  - 20261209050700_c1a10007-b394-4160-92dd-60718293a4b7.sql
STAGING BEHIND: apply 20261209050700_c1a10007-b394-4160-92dd-60718293a4b7.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 27 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261209050700_c1a10007-b394-4160-92dd-60718293a4b7.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261209050100_c1a10001-5d3e-4b1a-9c77-0a1b2c3d4e51.sql
  - 20261209050200_c1a10002-6e4f-4c2b-8d88-1b2c3d4e5f62.sql
  - 20261209050300_c1a10003-7f50-4d3c-9e99-2c3d4e5f6073.sql
  - 20261209050400_c1a10004-8061-4e4d-8faa-3d4e5f607184.sql
  - 20261209050500_c1a10005-9172-4f5e-90bb-4e5f60718295.sql
  - 20261209050600_c1a10006-a283-405f-81cc-5f60718293a6.sql
  - 20261209050700_c1a10007-b394-4160-92dd-60718293a4b7.sql
STAGING BEHIND: apply 20261209050700_c1a10007-b394-4160-92dd-60718293a4b7.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 28 of 28)
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/46e28f00-11bb-4c99-800d-5c4273a3a128' before making global git config changes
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
