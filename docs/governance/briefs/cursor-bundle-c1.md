CURSOR BUNDLE C1 — every response carries the security headers, with a CI check; one server log line with a request id; the last sentence refusals carry codes (INC-1361) and the draft route's residency write has a deadline (INC-965); a staff page opens only for staff who may do what it does (INC-1363); the sitemap's route, with the pages a signed-out read can list (INC-848); three allowlist lines due 31 Dec (DEC-512) and the feed placeholder's census line (INC-945). Base: dev a9ea020c4

Stem: `cursor-bundle-c1` (brief `docs/governance/briefs/cursor-bundle-c1.md` (new); report `docs/governance/reports/cursor-bundle-c1.report.md` (new)). Tier A (response headers on every page, a staff page's gate, the route boundary). FLAGS: no-migration, no-new-string, no-package-change, no-agents-change. NO PLANNING STOP (DEC-492, DEC-515): the census and every design below are the supervisor's, read on the base. STEP 1 confirms them in the report and the build goes on.

**MODEL — Claude Sonnet 5.5, in a NEW Cursor chat.**

THE ORDER (DEC-510, DEC-512, the operator's): this lane is C1, the second pair's Cursor lane, beside Lovable L2. No lane grows while it runs. A finding beyond it goes in §13; it joins the build only if it is a security hole, a data loss or a block on this lane.

TWO LANES OPEN: Lovable L2 is building on `lovable/next` (the button, the loading state, the ad view's census, the panel footers, the gallery's picture sizes). Neither lane edits a file the other edits.
- L2 edits screens and shared pieces under `src/components/` and `src/features/` and the pages `src/routes/auth.tsx`, `src/routes/auth_.callback.tsx`, `src/routes/auth_.reset.tsx` and `src/routes/settings.tsx`. This lane edits none of them: not `src/components/`, not `src/features/` outside `src/features/permissions/`, not those four pages, not `src/components/app-shell.tsx`.
- L2 reads `src/routes/admin.listings_.$listingId_.edit.tsx` and never edits it. In that file this lane changes the route's declaration only (fix C).
- A file this lane would have to edit outside SCOPE is a STOP naming it.

THE SYSTEM (G0) — fix A: every response carries the security headers
CONCERN: every response the server sends carries the same security headers: a content security policy, transport security, a framing rule, a permissions policy, a referrer rule and no content sniffing (OWASP ASVS V14.4).
MECHANISM: NONE YET — built in Part A as `src/server/security-headers.ts` (new), applied at the one place every response passes: the two returns of `fetch` in `src/server.ts` (the framework's answer through `normalizeCatastrophicSsrResponse`, and the error page). To the OWASP Secure Headers Project's recommendations.
CONSUMERS (read on the base): every page and route answer. Today `X-Content-Type-Options` is set only by `src/server/answer.ts` and `src/routes/l.$id.qr[.]svg.ts`; no other security header exists.
- Outside sources a browser reads: the database's origin (the project address, read through the house's env reader, never a literal); map tiles from the three hosts `src/routes/api/map/tiles.ts` names, one of them also in `src/features/posting/map/leaflet.ts` (`OSM_PLAN`).
- Inline scripts a server-drawn page carries: the framework's own (through `<Scripts />` in `src/routes/__root.tsx`) and `RAIL_INIT_SCRIPT` (`src/providers/rail-state.ts`), drawn by `src/components/app-shell.tsx`.
- Server-only hosts (the translation, model, photo and geocoding providers) are not a browser's sources and stay out of the policy.
COVERED HERE, the design, decided:
- One function builds the headers from four facts: whether the answer is HTML, the request's nonce, the database's origin, and whether this is a dev server (`import.meta.env.DEV`). Pure, so its tests need no server.
- On every answer, in every build: `X-Content-Type-Options: nosniff`; `Referrer-Policy: strict-origin-when-cross-origin`; `Strict-Transport-Security: max-age=31536000` (no `includeSubDomains`, no `preload`: both are the operator's word later); `Permissions-Policy: geolocation=(self), camera=(), microphone=(), payment=(), usb=()`; and `X-Request-Id` with Part E's id.
- On a built server only (never a dev server, whose own tooling needs inline scripts and a socket): `X-Frame-Options: DENY`, and `Content-Security-Policy`:
  - for an answer that is not HTML: `default-src 'none'; frame-ancestors 'none'`;
  - for an HTML answer: `default-src 'self'`; `script-src 'self' 'nonce-<the request's nonce>' 'sha256-<the hash of RAIL_INIT_SCRIPT, computed from the constant>'`; `style-src 'self' 'unsafe-inline'`; `img-src 'self' data: blob: <the database's origin> <the three tile hosts>`; `font-src 'self'`; `connect-src 'self' <the database's origin, https and wss>`; `media-src 'self' blob:`; `worker-src 'self' blob:`; `manifest-src 'self'`; `frame-src 'none'`; `object-src 'none'`; `base-uri 'self'`; `form-action 'self'`; `frame-ancestors 'none'`.
- THE NONCE: one random value per request, made in `src/server.ts`, in the header and in the router's option (OPTION: nonce in node_modules/@tanstack/router-core/dist/esm/router.d.ts), set where `src/router.tsx` builds the router. On the server the router reads it from the request (Part E's request scope, or the framework's own request reader); the client build must not carry a server module (the first-download guards judge). How it travels is yours, named in §10.
- THE FALLBACK, decided in advance: if a framework script on a built page cannot carry the nonce (CSP-2 below shows a refused inline script you cannot give one), `script-src` becomes `'self' 'unsafe-inline'` with no nonce and no hash, the reason is named in §10 with the script's text, and the nonce is a finding in §13. Every other directive stays.
- A source the built app loads that the list lacks is added in the module with its reason and named in §10. A source the list names that no page loads is removed and named. Never `*`, never `'unsafe-eval'`.
- The answer is rebuilt with new headers (an answer's own headers can be immutable). An answer with no body (101, 204, 205, 304) stays bodiless; a socket upgrade passes untouched; a streamed body is passed through, never read.
- `src/server/answer.ts` keeps its own `nosniff` lines (the same value).
CONFORMANCE GUARD: `scripts/conformance/security-headers.test.ts` (new) reads `src/server.ts` and fails when a `return` of its `fetch` does not pass through the headers function, proven on the base's `fetch` as a planted text; `e2e/security-headers.spec.ts` (new) reads the built server. Wired in `scripts/conformance/wired.test.ts`. No allowlist.
EXCEPTIONS: none.
FIVE LENSES — security: ASVS V14.4; the policy stops a script that is not ours, a frame around us, a form posting elsewhere · performance: a few hundred bytes per answer; one random value per request · failure modes: a source missing from the policy breaks a real page, so CSP-2 opens each page class and counts refusals, and CI's browser lanes run every flow on the built server under the policy · consistency: one module · future growth: a new outside host is one line there.
FORWARD-SCAN: a later widget (a chat assistant) adds a source in the module. REGISTER: a new row, "security headers" → `src/server/security-headers.ts` → the census and the browser check → exceptions: none.

THE SYSTEM (G0) — fix E: one server log line, with a request id
CONCERN: every line the server logs while it answers a request names that request, in one form, so one request's lines can be read together.
MECHANISM: NONE YET — built in Part E as `src/server/request-scope.ts` (new; the request's id, kept for the length of the request with the runtime's own async store, the one the framework already uses: `node_modules/@tanstack/start-storage-context/dist/esm/async-local-storage.js`) and `src/server/log.ts` (new; the one writer).
CONSUMERS (read on the base): every `console.` call in `src/server/`, `src/routes/api/` and `src/server.ts`, tests aside; `logRouteError` in `src/server/supabase/user-client.ts` and its callers (they do not change: its body does).
- The readers of the tags: `scripts/e2e-failure-report.ts` finds a line by `includes` and reads the message AFTER the tag (`normaliseSsr`), so a prefix BEFORE the tag changes no count.
COVERED HERE, the design, decided:
- `src/server.ts` makes one id per request (`crypto.randomUUID()`; never read from the request) and runs the framework's handler inside the scope.
- Inside a request the writer puts `[req <id>]` before what is written today; every tag (`[ssr-error]`, `[slow-rpc]`, `[client-aborted]`, `[upstream]`, `[error-report]` and the rest) and everything after it stays byte for byte.
- Outside a request (a module's load, a unit test that calls a handler directly) the line is written exactly as today, with no prefix. So no existing test changes, except the two that go through `fetch` (TESTS below).
- Every `console.` call in the three trees moves onto the writer, level for level.
CONFORMANCE GUARD: `scripts/conformance/server-log.test.ts` (new) refuses a `console.` call in the three trees outside the writer `src/server/log.ts` (new), proven on `logRouteError`'s body as it stands at the base. Wired in `scripts/conformance/wired.test.ts`. No allowlist.
EXCEPTIONS: none in the three trees. `src/integrations/supabase/client.server.ts` (the platform's generated file, never edited) keeps its two bare lines; name it in §6.
FIVE LENSES — security: no secret, body or personal datum enters a line (rule 50); the id is random and says nothing · performance: one store read per line · failure modes: a line written while a body streams may find no scope and is written as today, never dropped · consistency: one writer · future growth: a log sink reads one shape.
FORWARD-SCAN: Stage 2's audit rows may carry the id. REGISTER: a new row, "server log line" → `src/server/log.ts` → the census → exceptions: none.

THE SYSTEM (G0) — fix B: a route refusal carries a code (INC-1361), and the residency write has a deadline (INC-965)
CONCERN: a client sees one envelope with a code, never a sentence (INC-447), and every outside call carries a deadline (G54 (a)).
MECHANISM: `clientError` and `refused` in `src/server/answer.ts`; RT-23 in `src/server/route.test.ts`; for a deadline on a database call, the house form in `src/server/error-reports.ts` (`.abortSignal(AbortSignal.timeout(WRITE_DEADLINE_MS))`).
CONSUMERS (read on the base):
- INC-1361: `src/routes/api/admin/categories/generate-image.ts`, `src/routes/api/admin/categories/suggest-icon.ts` and `src/routes/api/translate.ts` each pass a sentence (`word`) that names a switch that is off. RT-23 holds three lines for them in `src/server/route.test.ts` until 2026-12-31. No screen reads the sentence: the category screens read `stage`, the translations screen draws its generic words.
- INC-965: `src/routes/api/listings/draft.ts` writes the residency fact through the service client with no deadline; a failure is logged and the door decides. `residency_country_for` has this one caller.
COVERED HERE, decided:
- INC-1361: a switch that is off or out of budget answers `clientError("featureOff", 409, …)`; a switch that could not be read answers `refused("providerUnavailable", 503, …)`. Both codes exist (`src/routes/api/listings/assist.ts`). The detail that the sentence carried travels as `why` (`staff`, `budget`, `unavailable`); the two category routes keep `stage: "switched-off"`. RT-23's three lines go.
- INC-965: the residency call carries `RESIDENCY_DEADLINE_MS` (3000, exported by the route file as `translate` is). A call that fails or passes its deadline is logged and the door decides, as today. One case changes: when that call failed AND the door then refuses `residencyUnknown`, the route answers `upstreamUnavailable` (503, which the clients retry): our own failed write is not the door's verdict (INC-574's class).
CONFORMANCE GUARD: RT-23 in `src/server/route.test.ts` (existing), its three lines gone.
EXCEPTIONS: none.
FIVE LENSES — security: no sentence leaves the server · performance: a slow residency write ends at three seconds, not at the browser's thirty · failure modes: stated above · consistency: one envelope, the codes the sibling routes already answer · future growth: a new switch answers the same codes.
FORWARD-SCAN: Stage 2's switches answer the same codes. REGISTER: the routes row, amended.

THE SYSTEM (G0) — fix C: a staff page opens only for staff who may do what it does (INC-1363)
CONCERN: a staff page whose every act the viewer may not perform does not open for that viewer; the server stays the authority (F3).
MECHANISM: the /admin layout's gate in `src/routes/admin.tsx` (it already turns a viewer away from a section whose permission they lack: back to `/admin`, with the notice `admin-access-notice`, `src/routes/admin.index.tsx`), extended by a declaration. `permissionOf` in `src/features/permissions/use-may-call.ts` names a door's permission.
CONSUMERS (read on the base): `src/routes/admin.listings_.$listingId_.edit.tsx` draws the edit wizard for any holder of `listings:view`; every save goes through `admin_edit_listing` (`listings:enforce`), and the screens that link to the page already hide the link without it. AL-35 in `e2e/admin-listings-detail.spec.ts` pins today's behaviour.
COVERED HERE, the design, decided:
- A route may declare its acts: `staticData: { acts: [{ door: "admin_edit_listing" }] }`, typed and read in `src/features/permissions/route-acts.ts` (new; the declaration form of `src/components/shell/strings-layers.ts`, which you read and do not edit).
- The layout reads the declared acts of the page the body shows (as it reads its section, INC-581) and treats a page none of whose acts the viewer may call exactly as a section they may not see: no flash of the page, back to `/admin`, the same notice. A failed permission read stays the failure notice (INC-1345), never "no access".
- The editor route gains the declaration and nothing else: no other line of that file changes.
- LEFT: `src/routes/admin.legal_.edit.tsx` — its page has two acts by two permissions (`admin_save_legal_draft`, `admin_publish_legal_version`); which of them opens it is a product decision — INC-1370, the before-launch list.
CONFORMANCE GUARD: `scripts/conformance/route-acts.test.ts` (new) reads every `/admin` route file whose name ends in `.edit.tsx` and fails when one declares no acts, proven on the editor route's text at the base; allowlist `scripts/conformance/route-acts-allowlist.txt` (new), one line: `src/routes/admin.legal_.edit.tsx | two acts by two permissions (save a draft, publish); which opens the page is a product decision (INC-1370) | INC-1370`. Wired in `scripts/conformance/wired.test.ts`.
EXCEPTIONS: that one line.
FIVE LENSES — security: nothing changes on the server; the page stops inviting edits its viewer cannot save · performance: the permission read is already made by the layout · failure modes: stated above · consistency: the page gates as a section does, with the same words · future growth: a new single-act page is one declaration.
FORWARD-SCAN: none. REGISTER: the permission readers' row, amended.

THE SYSTEM (G0) — fix F: the sitemap (INC-848)
CONCERN: search engines find every public page from one sitemap that `public/robots.txt` names (the ledger's search-engine rule R6).
MECHANISM: NONE YET — built in Part F as two server routes on `defineRoute` with `auth: "anon"`: `/sitemap.xml`, a sitemap index, and `/sitemaps/pages.xml`, a sitemap file. The form to copy is `src/routes/api/categories.tree.ts`: the anonymous client, `readAllPages`, `versionCache` on `get_category_tree_version`, the conditional answer.
CONSUMERS (read on the base and on ethio-prod): the pages a search engine may index are `/`, `/terms`, `/privacy`, `/c/<slug>`, an active ad's page and a seller's page. A signed-out read can list the first four today. It cannot list ads (a signed-out visitor may not read `public_id`, which the ad's address needs) nor sellers (no signed-out list of names exists).
COVERED HERE, decided:
- `/sitemap.xml` names `/sitemaps/pages.xml`. That file lists `/`, `/terms`, `/privacy` and `/c/<slug>` for every category the anonymous client reads as active. Each address is absolute, on the request's own origin (as the pages' preferred addresses are, `src/routes/__root.tsx`), XML-escaped.
- A failed read answers the boundary's error, never an empty file.
- `public/robots.txt` gains, after a blank line at its end: `Sitemap: https://ethio.com/sitemap.xml`.
- The answers go through `src/server/answer.ts`; if no answer there carries `application/xml`, it gains the one that does.
- LEFT: the ads' and the sellers' files need a database read that does not exist (a migration); INC-848 stays open for them, in the lane the operator names.
CONFORMANCE GUARD: the routes census `scripts/conformance/routes.test.ts` (existing) judges both routes; their own tests are below.
EXCEPTIONS: none.
FIVE LENSES — security: only rows a signed-out read returns · performance: held by the category tree's version, never read per request · failure modes: stated above · consistency: an index from the start, so the ads' file is a row later, not a change of address · future growth: a new file is one row of the index.
FORWARD-SCAN: the ads' and sellers' files; the market registry (Cursor C2). REGISTER: a new row, "sitemap".

THE SYSTEM (G0) — fix G: three allowlist lines due 31 Dec (DEC-512), and fix H: the feed's placeholder is a reserver (INC-945's census, DEC-513)
CONCERN: an allowance whose reason is a standing law is keyed to its decision, one whose reason is a debt is paid; a part fetched after the first paint holds its box, and the census names every component that does.
MECHANISM: `scripts/conformance/kit.ts` (`readAllowlist`); `scripts/conformance/holds-its-box.test.ts` (`RESERVERS`).
CONSUMERS (read on the base): `src/lib/error-page.ts`'s line in `scripts/conformance/error-text-allowlist.txt` and in `scripts/conformance/fonts-allowlist.txt`; `src/server/ai/gateway.census.test.ts`'s line in `scripts/conformance/allowlist-keys-allowlist.txt`; the two feed lines of `scripts/conformance/holds-its-box-allowlist.txt`.
COVERED HERE: the supervisor's patch `cursor-bundle-c1-census.patch`, in the folder beside this brief, applied by `git apply` and proven by sha256 (STEP 2). It keys the error page's two lines to DEC-517; names the gateway census's findings `found`, so its line goes; and gives each reserver its module, adds `FeedFallback`, and removes the two feed lines.
CONFORMANCE GUARD: `src/lib/error-text.test.ts`, `scripts/conformance/fonts.test.ts`, `scripts/conformance/kit.test.ts`, `scripts/conformance/holds-its-box.test.ts` (existing).
EXCEPTIONS: none new.
FIVE LENSES — security, performance: none · failure modes: none on 1 Jan · consistency: one rule for dated lines · future growth: the next reserver is one row.
FORWARD-SCAN: L2's loading state may add a reserver. REGISTER: register row 60, amended.

SCOPE, by area (each source file's own tests included):
- Fix A: `src/server.ts` with `src/server.test.ts`; the headers module with its test; `src/router.tsx` with `src/router.test.ts` (the nonce option only); the new census; the new browser spec; `scripts/conformance/wired.test.ts`.
- Fix E: the two new modules with their tests; every file under `src/server/` and `src/routes/api/` that holds a `console.` call, for that call only; the new census.
- Fix B: the three routes and their tests named under TESTS; `src/routes/api/listings/draft.ts` with `src/routes/api/listings/draft.test.ts`; `src/server/route.test.ts`.
- Fix C: the module it builds, with its test; `src/routes/admin.tsx` with `src/routes/admin.test.tsx`; the editor route's declaration; its census and allowlist.
- Fix C's browser test: `e2e/admin-listings-detail.spec.ts`, its AL-35 only.
- Fix F: the two new routes with their tests; `public/robots.txt`; `src/server/answer.ts` with `src/server/answer.test.ts`; the generated route tree as the build writes it.
- Fix G and H: the six files of the patch.
- The lists a name added here must join: `scripts/ci/lane-weights.json`, and `scripts/e2e-select.ts` with `scripts/e2e-select.test.ts`, for the browser spec this lane adds; the routes census's lists for the two routes. `scripts/route-budgets.mjs` with `scripts/route-budgets.test.ts`, only with the supervisor's text. `docs/features/`; the records files.
- Never: L2's files (TWO LANES OPEN); `supabase/`, `.github/`, `AGENTS.md`, package files, `src/integrations/supabase/`; the locale files; the failure reporter under `scripts/` (G22).

TESTS (ids checked free on the base; each beside its file):
- Fix A: SHD-1 to SHD-6, new, in the module's test: the header set for an HTML answer and for another; a dev server sends no policy and no framing rule; the nonce and the hash stand in `script-src`; the database's origin comes from the env reader; no `*` and no `'unsafe-eval'`; a bodiless answer stays bodiless. In `src/server.test.ts`, SHD-7 and SHD-8, new: both returns of `fetch` carry the headers and `X-Request-Id`. In `src/router.test.ts`, SHD-9, new: on the server the router's option holds the request's nonce. CF-SHD-1 and CF-SHD-2, new, the census and its planted proof. In the new spec, CSP-1 to CSP-3, new: every header on a page and on a route answer; no policy refusal (a `securitypolicyviolation` listener) on the home page, a category page, an ad's page, the sign-in page, the post wizard's map step and one staff page; and the listener proven on a planted inline script that the policy refuses.
- Fix E: RQS-1 to RQS-4, new: inside a scope the prefix, outside none; two requests at once keep their own ids; `logRouteError` through the writer. CF-LOG-1 and CF-LOG-2, new.
- Fix E, existing tests: in `src/server.test.ts`, ABT-1 and ABT-2 read each log call's tag one place later, after the request prefix (matched by its shape); no other assertion of that file changes.
- Fix B: TRR-3, CIR-3 and AIM-5 change their expected bodies to the codes above (TRR-3: `{ error: "featureOff", why }` at 409 and `{ error: "providerUnavailable", why: "unavailable" }` at 503; CIR-3 and AIM-5 the same with `stage: "switched-off"`); nothing else in them changes. DRT-7 and DRT-8, new: the residency call is given the deadline; a call past it is logged and the draft still reaches its door; with the door then refusing `residencyUnknown` the answer is 503. The admin client's mock in `src/routes/api/listings/draft.test.ts` changes shape (its `rpc` answers a builder that takes `abortSignal`); DRT-4 and DRT-6 keep their assertions byte for byte.
- Fix C: ADG-5 to ADG-7, new, in `src/routes/admin.test.tsx`: a page whose declared act the viewer may not call leaves for `/admin` with the notice and never draws; one they may call draws; a failed read stays the failure notice. RAC-1 and RAC-2, new, in the module's test. CF-RAC-1 and CF-RAC-2, new.
- Fix C's browser test, AL-35, is rewritten: the same viewer and listing; the address ends at `/admin`; `admin-access-notice` reads `en["admin.accessDenied"]`; `post-edit-reason-box` is absent; the listing's status and title and its revisions are as before (the two reads it already makes). Its title becomes "AL-35 the edit page opened directly by a staff member who may view but not enforce does not open: the staff home says so and nothing is written (INC-1363) uf:A7.6".
- Fix F: SMP-1 to SMP-5, new: the index names the pages file; the pages file lists the three fixed pages and one address per active category, absolute and escaped; a held body is reused while the version stands; a failed read is the boundary's error; the content type.

THE TURN, IN THIS ORDER
STEP 0 — on the lane:
- Fetch, then `git switch -c cursor/bundle-c1 origin/dev` with origin/dev at the Base line's commit. If dev has moved, say so in the report and build on the new dev, unless the move touches a file in SCOPE: that is a STOP.
- `git status --short` must be empty.
- Save this brief byte for byte as `docs/governance/briefs/cursor-bundle-c1.md` (new; scripted copy, saved bare; sha256 equal to the carrier's). Write roadmap line 3 as rule 00 writes it.
- Remove from `scripts/conformance/briefs-allowlist.txt` (read by `scripts/conformance/briefs.test.ts`) every line keyed to a brief other than this one.
- Run `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-bundle-c1.md --root .` and paste its output into the report.
- Commit `cursor-bundle-c1: task saved`; it is not pushed alone.
STEP 1 — THE CENSUS, with no stop. The supervisor's reading is in THE SYSTEM blocks; confirm each item on your tree, write the result in §2, and go on. A premise you find wrong is a STOP only if it changes a design above; otherwise the cause you find decides, named in §10.
- consumers: as each THE SYSTEM block lists them; confirm by `rg` and paste the commands.
- definition: fix A by every `return` of `fetch` in `src/server.ts`; fix E by every `console.` call in the three trees; fix B by RT-23's name reading; fix C by every `/admin` route file named `.edit.tsx`; fix F by every page a signed-out visitor may open that carries no `noindex`.
- tests: under TESTS.
- lists: `scripts/conformance/wired.test.ts`; `scripts/ci/lane-weights.json` and `scripts/e2e-select.ts` (the new spec); the routes census's lists and the generated route tree (the new routes); `docs/features/ci-guards.md`.
- CENSUS-ITEM old-file-readers: not applicable — no file moves and none is deleted.
- second-readers: the readers of the log tags (`rg -n "ssr-error|slow-rpc|client-aborted" scripts e2e`), and every `vi.mock` of `@/server/supabase/user-client` that replaces `logRouteError` (they keep working: the callers do not change).
- chunk-graph: the client build must not carry any of the three server modules this lane builds (the request scope, the log writer, the headers); `src/router.tsx` and the layout's chunk are the two client modules this lane changes. Name each chunk that changes.
- environments: the unit tests; the built server on CI's temporary backend (the policy is judged there); a dev server (no policy, by design).
- mechanisms: named in each THE SYSTEM block.
- first-download: a page's first download grows only by a named cause the report lists chunk by chunk; an unexplained growth is a STOP; no bare number.
- premises:
  - INC-1361 — SOURCE: `src/server/route.test.ts`, RT-23's three lines. RED-FIRST: RT-23 with the three lines removed fails on the base.
  - INC-965 — SOURCE: `src/routes/api/listings/draft.ts`, the residency call. RED-FIRST: DRT-7 fails on the base (no deadline is passed).
  - INC-1363 — SOURCE: `src/routes/admin.listings_.$listingId_.edit.tsx`; AL-35 as it stands. RED-FIRST: the rewritten AL-35 and ADG-5 fail on the base.
  - INC-848 — SOURCE: `public/robots.txt` (no Sitemap line); no sitemap route under `src/routes/`. RED-FIRST: SMP-1 fails on the base (no route).
  - INC-945 — SOURCE: `scripts/conformance/holds-its-box.test.ts` (`RESERVERS`). CONTROL: with the two feed lines removed and the base census, HB-1 fails on both routes; with the patch it passes.
  - Fix A — OPEN: whether every inline script of a built page can carry the nonce; CSP-2 answers it, and THE FALLBACK decides.
  - Fix E — SOURCE: `scripts/e2e-failure-report.ts` (`normaliseSsr` reads after the tag). CONTROL: its own tests pass unchanged.
- CENSUS-ITEM callee-codes: not applicable — no door changes; the three routes' new codes are named above and no screen reads the old sentences.
- whole-app-calls: every answer changes its headers. The whole-app tests that read answers (the failure crawl, the accessibility roster, the house-style spec) run under the policy in CI; a refusal there that names the policy is this lane's.
- findings: §13, with file and line. A security hole is a STOP at once, described in the chat only.
- gate-reach: fix C adds a gate. Name every spec and helper that signs a staff account in and opens `/admin/listings/<id>/edit` (`rg -n "listings/.*edit" e2e`), with the permissions each identity holds; one that lacks `listings:enforce` and expects the wizard is a STOP naming the test.
- user-cases:
  - A staff member with `listings:view` and not `listings:enforce` who opens a listing's edit address lands on the staff home with the notice. SOURCE: `src/routes/admin.tsx` (the section gate). Test: AL-35, ADG-5.
  - A staff member who may enforce opens the editor as today. SOURCE: `src/features/permissions/door-permissions.generated.ts` (`admin_edit_listing`). Test: ADG-6 and the editor's own specs.
  - A staff member whose permission read failed sees the failure notice with Retry. SOURCE: `src/routes/admin.tsx` (INC-1345). Test: ADG-7.
- queued: `rg -n "INC-1361|INC-1363|INC-965|INC-848|INC-945|DEC-512"` across `docs/governance/briefs`, `docs/governance/reports`, `docs/features` and `roadmap.md`. Built here: fixes A, B, C, E, F, G, H. Left: INC-1167 (a removed photo's file: it needs a migration; the operator names its lane); INC-848's ads and sellers; INC-1370.
STEP 2 — PART G and H first (the patch): prove the patch by sha256 against the folder's `expected.txt`; `git apply` it; from the repository's root, `shasum -a 256 -c` the folder's `expected-after-patch.txt` (six files); run the four censuses it touches. Commit `cursor-bundle-c1 part G-H: allowlist lines and the feed reserver`.
STEP 3 — PART E, then PART A (the nonce may ride E's scope). Commit `cursor-bundle-c1 part E: one server log line with a request id` and `cursor-bundle-c1 part A: security headers on every response`.
STEP 4 — PART B. Commit `cursor-bundle-c1 part B: refusal codes and the residency deadline`.
STEP 5 — PART C. Commit `cursor-bundle-c1 part C: a staff page opens by its declared act`.
STEP 6 — PART F. Commit `cursor-bundle-c1 part F: the sitemap index and its pages file`.
STEP 7 — the docs lines (`docs/features/`, one changelog line in §14). Commit.
STEP 8 — the checks:
- `bun run typecheck`; `bun run lint`; `bunx vitest run scripts --maxWorkers=2`; `bun run checks` on the final tree. A commit after it re-runs the steps that read its files.
- Each test file the turn changed, run alone (INC-1306).
- Browser runs (`bun run e2e:local`), both Chromium projects, 0 retries: `e2e/security-headers.spec.ts` (new) whole.
- And the rewritten staff-editor test by `--grep "AL-35"`.
- `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-bundle-c1.md --at <the commit STEP 0 began from>`, its output pasted.
- Then the self-review (rule 80), before the push. List every MINOR and MAJOR it counts in §10, each fixed or with its reason.
STEP 9 — ONE push; `gh pr ready <number>`; `gh pr checks <number> --watch --interval 60`; green on the last code commit → the comment per rule 00.
STEP 10 — the report, written while CI runs: rule 60's fourteen headings, with the census in §2; §3 each fix's answers before and after (every header and its value; the three routes' bodies; the editor's address for each permission); §14 Records word for word. Its push changes records only.

DECIDE-AND-NAME: how the nonce travels; the names inside the new modules; where each new test sits; the exact shape of the route-acts reader; whether the pages file's body is built by a helper under `src/server/`. A mechanical edit a standing guard demands as a consequence of your own change is in scope wherever it falls, byte for byte, named under §10, unless the file is on SCOPE's never-list (then it is a STOP).

RECORDS (§14), word for word:
- "DEC-517 (the supervisor's, G17, overridable; 28 Nov) — the root error page (`src/lib/error-page.ts`) is its own document, dependency-free by law (INC-085c); its two census lines (error text, fonts) are keyed to this decision, not to a date, and last while that law stands."
- "INC-1370 — the legal editor (`src/routes/admin.legal_.edit.tsx`) opens for any holder of `legal:view`; its page has two acts by two permissions (save a draft, publish), so which of them opens it is a product decision. Class: INC-1363's (mechanism: the layout's declared acts). Status: OPEN — the before-launch list."
- INC-1361, INC-965, INC-1363: fixed (what was built), each with its cause as found. INC-848: the route, the index and the pages file built; OPEN for the ads' and the sellers' files (a database read is owed). INC-945: its census line closed.
- The register rows named in THE SYSTEM blocks; one changelog line.

TOLERANCES (G60), by defect:
- A red whose failure or server log names a path this lane changed, or names the content security policy, is a STOP; any other is named under §11 and CI judges.
- A local failure is fixed at its cause, never retried or loosened; no dial and no timeout is raised.
- A test whose assertion would have to change, beyond those TESTS names, is a STOP.
- A hypothesis refuted by what you read is not a STOP: the cause you find decides, named under §10.

FINDINGS (G64): anything major beyond this task goes in §13 with file and line; a security hole is a STOP at once, described in the chat only.

LIMITS TO STATE: static files are served by the host before our entry and carry no header of ours; what the platform's hosting adds to a published page is not on CI's server, so the published site's headers and pages after Publish are the operator's walk; in the failure report's quoted lines, repeats from different requests no longer collapse (its counts do not change); the merged tree with L2 is the supervisor's.

CHECKED on dev a9ea020c4: every file and name cited above was read there in this session; the patch was applied on a worktree of that commit and `bunx vitest run` of its four censuses, the gateway census and `src/components/marketplace` passed whole; what a signed-out visitor may read (fix F) was read on ethio-prod; the new test ids are free in `src/`, `e2e/` and `scripts/`; this lane's files and L2's share one file, the editor route, which L2 only reads; the brief passed `bun scripts/brief/check-go.ts --at a9ea020c4`.
