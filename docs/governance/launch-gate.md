# Launch-Gate Checklist (pre-real-users; none blocking current dev)

## Infrastructure / providers

- Custom SMTP sending domain in Resend (verify a domain; replace the test domain) — until then only the account-owner's address can complete signup or recovery.
- Cloudflare Turnstile account + enable the CAPTCHA toggle (DEC-010); test keys are already decided for staging.
- Production Google OAuth client + consent-screen verification — the current client is still in Testing mode, so only listed test users can complete the Google door.
- Update Supabase redirect URLs + Site URL from the Lovable preview/published URL to ethio.com at domain cutover.
- Dev/preview database separation — partially satisfied by ethio-staging; confirm the dev vs prod story before real users.
- Leaked-password protection toggle (Supabase Auth) — Pro-plan gated; enable on upgrade.
- Lovable project settings: Hide-badge ON, Visitor-analytics OFF (currently ON on the real project — square before launch), Auto-fix-security OFF (keep).
- ACT-U0-1: On Supabase Pro upgrade — set Sessions time-box to 7 days + inactivity timeout to 4 hours AND enable compromised-refresh-token detection, on ethio-prod AND ethio-staging. Until then the client session policy (U0k) is the effective enforcement. — DONE on both projects (the operator, 2026-10-27: "Already set").
- ACT-U3-1: DEC-021 full act-as impersonation builds in the Ops phase — prerequisite: the write-guard census across every user-writable table and RPC (impersonator_id refusal clause); requirement text in spec-ledger DEC-021 and docs/features/admin-audit-security.md.
- ACT-U4-1: entity machine translation rides the REQ-004 engine (deferred by design).
- ACT-U4-2: SSR inlining of the active language bundle (root loader) — client-merge limitation stands until then.
- Ops security review: has_permission client-callable for arbitrary targets (revoke candidate); 68 gated-definer linter warnings (ruling); leaked-password protection toggle.
- DNS cutover of ethio.com to this app behind the operator's Cloudflare zone: orange-cloud `ethio.com` and `www`, SSL/TLS mode checked (Full strict), Managed Transform "Add visitor location headers" ON (already on since 2026-09-16); acceptance = `/api/geo` answers `source: "cf-visitor"` with city and coordinates and the marketplace opens on the visitor's metro (DEC-063 amendment). Until then the guess is country-level. Rollback = grey-cloud both records.
- Partition rehearsal (REQ-033 amended 2026-09-16): ONE physical partition at launch; on staging, rehearse the Ethiopia split as a copy by predicate (`home_country_code = 'ET'`, media keys under `et/`) plus one storage-adapter entry and the partition function flip, and record the runbook — the in-country pair (database + object storage: Ethio Telecom Cloud if its S3 API checks out, else MinIO on Wingu/Raxio) is stood up on the licensing trigger, not before. Counsel (Q-014): photos as personal data; edge caching as transfer; ECA registration.
- Moderation go-live (docs/governance/moderation-design.md): the dials table seeded and reviewed; the weekly 50-item calibration sample scheduled with an owner; first-round appeals automated and tested; the admin notification on a disagreeing hold wired; the severe-category list ratified by the operator.
- Counsel (Q-014, DSA): whether the platform is an "online marketplace" under Art. 30 (off-platform contracts) and whether the micro-enterprise exemption applies; statement-of-reasons, notice-and-action, internal complaint and repeat-misuse suspension are built regardless; the business-seller traceability seam stays empty until ruled.

## Secrets

- Rotate ALL service-role keys that transited tooling: the ethio-staging key (held in GitHub Actions) and the ethio-prod key (held in the Lovable secret store). Precautionary but mandatory before real users.

## Re-run at launch, and after any Supabase Auth / GoTrue version change

- D-8 and D-10 manually against the production project, per docs/features/auth-google-door.md. The linking behaviour is a dependency's, not ours, and has no automated coverage.
- `scripts/deny-tests/p1f-identity-unlink.ts --recheck` (both phases) for INC-024. Our unlink-kills-password trigger mirrors GoTrue's own replace-path semantics; if the dependency starts nulling the password itself, or changes `auth.identities` deletion behaviour, the trigger must be re-verified.
- Guard Proof workflow, to confirm the B-3/C-4 fixtures still bite against the current auth surface.

## Content / compliance

- Native-speaker review of all Amharic copy — auth, settings, and transactional emails (supervisor verified meaning only, not register/tone).
- EXIF strip live before any image-upload feature ships (DEC-009 — phase-gate, tracked here for visibility).
- ECA registration / Ethiopia data partition — Ethiopia-entity milestone (DEC-008), ~year 1.

## Brand

- **Professional trademark clearance of the ethio.com woven-diamond mark and wordmark before commercial use.** The mark in `src/components/brand/logo.tsx` is a WORKING logo and must not be represented as cleared.
- STANDING DESIGN RULE (not a gate item, recorded here for visibility): the tibeb motif is religiously neutral geometry only — no cross or faith iconography of any tradition, ever; it appears only as logo, spinner and empty-state mark. See `docs/features/panels.md`.
- Native-speaker review of the new shell/panel/feed Amharic copy is folded into the Content/compliance review above.

## WATCH

- Ethereal accounts are **ephemeral**. If staging E2E mail fails unexpectedly, re-create the Ethereal credentials FIRST — before diagnosing the app, the harness, or Supabase.

## Deferred quality gates (design foundation)

- [ ] **Lighthouse budget on the marketplace path.** The bundle-budget job
      measures bytes, which is a proxy. Real LCP/CLS/TBT on a throttled mobile
      profile has not been measured and must be before real users.
- [ ] **Visual-regression baselines for the shell.** Grid geometry, the logo
      FIT rule and dark mode are asserted numerically, which catches structural
      breakage but not visual drift (spacing, weight, colour). Screenshot
      baselines at 360/768/1280 in both modes are still owed.

## Handed forward from the translation era (S33)

- ACT-U4-4 (spec-lint sweep, 38 sites) · ACT-U4-5 (entity revisions/flags) · ACT-U4-6 (injection un-park per DEC-029) · ACT-U4-7 (spec split for shard balance) · ACT-U4-8 (import-batch history).
- Translation post-launch set: TM/glossary, ICU plural validation, four-eyes approval, missing-key telemetry, entity MT via REQ-004 (ACT-U4-1), SSR bundle inlining (ACT-U4-2), history chip polish (ACT-U4-3).

## Added 2026-10-05 (the lines the records of 2026-09-28 → 2026-10-05 owe this file; status as of dev = main `48d3c53b`)

