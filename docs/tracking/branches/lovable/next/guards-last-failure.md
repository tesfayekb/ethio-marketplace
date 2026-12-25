# Guards & build — last failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51816941027
- Commit: `8acf64944c3716012287f7fc9720906bf49d2688`
- Attempt: 1
- Written (UTC): 2026-12-25T16:52:12.301Z

## Warnings (non-gating steps that ran, INC-492)

No warning step ran in this run.

## Changed test files, each alone — failure

### Evidence lines

```text
 [31m❯[39m [30m[42m unit [49m[39m scripts/conformance/strings-layers.test.ts [2m([22m[2m8 tests[22m[2m | [22m[31m1 failed[39m[2m)[22m[33m 8627[2mms[22m[39m
[41m[1m FAIL [22m[49m [30m[42m unit [49m[39m scripts/conformance/strings-layers.test.ts[2m > [22mthe strings layers (DEC-258)[2m > [22mCF-SL-2 Amharic mirrors English file by file, and the parts join to the whole catalogue
[31m[1mAssertionError[22m: expected [ 'adPage.contact.failed', …(730) ] to deeply equal [ 'adPage.contact.failed', …(732) ][39m
[2m Test Files [22m [1m[31m1 failed[39m[22m[90m (1)[39m
[2m      Tests [22m [1m[31m1 failed[39m[22m[2m | [22m[1m[32m7 passed[39m[22m[90m (8)[39m
##[error]AssertionError: expected [ 'adPage.contact.failed', …(730) ] to deeply equal [ 'adPage.contact.failed', …(732) ]
[90mstderr[2m | src/features/account/account-overview-states.test.tsx[2m > [22m[2mUF-1 the account overview[2m > [22m[2mUFM-10 the overview draws loading, its failed read, and Retry reads again uf:S11.1
[22m[39mfailure-notice account-overview-failed network (reader pending)
[90mstderr[2m | src/features/account/account-overview-states.test.tsx[2m > [22m[2mUF-1 the account overview[2m > [22m[2mUFM-10 the overview draws loading, its failed read, and Retry reads again uf:S11.1
[22m[39mfailure-notice account-overview-failed network
[90mstderr[2m | src/features/account/account-overview-states.test.tsx[2m > [22m[2mUF-1 the account overview[2m > [22m[2mANC-2 a failed notices read draws the card's failure with Retry, and the rest of the page uf:S21.7
[22m[39mfailure-notice notice-list-failed server 503
[22m[39m[error-report] send failed unreachable
[22m[39m[seller-review] my_seller_line ReaderError: route 503
[22m[39mfailure-notice account-overview-failed server 503
[22m[39mfailure-notice account-overview-failed server 503
[22m[39mfailure-notice account-overview-failed server 500
[22m[39m[error-report] send failed unreachable
[22m[39mfailure-notice account-overview-failed network
[90mstderr[2m | src/features/account/account-overview-states.test.tsx[2m > [22m[2mAOV the account overview's reads fail one by one (INC-1692)[2m > [22m[2mAOV-4 the standing card sits right under the profile card, and a failed overview draws neither uf:S11.10
[22m[39mfailure-notice account-overview-failed network
[22m[39mfailure-notice account-overview-failed network
[90mstderr[2m | src/features/account/standing-card.test.tsx[2m > [22m[2mAccount's standing card (LX1 part 3)[2m > [22m[2mSTND-4 a failed read draws the failure notice with what failed and Retry, which reads again uf:S11.10
[22m[39mfailure-notice account-standing-failed server (reader pending)
[90mstderr[2m | src/features/account/standing-card.test.tsx[2m > [22m[2mAccount's standing card (LX1 part 3)[2m > [22m[2mSTND-4 a failed read draws the failure notice with what failed and Retry, which reads again uf:S11.10
[22m[39mfailure-notice account-standing-failed server 503
[22m[39m[error-report] send failed unreachable
[22m[39mfailure-notice standing-appeal-failed network
[90mstderr[2m | src/features/admin-inbox/answers-page.test.tsx[2m > [22m[2mApproved answers (lovable-lx2 part 2a)[2m > [22m[2mAPA-2 the empty list and a failed read with Retry uf:A47.1
[90mstderr[2m | src/features/admin-inbox/answers-page.test.tsx[2m > [22m[2mApproved answers (lovable-lx2 part 2a)[2m > [22m[2mAPA-2 the empty list and a failed read with Retry uf:A47.1
[90mstderr[2m | src/features/admin-inbox/conversations-page.test.tsx[2m > [22m[2mConversations: who writes to whom, read only with a reason (lovable-lx2 part 2a)[2m > [22m[2mICV-2 one person's conversations come by the address and Show everyone leaves them; the empty list and a failed read with Retry uf:A46.1
[90mstderr[2m | src/features/admin-inbox/conversations-page.test.tsx[2m > [22m[2mConversations: who writes to whom, read only with a reason (lovable-lx2 part 2a)[2m > [22m[2mICV-2 one person's conversations come by the address and Show everyone leaves them; the empty list and a failed read with Retry uf:A46.1
[90mstderr[2m | src/features/admin-inbox/conversations-page.test.tsx[2m > [22m[2mConversations: who writes to whom, read only with a reason (lovable-lx2 part 2a)[2m > [22m[2mICV-9 Who opened it is asked for by a tap, for a reader of the audit log alone: the staff member, the reason, when; a failed read has Retry uf:A46.6
[22m[39mfailure-notice inbox-openings-failed network
[90mstderr[2m | src/features/admin-inbox/decisions-page.test.tsx[2m > [22m[2mAI decisions: what the AI decided by itself (lovable-lx2 part 2a)[2m > [22m[2mIAD-10 a reader who may not decide sees the rows and no act: standing's decider acts on People alone, screening's on Messages alone; empty and failed lists uf:A45.4 uf:A45.1
[90mstderr[2m | src/features/admin-inbox/decisions-page.test.tsx[2m > [22m[2mAI decisions: what the AI decided by itself (lovable-lx2 part 2a)[2m > [22m[2mIAD-10 a reader who may not decide sees the rows and no act: standing's decider acts on People alone, screening's on Messages alone; empty and failed lists uf:A45.4 uf:A45.1
[90mstderr[2m | src/features/admin-inbox/reports-page.test.tsx[2m > [22m[2mReports: the standing desk's cases (lovable-lx2 part 2a)[2m > [22m[2mREP-2 with no filter the door is asked for everything; Next reads the page before the last row; the empty list and a failed read with Retry uf:A44.1
[90mstderr[2m | src/features/admin-inbox/reports-page.test.tsx[2m > [22m[2mReports: the standing desk's cases (lovable-lx2 part 2a)[2m > [22m[2mREP-2 with no filter the door is asked for everything; Next reads the page before the last row; the empty list and a failed read with Retry uf:A44.1
[90mstderr[2m | src/features/admin-inbox/support-page.test.tsx[2m > [22m[2mSupport: the letters of the three desks (lovable-lx2 part 2a)[2m > [22m[2mSUP-5 Next asks the door for the page before the last row and draws that page alone; Previous returns to the first; the empty desk and a failed read with Retry uf:A43.4
[90mstderr[2m | src/features/admin-inbox/support-page.test.tsx[2m > [22m[2mSupport: the letters of the three desks (lovable-lx2 part 2a)[2m > [22m[2mSUP-5 Next asks the door for the page before the last row and draws that page alone; Previous returns to the first; the empty desk and a failed read with Retry uf:A43.4
[90mstderr[2m | src/features/admin-inbox/support-page.test.tsx[2m > [22m[2mSupport: the letters of the three desks (lovable-lx2 part 2a)[2m > [22m[2mSUP-13 Back returns to the list with its filters; a case that is gone says so beside the way back, and a read that failed has Retry uf:A43.5
[22m[39mfailure-notice inbox-case-failed refused 404
[90mstderr[2m | src/features/admin-inbox/support-page.test.tsx[2m > [22m[2mSupport: the letters of the three desks (lovable-lx2 part 2a)[2m > [22m[2mSUP-13 Back returns to the list with its filters; a case that is gone says so beside the way back, and a read that failed has Retry uf:A43.5
[22m[39mfailure-notice inbox-case-failed network
[90mstderr[2m | src/features/admin-inbox/support-page.test.tsx[2m > [22m[2mSupport: the letters of the three desks (lovable-lx2 part 2a)[2m > [22m[2mSUP-14 a person with no desk's reader gets no list and no read; a failed permission read is said as a failure uf:A43.10
[22m[39mfailure-notice overview-stat-markets-failed network (reader pending)
failure-notice overview-stat-places-failed network (reader pending)
[22m[39mfailure-notice overview-stat-markets-failed network
failure-notice overview-stat-places-failed network
[22m[39mfailure-notice overview-stat-markets-failed network
failure-notice overview-stat-places-failed network
[90mstderr[2m | src/features/admin-overview/locations-overview.test.tsx[2m > [22m[2mCNT-U2 the overview's two tiles draw no number for a failed read, and draw it once answered
[22m[39mfailure-notice overview-stat-markets-failed server (reader pending)
failure-notice overview-stat-places-failed server (reader pending)
[22m[39mfailure-notice contact-confirm-failed network (reader pending)
[22m[39mfailure-notice contact-confirm-failed network
[90mstderr[2m | src/features/contact/contact-page.test.tsx[2m > [22m[2mthe Contact page (lovable-lx2 part 2b)[2m > [22m[2mCTP-2 a failed read of the questions draws its line with Retry, and the form under it stays usable uf:S26.1
[22m[39mfailure-notice contact-questions-failed server (reader pending)
[90mstderr[2m | src/features/contact/contact-page.test.tsx[2m > [22m[2mthe Contact page (lovable-lx2 part 2b)[2m > [22m[2mCTP-2 a failed read of the questions draws its line with Retry, and the form under it stays usable uf:S26.1
[22m[39mfailure-notice contact-questions-failed server 503
[22m[39m[error-report] send failed unreachable
[90mstderr[2m | src/features/contact/requests-page.test.tsx[2m > [22m[2mMy requests (lovable-lx2 part 2b)[2m > [22m[2mRQP-2 no request: the list says so with Contact us; a failed read says so with Retry; a further page comes on Show more uf:S28.1
[22m[39mfailure-notice request-list-failed server (reader pending)
[90mstderr[2m | src/features/contact/requests-page.test.tsx[2m > [22m[2mMy requests (lovable-lx2 part 2b)[2m > [22m[2mRQP-2 no request: the list says so with Contact us; a failed read says so with Retry; a further page comes on Show more uf:S28.1
[22m[39mfailure-notice request-list-failed server 503
[90mstderr[2m | src/features/contact/requests-page.test.tsx[2m > [22m[2mMy requests (lovable-lx2 part 2b)[2m > [22m[2mRQP-2 no request: the list says so with Contact us; a failed read says so with Retry; a further page comes on Show more uf:S28.1
[22m[39m[error-report] send failed unreachable
[90mstderr[2m | src/features/contact/requests-page.test.tsx[2m > [22m[2mMy requests (lovable-lx2 part 2b)[2m > [22m[2mRQP-9 a request that is not there is gone, with the way back to the list; a failed read offers Retry uf:S28.2
[22m[39mfailure-notice request-failed answered none
[90mstderr[2m | src/features/contact/requests-page.test.tsx[2m > [22m[2mMy requests (lovable-lx2 part 2b)[2m > [22m[2mRQP-9 a request that is not there is gone, with the way back to the list; a failed read offers Retry uf:S28.2
[22m[39mfailure-notice request-failed server 503
[90mstderr[2m | src/features/messages/away.test.tsx[2m > [22m[2mSeller settings' section Away mode (LX1 part 2)[2m > [22m[2mAWAY-1 loading, then off: the section's title, what Away does and Set time away; a failed read draws the failure notice with what failed and Retry, which reads again uf:S23.8
[22m[39mfailure-notice away-read-failed server (reader pending)
[90mstderr[2m | src/features/messages/away.test.tsx[2m > [22m[2mSeller settings' section Away mode (LX1 part 2)[2m > [22m[2mAWAY-1 loading, then off: the section's title, what Away does and Set time away; a failed read draws the failure notice with what failed and Retry, which reads again uf:S23.8
[22m[39mfailure-notice away-read-failed server 503
[22m[39m[error-report] send failed unreachable
[22m[39mfailure-notice away-back-failed refused 429
[22m[39mfailure-notice away-back-failed network
[22m[39mfailure-notice away-failed refused 429
[22m[39mfailure-notice away-failed network
```

