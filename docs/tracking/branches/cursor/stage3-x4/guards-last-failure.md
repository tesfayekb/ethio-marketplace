# Guards & build — last failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52097103782
- Commit: `7647f936687a954e6963f6af0c6500d6b0960171`
- Attempt: 1
- Written (UTC): 2026-12-27T10:58:33.313Z

## Warnings (non-gating steps that ran, INC-492)

No warning step ran in this run.

## Migration linter (with self-test) — failure

### Evidence lines

```text
##[error]Process completed with exit code 1.
```

### Tail (last 60 lines)

```text
  - 20261029043847_4a7e258a-9b47-419b-8d1b-7910ab9cd56e.sql | IF EXISTS(SELECT 1 FROM public.ai_features WHERE feature=v_feature) OR EXISTS(SELECT 1 FROM auth.users WHERE id=v_uid) T | confirms rollback of only the proof's own scratch feature and user
  - 20261028225628_e2358bd4-2732-40ce-adcc-f4537ee64564.sql | SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' | the rows are the proof's own scratch country (v_code) and its auto-created anchor and places (D1 M3b); recorded in D1 stop 12, file applied and not editable
  - 20261028225628_e2358bd4-2732-40ce-adcc-f4537ee64564.sql | UPDATE public.locations SET is_active = true WHERE id = v_anc | the rows are the proof's own scratch country (v_code) and its auto-created anchor and places (D1 M3b); recorded in D1 stop 12, file applied and not editable
  - 20261028225628_e2358bd4-2732-40ce-adcc-f4537ee64564.sql | UPDATE public.locations SET is_active = false WHERE id = v_r2 | the rows are the proof's own scratch country (v_code) and its auto-created anchor and places (D1 M3b); recorded in D1 stop 12, file applied and not editable
  - 20261029085507_709fb25b-c8da-47f0-b50f-c1e6a5ab9b80.sql | IF (SELECT seller_alias FROM public.profiles WHERE user_id = v_u) IS DISTINCT FROM v_a THEN RAISE EXCEPTION 'SPA-1c colu | reads only the proof's own scratch e2e-n1b2 user (v_u, inserted in the proof); rolled back on the M1 sentinel; file applied on ethio-prod and not editable (missed at stop 1, recorded at N1b-2b)
  - 20261029085507_709fb25b-c8da-47f0-b50f-c1e6a5ab9b80.sql | IF EXISTS (SELECT 1 FROM auth.users WHERE id = v_u) OR EXISTS (SELECT 1 FROM public.alias_history WHERE user_id = v_u) T | the proof's rollback check: reads only its own scratch e2e-n1b2 user (v_u) and that user's scratch history rows (INC-980); file applied on ethio-prod and not editable
  - 20261029001111_b124ab89-23bf-4bdb-9836-ae9dbe20a538.sql | sha256:ec6ba245d821b3ec | reads the proof's own scratch rows (v_tag slugs)
  - 20261029001111_b124ab89-23bf-4bdb-9836-ae9dbe20a538.sql | sha256:671c34e1f9b50ab7 | reads the proof's own scratch rows (v_tag slugs)
  - 20261029044433_175bb84e-0bb9-4d2e-aa3c-40dd1045d387.sql | UPDATE public.profiles SET display_name=v_feature WHERE user_id=v_uid | updates only the proof's scratch user inserted directly above; rolled back on A2 sentinel
  - 20261029044433_175bb84e-0bb9-4d2e-aa3c-40dd1045d387.sql | IF EXISTS(SELECT 1 FROM public.ai_features WHERE feature=v_feature) OR EXISTS(SELECT 1 FROM auth.users WHERE id=v_uid) T | confirms rollback of only the proof's own scratch feature and user
  - 20261028225001_e419d062-9dd9-4a04-83aa-e7948c69b23d.sql | the proof uses it. SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' | the rows are the proof's own scratch country (v_code) and its auto-created anchor and places (D1 M3); recorded in D1 stop 12, file applied and not editable
  - 20261028225001_e419d062-9dd9-4a04-83aa-e7948c69b23d.sql | IF v_anc IS NULL OR (SELECT count(*) FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country') <> 1 | the rows are the proof's own scratch country (v_code) and its auto-created anchor and places (D1 M3); recorded in D1 stop 12, file applied and not editable
  - 20261028225001_e419d062-9dd9-4a04-83aa-e7948c69b23d.sql | UPDATE public.locations SET is_active = true WHERE id = v_anc | the rows are the proof's own scratch country (v_code) and its auto-created anchor and places (D1 M3); recorded in D1 stop 12, file applied and not editable
  - 20261028225001_e419d062-9dd9-4a04-83aa-e7948c69b23d.sql | -- R2 is switched off after its city is placed (the ancestry guard refuses an active -- city under an inactive region), | the rows are the proof's own scratch country (v_code) and its auto-created anchor and places (D1 M3); recorded in D1 stop 12, file applied and not editable
  - 20261028224333_4ce633e9-2d61-433c-a543-6f7dc00cb769.sql | UPDATE public.user_directory SET home_country_code = v_home WHERE user_id = v_uid | the directory row is the proof's own scratch user (v_uid, inserted in the proof) (D1 M2); recorded in D1 stop 12, file applied and not editable
  - 20261028224333_4ce633e9-2d61-433c-a543-6f7dc00cb769.sql | -- (b) step 2, fixed with an amount and no home market: price_currency/required. UPDATE public.user_directory SET home_c | the directory row is the proof's own scratch user (v_uid, inserted in the proof) (D1 M2); recorded in D1 stop 12, file applied and not editable
  - 20261007033719_9f7deb8a-e850-4fc3-bfc0-9693f6994666.sql | UPDATE public.attributes SET depends_on = v_p WHERE id = v_c | the row is the proof's own scratch attribute: v_c is returned by the INSERT of the e2e-mig- key two statements above (M11 :509-510); read by the supervisor 2026-10-07
  - 20261029073342_cba46fd4-8476-4450-8253-ec69daedcf2b.sql | IF EXISTS (SELECT 1 FROM auth.users WHERE id = v_u1) OR EXISTS (SELECT 1 FROM public.name_checks WHERE profile_id = v_u1 | the proof's rollback check: reads only its own scratch e2e-n1b user (v_u1), scratch job runs (v_run, v_old) and scratch lease holders (v_h1, v_h2), all created in the proof (INC-980)
  - 20261102081600_502ee113-368f-4016-9c4c-2ed447989599.sql | -- A currency the table holds, read by its order (no code is written here). SELECT c.code INTO v_cur FROM public.currenc | landed before the rule; applied on both databases (INC-1040)
  - 20261104124958_c072fd66-6ee4-46cd-a459-3e6fd577cff3.sql | v_lang text := (SELECT code FROM public.languages ORDER BY code LIMIT 1) | landed before the rule; applied on both databases (INC-1040)
  - 20261104153958_12091168-8822-44f3-af3b-e4934de63e2b.sql | v_lang text := (SELECT code FROM public.languages ORDER BY code LIMIT 1) | landed before the rule; applied on both databases (INC-1040)
  - 20261105080108_d9040574-ba15-4faf-af69-7ef8f94e7076.sql | v_lang text := (SELECT code FROM public.languages ORDER BY code LIMIT 1) | landed before the rule; applied on both databases (INC-1040)
  - 20261105080108_d9040574-ba15-4faf-af69-7ef8f94e7076.sql | v_pub text := (SELECT code FROM public.languages WHERE enabled_public ORDER BY code LIMIT 1) | landed before the rule; applied on both databases (INC-1040)
  - 20261102081700_ac5b1435-aeda-47be-a0a0-30c39b54bb97.sql | BEGIN -- A currency the table holds, read by its order (no code is written here). SELECT c.code INTO v_cur FROM public.c | landed before the rule; applied on both databases (INC-1040)
  - 20261104153959_307e79c4-b771-411a-a3da-a71a16bd26bd.sql | v_lang text := (SELECT code FROM public.languages ORDER BY code LIMIT 1) | landed before the rule; applied on both databases (INC-1040)
  - 20261105080111_811e9980-bd23-4b73-bb84-b1d8eeb5a3d4.sql | v_lang text := (SELECT code FROM public.languages ORDER BY code LIMIT 1) | landed before the rule; applied on both databases (INC-1040)
  - 20261106233808_bc86fa74-d073-4c1d-8250-f767b6251152.sql | v_lang text := (SELECT code FROM public.languages ORDER BY code LIMIT 1) | landed before the rule; applied on both databases (INC-1040)
Real-row proof guard OK (floor 20261007000000).
Spanning-literal guard self-test OK (the bad fixture is refused, the good one passes, a reader that does not finish fails).
Spanning-literal guard OK (floor 20261109000000).
Raw-md5 guard self-test OK (the bad fixture is refused, the good one passes, a reader that does not finish fails).
Raw-md5 guard OK (floor 20261205090000).
CF-SQLC-1 guard self-test OK (the bad fixture is refused, the good one passes, a file below the floor is not judged, a reader that does not finish fails).
CF-SQLC-1 guard OK (floor 20261221061500).
CF-SQLC-2 guard self-test OK (the bad fixture is refused, the good one passes, a file below the floor is not judged, a reader that does not finish fails).
CF-SQLC-2 guard OK (floor 20261221061500).
CF-SQLC-3 guard self-test OK (the bad fixture is refused, the good one passes, a file below the floor is not judged, a reader that does not finish fails).
CF-SQLC-3 guard OK (floor 20261222150000).
Random-text guard self-test OK (the bad fixture's four lines are refused, the good one passes, a reader that does not finish fails).
Random-text guard OK (floor 20261115000000).
Mark guard self-test OK (a shared mark and a mark against the names are each refused, ordered files pass, a reader that does not finish fails).
Mark guard FAILED:
20261227130000_7d3f0a52-84c6-4b1e-9f27-3e6a51c8d094.sql: sorts after 20261227112000_393474e9-8113-46ad-ae54-625b7f868025.sql by name, but its mark 20261227150000 sorts before that file's 20261227150600
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/6e8e9533-540f-493b-b374-bc4410830a28' before making global git config changes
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
[22m[39mfailure-notice find-read-failed server 500
[22m[39m[error-report] send failed unreachable
[90mstderr[2m | src/features/admin-inbox/support-page.test.tsx[2m > [22m[2mSupport: the letters of the three desks (lovable-lx2 part 2a)[2m > [22m[2mSUP-5 Next asks the door for the page before the last row and draws that page alone; Previous returns to the first; the empty desk and a failed read with Retry uf:A43.4
[90mstderr[2m | src/features/admin-inbox/support-page.test.tsx[2m > [22m[2mSupport: the letters of the three desks (lovable-lx2 part 2a)[2m > [22m[2mSUP-5 Next asks the door for the page before the last row and draws that page alone; Previous returns to the first; the empty desk and a failed read with Retry uf:A43.4
[22m[39m[error-report] send failed unreachable
[90mstderr[2m | src/features/admin-inbox/support-page.test.tsx[2m > [22m[2mSupport: the letters of the three desks (lovable-lx2 part 2a)[2m > [22m[2mSUP-9 the box writes an answer (chosen at first) or a staff-only note; a double tap writes once, and a failed send keeps the words and the same client id for the retry uf:A43.7
[22m[39m[inbox] case act failed ReaderError: Failed to fetch
[90mstderr[2m | src/features/admin-inbox/support-page.test.tsx[2m > [22m[2mSupport: the letters of the three desks (lovable-lx2 part 2a)[2m > [22m[2mSUP-15 words changed after a failed send are another letter with its own client id, and so is a note in place of the answer uf:A43.7
[22m[39m[inbox] case act failed ReaderError: Failed to fetch
[90mstderr[2m | src/features/admin-inbox/support-page.test.tsx[2m > [22m[2mSupport: the letters of the three desks (lovable-lx2 part 2a)[2m > [22m[2mSUP-15 words changed after a failed send are another letter with its own client id, and so is a note in place of the answer uf:A43.7
[22m[39m[inbox] case act failed ReaderError: Failed to fetch
[22m[39m[safety] dial save failed ReaderError: badValue:value
[22m[39m[inbox] case act failed ReaderError: caseTaken
[22m[39m[inbox] case act failed ReaderError: permissionDenied:staff
[22m[39m[inbox] case act failed ReaderError: caseClosed
[90mstderr[2m | src/features/admin-inbox/support-page.test.tsx[2m > [22m[2mSupport: the letters of the three desks (lovable-lx2 part 2a)[2m > [22m[2mSUP-13 Back returns to the list with its filters; a case that is gone says so beside the way back, and a read that failed has Retry uf:A43.5
[22m[39mfailure-notice inbox-case-failed refused 404
[22m[39m[safety] dial save failed ReaderError: unknownMarket
[90mstderr[2m | src/features/admin-inbox/support-page.test.tsx[2m > [22m[2mSupport: the letters of the three desks (lovable-lx2 part 2a)[2m > [22m[2mSUP-13 Back returns to the list with its filters; a case that is gone says so beside the way back, and a read that failed has Retry uf:A43.5
[22m[39mfailure-notice inbox-case-failed network
[90mstderr[2m | src/features/admin-inbox/support-page.test.tsx[2m > [22m[2mSupport: the letters of the three desks (lovable-lx2 part 2a)[2m > [22m[2mSUP-14 a person with no desk's reader gets no list and no read; a failed permission read is said as a failure uf:A43.10
[90mstderr[2m | src/features/admin-safety/languages-page-states.test.tsx[2m > [22m[2mLane LQ — Models and languages[2m > [22m[2mLQ-2 360px a failed and a malformed read draw the one failure with Retry, no rows uf:A38.1
[90mstderr[2m | src/features/admin-safety/languages-page-states.test.tsx[2m > [22m[2mLane LQ — Models and languages[2m > [22m[2mLQ-2 360px a failed and a malformed read draw the one failure with Retry, no rows uf:A38.1
[90mstderr[2m | src/features/admin-safety/languages-page-states.test.tsx[2m > [22m[2mLane LQ — Models and languages[2m > [22m[2mLQ-2 360px a failed and a malformed read draw the one failure with Retry, no rows uf:A38.1
[90mstderr[2m | src/features/admin-safety/languages-page-states.test.tsx[2m > [22m[2mLane LQ — Models and languages[2m > [22m[2mLQ-2 360px a failed and a malformed read draw the one failure with Retry, no rows uf:A38.1
[22m[39m[safety] dial save failed ReaderError: alreadySealed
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
[22m[39m[safety] dial save failed ReaderError: dialUnsealed
[22m[39m[safety] dial save failed ReaderError: switchByItsDoors
[22m[39m[safety] dial save failed ReaderError: unknownDial
[22m[39m[safety] dial save failed ReaderError: noteRequired
[22m[39m[safety] dial save failed ReaderError: noteTooLong
[22m[39m[safety] dial save failed ReaderError: badValue:limits
[22m[39m[safety] dial save failed ReaderError: rateLimited
[22m[39m[safety] dial save failed ReaderError: permissionDenied
[22m[39m[safety] dial save failed ReaderError: notSignedIn
[22m[39m[safety] dial save failed ReaderError: accountDeactivated
[22m[39m[safety] dial save failed ReaderError: stepUpRequired
[22m[39m[safety] dial save failed ReaderError: dialUnsealed
[22m[39m[safety] dial save failed ReaderError: switchByItsDoors
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 360px en loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 360px en loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 360px en loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 360px en loading, empty and own failed read with Retry uf:A37.3
[22m[39m[safety] dial save failed ReaderError: unknownDial
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 360px en loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 360px en loading, empty and own failed read with Retry uf:A37.3
[22m[39m[safety] dial save failed ReaderError: noteRequired
[22m[39m[safety] dial save failed ReaderError: noteTooLong
[22m[39m[safety] dial save failed ReaderError: badValue:limits
[22m[39m[safety] dial save failed ReaderError: rateLimited
[22m[39m[safety] dial save failed ReaderError: permissionDenied
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 360px am loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 360px am loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 360px am loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 360px am loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 360px am loading, empty and own failed read with Retry uf:A37.3
[22m[39m[safety] dial save failed ReaderError: notSignedIn
```