Every line above stands as written; the status notes and new lines below come from the handoff `docs/governance/handoffs/2026-10-05-open-items-master.md` (section 3) and the ledger records landed with it. Launch means real users on ethio.com. The lawyer's review is NOT a launch blocker (standing ruling: counsel reviews at the Ethiopia-entity milestone); the supervisor's "lawyer's read before launch" of 2026-10-04 was withdrawn.

### Status notes on existing lines

- [x] EXIF strip (Content / compliance above) — DONE: `src/server/media/strip.ts`, confirmed real in the code census of 2026-10-04 (DEC-009, REQ-036).
- [x] Contact-permissions defect "must be closed before launch" — DONE: INC-389 fixed by bundle 3 (M1 and M1b; test PR-21).
- [x] "Tightening the alias rules before launch" — DONE: the seller-name rules DEC-107 built in bundle 3 (M2, M4, M4b, M4c).
- [ ] Leaked-password protection toggle — UNKNOWN: the line above says Pro-plan gated; the security census of 2026-09-28 (`docs/tracking/security-scan-2026-09-28.md`) lists "Leaked Password Protection Disabled" as a warning, and the record of 2026-09-29 says the toggle was then enabled by the operator; the line was never updated. Confirm on the Supabase Auth settings of ethio-prod. — ethio-prod: ON since 2026-10-07 (the ticked line "Leaked-password protection on ethio-prod" below); ethio-staging still to be read (2026-10-27).
- [ ] Ops security review — NOT DONE; the `has_permission` grant is INC-409 (SECURITY DEFINER, executable by every signed-in user, answers for any user id; used by 62 policies; a guard needs a census of its callers first; queued in the close-out bundle). The gated-definer linter warnings: 68 in the line above, later counted 161, 163 and 164 (no census explains the differences); the 2026-09-28 "by design" ruling rests on an audit that was promised and never run. Records turn R20: INC-409 is FIXED (its later word); remaining: the gated-definer linter warnings' census and the audit that the 2026-09-28 ruling rests on (the open items of the newest security review are their own line below).
- [ ] DNS cutover of ethio.com (line above) — NOT DONE. With it, on the same day: the R9 redirects, the two 2020 pages coming down, the Cloudflare bot rule, the Supabase redirect URLs (all below and above). Until then the location guess is country-level.
- [ ] Re-run at launch: the Guard Proof workflow has not been dispatched since 2026-08-03 and must first be brought onto the current harness (ACT-C3-1) — NOT DONE.

### Legal (DEC-128, DEC-129, DEC-130 — 2026-10-04; drafts v1 pre-counsel in `docs/spec/legal/`)