### Tail (last 60 lines)

```text
 [32m✓[39m [30m[42m unit [49m[39m src/lib/inbox-search.test.ts [2m([22m[2m4 tests[22m[2m)[22m[32m 5[2mms[22m[39m

[2m Test Files [22m [1m[32m1 passed[39m[22m[90m (1)[39m
[2m      Tests [22m [1m[32m4 passed[39m[22m[90m (4)[39m
[2m   Start at [22m 16:50:41
[2m   Duration [22m 166ms[2m (transform 35ms, setup 22ms, import 26ms, tests 5ms, environment 0ms)[22m

changed tests alone: src/lib/inbox-search.test.ts passed (0.6 s)

[1m[30m[46m RUN [49m[39m[22m [36mv4.1.11 [39m[90m/home/runner/work/ethio-marketplace/ethio-marketplace[39m

Not implemented: Window's scrollTo() method
Not implemented: Window's scrollTo() method
Not implemented: Window's scrollTo() method
Not implemented: Window's scrollTo() method
Not implemented: Window's scrollTo() method
 [32m✓[39m [30m[45m components [49m[39m src/router-remount.test.tsx [2m([22m[2m1 test[22m[2m)[22m[32m 71[2mms[22m[39m

[2m Test Files [22m [1m[32m1 passed[39m[22m[90m (1)[39m
[2m      Tests [22m [1m[32m1 passed[39m[22m[90m (1)[39m
[2m   Start at [22m 16:50:41
[2m   Duration [22m 1.28s[2m (transform 231ms, setup 472ms, import 92ms, tests 71ms, environment 531ms)[22m

changed tests alone: src/router-remount.test.tsx passed (1.7 s)

[1m[30m[46m RUN [49m[39m[22m [36mv4.1.11 [39m[90m/home/runner/work/ethio-marketplace/ethio-marketplace[39m

[90mstderr[2m | src/routes/admin.test.tsx[2m > [22m[2mINC-1345 — the staff layout's gate on a failed permission read[2m > [22m[2mADG-1 a first read that failed draws the notice with a Retry that reads again, and sends no one away uf:A1.3
[22m[39mfailure-notice admin-permissions-failed server (reader pending)

[90mstderr[2m | src/routes/admin.test.tsx[2m > [22m[2mINC-1345 — the staff layout's gate on a failed permission read[2m > [22m[2mADG-7 a failed permission read stays the failure notice on a page with acts, never no access (INC-1363)
[22m[39mfailure-notice admin-permissions-failed network

 [32m✓[39m [30m[45m components [49m[39m src/routes/admin.test.tsx [2m([22m[2m7 tests[22m[2m)[22m[32m 62[2mms[22m[39m

[2m Test Files [22m [1m[32m1 passed[39m[22m[90m (1)[39m
[2m      Tests [22m [1m[32m7 passed[39m[22m[90m (7)[39m
[2m   Start at [22m 16:50:43
[2m   Duration [22m 1.49s[2m (transform 409ms, setup 470ms, import 309ms, tests 62ms, environment 530ms)[22m

changed tests alone: src/routes/admin.test.tsx passed (1.9 s)
changed tests alone: 67 file(s) in 179.3 s
##[error]changed tests alone (INC-1306): failed alone: scripts/conformance/strings-layers.test.ts
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/f28f2bcc-1bc7-4690-8d18-98785491e422' before making global git config changes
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

## Build, typecheck, lint — failure

### Evidence lines

```text
[36;1m  *) echo "::error::actionlint self-test: the bad fixture failed for another reason"; exit 1 ;;[0m
src/i18n/locales/am-base.ts(3,14): error TS2739: Type '{ "admin.safety.tabs.readings": string; "admin.section.safetyReadings.title": string; "admin.section.safetyReadings.body": string; "admin.safety.tabs.log": string; "admin.section.safetyLog.title": string; ... 725 more ...; "shell.panelUnseenFailed": string; }' is missing the following properties from type '{ readonly "admin.safety.tabs.readings": string; readonly "admin.section.safetyReadings.title": string; readonly "admin.section.safetyReadings.body": string; readonly "admin.safety.tabs.log": string; ... 728 more ...; readonly "admin.section.inboxAnswers.body": string; }': "post.refusal.postingHeld", "post.refusal.postingHeldWhen"
##[error]Process completed with exit code 2.
```

### Tail (last 60 lines)

```text
+ @radix-ui/react-slider@1.3.6
+ @radix-ui/react-slot@1.2.4
+ @radix-ui/react-switch@1.2.6
+ @radix-ui/react-tabs@1.1.13
+ @radix-ui/react-toggle@1.1.10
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

488 packages installed [1202.00ms]
##[group]Run bun run typecheck
[36;1mbun run typecheck[0m
shell: /usr/bin/bash -e {0}
##[endgroup]
$ tsc --noEmit && tsc --noEmit -p tsconfig.scripts.json
src/i18n/locales/am-base.ts(3,14): error TS2739: Type '{ "admin.safety.tabs.readings": string; "admin.section.safetyReadings.title": string; "admin.section.safetyReadings.body": string; "admin.safety.tabs.log": string; "admin.section.safetyLog.title": string; ... 725 more ...; "shell.panelUnseenFailed": string; }' is missing the following properties from type '{ readonly "admin.safety.tabs.readings": string; readonly "admin.section.safetyReadings.title": string; readonly "admin.section.safetyReadings.body": string; readonly "admin.safety.tabs.log": string; ... 728 more ...; readonly "admin.section.inboxAnswers.body": string; }': "post.refusal.postingHeld", "post.refusal.postingHeldWhen"
##[error]Process completed with exit code 2.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/d99d2ef5-5293-47f3-b839-10fc5dc0084f' before making global git config changes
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

## First-paint bundle budget (gzipped ceiling) — failure

### Evidence lines

```text
dist/client/assets/use-retry-failed-DWqHaxwU.js                    0.54 kB │ gzip:   0.36 kB
node_modules/.nitro/vite/services/ssr/assets/failed-mark-zip0opdl.js                              1.00 kB │ gzip:   0.60 kB
node_modules/.nitro/vite/services/ssr/assets/use-retry-failed-BREl2BCf.js                         1.45 kB │ gzip:   0.78 kB
[warn] `inlineDynamicImports` option is ignored because the `codeSplitting` option is specified.
dist/server/_ssr/failed-mark-zip0opdl.mjs                         1.16 kB │ gzip:   0.68 kB
dist/server/_ssr/use-retry-failed-BREl2BCf.mjs                    1.68 kB │ gzip:   0.90 kB
Per-page budget failed (D234):
##[error]Process completed with exit code 1.
```

### Tail (last 60 lines)

```text
    223.0 / 223 KiB  /terms
    222.5 / 223 KiB  /why-refused
Tier flag: card pages only (CF-TIER-3) — ok

Per-page budget failed (D234):
  /: 243.2 KiB, over its ceiling of 243 KiB
  /account: 292.4 KiB, over its ceiling of 291 KiB
  /account_/legal: 221.2 KiB, over its ceiling of 221 KiB
  /account_/legal_/$versionId: 222.2 KiB, over its ceiling of 222 KiB
  /account_/messages: 242.5 KiB, over its ceiling of 242 KiB
  /account_/requests: no ceiling in scripts/route-budgets.mjs (every page declares its first download)
  /admin/attributes: 348.3 KiB, over its ceiling of 348 KiB
  /admin/audit: 323.3 KiB, over its ceiling of 323 KiB
  /admin/errors: 267.3 KiB, over its ceiling of 267 KiB
  /admin/images: 236.2 KiB, over its ceiling of 236 KiB
  /admin/inbox_/reports: 340.3 KiB, over its ceiling of 340 KiB
  /admin/legal_/$versionId: 308.2 KiB, over its ceiling of 308 KiB
  /admin/listings_/$listingId: 365.0 KiB, over its ceiling of 365 KiB
  /admin/listings_/$listingId_/edit: 448.3 KiB, over its ceiling of 448 KiB
  /admin/locations: 299.1 KiB, over its ceiling of 299 KiB
  /admin/notices: 327.1 KiB, over its ceiling of 327 KiB
  /admin/safety-stop: 309.0 KiB, over its ceiling of 309 KiB
  /admin/safety_/policy: 331.0 KiB, over its ceiling of 331 KiB
  /admin/safety_/words: 330.2 KiB, over its ceiling of 330 KiB
  /auth_/callback: 220.3 KiB, over its ceiling of 220 KiB
  /c/$slug: 243.2 KiB, over its ceiling of 243 KiB
  /contact: no ceiling in scripts/route-budgets.mjs (every page declares its first download)
  /contact_/confirm: no ceiling in scripts/route-budgets.mjs (every page declares its first download)
  /dev/style: 284.2 KiB, over its ceiling of 284 KiB
  /dev/tall: 219.3 KiB, over its ceiling of 219 KiB
  /legal/$kind: 223.2 KiB, over its ceiling of 223 KiB
  /my-listings_/$listingId: 342.4 KiB, over its ceiling of 342 KiB
  /my-listings_/$listingId_/edit: 423.2 KiB, over its ceiling of 423 KiB
  /my-listings_/messages: 245.4 KiB, over its ceiling of 245 KiB
  /my-listings_/settings: 242.6 KiB, over its ceiling of 242 KiB
  /post: 423.1 KiB, over its ceiling of 423 KiB
  /post_/$listingId: 423.1 KiB, over its ceiling of 423 KiB
  /privacy: 223.0 KiB, over its ceiling of 223 KiB
  /settings: 302.1 KiB, over its ceiling of 302 KiB
  /terms: 223.0 KiB, over its ceiling of 223 KiB

Code-split the addition behind a dynamic import, or change the page's line in
scripts/route-budgets.mjs in a commit that states why (a saving lowers it).
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/5ab7bf3a-d012-4fe5-9d61-d536a3b1ecef' before making global git config changes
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

## E2E (Playwright, ethio-staging) — failure

### Evidence lines

```text
[36;1m  || echo "::warning::DEC-030 flake-ledger pass failed"[0m
[36;1mPUBLISH_EVIDENCE_PREPARE='if [ -f "$EVIDENCE_DIR/docs/tracking/flake-ledger.md" ]; then cp "$EVIDENCE_DIR/docs/tracking/flake-ledger.md" docs/tracking/flake-ledger.md && { E2E_FLAKE_ONLY=1 bun scripts/e2e-failure-report.ts || echo "::warning::DEC-030 flake-ledger re-append failed"; }; fi' \[0m
[36;1m  echo "::error::E2E failure reporter self-test failed (exit ${selftest})"[0m
Self-test OK: DEC-087 timing census (real local capture: wall time, per-file sums, 15 slowest, coverage gap, both forms), DEC-083 server-error census and DEC-084 a11y line (real local capture: 54 lines counted uncapped, one off-allowlist message named with the tests that finished next (INC-398), quiet line, both forms), DEC-059 post-test band (real shard-6 capture: the [e2e:teardown] fetch-failed line and the trailing Error: block extracted and rendered under 'Post-test errors: shard 6', no test line leaked, no count changed, green form names its warning count), DEC-030 flake ledger (flaky leaves the failure list, is rendered and ledgered; a clean red renders no ledger), INC-1175 STAGING-SINK label (the spliced capture's failure labelled, its sibling and the unspliced capture not), attempt line (INC-100), failures, quoted error-context, missing-context branch, source labels, crash quoting, redaction, all three artifact layouts, describe-nested titlePath matching, the [ssr-error] and [client-error] tag-greps, the containment fallback (switcher slug + its refusal of a foreign directory), the zero-test wipeout case (real empty capture), malformed-results survival, the REPORTER ERROR path, Playwright's exact output-directory name (INC-429: two real captures, two names computed by Playwright 1.58.1) and the flake ledger's one line per test, source and run (INC-495) and the errors outside any test, from the results file and from the log's summary, on both forms (INC-589: a real capture whose two tests passed and whose run exited 1) verified (real captured fixtures).
error: failed to push some refs to 'https://github.com/tesfayekb/ethio-marketplace'
[36;1m      echo "::error::E2E: ${lanes} lane(s) died in infrastructure before any test (${steps}) — re-run the failed jobs"[0m
[36;1m      echo "::error::E2E failed — see ${evidence}"[0m
##[error]E2E failed — see docs/tracking/branches/lovable/next/e2e-last-failure.md
##[error]Process completed with exit code 1.
```

### Tail (last 60 lines)

```text
ok — R1b census: all N logs read
ok — R1b a11y: all N logs read
Self-test OK: DEC-087 timing census (real local capture: wall time, per-file sums, 15 slowest, coverage gap, both forms), DEC-083 server-error census and DEC-084 a11y line (real local capture: 54 lines counted uncapped, one off-allowlist message named with the tests that finished next (INC-398), quiet line, both forms), DEC-059 post-test band (real shard-6 capture: the [e2e:teardown] fetch-failed line and the trailing Error: block extracted and rendered under 'Post-test errors: shard 6', no test line leaked, no count changed, green form names its warning count), DEC-030 flake ledger (flaky leaves the failure list, is rendered and ledgered; a clean red renders no ledger), INC-1175 STAGING-SINK label (the spliced capture's failure labelled, its sibling and the unspliced capture not), attempt line (INC-100), failures, quoted error-context, missing-context branch, source labels, crash quoting, redaction, all three artifact layouts, describe-nested titlePath matching, the [ssr-error] and [client-error] tag-greps, the containment fallback (switcher slug + its refusal of a foreign directory), the zero-test wipeout case (real empty capture), malformed-results survival, the REPORTER ERROR path, Playwright's exact output-directory name (INC-429: two real captures, two names computed by Playwright 1.58.1) and the flake ledger's one line per test, source and run (INC-495) and the errors outside any test, from the results file and from the log's summary, on both forms (INC-589: a real capture whose two tests passed and whose run exited 1) verified (real captured fixtures).
context download: 0 context files found.
  glob: shard-contexts/**/error-context.md
  searched: shard-contexts (unreadable or absent)
Wrote docs/tracking/e2e-last-failure.md (0/19 source(s) with usable results, 0 context file(s) found).
Verdict class: TESTS (e2e-verdict-class.txt).
To https://github.com/tesfayekb/ethio-marketplace
 ! [remote rejected]   HEAD -> ci-evidence (cannot lock ref 'refs/heads/ci-evidence': is at e9c255a159e949a4312a199fcdbf0b97f921ea2e but expected 35ccaa023e34187754713a472343e3cdd83e29a6)
error: failed to push some refs to 'https://github.com/tesfayekb/ethio-marketplace'
publish-evidence: push rejected (attempt 1/3); refetching.
publish-evidence: published docs/tracking/branches/lovable/next/e2e-last-failure.md docs/tracking/flake-ledger.md docs/tracking/branches/lovable/next/lane-weights.json to ci-evidence.
##[group]Run echo "lanes=cancelled"
[36;1mecho "lanes=cancelled"[0m
[36;1mif [ "cancelled" = "skipped" ] && [ "$DOCS_ONLY" = "true" ]; then[0m
[36;1m  echo "Lanes: ${LANES_LINE}"[0m
[36;1m  exit 0[0m
[36;1mfi[0m
[36;1mif [ "cancelled" != "success" ]; then[0m
[36;1m  class=$(head -n 1 e2e-verdict-class.txt 2>/dev/null || echo TESTS)[0m
[36;1m  case "$class" in[0m
[36;1m    "INFRA "*)[0m
[36;1m      read -r _ lanes steps <<< "$class"[0m
[36;1m      echo "::error::E2E: ${lanes} lane(s) died in infrastructure before any test (${steps}) — re-run the failed jobs"[0m
[36;1m      ;;[0m
[36;1m    *)[0m
[36;1m      evidence=$(bash scripts/publish-evidence.sh --print-path "$EVIDENCE_REF" docs/tracking/e2e-last-failure.md) ||[0m
[36;1m        evidence="no evidence file (publish-evidence.sh refused the ref)"[0m
[36;1m      echo "::error::E2E failed — see ${evidence}"[0m
[36;1m      ;;[0m
[36;1m  esac[0m
[36;1m  exit 1[0m
[36;1mfi[0m
[36;1mecho "Every temporary-backend lane passed (the email lane included)."[0m
shell: /usr/bin/bash -e {0}
env:
  DOCS_ONLY: false
  LANES_LINE: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-a9bcde093d56… (0 read)
  EVIDENCE_REF: lovable/next
##[endgroup]
lanes=cancelled
##[error]E2E failed — see docs/tracking/branches/lovable/next/e2e-last-failure.md
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/b5e65f68-3243-4701-aad1-9e1d37d3f063' before making global git config changes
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
