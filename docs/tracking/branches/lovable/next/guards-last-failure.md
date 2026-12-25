# Guards & build — last failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51817344983
- Commit: `26ae8e2a27a08052ff3d03a2ce4bf6daa629ce1a`
- Attempt: 1
- Written (UTC): 2026-12-25T17:16:22.901Z

## Warnings (non-gating steps that ran, INC-492)

No warning step ran in this run.

## Changed test files, each alone — failure

### Evidence lines

```text
 [31m❯[39m [30m[42m unit [49m[39m scripts/conformance/strings-layers.test.ts [2m([22m[2m8 tests[22m[2m | [22m[31m1 failed[39m[2m)[22m[33m 9216[2mms[22m[39m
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
Not implemented: Window's scrollTo() method
Not implemented: Window's scrollTo() method
Not implemented: Window's scrollTo() method
Not implemented: Window's scrollTo() method
 [32m✓[39m [30m[45m components [49m[39m src/router-remount.test.tsx [2m([22m[2m1 test[22m[2m)[22m[32m 59[2mms[22m[39m

[2m Test Files [22m [1m[32m1 passed[39m[22m[90m (1)[39m
[2m      Tests [22m [1m[32m1 passed[39m[22m[90m (1)[39m
[2m   Start at [22m 16:54:48
[2m   Duration [22m 1.15s[2m (transform 181ms, setup 405ms, import 69ms, tests 59ms, environment 514ms)[22m

changed tests alone: src/router-remount.test.tsx passed (1.5 s)

[1m[30m[46m RUN [49m[39m[22m [36mv4.1.11 [39m[90m/home/runner/work/ethio-marketplace/ethio-marketplace[39m

[90mstderr[2m | src/routes/admin.test.tsx[2m > [22m[2mINC-1345 — the staff layout's gate on a failed permission read[2m > [22m[2mADG-1 a first read that failed draws the notice with a Retry that reads again, and sends no one away uf:A1.3
[22m[39mfailure-notice admin-permissions-failed server (reader pending)

[90mstderr[2m | src/routes/admin.test.tsx[2m > [22m[2mINC-1345 — the staff layout's gate on a failed permission read[2m > [22m[2mADG-7 a failed permission read stays the failure notice on a page with acts, never no access (INC-1363)
[22m[39mfailure-notice admin-permissions-failed network

 [32m✓[39m [30m[45m components [49m[39m src/routes/admin.test.tsx [2m([22m[2m7 tests[22m[2m)[22m[32m 51[2mms[22m[39m

[2m Test Files [22m [1m[32m1 passed[39m[22m[90m (1)[39m
[2m      Tests [22m [1m[32m7 passed[39m[22m[90m (7)[39m
[2m   Start at [22m 16:54:50
[2m   Duration [22m 1.32s[2m (transform 325ms, setup 410ms, import 242ms, tests 51ms, environment 513ms)[22m

changed tests alone: src/routes/admin.test.tsx passed (1.7 s)
changed tests alone: 67 file(s) in 159.5 s
##[error]changed tests alone (INC-1306): failed alone: scripts/conformance/strings-layers.test.ts
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/04ae914e-570b-4fa7-bb53-483507e94856' before making global git config changes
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

## Component tests — failure

### Evidence lines

```text
[90mstderr[2m | src/components/shell/data-table.test.tsx[2m > [22m[2mDataTable C7 contract[2m > [22m[2mDTK-12 a failed read never recovers as an empty past-end page
[90mstderr[2m | src/features/messages/conversation-view-states.test.tsx[2m > [22m[2mone conversation (LX1 part 1, INC-1689)[2m > [22m[2mMCNV-5 a failed send keeps the words and Try again sends them with the same client id; changed words are a new message uf:S24.11
[22m[39mfailure-notice conversation-failed server (reader pending)
[22m[39mfailure-notice conversation-failed server 503
[22m[39mfailure-notice conversation-failed answered none
[22m[39m[error-report] send failed unreachable
[22m[39mfailure-notice conversation-archive-failed network
[90mstderr[2m | src/features/posting/step-where.test.tsx[2m > [22m[2mUFW-27 the failed market read says so and Retry asks that reader uf:S7s6.1
[90mstderr[2m | src/features/posting/step-where.test.tsx[2m > [22m[2mUFW-27 the failed market read says so and Retry asks that reader uf:S7s6.1
[90mstderr[2m | src/features/posting/step-where.test.tsx[2m > [22m[2mUFW-28 the failed tree read says so and Retry asks that reader uf:S7s6.2
[22m[39m[error-report] send failed unreachable
[90mstderr[2m | src/features/admin-safety/languages-page-states.test.tsx[2m > [22m[2mLane LQ — Models and languages[2m > [22m[2mLQ-2 360px a failed and a malformed read draw the one failure with Retry, no rows uf:A38.1
[90mstderr[2m | src/features/admin-safety/languages-page-states.test.tsx[2m > [22m[2mLane LQ — Models and languages[2m > [22m[2mLQ-2 360px a failed and a malformed read draw the one failure with Retry, no rows uf:A38.1
[90mstderr[2m | src/features/admin-safety/languages-page-states.test.tsx[2m > [22m[2mLane LQ — Models and languages[2m > [22m[2mLQ-2 360px a failed and a malformed read draw the one failure with Retry, no rows uf:A38.1
[90mstderr[2m | src/features/admin-safety/languages-page-states.test.tsx[2m > [22m[2mLane LQ — Models and languages[2m > [22m[2mLQ-2 360px a failed and a malformed read draw the one failure with Retry, no rows uf:A38.1
[90mstderr[2m | src/features/admin-safety/languages-page-states.test.tsx[2m > [22m[2mLane LQ — Models and languages[2m > [22m[2mLQ-2 360px a failed and a malformed read draw the one failure with Retry, no rows uf:A38.1
[90mstderr[2m | src/features/admin-safety/languages-page-states.test.tsx[2m > [22m[2mLane LQ — Models and languages[2m > [22m[2mLQ-2 360px a failed and a malformed read draw the one failure with Retry, no rows uf:A38.1
[22m[39m[error-report] send failed unreachable
[90mstderr[2m | src/features/admin-safety/languages-page-states.test.tsx[2m > [22m[2mLane LQ — Models and languages[2m > [22m[2mLQ-2 768px a failed and a malformed read draw the one failure with Retry, no rows uf:A38.1
[90mstderr[2m | src/features/admin-safety/languages-page-states.test.tsx[2m > [22m[2mLane LQ — Models and languages[2m > [22m[2mLQ-2 768px a failed and a malformed read draw the one failure with Retry, no rows uf:A38.1
[90mstderr[2m | src/features/admin-safety/languages-page-states.test.tsx[2m > [22m[2mLane LQ — Models and languages[2m > [22m[2mLQ-2 768px a failed and a malformed read draw the one failure with Retry, no rows uf:A38.1
[90mstderr[2m | src/features/admin-safety/languages-page-states.test.tsx[2m > [22m[2mLane LQ — Models and languages[2m > [22m[2mLQ-2 768px a failed and a malformed read draw the one failure with Retry, no rows uf:A38.1
[90mstderr[2m | src/features/admin-safety/languages-page-states.test.tsx[2m > [22m[2mLane LQ — Models and languages[2m > [22m[2mLQ-2 768px a failed and a malformed read draw the one failure with Retry, no rows uf:A38.1
[90mstderr[2m | src/features/admin-safety/languages-page-states.test.tsx[2m > [22m[2mLane LQ — Models and languages[2m > [22m[2mLQ-2 1280px a failed and a malformed read draw the one failure with Retry, no rows uf:A38.1
[90mstderr[2m | src/features/admin-safety/languages-page-states.test.tsx[2m > [22m[2mLane LQ — Models and languages[2m > [22m[2mLQ-2 1280px a failed and a malformed read draw the one failure with Retry, no rows uf:A38.1
[90mstderr[2m | src/features/admin-safety/languages-page-states.test.tsx[2m > [22m[2mLane LQ — Models and languages[2m > [22m[2mLQ-2 1280px a failed and a malformed read draw the one failure with Retry, no rows uf:A38.1
[90mstderr[2m | src/features/admin-safety/languages-page-states.test.tsx[2m > [22m[2mLane LQ — Models and languages[2m > [22m[2mLQ-2 1280px a failed and a malformed read draw the one failure with Retry, no rows uf:A38.1
[90mstderr[2m | src/features/admin-safety/languages-page-states.test.tsx[2m > [22m[2mLane LQ — Models and languages[2m > [22m[2mLQ-2 1280px a failed and a malformed read draw the one failure with Retry, no rows uf:A38.1
[22m[39mfailure-notice find-read-failed server 500
[22m[39m[error-report] send failed unreachable
[90mstderr[2m | src/features/admin-inbox/support-page.test.tsx[2m > [22m[2mSupport: the letters of the three desks (lovable-lx2 part 2a)[2m > [22m[2mSUP-5 Next asks the door for the page before the last row and draws that page alone; Previous returns to the first; the empty desk and a failed read with Retry uf:A43.4
[90mstderr[2m | src/features/admin-inbox/support-page.test.tsx[2m > [22m[2mSupport: the letters of the three desks (lovable-lx2 part 2a)[2m > [22m[2mSUP-5 Next asks the door for the page before the last row and draws that page alone; Previous returns to the first; the empty desk and a failed read with Retry uf:A43.4
[90mstderr[2m | src/features/admin-inbox/support-page.test.tsx[2m > [22m[2mSupport: the letters of the three desks (lovable-lx2 part 2a)[2m > [22m[2mSUP-13 Back returns to the list with its filters; a case that is gone says so beside the way back, and a read that failed has Retry uf:A43.5
[22m[39mfailure-notice inbox-case-failed refused 404
[90mstderr[2m | src/features/admin-inbox/support-page.test.tsx[2m > [22m[2mSupport: the letters of the three desks (lovable-lx2 part 2a)[2m > [22m[2mSUP-13 Back returns to the list with its filters; a case that is gone says so beside the way back, and a read that failed has Retry uf:A43.5
[22m[39mfailure-notice inbox-case-failed network
[90mstderr[2m | src/features/admin-inbox/support-page.test.tsx[2m > [22m[2mSupport: the letters of the three desks (lovable-lx2 part 2a)[2m > [22m[2mSUP-14 a person with no desk's reader gets no list and no read; a failed permission read is said as a failure uf:A43.10
[90mstderr[2m | src/features/admin-safety/dials-page-states.test.tsx[2m > [22m[2mSAF-D the Dials page[2m > [22m[2mSAF-D12 a failed markets read leaves the answered dials table drawn and Retry restores the market rows uf:A32.11
[90mstderr[2m | src/features/admin-safety/dials-page-states.test.tsx[2m > [22m[2mSAF-D the Dials page[2m > [22m[2mSAF-D12 a failed markets read leaves the answered dials table drawn and Retry restores the market rows uf:A32.11
[90mstderr[2m | src/features/admin-safety/dials-page-states.test.tsx[2m > [22m[2mINC-1605 the Dials market filter[2m > [22m[2mDMF-5 a failed markets read is the filter's failure notice with Retry, the dials table still drawn uf:A32.15
[90mstderr[2m | src/features/admin-safety/dials-page-states.test.tsx[2m > [22m[2mINC-1605 the Dials market filter[2m > [22m[2mDMF-5 a failed markets read is the filter's failure notice with Retry, the dials table still drawn uf:A32.15
[22m[39m[error-report] send failed unreachable
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 360px en loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 360px en loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 360px en loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 360px en loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 360px en loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 360px en loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 360px am loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 360px am loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 360px am loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 360px am loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 360px am loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 768px en loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 768px en loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 768px en loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 768px en loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 768px en loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/policy-page-states.test.tsx[2m > [22m[2mSAF-P the Policy page[2m > [22m[2mSAF-P9 no entries has its own words; a failed market read leaves the policy table drawn with Retry uf:A33.8
[90mstderr[2m | src/features/admin-safety/policy-page-states.test.tsx[2m > [22m[2mSAF-P the Policy page[2m > [22m[2mSAF-P9 no entries has its own words; a failed market read leaves the policy table drawn with Retry uf:A33.8
[90mstderr[2m | src/features/admin-safety/policy-page-states.test.tsx[2m > [22m[2mSAF-P the Policy page[2m > [22m[2mSAF-P9 no entries has its own words; a failed market read leaves the policy table drawn with Retry uf:A33.8
[90mstderr[2m | src/features/admin-safety/policy-page-states.test.tsx[2m > [22m[2mSAF-P the Policy page[2m > [22m[2mSAF-P11 pending and failed market reads keep the entry's market, show their own words and offer Retry only after failure uf:A33.10
[90mstderr[2m | src/features/admin-safety/policy-page-states.test.tsx[2m > [22m[2mSAF-P the Policy page[2m > [22m[2mSAF-P11 pending and failed market reads keep the entry's market, show their own words and offer Retry only after failure uf:A33.10
[90mstderr[2m | src/features/admin-safety/policy-page-states.test.tsx[2m > [22m[2mSAF-P the Policy page[2m > [22m[2mSAF-P11 pending and failed market reads keep the entry's market, show their own words and offer Retry only after failure uf:A33.10
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 768px am loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 768px am loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 768px am loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/policy-page-states.test.tsx[2m > [22m[2mSAF-P the Policy page[2m > [22m[2mSAF-P11 pending and failed market reads keep the entry's market, show their own words and offer Retry only after failure uf:A33.10
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 768px am loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 768px am loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 1280px en loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 1280px en loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 1280px en loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 1280px en loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 1280px en loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 1280px am loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 1280px am loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 1280px am loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 1280px am loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 1280px am loading, empty and own failed read with Retry uf:A37.3
```

### Tail (last 60 lines)

```text
[2m    "post.refusal.periodLocked",[22m
[2m    "post.refusal.photosSoonNotEditable",[22m
[2m    "post.refusal.pinNotEditable",[22m
[2m    "post.refusal.posterExpiryTooLate",[22m
[2m    "post.refusal.posterExpiryTooSoon",[22m
[32m-   "post.refusal.postingHeld",[39m
[32m-   "post.refusal.postingHeldWhen",[39m
[2m    "post.refusal.postingPaused",[22m
[2m    "post.refusal.preferredNotShown",[22m
[2m    "post.refusal.priceBasisAmbiguous",[22m
[2m    "post.refusal.priceNotAllowed",[22m
[2m    "post.refusal.providerUnavailable",[22m

[36m [2m❯[22m scripts/conformance/strings-layers.test.ts:[2m83:62[22m[39m
    [90m 81|[39m       am[33m:[39m [34mcatalogueKeys[39m([33mROOT[39m[33m,[39m [34mcatalogueFile[39m(home[33m,[39m [32m"am"[39m))[33m,[39m
    [90m 82|[39m     }))[33m;[39m
    [90m 83|[39m     for (const part of parts) expect(part.am.slice().sort()).toEqual(p…
    [90m   |[39m                                                              [31m^[39m
    [90m 84|[39m     [35mconst[39m all [33m=[39m parts[33m.[39m[34mflatMap[39m((part) [33m=>[39m part[33m.[39men)[33m;[39m
    [90m 85|[39m     [34mexpect[39m([35mnew[39m [33mSet[39m(all)[33m.[39msize)[33m.[39m[34mtoBe[39m(all[33m.[39mlength)[33m;[39m

[31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯[22m[39m


[2m Test Files [22m [1m[31m1 failed[39m[22m[2m | [22m[1m[32m1123 passed[39m[22m[90m (1124)[39m
[2m      Tests [22m [1m[31m1 failed[39m[22m[2m | [22m[1m[32m8401 passed[39m[22m[90m (8402)[39m
[2m   Start at [22m 16:52:13
[2m   Duration [22m 546.76s[2m (transform 28.20s, setup 147.89s, import 220.67s, tests 889.21s, environment 250.59s)[22m

JSON report written to /home/runner/work/_temp/vitest-report.json
error: script "test:unit" exited with code 1
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/90c08b62-63c4-4f19-891c-3a271c6bb83d' before making global git config changes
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

488 packages installed [1338.00ms]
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
Temporarily overriding HOME='/home/runner/work/_temp/8a399265-f0fb-4000-9f4b-fbbd562c8802' before making global git config changes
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
dist/client/assets/use-retry-failed-CdxSrg1I.js                    0.54 kB │ gzip:   0.37 kB
node_modules/.nitro/vite/services/ssr/assets/failed-mark-zip0opdl.js                              1.00 kB │ gzip:   0.60 kB
node_modules/.nitro/vite/services/ssr/assets/use-retry-failed-xidH0aWc.js                         1.45 kB │ gzip:   0.78 kB
[warn] `inlineDynamicImports` option is ignored because the `codeSplitting` option is specified.
dist/server/_ssr/failed-mark-zip0opdl.mjs                         1.16 kB │ gzip:   0.68 kB
dist/server/_ssr/use-retry-failed-xidH0aWc.mjs                    1.68 kB │ gzip:   0.89 kB
Per-page budget failed (D234):
##[error]Process completed with exit code 1.
```

### Tail (last 60 lines)

```text
  /admin/audit: 323.3 KiB, over its ceiling of 323 KiB
  /admin/errors: 267.3 KiB, over its ceiling of 267 KiB
  /admin/images: 236.2 KiB, over its ceiling of 236 KiB
  /admin/inbox_/reports: 340.3 KiB, over its ceiling of 340 KiB
  /admin/legal_/$versionId: 308.2 KiB, over its ceiling of 308 KiB
  /admin/listings_/$listingId: 365.1 KiB, over its ceiling of 365 KiB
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
Temporarily overriding HOME='/home/runner/work/_temp/b80a715b-212e-44a4-9ef7-cda67c4dc3cc' before making global git config changes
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