- [ ] The legal pages `/terms` and `/privacy` and the acceptance at sign-in are LIVE (L1): versioned documents in the admin console, one required tick "I am 18 or older and I agree to the Terms and the Privacy Policy." for all three doors and existing accounts, the record per acceptance, the latest accepted versions on the profile row, the publishing certification on publish, edit and renew — NOT DONE (DEC-128, DEC-129; L1 is the first build after bundle 4).
- [ ] Every feature the legal texts describe is live, or its clause is removed, before version 1 is published — NOT DONE. The list (README of the drafts): versioned acceptance at sign-in; the publishing certification with country statements; the e-mail announcing a change; the sold / no-longer-available label, the seller's own list, the 12-month copy and timed erasure; in-app messages and blocking; the appeal of a rejection and review by a person on request; the steps of enforcement (warning, lower ranking, restriction, ban); converted prices and automatic translation of ads; promoted ads; help from staff inside an account; copy, export and deletion of a user's data on request; the security check at sign-up; also the Report button and the posting on ethio.com's own channels (DEC-129).
- [ ] The three mailboxes exist: legal@ethio.com and privacy@ethio.com (operator: "YES, WILL CREAT"), and security@ethio.com (named by the drafts and by clause B10; nobody was asked to create it) — NOT DONE (operator).
- [ ] The DMCA designated agent is registered with the United States Copyright Office — NOT DONE (operator, guided by the supervisor at launch-checklist time): 6 US dollars, renewed every three years; the form asks for a phone number, so a separate number that goes to voicemail is used there (no phone number is printed in the Terms); without the registration the protection United States law gives a platform against copyright claims over users' posts does not apply (DEC-129 records; Terms 15).
- [ ] The e-mail announcing a material change to the legal documents is live before the first material change after launch — NOT DONE (needs the notifications pipeline REQ-031 and the Resend sending domain above; until then the acceptance screen is the notice; DEC-129).
- [ ] Retention is LIVE (L2): the sold / no-longer-available ribbon 30 days, My ads 12 months, the deleted copy 12 months, case close + 3 years, account identity 12 months, technical records 12 months incl. the Supabase auth session and audit rows, the hold flag, the restricted audited archive, the purge job with a heartbeat — NOT DONE (DEC-130; built with the My ads screens after L1).
- [x] The Report button on every ad (reasons incl. "appears to be under 18" and copyright; replaces the address in Terms 15; until built, reports go to legal@ethio.com) — NOT DONE (REQ-026; DEC-128). — DONE (read at dev `45c9eec96`): the ad page draws the Report button for anyone but the ad's owner (`src/routes/l.$slug.tsx:337`), with the reasons "Someone in it appears to be under 18" and "Copyright or stolen photos" (`src/i18n/locales/en-base.ts:241`, `:242`); whether Terms 15 still names the address is the line on every sentence of the published Terms — ticked in records turn R20
- [ ] The "Your data" page (a copy or a deletion requested in the app, identity confirmed by a fresh sign-in; until built, by hand through privacy@ethio.com) — NOT DONE (REQ-012.4; the gap register's "GDPR export/deletion").
- [ ] The buyer safety line beside the seller's contact on every ad — "ethio.com does not verify sellers or ads. Inspect before you pay." — NOT DONE (the REQ-028 buyer banner; no such line in `en.ts`; built with L1, DEC-129).
- [ ] A United Kingdom children's access assessment within three months of opening the UK — NOT DONE; the supervisor drafts it (DEC-128).
- [ ] A re-check of the United Arab Emirates child digital safety law before its grace period ends (in force January 2026, one-year grace) — NOT DONE (supervisor; DEC-128).
- [ ] The counsel list of six, for the lawyer at the Ethiopia-entity milestone (NOT a launch blocker): the EU/UK → US data-transfer mechanism (the draft names none); which countries the sanctions line in Terms 2 closes; whether the liability limit and the warranty exclusion in Terms 12 must be printed more prominently for a United States court; whether California's privacy law applies; whether the copyright agent's phone number must also be printed on the site; how far the right in Terms 5 to act without notice holds for EU and UK users — NOT DONE. Also parked for counsel: an arbitration clause; whether a self-declaration meets Ethiopia's and Kenya's age wording; Ethiopia's one-year traffic-log rule (REQ-035 matrix); the DSA item Q-014 above now carries DEC-128's country-law notes.
- [ ] A native speaker has read the Amharic legal text (`docs/spec/legal/*.am.md`; the Content / compliance line above covers it), and the spelling of "Ethio.com LLC" matches the registration — NOT DONE (operator).
- [ ] Legal check before launch (operator): the consent wording of the contact switch under Ethiopia's Personal Data Protection Proclamation 1321/2024; the display of a previous seller name ("previously <old name>" for 365 days, DEC-107) against the right to erasure or correction — NOT DONE.
- [ ] The two 2020 pages (`/terms-of-use/`, `/privacy-policy/` on the old site) come down the day the new site replaces the old one; carried-over accounts accept version 1 at first sign-in — NOT DONE (with the DNS cutover).
- [ ] The "Prohibited & Restricted Items" policy (`c25-prohibited-restricted-items-policy-DRAFT.md`, EN/AM with a screening-term list) — NOT DONE: counsel review before publication; its screening terms, the alcohol word list of the C28 catering note and the gambling ban (operator "BAN THEM", 2026-10-04; REQ-028) feed the moderation build.

### Repository, hosting and search

- [ ] The repository goes PRIVATE at launch (DEC-116, 2026-10-03: public while building, "best to hold on that until launch") — NOT DONE. Order fixed: attach the repository to the supervisor's session first and test the access (the session reads it as a public visitor today), only then switch; decide the CI-minutes cost plan then (GitHub Actions is billed on a private repository — ESTIMATE about 160 billable minutes per completed run, about $0.96 a run, $300–600 a month at the pace of early October; GitHub's runners or a runner of our own, which is a harness change needing its own DEC under G22; the offer "full suite only on the last push of each turn" awaits the operator). Until then: a glance every week or two at GitHub Traffic (forks, stars, watchers, referring sites); the committed `.env` holds publishable values only (INC-000); detailed notes on an open security hole enter the repository only after the fix is live.
- [ ] Cloudflare AI-bot block and a rate rule once ethio.com points at the new app — NOT DONE; the executor's report on whether a bot filter can sit in front of the published site was promised to the operator and never asked of the executor (G25). `public/robots.txt` already refuses the AI training crawlers by name.
- [ ] Redirects from the old site (visibility rule R9, ACT-G3): the home page and `?lang=am` carry over; old category and business pages are mapped; gambling-spam and test pages answer "gone"; the executor platform's published address names ethio.com as the preferred address — NOT DONE. From the Search Console read of 2026-10-02: the six businesses whose old pages drew the search traffic (Qulubi International Mart, Selam Photo Studio, Ahadu Kitchen Appliance, Meskel Restaurant and Mart, Lion Insurance Tax Services, a traditional-cloth-to-order page) are the first to be invited back; shop pages need the business type and city in the title; Amharic category titles.
- [ ] Google Search Console: ownership of ethio.com is verified (2026-10-02, "Domain name provider" — a DNS record in the Cloudflare zone that must stay); the second Performance export (reminder 2026-10-05 08:36 local; the first covered only 30 May – 18 June 2025) is owed by the operator, and if the data stays thin the old site's top pages come from Cloudflare's traffic report; the robots.txt report is to be looked at; NO sitemap is submitted until the browse phase — NOT DONE (export, robots report, sitemap at U7).
- [x] The installable PWA (REQ-039: manifest, icons, offline shell, the project's own "Install" button, an "Open in Chrome" nudge for the Telegram and Facebook in-app browsers, a one-line iPhone hint) "before launch" — NOT DONE (ESTIMATE one or two executor turns). — DONE by Lovable L7 (#148; read at dev `45c9eec96`): `public/manifest.webmanifest` with its four icons, the offline page `/offline` kept by `public/sw.js`, and `src/lib/install-offer.ts:4-9` (Install, the in-app browsers' "open in Chrome", the iPhone hint) — ticked in records turn R20
- [ ] Keep the promise "We email you when a message arrives" on the contact step, or remove the line — NOT DONE (messaging U8 and notifications REQ-031 are not built).
- [ ] Esri (map tiles): confirm business use on the free tier; the API key created 2026-09-30 expires at most one year later and nothing warns before it does until Admin › Services (DEC-091) exists — NOT DONE (operator). The earlier "Cloudflare-hosted maps before public launch" is superseded by the Esri decision.
- [ ] Supabase: keep the spend cap ON; the Fair Use Policy applies from 2026-11-01 (the E2E account pool must be adopted "well before November 1"); staging log volume 41.8 GB against 20 GB included (billed from early 2027; ESTIMATE about 11 US dollars a month) is to be trimmed before 2027 — NOT DONE.

### Catalogue, languages and harness

