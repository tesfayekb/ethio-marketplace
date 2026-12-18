STOP — cursor-stage3-a2 parts C and D: the delivery route needs a raw-body part in `defineRoute` and the off-link route needs a dial line; both files lie outside SCOPE

DONE: STEP 4 (the types patch, its own commit); STEP 5 for the server modules of contracts 8, 9, 10, 11 (the check only), 12 (the token only), the job and its two list entries, and the guard CF-NSEND-1 to CF-NSEND-4 with its planted bypasses, wired; the unit tests MSD-1, 2, 3, 4, 5, 8 and 9 (the ids of what is built, below)
LEFT: STEP 5's two route files `src/routes/api/public/mail-events.ts` and `src/routes/api/public/unsubscribe.ts` (with the mechanical lists they join: the route tree, the door-permissions lists, the screening-hooks lines, the e2e selection); STEP 6's MSD-6 and MSD-7; STEP 7 (the browser spec MSD-10 to MSD-14, joined in `scripts/e2e-select.ts`, and the owed whole runs of `e2e/notifications-core.spec.ts` and a1's spec); STEP 8 (`bun run checks`, the first-download comparison, check-go, the self-review, `docs/features/notifications-core.md` with "What the operator sets", `gh pr ready`, one push, the report with its section 14 Records)
CI: lane `cursor/stage3-a2`: Commit `8f5c94bf442d44bb3cd731e96bd3724fd131d4af` · Conclusion FAILURE · Completed 2026-12-17T14:53:11Z · Run https://github.com/tesfayekb/ethio-marketplace/actions/runs/50078135070 · Lanes: skipped: draft pull request · the one red is the preflight's "STAGING BEHIND" for the five migration files, which the ruling reports applied (marks 20261217160000 to 20261217160400) and read back; that run is the stop-1 commit's, so it is STALE for every commit below (nothing of this stop is pushed before this report). Dev: Commit `014db15a2dceb85b5ca2882b58cd251aa8ef95fc` · SUCCESS · Completed 2026-12-17T09:52:25Z · Run https://github.com/tesfayekb/ethio-marketplace/actions/runs/50022902609 (`origin/dev` is still 014db15a2).
FILES: `git diff --name-only 014db15a2` on the commit of this report (this file included):
docs/governance/briefs/cursor-stage3-a2-ruling-1.md
docs/governance/briefs/cursor-stage3-a2.md
docs/governance/reports/cursor-stage3-a2.stop-1.md
docs/governance/reports/cursor-stage3-a2.stop-2.md
roadmap.md
scripts/acceptance-doors-allowlist.txt
scripts/conformance/mail-sender.test.ts
scripts/conformance/mail-sender.ts
scripts/conformance/scheduled-jobs.test.ts
scripts/conformance/wired.test.ts
scripts/doors/check-doors-allowlist.txt
scripts/doors/manifest.txt
scripts/doors/permission-register.txt
scripts/public-surface-allowlist.txt
src/features/permissions/door-permissions.generated.ts
src/integrations/supabase/types.ts
src/lib/door-codes.generated.ts
src/lib/schemas/jobs.ts
src/server/jobs/notice-send.test.ts
src/server/jobs/notice-send.ts
src/server/jobs/route.ts
src/server/mail/link-token.test.ts
src/server/mail/link-token.ts
src/server/mail/mail-words.test.ts
src/server/mail/mail-words.ts
src/server/mail/open-link.test.ts
src/server/mail/open-link.ts
src/server/mail/render.test.ts
src/server/mail/render.ts
src/server/mail/resend.test.ts
src/server/mail/resend.ts
src/server/mail/stand-in.ts
src/server/mail/svix.test.ts
src/server/mail/svix.ts
supabase/migrations/20261217135245_dd522916-0895-4f78-8c56-18285cc9fc5d.sql
supabase/migrations/20261217135246_5268c028-b428-49ca-ab3a-6e0df3f03c96.sql
supabase/migrations/20261217135247_b9637458-32ed-4182-80db-d9700ad781a8.sql
supabase/migrations/20261217135248_31ae1882-4e59-4c37-b7ff-447810b5f6c1.sql
supabase/migrations/20261217135249_343e5bfd-b054-4c0b-bdfc-ccd2a8d720b9.sql

Review: READY · 0 BLOCKER · 0 MAJOR · 2 MINOR · on b4627a7 · tree 6af07967138f3cb602cfba69950bb72c3e8979bc

Base: dev 014db15a2 (nothing moved: `origin/dev` is still 014db15a2). Branch `cursor/stage3-a2`, the draft pull request is https://github.com/tesfayekb/ethio-marketplace/pull/232. The ruling was saved by scripted copy as `docs/governance/briefs/cursor-stage3-a2-ruling-1.md`, its sha256 equals the stated b5f8413b68dca833912ef3c1cac5bee981fbe9f84f46a673adbb56d3edb7432c, and the types patch's sha256 equalled the stated 669fec94df1fa6f7e7bd3c07dcb8cceb910611e3deaa7af91eb7a090cb96188a before it was applied (the patch file is not committed). Nothing is pushed by this stop except this branch's own commits.

## What the branch holds, commit by commit

- `9d8a59878` the ruling saved.
- `69eede135` the types patch: `src/integrations/supabase/types.ts` +111 −1, exactly the ten entries of the ruling; nothing else in the file changed.
- `fb16b9169` the adapter `src/server/mail/resend.ts` (the one file that names the provider's host and `RESEND_API_KEY`), the E2E stand-in's home `src/server/mail/stand-in.ts`, the report check `src/server/mail/svix.ts`, the off-link token `src/server/mail/link-token.ts`; tests MSD-1a to 1g, MSD-2a to 2m, MSD-3a to 3g.
- `2ba5475eb` the renderer `src/server/mail/render.ts`, the words reader `src/server/mail/mail-words.ts` (the one reader of a language's words for a mail: `shippedCatalogues` overlaid with `get_ui_bundle_parts` by `overlayBundle`), the open link `src/server/mail/open-link.ts` (through `noticeLine`, so the link a mail carries and the link the bell carries are one function); tests MSD-4a to 4l, MSD-8a to 8d (every event of `scripts/notices/events.txt`), MSD-9a to 9h.
- `1cf64a030` the job `src/server/jobs/notice-send.ts` on `runLeasedJob`, `JOB_NAMES` and the registry entry (`Core` now takes the origin as its third argument: `new URL(ctx.request.url).origin`, premise 5 of the ruling); tests MSD-5a to 5u.
- `6e99ed329` the guard `scripts/conformance/mail-sender.ts` + `.test.ts`: CF-NSEND-1 (the provider's host and `RESEND_API_KEY` named only in the adapter), CF-NSEND-2 (each of the four doors named only in its one caller file; the platform's generated `types.ts` is the one path set aside, by path, not by an allowance line), CF-NSEND-3 (the renderer's input type, followed through its nested types, has no member named `text`, `body`, `message` or `words_of_person`; the renderer imports nothing relative, nothing under `@/server/` or `@/integrations/`, nothing named supabase, no `node:` module, and reads no `process.env`), CF-NSEND-4 (a call whose callee is a log or console call, or `ok(`, in the job or either route file, with the word `address` in any argument, is refused); each rule is proven on a planted bypass in its own test; no allowance line; the caller is named in `wired.test.ts`. Rules 2 and 4 name the two route files that are not yet written: they judge no caller there until the routes land.

Proofs run on this tree (every number from a command run in this turn): `bun run typecheck` clean; `bunx vitest run scripts --maxWorkers=2` on the guard's tree gave 205 files passed and one failed, CF-PATTERN-4 (my first draft of the guard built a RegExp from a door's name; fixed at its root with `exactWord` from `scripts/lib/pattern.ts`, then `mail-sender.test.ts` and `pattern-sites.test.ts` re-run green: 5 tests); `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-stage3-a2.md --at 014db15a2` answered "no finding". On the final code tree of this stop (commit `6e99ed329`, before this report): `bun run lint` exit 0; `bunx vitest run scripts src/server/mail src/server/jobs src/routes/api/public --maxWorkers=2` gave Test Files 221 passed (221), Tests 1370 passed | 1 skipped (1371). `bun run checks`, the first-download comparison and the browser tests are NOT RUN at this stop (they belong to the gate, STEP 8, on the final tree).

## The self-review (rule 80) of the tree at this stop

Read: `git diff 014db15a2..HEAD` over the sources of this stop (the adapter, the report check, the token, the renderer, the words reader, the open link, the job, the registry entry, the guard) and their tests, heading by heading. It reads the tree AS IT STANDS: the two route files, the guide and the browser spec are LEFT by this stop, not findings of the diff.

1. SCOPE: every file of this stop's code is in SCOPE's areas (`src/server/mail/`, `src/server/jobs/`, the job-names module, `src/integrations/supabase/` by the patch, `scripts/conformance/`). Not changed yet and named by the brief: the two route files, `scripts/e2e-select.ts`, the browser spec, `docs/features/notifications-core.md` (STEP 8).
2. BEHAVIOUR CONTRACT: the one shared file touched is `src/server/jobs/route.ts`: `Core` gains the origin as a third argument, `jobHandler` passes `new URL(ctx.request.url).origin`; the other jobs take fewer parameters, so their calls and answers are unchanged (`src/routes/api/public/jobs.test.ts` and `scripts/conformance/jobs.test.ts` pass).
3. BANNED PATTERNS: grep `\bany\b|!\.|@ts-|as unknown as` over the new sources: none; one `as` cast was found in `link-token.ts` (`value as Record<string, unknown>`) and is replaced in this stop by a strict zod shape (the commit `b4627a752`); tests use `as never` for the fake service client, the form the sibling job tests use (`screening-run.test.ts`, `name-check-catchup.test.ts`). No secret value in any file (the Svix documentation's example secret is split in its test; the E2E constants are test-only words). No stand-in outside `standInMode`.
4. ONE MECHANISM PER CONCERN: the outside call is `upstream()`; the stand-in is `standInMode`; the catalogue reader is `shippedCatalogues` and the merge `overlayBundle` (CF-I18N-OVERLAY passes); the open link is `noticeLine` through `siteHref`; the job is on `runLeasedJob`. Siblings that bypass: none found for these concerns. The new mechanism (the sender) lands with its guard CF-NSEND-1 to 4, proven on planted bypasses and named in `wired.test.ts`.
5. TESTS: every refusal test proves its side effect did not happen (no record, no send, no fetch); keys come in by `vi.stubEnv`; no real row, no `.only`, no `waitForTimeout`; the provider's fixtures are its documented bodies.
6. MIGRATIONS: none in this stop (the five files are stop 1's, applied and read back per the ruling).
7. DOCS AND RECORDS: the guide and §14 Records are STEP 8's; no shared ledger touched.
8. SECURITY: the key and the provider's text reach no log (captured and searched); the report check compares in constant time over the raw text; every refusal of the token is one null; nothing of an unfixed hole is worded in the repository.

The two MINOR that stand: (a) `src/server/jobs/notice-send.test.ts` is 528 lines, over rule 10's split line of about 300; sixteen test files under `src/` are over 500 and I left it whole rather than split a fixture-sharing suite into two files that would copy the harness; (b) finding F7 below: the two other secrets have a single reader but no guard that says so.

Correction to the commit list above: the commit `b4627a752` ("the token's payload read by a strict shape, not a cast") also carries this report's first text, because the report was staged when the token's file was committed; amending the title was refused by the hook, so it stands. The tree the Review line names is unaffected, since reports are excluded from it.

## The stop — what the two routes need, and why it is not mine to take

**1. The delivery route cannot be a `defineRoute` route as the mechanism stands (`src/server/route.ts`, outside SCOPE: "cited only").** Contract 11's law is that the signature is checked over the RAW body bytes before anything is parsed. `defineRoute` reads a body in two forms only: `body` (`application/json`; the bytes are decoded strictly, then `JSON.parse`d, then the shape; `route.ts` :278 and :305 to :323) and `form` (multipart, :325 to :346); neither hands a handler the text it was sent. A handler given the parsed `body` can only re-serialise it, and a re-serialisation is not the signed text (whitespace, escapes and number forms differ), so the check would reject honest reports or have to be loosened. Reading `ctx.request` by hand in the handler is a second bounded reader beside `readBounded` (:122), which is K1's fork and the exact class `routes.test.ts` is written to keep out. Rule 00: "A file you need that your scope does not cover is a STOP naming the file and why."

**2. The off-link route's dial needs `src/lib/dials.ts` (outside SCOPE: "any other file under `src/`").** The dial's DATABASE row `mail_unsubscribe` (30 in 3600) is landed in file 4. A route spends a dial it names through `DIALS` (`src/lib/dials.ts`, the registry; DIAL-1 to DIAL-5 in `scripts/conformance/dials.test.ts` judge it), and the registry holds no line for it. I read the standing allowance ("a mechanical edit a standing conformance guard demands as a consequence of the turn's own change is in scope wherever it falls") as covering this one line, but the guard does not fail today without it (the whole `scripts` run above is green with the migration and no line), so the allowance does not strictly "demand" it; I did not take it.

**3. The off-link POST's two body forms cannot both pass `defineRoute` (route.ts :278).** A route that declares `body` answers 415 to anything but `application/json`, and RFC 8058's one-click POST arrives as `application/x-www-form-urlencoded` (`List-Unsubscribe=One-Click`). The brief names both (the form from a mail client, a JSON `{"t"}` from the confirm screen).

### The ruling I recommend (copy-ready)

1. `src/server/route.ts` and `src/server/route.test.ts` join the SCOPE for ONE addition: a spec part `raw?: { maxBytes: number }` (mutually exclusive with `body` and `form`: a spec naming two throws when the route is defined). Its place in the one order: the ceiling by `Content-Length` alone (413 `tooLarge`, nothing read) → the caller → the `beforeParse` dials → NO content-type check → the bounded read with the same `readBounded` → strict UTF-8 (`invalidEncoding`, 400) → the `afterParse` dials → the handler, which gets `raw: string` (and `null` for every spec that declares no `raw`). `body` and `form` and every existing route are unchanged byte for byte; its tests are new ids in `route.test.ts`. The delivery route declares `raw: { maxBytes: 65536 }` and verifies `verifySvix(secret, request.headers, raw, now)` before it parses `raw` with its strict zod shape.
2. `src/lib/dials.ts` joins the SCOPE for one line: the dial `mail:unsubscribe`, 30 per 3600 seconds, the twin of the database row `mail_unsubscribe`, spent by network address `beforeParse` on the POST.
3. The off-link POST takes its token from the QUERY for both clients (a strict `query` shape `{ t }`), declares no body, and neither reads nor requires the form's `List-Unsubscribe=One-Click` text; Lovable's confirm screen POSTs to the same address with `?t=`. This drops the brief's "or a JSON body `{"t"}`" and is named under Departures; no change to `route.ts` serves this route.
4. A body over the delivery route's ceiling answers `defineRoute`'s own 413 `payloadTooLarge` (it names nothing about the secret and is answered before the body is read), and MSD-6's "the constant refusal" for that case is read as that 413, not the 401. Say so if the 401 is wanted: it needs the ceiling answered inside the handler, which `raw` cannot do.

Option B, if `route.ts` may not move: the route reads the stream itself through a counting reader kept in `src/server/mail/svix.ts`. It works and is smaller, but it is the second bounded reader K1 forbids and the class `routes.test.ts` exists to refuse; I would not take it without a named exception and an `until`.

## Premise 3 of the ruling — the provider's pages, read 17 Dec 2026

- https://resend.com/docs/api-reference/emails/send-email — the body's keys (`from`, `to`, `subject`, `text`, `html`, `headers`, `reply_to`), the `Idempotency-Key` header (at most 256 characters), the 200 answer `{"id": "49a3999c-0ce1-4ea6-ab68-afcd6dc2e794"}`.
- https://resend.com/docs/api-reference/errors — the statuses: 400 validation, 401 missing or invalid key, 403, 404, 409 (`concurrent_idempotent_requests`, `invalid_idempotent_request`), 422, 429 (`rate_limit_exceeded`, `daily_quota_exceeded`, `monthly_quota_exceeded`), 500 `application_error`, 503 `service_unavailable`.
- https://raw.githubusercontent.com/resend/resend-openapi/main/resend.yaml — the field names.
- https://resend.com/docs/webhooks/event-types — the events (`email.bounced`: "permanently rejected"; `email.delivered`; `email.complained`; also `email.failed`, `email.suppressed`, `email.delivery_delayed`, and others).
- https://docs.svix.com/receiving/verifying-payloads/how-manual — the scheme; its published example (secret, message id, timestamp, payload, signature) passes my `verifySvix` (MSD-1a). The example's secret is written in the test as two joined pieces so a secret scanner does not read it as a live one.

Contract 8's mapping holds: no status differs from the pages. The fixtures of `resend.test.ts` are the pages' documented bodies, and the log of every case is captured to show that neither the key nor the provider's text reaches a line. Two things the pages show that the contract does not say (findings F1 and F2 below).

## Decisions inside DECIDE-AND-NAME, named

- The stand-in's home is `src/server/mail/stand-in.ts`: the flag name `E2E_FAKE_MAIL` (the only file that names it), `mailStandIn()` = `standInMode(flag)`, and the E2E build's two test constants. The adapter checks the KEY first (no key → `not_configured`, never a stand-in: K5's "a missing key answers a refusal"), then the stand-in (a recipient with the prefix `retry.` answers retry, `refuse.` answers failed, anything else answers sent with `e2e-<idempotency key>`), then the network. The report check takes the E2E secret only when the real one is missing AND the stand-in is on.
- The token's expiry is 60 days from the NOTICE's `created_at`, not from the moment of the send. Contract 12 says "60 days from the send". A retry of a row must send the same bytes (the provider answers 409 `invalid_idempotent_request` to the same `Idempotency-Key` with a different payload), so the expiry cannot move between tries (MSD-5j proves the same bytes). This is a departure from the contract's words and is named in the report's Departures; say so if the send's moment is wanted and the retry's bytes may then change.
- The words: the base language's words stand under every language's own, key by key (the chain the app's own screens use). Contract 10's "the base language's words when the language has none" is read per key, not per language. A mail may therefore carry one line in the base language where a key of a language is still missing; if a mail must be in one language only, say so and the fallback moves to the whole mail (a small change in `mail-words.ts`).
- The footer is read once a run by a plain service-role SELECT of `legal_settings` (`operator_name`, `operator_address`), as premise 4 rules; an EMPTY operator name makes the row `retry` `noFooter` and nothing is sent. An empty postal address does not stop a send (finding F4).
- The job's log lines use `log.info` and `log.warn` (`src/server/log.ts`): `run.log` is `logRouteError`, which writes the `[ssr-error]` prefix and would tag every ordinary line as an error. A line holds the row's id, the outcome and its word; never an address, a word, a subject or a token (MSD-5o captures every line of a run and searches them).
- `open-link.ts` falls back to `/my-listings/notifications` (a member) and `/admin/safety` (staff) only for an event `noticeLine` has no link for; MSD-8 holds the result equal to the bell's for every event of the events file.

## Findings (K2 and rule 10 §Documentation: reported, not built)

- F1 (adapter, contract 8): a 401 or a 403 from the provider is a CONFIGURATION error (a wrong or revoked key, a domain not verified); contract 8 maps it as any other 4xx, `failed` `refused`, so a wrong key closes up to twenty queued notices a minute, each after one try, and nothing is retried. I recommend a follow-up that ends the run without recording (as `not_configured` does) on 401 and 403, so the rows' leases pass and they return to the queue untouched; it changes contract 8's closed outcome list, so it is the supervisor's.
- F2 (delivery route, contract 11): the provider also sends `email.failed` (sent but then failed: quota, invalid recipient, key) and `email.suppressed` (the provider's own suppression list holds the address). Contract 11 counts any kind it does not name as ignored with a log line by kind; a row for such a report stays `sent`, and an address the provider itself suppresses is not on our list, so each later mail to it is accepted and dropped again. A follow-up kind for `email.suppressed` and `email.failed` in `notice_delivery_record` would close this.
- F3 (daily quota): a 429 for `daily_quota_exceeded` and `monthly_quota_exceeded` maps to `retry` `rateLimited` like a rate limit; three tries later the row is `failed`. The stream's `daily_budget` is the guard the design relies on; the operator sets it under the provider's plan (named in "What the operator sets").
- F4 (the footer): the operator's postal address is read as the legal facts hold it; only an empty NAME stops a send (premise 4). A mail with an empty address in its footer is sent. If the footer's address is a legal requirement of every commercial mail, it needs its own `noFooter` check; the supervisor's.
- F5 (the report's payload): the provider's delivery report carries the recipient's address (`data.to`) and the subject. The route's schema will keep `type`, `created_at`, `data.email_id` and `data.bounce.type` alone and nothing else is read, stored or logged; CF-NSEND-4 names the route file for the log-and-answer rule.
- F6 (a secret scanner): two constants a scanner could flag, both published or test-only and neither live: the Svix documentation's example secret (split in the test) and the E2E build's two test secrets in `src/server/mail/stand-in.ts` (built from plain words, used only under the stand-in). If gitleaks flags either at the gate it is reported with the line, not allow-listed here.
- F7 (the other secrets' single reader): CF-NSEND-1 names `RESEND_API_KEY` as the brief says. `RESEND_WEBHOOK_SECRET` (read only in `svix.ts`) and `MAIL_LINK_SECRET` (read only in `link-token.ts`) are read by one file each today but no guard says so; adding the two names to CF-NSEND-1 is two lines. I did not add them (no unspecified work).
- F8 (the first download): `src/lib/dials.ts` is a shared module; whether a line added there reaches any page's first download is not known until `bun run build && node scripts/check-bundle-size.mjs` runs on the base and on the tree, which is the gate's step (STEP 8): each page's change is then reported and the ceilings the change leaves inside the band are raised. The job's new server imports (`@/i18n/bundle`, `@/i18n/compiled-catalog`) are under `src/server/`; their effect on a page's download is likewise measured, not assumed.

## What follows `continue`

The two route files with their tests (MSD-6, MSD-7); the mechanical lists (`src/routeTree.gen.ts` as the router's plugin writes it, `src/features/permissions/door-permissions.generated.ts` by `bun scripts/doors/door-types.ts`, the route lines of `scripts/conformance/screening-hooks.txt`, `scripts/e2e-select.ts` with its test, `e2e/helpers/pool-reset-map.ts` only if a guard demands it), each named under Departures; the browser spec (MSD-10 to MSD-14) on scratch rows with the owed whole runs; the gate; the guide `docs/features/notifications-core.md` with "What the operator sets" (the three secrets by name: `RESEND_API_KEY`, `RESEND_WEBHOOK_SECRET`, `MAIL_LINK_SECRET`; the stream's sender and daily budget; the provider's webhook address); then `gh pr ready 232`, one push, CI watched, the report. The E2E values are set in this environment (their names only were tested), so the browser tests will run locally by `--grep`.

Limits at this stop: the three provider pages were read through a web fetch, not a provider account; no network call to the provider was made; the code tests run against the documented bodies. The browser tests, `bun run checks` and the first-download numbers have not run.