### Tail (last 60 lines)

```text
 [32m✓[39m [30m[42m unit [49m[39m src/components/ui/dialog-parts-look.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 2[2mms[22m[39m
 [32m✓[39m [30m[42m unit [49m[39m src/features/admin/translations/counted-label.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 2[2mms[22m[39m
 [32m✓[39m [30m[42m unit [49m[39m src/i18n/entity.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 3[2mms[22m[39m
 [32m✓[39m [30m[42m unit [49m[39m src/lib/whole-number.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 3[2mms[22m[39m
 [32m✓[39m [30m[42m unit [49m[39m src/lib/compare-codes.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 3[2mms[22m[39m
 [32m✓[39m [30m[42m unit [49m[39m src/components/shell/sign-in-return.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 3[2mms[22m[39m
 [32m✓[39m [30m[42m unit [49m[39m src/routes/root-reads-once.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 3[2mms[22m[39m
 [32m✓[39m [30m[42m unit [49m[39m src/features/posting/step-details-limits.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 3[2mms[22m[39m
 [32m✓[39m [30m[42m unit [49m[39m src/features/admin-screening/use-screening-gone.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 3[2mms[22m[39m
 [32m✓[39m [30m[42m unit [49m[39m src/features/admin/users/admin-users-service-gone.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 3[2mms[22m[39m
 [32m✓[39m [30m[42m unit [49m[39m src/features/admin-listings/listing-refusals-gone.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 2[2mms[22m[39m

[31m⎯⎯⎯⎯⎯⎯⎯[39m[1m[41m Failed Tests 1 [49m[22m[31m⎯⎯⎯⎯⎯⎯⎯[39m

[41m[1m FAIL [22m[49m [30m[42m unit [49m[39m scripts/conformance/migration-reader.test.ts[2m > [22mone mark per file, in the order of the names (cursor-stage3-b2, ruling 1 point 5)[2m > [22mMGR-32b the tree's own files carry no shared mark and, from the floor, no mark against the names
[31m[1mAssertionError[22m: expected [ Array(1) ] to deeply equal [][39m

[32m- Expected[39m
[31m+ Received[39m

[32m- [][39m
[31m+ [[39m
[31m+   "20261227130000_7d3f0a52-84c6-4b1e-9f27-3e6a51c8d094.sql: sorts after 20261227112000_393474e9-8113-46ad-ae54-625b7f868025.sql by name, but its mark 20261227150000 sorts before that file's 20261227150600",[39m
[31m+ ][39m

[36m [2m❯[22m scripts/conformance/migration-reader.test.ts:[2m406:53[22m[39m
    [90m404|[39m         [33m.[39m[34mfilter[39m((file) [33m=>[39m file[33m.[39m[34mendsWith[39m([32m".sql"[39m))
    [90m405|[39m         .map((name) => ({ name, sql: readFileSync(join(dir, name), "ut…
    [90m406|[39m       [34mexpect[39m([34mmarkFindings[39m(files[33m,[39m [32m"20261219010000"[39m))[33m.[39m[34mtoEqual[39m([])[33m;[39m
    [90m   |[39m                                                     [31m^[39m
    [90m407|[39m       [90m// Timeout: reads the migrations tree (INC-1394).[39m
    [90m408|[39m     }[33m,[39m

[31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯[22m[39m


[2m Test Files [22m [1m[31m1 failed[39m[22m[2m | [22m[1m[32m1162 passed[39m[22m[90m (1163)[39m
[2m      Tests [22m [1m[31m1 failed[39m[22m[2m | [22m[1m[32m8669 passed[39m[22m[90m (8670)[39m
[2m   Start at [22m 10:47:51
[2m   Duration [22m 625.34s[2m (transform 30.04s, setup 162.79s, import 256.50s, tests 1036.41s, environment 276.19s)[22m

JSON report written to /home/runner/work/_temp/vitest-report.json
error: script "test:unit" exited with code 1
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/c572b158-db8f-41b0-92dc-bdab7fb464f3' before making global git config changes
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