- [ ] A Tigrinya speaker checks the six catering aliases of the C28 note (ጸብሒ ደርሆ, ቅልዋ, ሓምሊ, ጣይታ, ሕምባሻ, taita) before they enter any file; by the same rule, a native-reader check of the Amharic catalogue labels and aliases owed since 2026-09-29/30 and of the C29/C30 names — NOT DONE (operator finds the speaker).
- [ ] A native proofread of the Amharic column of the reserved seller-names list (`docs/data/reserved-names-v3.csv`; 360 of 435 names are the curator's own renderings; the 223 Ethiopian rows first) — NOT DONE; the list is seeded and in use, corrections can be loaded later (no loading method is described).
- [x] INC-409 — the `has_permission` permission check (see the Ops security review note above) — NOT DONE; close-out bundle. — DONE: INC-409 is FIXED (its later word, records turn R20: since Foundations 1 F1-1 the check answers false about another account to an authenticated caller who is not a super admin) — ticked in records turn R20
- [x] INC-433 — the non-monotonic migration mark is healed (M7's `20261005040000` sits below M6's `20261005100000`; until the heal `max(version)` on both databases misreads the state; the next migration carries the UPDATE form the preflight understands and the mark rule gains "and above the ledger's current newest mark") — NOT DONE (low; the next migration — the engine batch or L1's first). — FIXED and CLOSED 2026-10-05 (docs/tracking/incidental-findings.md, INC-433; ticked 2026-10-28).
- [ ] DEC-083 — the server-error census becomes GATING from 2026-10-12 (after five consecutive runs with zero off-allowlist SQL-class lines; from that date a new allowlist entry needs a DEC); "listing not found" is still OFF the allowlist with 8 lines on run 37264070069 (INC-398; the INC-323 target was 5 per run) — NOT DONE: rule on the lines before the date, or the first run after it is red.
- [ ] A Lighthouse LCP budget per page class on this list (promised 2026-09-28 — "rather than pretend it exists"; REQ-003, REQ-029) — NOT DONE; the deferred quality gate above measures bytes only.
- [ ] From the phase ladder's launch-gate line and the gap register, none built or decided: backup and restore drill; watchdogs; PII export and deletion (the Your data page above); SEO/hreflang audit; error monitoring; full 2FA step-up; the product-analytics decision; the currency-rate source (REQ-032, REQ-040, REQ-016/030, REQ-018, REQ-034/035) — NOT DONE.

## Added 2026-10-07 (the bundle 7 records turn)

- [ ] Opening a market includes approving that country's name in Translations in every language the site carries — the catalogue's `{country}` token prints that name (recorded 2026-10-06 on the operator's question about new markets) — NOT DONE; per market, at its opening.
- [x] Leaked-password protection on ethio-prod — ON since 2026-10-07 10:33Z (the operator's switch; the platform's linter had listed it as off). Re-read after any change of plan at the provider (the feature is a paid-plan feature) and at the launch round. ethio-staging: off by decision; the next bundle decides it with a rule.
- [x] INC-480 and INC-482 (privileges hygiene found by M11's census and the third database lint; bodies in the Project record) — NOT DONE; the first migration of the next bundle, read back on ethio-prod before real users. — DONE: closed by bundle 8's Part A (roadmap.md, ticked; ticked here 2026-10-28).
- [ ] The code-scanning list on GitHub is empty after Part H (101 open alerts on 2026-10-07 before it; the upload now carries 0 results), and push protection is decided (the supervisor's call of 2026-10-09) — NOT DONE; the operator's next read of the Security tab.

## Added 2026-10-08 (the bundle 8 records turn)

- [x] INC-480 and INC-482 (the line of 2026-10-07 above) — DONE: M14 on ethio-prod since 2026-10-07 22:22Z; read back there — postgres's default privileges in schema public hand nothing to the two browser roles, the third database lint counts 12 (the named doors), and the migration check refuses a new function without its REVOKE. Re-read at the launch round with the five lint counts.
- [ ] Every Amharic text of the interface has been read by a person who reads Amharic — the admin countries console's is unreadable in many places (INC-489) and the script guard sees code points, not words — NOT DONE; the full read of `src/i18n/locales/am.ts` is in the tidy-up round, and the public pages' texts are read first.
- [ ] After the last Publish before opening: "Sync keys" pressed and the live text store compared with the code (INC-488) — NOT DONE; at the launch round.

## Added 2026-10-21 (bundle 22 turn 19)

- [ ] The privacy-request inbox (D229: the in-app request form and the logged e-mails, due dates, flags, answered or not) — NOT DONE; before launch (the operator, 2026-10-21).
- [ ] A one-page breach plan: who decides, the clocks (72 hours to the authority under the EU, Ethiopian and Kenyan rules; "without unreasonable delay" under US state laws), message templates and contacts — NOT DONE; drafted by the supervisor, approved by the operator.
- [ ] Every sentence of the published Terms and Privacy Policy is true on launch day (in-app messages and blocking, promoted-ad labels, the logs of staff help and of access to hidden copies, the idle session timeout are described as built): build each, or change its wording in a new version before opening — NOT DONE (DEC-221: published before launch at the operator's choice).
- [x] Each legal document's review date (DEC-219) and the six-monthly legal watch (DEC-220, a scheduled task from 2027-04-15) — the review dates built in bundle 22 turn 20 (M16); the watch scheduled 2026-10-21.

## Added 2026-10-21 (bundle 22 turn 20)

- [ ] The legal phone is a real number: a placeholder was entered in the Admin › Legal facts on 2026-10-21 (the operator). Get the number (a free Google Voice number), put it in "Phone for legal matters" and in the copyright agent's line, and publish the Terms of Service as a Correction — NOT DONE (reminder 2026-10-28 20:05 New York).

## Added 2026-11-25 (records turn R18)

- [ ] The footer pages About, Contact and Safety exist (DEC-463): peers read first, a spec the operator approves, identity and contacts from the admin settings, a Contact form with server-side checks, rate dials, a staff queue and stated retention, both languages, stable URLs in the sitemap, 360/768/1280 — NOT DONE; until then `app-footer.tsx`'s three links stay placeholders.
- [ ] Everything user-facing is tested (DEC-459): every control and every response on the written list, each mapped to a test, the guard green — Cursor bundle 8 builds the crawl and the missing tests.
- [ ] The plan-gap list of 2026-11-25, each item weighed by its impact before launch: an outside security test; load tests of the write paths; a first-download reduction target; a browser and device support matrix with a low-end Android device; the server's distance from users in Ethiopia (us-east-1); an incident runbook with switches to pause sign-ups, posting and contact reveals; a key-rotation rule; DMARC beside the mail domain; assistive-technology testing; the performance advisor's unindexed foreign keys and double-read policies; INC-1297 (moved into Cursor bundle 7b) and INC-1298. Records turn R20: the pause switches are built, and so are an index for every foreign key and one read policy per role (the note on `:145` below); INC-1297 and INC-1298 are FIXED; remaining: an outside security test; load tests of the write paths; a first-download reduction target; a browser and device support matrix with a low-end Android device; the server's distance from users in Ethiopia (us-east-1); an incident runbook (its pause switches are built); a key-rotation rule; DMARC beside the mail domain; assistive-technology testing.
- [ ] Decisions for the operator before launch: the Ethiopian calendar for dates, Afaan Oromo and Tigrinya, phone-number verification.

## Added 2026-12-02 (records turn R19)

Open at the close of block S94, each read against the lanes' reports and the code at dev `b442922d3`: every finding of the block, and every older finding to which records turn R19 gives a later word, whose later word in docs/tracking/incidental-findings.md is OPEN or PART, unless that word says why it is not a launch item; the findings their lanes fixed are not listed. The older lines above this section were not re-read in this turn: the older findings still open are named below by number, their ledger words standing; the older lines whose state the code shows are noted below, each with its file and line; one checked list of everything open, with the finished old lines ticked and a census that fails on a stale line, is records turn R20's (DEC-542).

- [ ] INC-1278's remaining lines: 92 allowance lines — 36 in `scripts/conformance/failure-crawl-allowlist.txt`, 52 in `scripts/conformance/provider-errors-allowlist.txt`, 4 in `scripts/conformance/error-reports-allowlist.txt` (counted at `b442922d3` by each line's end cell; a file's heading comment is not a line).
- [ ] INC-1381: one CI test group runs longer than the average — PART in Cursor C6 (its cause removed and guarded); the spread is judged on dev's runs.
- [ ] INC-1382: AG-1 passed only on retry — PART in Cursor C6: the staff gate reads the session once, and one failed read stays until a person presses Retry (`src/features/auth/mfa/staff-factor-gate.tsx` lines 57 and 207); the retry once that rule 10 asks is owed (a Lovable lane; the file has not changed since C6).
- [ ] INC-1413: MF-1 failed once in eight on WebKit — PART in Cursor C6 (every lane now keeps its traces); the cause stays open until a trace of the failure is read.
- [ ] INC-1325: DEC-488's judge decides whether `afterTotpStep` and its callers go (`e2e/helpers/ui.ts`; nine of the ten completed dev runs were counted on 28 Nov).
- [ ] INC-1327 with INC-1420: LGA-21 (`e2e/legal-admin.spec.ts`) passes only on retry, its cause not named; the failed requests are recorded (Cursor 8c-3c) and every lane keeps its traces (Cursor C6).
- [ ] INC-1416: WebKit reports a cancelled download of the app worker as a failure — prevention FIXED in Cursor C6 (`e2e/app-worker.spec.ts`); the fix in the root route (`src/routes/__root.tsx`, `src/lib/sw-register.ts`) is owed (a Lovable lane; neither file has changed since C6).
- [ ] INC-1315: the readers of an Error's stack outside the one reader `errorStack` (`src/lib/error-text.ts`) — `src/lib/lovable-error-reporting.ts` line 54, `src/lib/error-capture.ts` line 29, `src/server.ts` line 41.
- [ ] INC-1316: a gone session's report writes `[ssr-error] … not signed in` on every route; INC-1317: an expired call deadline is read as the network kind and never reported; INC-1318: the per-address error-report dial counts a shared carrier address as one sender; INC-1321: the server's own error reports record signed-in from an unverified bearer (all four named open in Cursor 8b's report; no later lane names them).
- [x] INC-1319's remainder: the notices drawn without their error (five lines in `scripts/conformance/error-reports-allowlist.txt`). — DONE: INC-1319 is FIXED (its later word, records turn R21: its remainder (the notices drawn without their error); by Lovable LS2, #172, merge `4c1f91454`; the pull request's title names it)
- [x] INC-1457: the error-report census's six allowances outside Cursor bundle 8b's scope — two `reading` lines (`src/features/admin/translations/ai-bulk-bar.tsx`, `delete-language-dialog.tsx`) and four `boundary` lines (the crash boundaries of `src/routes/legal.$kind.tsx`, `legal.publishing.tsx`, `privacy.tsx` and `terms.tsx`) in `scripts/conformance/error-reports-allowlist.txt`; owner a Lovable lane. — DONE: INC-1457 is FIXED (its later word, records turn R21: by Lovable LS2, #172, merge `4c1f91454`; the pull request's title names it)
- [ ] INC-1458: the storage-purge job's lease answer that is not a boolean reads as busy with its failure unnamed (`src/server/jobs/storage-purge.ts`; line 4 of `scripts/conformance/answer-shapes-allowlist.txt`); owner a Cursor lane.
- [ ] INC-1344, with INC-1109 and INC-1176: e2e-seeded tables that nothing sweeps after a dead run, and the rows the reaper cannot remove (the e2e leftovers turn).
- [ ] INC-1380: the language bundle calls our own route outside route-client on the first paint (`src/i18n/bundle.ts`; its census line in `src/lib/route-client.census.test.ts`).
- [ ] INC-1193's remainder: the chunk cycle — three shared-shell modules import the i18n barrel by value (`src/components/shell/offline-line.tsx:4`, `src/components/shell/on-demand-notice.tsx:9`, `src/features/categories/category-tree.ts:11` at `b442922d3`) — and a chunk-level cycle guard; owner Cursor (addendum 28, the L-INC1193 lane: "the cycle and its guard to Cursor, before launch").
- [ ] INC-1256's remainder: nine raw re-throws stay allowlisted until the typed-results work (ACT-027) (`scripts/conformance/refusal-readers-allowlist.txt`: the six legal reads, the permissions service, `read-all-pages.ts`, `signed-in-route.ts`); Lovable L3 (#135) moved the ten screen services.
- [ ] INC-848's remainder: the sellers' sitemap file (C1 built the index and the pages file, C2a the ads' file; no lane built the sellers').
- [ ] INC-1227's class: a test that passes alone and times out under a loaded machine (KAU-6's instance fixed in Cursor 8c-2b; UFA-71 met it on 28 Nov, `docs/governance/reports/cursor-bundle-8c-3c.report.md:313`).
- [ ] INC-1427: two builds of one tree differ by up to 92 bytes a page (the build's time stamp in the app version on a local build).
- [ ] INC-1429: `scripts/doors/check-doors.ts` and `scripts/doors/judge.ts` over the file-size convention; INC-1430: computed bodies read from the live catalogue; INC-1432: db:proof's key read without printing it.
- [ ] INC-1436's seventh read: the admin shell's user read on /admin/ (`src/features/auth/mfa/session-level.ts`; its line in `scripts/conformance/failure-crawl-allowlist.txt`; sign-in code, a Cursor lane).
- [ ] INC-1437: the nightly's lint baseline gives `function_search_path_mutable` its value (3) with its reason (`scripts/security-lints-baseline.json`).
- [ ] INC-1175 recurs: the nightly's A-3 failed on ethio-staging's mail sink on 1 Dec (run 46693937435) and 2 Dec (run 46927946813); the operator replaces the sink (his hands, as on 16 Nov); a staging sink that does not expire is owed as its own item (a Cursor lane).
- [ ] INC-1459: the nightly's Cloudflare parity smoke failed once, on 2 Dec (run 46927946813: wrangler's local server exited and every request after it was refused); the smoke job keeps wrangler's own log when it fails (`.github/workflows/nightly-e2e.yml`, a Cursor lane), so the cause is read at its next red.
- [x] INC-1460's prevention, its CI side: a `lovable/*` pull request whose Lovable branch guard run did not conclude success fails CI (a Cursor lane); the guard itself runs again since the operator's repository Actions policy of 2 Dec 21:06 New York. — DONE: INC-1460 is FIXED (its later word, records turn R21: the CI side of its prevention; by Cursor C13, #167, merge `b085c2146`; its Records name it)
- [x] INC-1461: the warning before an allowance ends (`scripts/ci/allowance-expiry.ts`) reads only `scripts/conformance/`, so the allowlists a census under `src/` keeps go unseen; it walks `src/` too (a Cursor lane, proven on a planted allowlist there), and touch-size's allowances move onto the kit (Lovable lane L11b). — DONE: INC-1461 is FIXED (its later word, records turn R21: by Cursor C13, #167, merge `b085c2146` and Lovable L11b, #169, merge `ed3b2c110`; its Records name it)
- [ ] INC-1194: picomatch has no patched release; DEC-531 holds its audit exception to 2027-01-31 (`scripts/audit-exceptions.txt:14`), and a patched release, when one exists, is applied and the line removed.
- [ ] ACT-035: the lines made stale by Cursor 8b part 3 (the usage maps are built, never committed) — `.cursor/rules/10-code-laws.mdc:101` still says "`bun run i18n:usage` and commit both maps", as does the dormant kit's `.claude/rules/10-code-laws.md:89`; Knowledge v3.18 already says the maps are never committed; owner a Cursor rules turn.
- [ ] From DEC-510's list for Cursor C3, moved here by DEC-541 (the operator, 2 Dec 17:27): a speed budget per page class; INC-964 (a module shared by a page's first download and a piece fetched on demand becomes a chunk of its own); INC-1154 (the entry's dependency map grows with every page); ACT-031 (the icons' chunks).
- [ ] `src/components/ui/input-otp.tsx` deleted with the `input-otp` package (`package.json:66`; `scripts/conformance/unused-deps.test.ts` fails on the package once its one importer is gone) — in the next package turn (DEC-541).
- [ ] The browser libraries' archives cached in CI (their install has failed on a mirror timeout; INC-1101's class).
- [ ] ethio-prod moves to the new API keys, then its legacy keys are disabled (the staging legacy keys were disabled 2026-12-01).
- [ ] At the domain cutover: the Lovable address redirects to ethio.com and the sitemap is submitted in Search Console (ACT-036); HTTPS for every subdomain and the browsers' built-in list, staged (DEC-540).
- [ ] The open items of the newest security review, the Project's `claude/security-review-2026-11-30.md`, each resolved or ruled before launch (G13), named here by number alone until its fix is live (G51): INC-1438 → INC-1456, and the standing numbers the review names — INC-443, INC-446, INC-447, INC-846, INC-981, INC-1039, INC-1040, INC-1041, INC-1165, INC-1169 and D230; the exception DEC-531 renewed ends 2027-01-31.

Before Stage 2, by DEC-541 (not this list's): Lovable L11a (#164) built the reader of messages with values with its first consumers and the logical-directions census; Lovable lane L11b moves the other count messages, whose hand-fills wait on `src/i18n/message-values-allowlist.txt` until 2026-12-31; the accessibility check on every page is Cursor C12 (#163, DEC-543), held until this turn merges — what its audit finds on the day stands as allowance lines in `scripts/conformance/failure-crawl-allowlist.txt` until 2026-12-31, and a Lovable lane after L11 fixes the findings and removes the lines.

### Older findings still open (their ledger words stand)

Open by their last word in docs/tracking/incidental-findings.md at `b442922d3`, or by allowance lines that wait on them (each count is the lines whose end cell names the finding); not re-read against the code in this turn (records turn R20, DEC-542). The security-class findings are named by number alone (G51).

- [ ] INC-942 (1 allowance line) — database function arguments the database accepts as null are passed as `null as unknown as T`; owner ACT-027's turn.
- [ ] INC-946 (67 allowance lines) — tests and helpers that read boxes one by one (`scripts/conformance/layout-reads-allowlist.txt`).
- [ ] INC-1177 — the harness's hand-written `auth.admin.listUsers` pagers; owner the e2e leftovers turn.
- [ ] INC-1189 (1 allowance line) — the last reader of a refusal's code head outside the one reader (`src/lib/door-error.ts:22`).
- [ ] INC-1234 — a second two-factor prompt moments after the first, waiting for a trace.
- [ ] INC-1239 (108 allowance lines) — rule 10's ban on the double cast; each file leaves the list as its specs are touched.
- [ ] INC-1243 — two forms of a closed primary action, both still open; owner the posting UI workup.
- [ ] INC-1245 (25 allowance lines) — browser tests that read data and drop the read's error; owner the tests and CI turn.
- [ ] INC-1266 (2 allowance lines) — a typed failure's chunk would join two pages' first download; owner the performance turn.
- [ ] INC-1269 — AU-3 is intermittent, instrumented, waiting for its next red.
- [x] INC-1270 — a provider's safety block is read as an outage; owner the first Stage 2 Cursor bundle. — DONE: INC-1270 is FIXED (its later word, records turn R21: by Cursor's Stage 2 pull request A, #168, merge `38b13fada`; its Records name it)
- [ ] INC-1123 (23 allowance lines) — spec files that branch on the Playwright project's name.
- [ ] INC-877, INC-932, INC-959, INC-858 and INC-934 — OPEN by their later words (records turn R20): the allowance lines that wait on them, in `scripts/conformance/vendor-seams-allowlist.txt`, `non-null-allowlist.txt`, `browser-client-allowlist.txt`, `kit-adoption-allowlist.txt` and `route-guard-allowlist.txt`; INC-977 — its entry carries no status word; not judged in records turn R20.
- [ ] INC-1186 and INC-1168 (c) — security-class, by number alone (G51).

### Status notes on older lines (read at `b442922d3`; the lines themselves are left as they stand)

- `docs/governance/launch-gate.md:73` and `:111` (the has_permission check): built — since turn F1-1, `has_permission_core` answers false when an authenticated caller who is not a super admin asks about another account (`supabase/migrations/20261125151400_ecbd4912-36c3-445a-8e87-fdd9be29801a.sql:57-58`); the grant to `authenticated` stays because the row policies call it.
- `:79` (the legal pages and the acceptance at sign-in): built — `src/routes/terms.tsx`, `src/routes/privacy.tsx`, `src/routes/legal.accept.tsx:12`, `src/features/legal/agree-to-document.tsx:24`; the tick's words at `src/i18n/locales/en-base.ts:760`.
- `:85` (the Report button on every ad): built — the ad page draws it (`src/routes/l.$slug.tsx:337`); its reasons at `src/i18n/locales/en-base.ts:233-247`, "appears to be under 18" at line 241 and copyright at line 242.
- `:86` (the "Your data" page): still open — no route for it under `src/routes/`.
- `:87` (the buyer safety line): still open — no such words in `src/i18n/locales/`.
- `:98` (the repository goes private): the supervisor's read of the repository is tested (DEC-389, `docs/spec/spec-ledger.md:5343`); the switch and the CI-minutes plan remain.
- `:102` (the installable PWA): built by Lovable L7 (#148) — `public/manifest.webmanifest`, `public/sw.js:2`, `src/lib/install-offer.ts:4-9` (Install, the in-app browsers' "open in Chrome", the iPhone hint).
- `:105` (Supabase): the E2E account pool is adopted (`e2e/helpers/users.ts:136`); the line's other items were not read in this turn.
- `:50` and `:114` (a Lighthouse budget): still open — no budget job; `scripts/perf/lab.ts:4` measures under Lighthouse's mobile throttling, and no package script or workflow runs it.
- `:143` (the footer pages): still open — `src/components/shell/app-footer.tsx:20` ("About, Contact and Safety have no routes yet").
- `:144` (everything user-facing is tested, DEC-459): PART — INC-1278's 92 allowance lines remain (above).
- `:145` (the plan-gap list): the pause switches are built (Cursor C2a, #134: `supabase/migrations/20261129081200_6eec6ddd-7a1c-4e0b-8b6e-2f3b9c1d0a52.sql:53`), and so is an index for every foreign key with one read policy per role (Cursor C2b, #137: `scripts/conformance/fk-index.ts:11`); the two findings it names have later words of FIXED (records turn R19); the rest stands.

## Added 2026-12-03 (records turn R20)

One checked list of what is open (DEC-542). Records turn R20 read the unticked lines of this file and of `roadmap.md` that name findings against each finding's later word in docs/tracking/incidental-findings.md, and the older lines the review of 2026-12-02 named against the code at dev `45c9eec96`: the finished ones are ticked, each with what finished it, and a line that still holds work says what remains after "remaining:". From this turn the census `scripts/conformance/open-items.test.ts` holds both files to the later words: it fails when an unticked line names only findings whose later word is FIXED, CLOSED, WITHDRAWN or NOT DEFINED and does not say what remains, when a finding whose later word is OPEN or PART is named on no unticked line, when a finding from INC-1304 on has no later word that opens with its status, or when the number of older findings without one grows. The twelve older findings read in this turn have their later words (INC-409, INC-444, INC-850, INC-875 and INC-951 FIXED; INC-858, INC-877, INC-932, INC-934, INC-946, INC-959 and INC-1123 OPEN); the older findings whose status stands only in free text are counted by the census, not judged by it. Cursor C12 (#163) merged on 2026-12-03: every page the crawl opens is audited by the one audit (`e2e/helpers/a11y.ts`).

- [x] INC-1462: what C12's audit found on five pages — colour contrast on `/admin/categories`, `/admin/attributes` and `/dev/primitives`, a drawn picture with no text on `/admin/audit`, list markup on `/c/$slug`, a definition list on `/dev/primitives` — fixed at the shared piece each belongs to, and the seven `a11y` lines of `scripts/conformance/failure-crawl-allowlist.txt` removed before they end on 2026-12-31 (Lovable lane L12). — DONE: INC-1462 is FIXED (its later word, records turn R21: by Lovable L11b, #169, merge `ed3b2c110` and Lovable LS1, #171, merge `4a8b0f1ff`; read on dev `f3f134e43`)
- [x] INC-1463: `e2e/house-style.spec.ts` moves its private copy of the audit onto `auditPage`, with a census that refuses the audit's builder anywhere else (a Cursor lane). — DONE: INC-1463 is FIXED (its later word, records turn R21: by Lovable's Stage 2 screens C, #181, merge `a3510dc29`; read on dev `f3f134e43`)
- [x] INC-1464: the failure reporter's Accessibility section counts allowed and gating violations apart, one line per page (`scripts/e2e-failure-report.ts`; a Cursor lane). — DONE: INC-1464 is FIXED (its later word, records turn R21: by Cursor's Stage 2 B part 1 (b1), #176, merge `538feac99`; its Records name it)

## Added 2026-12-11 (records turn R21)

The open findings of block S96 that no Stage 2 task owns, each on its own line, held to its later word by `scripts/conformance/open-items.test.ts`. The findings a Stage 2 task owns stand on that task's line in roadmap.md. Each line is the supervisor's summary; the finding's own text is its entry in docs/tracking/incidental-findings.md.

- [ ] INC-1487: the Emergency stop page offers "Turn on" to every holder of `screening:switch`, though only the super admin can use it: the client's permission read does not say who the super admin is (the permissions mechanism, a Cursor lane).
- [ ] INC-1491: a catalogue undo that re-creates a row an import deleted writes it without `ai_approved_value`, so a name the checks approved reads "approved by a person" after that undo (the lane that next redeclares the catalogue imports).
- [ ] INC-1508: every browser role reads every column of `languages` through a table-wide grant, so a new column is public by default (a Cursor database lane).
- [ ] INC-1514: nine call sites cast a value at a database function's argument (`as string`, `as number`), which hides a wrong value as well as a null; one helper under `src/lib` for a null argument, every call site moved onto it (a Lovable lane and a Cursor lane).
- [ ] INC-1516: a translation stays approved and shown after its English text changes: the sync re-stamps the other languages' rows (the translation follow-ups' lane).
- [ ] INC-1544: a finding of the security review of 2026-12-08, by number alone until its fix is live (G51); its fix is built with the Your data page (this file's account deletion line).
- [ ] INC-1563: the guided add-a-language picker never offers a language that has only a three-letter code.
- [ ] INC-1568: the door census reads any name before a bracket as a function's call, so a table named in an INSERT reads as a call of the function that shares its name (the lane that owns the door census).
- [ ] INC-1569: the strings import's result shows counts of skipped and flagged rows only, never the refused rows and their reasons (a Cursor route and a Lovable bar).
- [ ] INC-1571: CF-SCW-1 reads `Uint8Array.from(` in the screening worker's folder as a table read (INC-1568's class; fixed with it).
- [ ] INC-1546: a finding of the security review of 2026-12-08, by number alone until its fix is live (G51); it is closed before any market's switch is turned on (Stage 2's gate, roadmap.md).

## Added 2026-12-13 (records turn R22)

The open findings of block S97, and of block S96's that moved here, that no Stage 2 task owns, each on its own line, held to its later word by `scripts/conformance/open-items.test.ts`. The findings of the section of 2026-12-11 still open stand on their own lines there. Each line is the supervisor's summary; the finding's own text is its entry in docs/tracking/incidental-findings.md.

- [ ] INC-1489: `dialCount` stands in one spec file instead of `e2e/helpers/` (the before-launch tests lane).
- [ ] INC-1555: the picker's names line: the allowance it stands on names a reason no lane has re-read (the before-launch list).
- [ ] INC-1585: the platform's generated client types and the repository's form differ for an argument-less function, so SBD-21 fails between the platform's commit and the write-back (`DoorArgs`, a Lovable or Cursor lane by the branch check).
- [ ] INC-1600: a browser test failed once on #211's run, first seen, not seen since (watched; the before-launch tests lane).
- [ ] INC-1601: OFF-1 has four lines in the flake ledger in seven days (the before-launch tests lane; cause read from a trace first).
- [ ] INC-1602: `feed_reindex_sweep` locks queue rows before the ad, the reverse of LOCK_ORDER (a Cursor database lane).
- [x] INC-1608: TR-30 read the zxa publish switch once and clicked a switch that turned disabled (the before-launch tests lane; cause read from a trace first). — every finding it names is finished by its later word; ticked in records turn R23

## Added 1 January 2027 (records turn R23)

The open findings of block S98, and the older ones its turn closed are ticked where they stood. Each line is the supervisor's later word, held by `scripts/conformance/open-items.test.ts`; a finding of a security review stands by number alone (G51).

- [ ] INC-1611: a browser test that branches on a one-shot visibility sample, or turns a failed read into "not enabled" (Cursor's next tests turn, the before-launch list).
- [ ] INC-1613: an executor rule that disagrees with a task or with its own hook (lane CRULES2).
- [ ] INC-1614: the repeat lane leaves out a directly changed spec under its budget, so a flake fix is not repeated (Cursor's next tests turn, the before-launch list).
- [ ] INC-1617: masking for the judges hides a contact detail that no earlier check refused (the before-launch list).
- [ ] INC-1626: by number alone until its fix is live (G51) (the next screening task, before any market's switch is turned on).
- [ ] INC-1654: three server-error messages of the screening's start are off the census's allowlist (the before-launch list).
- [ ] INC-1655: the admin side panel joins a mark's reason into the row's label (the before-launch list).
- [ ] INC-1663: the mail provider's reports of a mail that failed or was suppressed are not recorded (lane CSET4).
- [ ] INC-1687: every task rewrites roadmap line 3, so two lanes open at once conflict there (Cursor's next tests and tooling turn, lane CT2).
- [ ] INC-1696: two reads go round the door client (account-overview's profiles read; posting-service's my_seller_line call) and the ad page drops a failed seller-review read into the console (a Lovable lane after LX1, on the before-launch list by A6).
- [ ] INC-1708: a person who reported a message for another reason and then reports the same message as under-18 is answered nothingChanged, so no staff case opens for the under-18 concern (lane CSET4).
- [ ] INC-1709: a scheduled job that gives no verdict (the next tests and CI turn, S645's rule).
- [ ] INC-1716: one new message counts twice, as an unread message and as an unseen notice, and reading the message leaves the notice unseen, so the panel's mark stays after the conversation is read (lane CSET4).
- [ ] INC-1725: the privacy text names automated screening of ads and a freeze after a severe breach; it does not name an AI pause for a stated age under 18, the AI's reading of the appeal or the person's review that follows (the legal texts' version 1, before launch).
- [ ] INC-1726: the help AI's languages are named in code (the before-launch list, the item for more languages).
- [ ] INC-1727: a browser test's random text can meet a content rule of the code it calls (Cursor, the next tests and CI turn).
- [ ] INC-1760: a nightly job over many rows that one bad row stops, every night (the next Cursor tests and CI lane).
- [ ] INC-1761: the link rule refuses a sentence with no space after its full stop when the next word is also a country's ending (before launch).
- [ ] INC-1764: the older public reader of Help's answers outlives its rule and no screen calls it (lane CSET4).
- [ ] INC-1765: every lane that grows a page must change one shared line for each page's limit (Cursor's next tests and tools lane).
- [ ] INC-1785: the check of a drafted answer is stricter than its purpose: drafts are unusable because the writer names a Guide text and leaves its answer empty (the next Cursor lane on the help desk, after the bar is met).
- [ ] INC-1786: one rule read in two places, the page's and the record's (lane CSET4).
- [ ] INC-1789: by number alone until its fix is live (G51) (the before-launch list).
- [ ] INC-1792: a gate that counts red runs cannot tell a red the branch caused from a red the base's own state causes (lane CRULES2 or the tests and CI lane, with scripts/ci/check-red-law).
- [ ] INC-1796: the waiting list evaluates the one rule for every message and question that ever had a failed job, a hold verdict or an open severe strike, so its cost grows with the site's history (Cursor's review, MINOR 1) (lane CRULES2 or the tests and CI lane, a volume bench).
- [ ] INC-1797: a refusal of a person's words with no road to a person (the before-launch list, a product decision at the completion report of this fix list).
- [ ] INC-1801: the door answers one code for an ad already decided and one that waits for a person (the before-launch list).
- [ ] INC-1806: a second report of an ad, that it shows someone under 18, is refused while the first is open (lane CSET4).
- [ ] INC-1807: a test's title says more than it asserts (lane "tests and CI").
- [ ] INC-1901: the scheduled security scan is aimed at an older separate app, not at the published site (the before-launch list).
- [ ] INC-1902: a role granted twice for the whole site writes two rows, because the key counts two empty scopes as different (the before-launch list).
- [ ] INC-1905: the door guard's live half runs in CI alone, not in the executor's own proof (the before-launch list).
- [ ] INC-1906: by number alone until its fix is live (G51) (the before-launch list).
- [ ] INC-1922: the find routes keep their query shapes in the route file, not strict, and cast their arguments (the before-launch list).
- [ ] INC-1929: widths that only a browser measures: the Amharic approximate line, long dates in dense tables, a wrapped filter name (the before-launch list).
- [ ] INC-1931: a browser test, CT-8, passes only on a retry (the before-launch list).
- [ ] INC-1934: the failure crawl does not record a read answered by the page's own preload, so it never forces it to fail (the before-launch list).
- [ ] INC-1943: the Amharic name of Jewelry and Watches names accessories alone (the before-launch list).
- [ ] INC-1960: a check that serves one script (lane LRT, before Afaan Oromoo is translated again).
- [ ] INC-1961: a mark that says a person approved a text nobody read (lane LRT item 2, the press that translates a language again).
- [ ] INC-2003: leftover rows in `age_word_queue` on ethio-staging (the before-launch list).
- [ ] INC-2032: doors built with no screen or caller, each a line of the uncalled-writers allowlist (the before-launch list).
- [ ] INC-2046: a limit that cuts in silence (the before-launch list).
- [ ] INC-2047: a thing handed out that not every borrower gives back (the before-launch list).
- [ ] INC-2049: a personal datum kept as it came where its hash serves (lane R5T).
