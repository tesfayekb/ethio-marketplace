# The route boundary (Foundations turn 2, DEC-237)

Every server endpoint — a TanStack server route under `src/routes/api/` or a `createServerFn` — authenticates, bounds, parses, answers and calls out through ONE mechanism: `defineRoute` (`src/server/route.ts`), a shape from `src/lib/schemas/`, the two envelopes of `src/server/answer.ts`, and the one outside call `upstream()` (`src/server/upstream.ts`). No `request.json()`, `new Response(`, `createClient(` or `fetch(` anywhere else — the census (`scripts/conformance/routes.test.ts`, CF-RT-1…8) and the ESLint `no-restricted-syntax` block (its ignore list IS `scripts/conformance/routes-allowlist.txt`) fail on a bypass.

## Server functions (Foundations turn 20, INC-863 closed)

Page reads use `createServerFn({ method }).validator(<Schema>).handler(…)`, with their shapes in `src/lib/schemas/server-fns.ts`: `NoInputSchema`, `AdPageInputSchema`, `SellerPageInputSchema` and `LegalScratchInputSchema`. Object shapes are strict; the scratch-kind pattern has one definition in `src/features/legal/legal-kinds.ts`, shared by the scratch route, schema and admin legal service.

TanStack's compiler strips `.validator(` in the client environment (`start-plugin-core` handleCreateServerFn.js); the server's `execValidator` calls Standard Schema's `~standard.validate` (`start-client-core` createServerFn.js). The six reads moved are the root's `getSsrLangContext`, ad `readAdPageFn`, seller `sellerExistsFn`, `termsPageFn`, `privacyPageFn` and `scratchPageFn`. Their loaders, answers, redirects and metadata are unchanged; malformed inputs are now refused by the schemas. The root's same public language read uses `upstream()` with `LANGUAGE_GATE_TIMEOUT_MS = 1500`, retaining its logged base-language degradation on timeout, throw or non-2xx.

CF-RT-1 counts a schema validator for every server function and refuses `.inputValidator(`; CF-RT-8 proves mixed, lambda and valid schema cases with the planted fixture. SFN-1…3 cover inputs, refusals and the single scratch-pattern definition. The routes allowlist and matching ESLint ignores both fell from 10 to 4, leaving only INC-857's four client UUID copies; INC-863 is closed.

## The boundary's order

Foundations turn 3 (INC-865): the caller is known before any byte of the body is read (ASVS V13.1).

1. **The outer catch** — anything thrown answers `serverError` (a generic body, the stack in the log with the incident id).
2. **The byte ceiling by header** — a `Content-Length` over the limit (`limits.bodyBytes`, default 64 KiB, or `form.maxBytes`) answers 413; nothing is read.
3. **The caller** — `auth: "none" | "anon" | "optional" | "user" | { staff }`: none builds no client, checks no environment and reads no Authorization header; a user route refuses a signed-out caller (401), a deactivated one (403); an optional route refuses a bearer that is present but refused; a staff route asks `has_permission` (`p_user_id`, `p_resource`, `p_action`) as the caller and refuses 403.
4. **Before-parse dials** — `rate: [{ when: "beforeParse", … }]` spend before the body is read (the denial-of-service choice).

RateSpec (Foundations turn 8): `{ dial: Dial; key: "user" | "address" | "visitor"; challenge?; when?; refuseAs? }` (`visitor`: the caller's pass, else the address; `challenge`: over the limit the caller is asked for the robot check, docs/features/rate-dials.md) — the dial is a registry entry (`DIALS`, src/lib/dials.ts; docs/features/rate-dials.md). 5. **The content type** — a JSON body route refuses anything but `application/json` with 415, before the body is read. 6. **The bounded read** — only when `body` or `form` is declared: the counting reader; over the ceiling (a body sent without `Content-Length`) answers 413. 7. **The shape** — params, query and body through their zod schemas (`.strict()`: an unknown key is a refusal); a refusal is the route class's badShape answer. 8. **After-parse dials, then the handler** — the handler gets `{ request, path, params, query, body, form, userId, supabase, service, incident }`; `service()` loads the privileged client lazily, only after the caller is verified.

A spent dial answers the 429 `clientError("rateLimited", { resetsAt })`, or — with `refuseAs: { verdict: { field, reason? } }` — the posting verdict at 200 `{ field, reason: reason ?? "rateLimited", detail: resetsAt }` that the wizard reads (use-draft.ts, refusal-text.ts). A dial that cannot answer is 503.
upstream() logs one line per call — `[upstream] <label> <status> <ms>` at info for an answer below 400, at error for a 4xx, a 5xx or a timeout (INC-892, Foundations turn 21).

## The `raw` part (Stage 3 a2, ruling 2)

A body whose signature is over its own text (a provider's signed report) is declared with `raw: true`
and read through no other part: `raw` stands alone (never with `body` or `form`; a spec naming both
throws when the route is defined) and needs `limits.bodyBytes`, its one ceiling. Its place in the
order is the same as a `body`'s: the ceiling by header (413, nothing read), the caller, the
before-parse dials, then NO content-type check (the caller names none), the one bounded read, the
strict UTF-8 decode (invalid bytes answer 400 `invalidEncoding`; a leading byte-order mark stays in
the text, because a signature covers every byte), the after-parse dials, the handler. The handler's
`ctx.raw` is the text, unparsed; the route checks what the signature covers, then parses it itself.
`ctx.raw` is `null` for every route that declares no `raw`. The one route that uses it is the mail
provider's delivery report (`src/routes/api/public/mail-events.ts`, docs/features/notifications-core.md).
Tests: RT-24 to RT-30 in `src/server/route.test.ts`.

## Auth modes (Foundations turn 5)

| Mode        | Client / identity                                                                                                                                                              |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `none`      | No client, environment check or Authorization read; `supabase` and `userId` null. Lazy `service()` remains available for an explicitly privileged reader such as catalog.find. |
| `anon`      | `anonymousClient()`; missing server environment refused.                                                                                                                       |
| `optional`  | A present Authorization header is checked as the caller; otherwise the anonymous client.                                                                                       |
| `user`      | A verified caller and their RLS-scoped client.                                                                                                                                 |
| `{ staff }` | The verified caller's client checks `has_permission` before the handler.                                                                                                       |

`badShape` also accepts `({ part, path, code }) => Response`: only the first issue, in params → query → body order; the path joined with dots and the zod code, never its message. The route returns its own answer through answer.ts. Malformed JSON passes `{ part: "body", path: "", code: "invalid_json" }`; unreadable multipart passes `{ part: "body", path: "body", code: "badShape" }`. Existing verdict/clientError defaults are unchanged.

Public GET query exception: only `auth: "none"` or `"anon"` readers may use non-strict `z.object`, stripping unknown keys rather than refusing them.
The caller census found cache-busters/tracking parameters on public data requests; params, bodies and other queries remain strict.

Reader 5xx decision for turns 6–9: database errors answer `upstreamUnavailable` 503 when `upstreamFailed` identifies transport failure, otherwise `serverError` 500.
The local 502 `{error:"internal error"}` retires with each reader move: the census found callers keying only on ok, 200 or 404, never 502.

## Reader answers (Foundations turn 5)

- **`ok(body, { status?, cache?, headers? })`** — headers merge after Cache-Control, allowing Vary and Server-Timing; old defaults stay unchanged.
- **`conditional(request, { etag, body, cache, vary? })`** — caller-provided quoted strong ETag; exact If-None-Match or a trimmed comma-list match → `notModified`, otherwise JSON 200. No wildcard or weak-tag matching; Vary defaults to Accept-Encoding.
- **`notModified(etag, cache, vary?)`** — bodyless 304 with ETag, Cache-Control and Vary.
- **`redirect(location, { status?, cache?, headers? })`** — 302 default, no-store default, Location and nosniff; only absolute HTTPS or single-slash local paths. Backslashes and controls/whitespace are refused to prevent a local-path authority bypass.
- **`plain(text, status, { cache? }?)`** — text/plain; charset=utf-8, nosniff, no-store default (AP-2 pins the photo/QR text contract).

## One version cache and cursor (Foundations turn 5)

`versionCache<K, T>({ ttlMs, max })` in `src/server/version-cache.ts` returns `get(key, version, build)`. Each route owns its instance, no shared module state. Within TTL no version read; TTL 0 reads on every request (INC-265); an unchanged version reuses the value, a changed version rebuilds. Null versions/builds and throws evict any old entry and are never cached; throws propagate to the route's outer catch. Keys are bounded by max and evicted least-recently-used, including TTL hits as use. Bounds must be finite/non-negative TTL and positive integer max. VRC-1…5 prove the contracts.

`cursor(shape)` and `encodeCursor(value)` in `src/lib/schemas/cursor.ts` share the identical feed/seller UTF-8 base64url-of-JSON codec. The decoder is bounded to 512 characters, refuses non-object JSON and invalid encodings as schema issues, then pipes through the supplied shape (CUR-1…3). Feed and seller consume this codec (Foundations turn 7). `langCodeLoose` and `countryCodeLoose` opt in to the existing readers' trimming/normalisation; original primitives remain unchanged (SCH-2).

## The two envelopes

- **`verdict(refusals)`** — the posting contract: 200 with `{ ok: false, refusals: [{ field, reason, detail? }] }`; a bad shape is one refusal `{ field: <zod path joined with ".">, reason: "badShape" }`. A door's refusal keeps the door's own message.
- **`clientError(word, status)`** — the readers' contract: a bare status with the machine word. 400 bad shape, 404 gone, 429 rate-limited.
- **`bytes(body, contentType, init?)`** — the one binary answer (Cache-Control `no-store` unless given); no route builds its own `new Response` for bytes.
- **`serverError`** — 500, generic body, incident id in the log. **`upstreamFailed` / `upstreamUnavailable`** — a door never reached (no answer, a gateway status, an HTML page) is 503, never a refusal.

## The status table per route class

| Class                 | bad shape   | caller    | dial | door                          | upstream |
| --------------------- | ----------- | --------- | ---- | ----------------------------- | -------- |
| Posting (verdict)     | 200 verdict | 401       | 429  | 200 verdict, the door's words | 503      |
| Readers (clientError) | 400         | 401       | 429  | 404                           | 503      |
| Staff                 | 400         | 403 / 428 | 429  | 403                           | 503      |
| Uploads               | 400         | 401       | 429  | the declared 403 / 409        | 503      |

## The allowlist's waves

`routes-allowlist.txt` holds 1 exception after Foundations turn 22 (the platform's generated previewAuthStorage.ts, INC-087; INC-857 closed — one UUID shape in src/lib/uuid.ts), down from 4 after Foundations turn 20 (the six server functions left; INC-863 closed), down from 10 after Foundations turn 19 (translate.ts left: INC-861 closed, its section gone; 11 after turn 18, generate-image and its two helpers left; 14 after turn 15, suggest-icon left; 15 after turn 12; 20 after turn 11; the four imports and gate.ts left in turn 12; 23 after turn 10; 33 after turn 7): INC-859 closed (posting/media), INC-860 closed (imports/exports), INC-861 closed (staff AI, turn 19), INC-862 public readers, INC-863 server functions, INC-857 four client-side UUID copies. A line whose INC's wave lands leaves the file in the same edit — a stale line fails the census. CF-RT-2's helper set now names version-cache.ts.

Foundations turn 15: `POST /api/admin/categories/suggest-icon` uses `defineRoute`, staff `categories:assets`, strict trimmed name (1–120) and optional nullable parentName (≤120). `aiCall("category_icon")` owns the gate, provider and audit. Success stays 200 `{ icon, fallback, fake }`; staff/budget off 409, unavailable 503 (`switched-off`); provider 4xx keeps the fixed code/status; provider 5xx, timeout and unusable answers use the boundary's generic incident envelope at 502. Image generation left the allowlist in turn 18: POST and GET use staff categories:assets, strict category-image body/probe shapes, aiCall category_image, fixed model-call failures and no provider text in probes. The three matching ESLint exemptions retired; translate.ts stays until turn 19.

Foundations turn 19 (INC-861 closed): `POST /api/translate` uses `defineRoute` with staff `translations:machine`, a 1 MiB body ceiling and the strict `TranslateBody` from `src/lib/schemas/translate.ts`, whose badShape answers one refusal code per fault (`issueWord`, INC-1354); `GET /api/translate` uses staff `translations:manage`. The translator scope is the door `translation_scope_ok` as the caller, before any provider call or spend; stage 2 part 3 (DEC-575, DEC-580, DEC-581) put the route in ten steps — the boundary, the scope door, the language's kit as the caller (`admin_translation_pipeline_kit`: `badLanguage` is 422, the language scope 403, `baseLocked` fails every item with no model asked), the press dial, the pipeline (`translation-pipeline.ts`: chunks of 25 asked together, four at a time, through `aiCall("site_translation")`, level one's checks, one `aiCall("translation_review")` a chunk), the caller's own writer per item, each written text's verdict through the one hand that holds the server's key (`translation-verdict.ts`, the only file that names `ui_translation_verdict` and `entity_translation_verdict`, GWC-12), the flag count and the answer `{ done, flagged, failed, outcomes }` (Stage 2 B6, INC-1561: `flagged` is counted from each interface-text write's own answer `{ ok, flagged }`, with no read-back of `admin_list_translations`; a write whose answer carries no `flagged` makes it `null` with `flagRead: "failed"`, logged, never 0); `GET` answers the runtime's own two-letter language list (`translation-languages.ts`); per-item reasons are fixed codes. Its ESLint exemption retired with its allowlist line — the routes census stands at 10 with no INC-861 line, and the has-permission census has no line left (see docs/features/translations.md).

Lane CTA (DEC-978, DEC-979): `POST /api/translate` takes an optional strict `again: { person }` (at most 100 items). It keeps the ten steps and adds the reading of what stands (`translation-standing.ts`, GWC-17), its own dial `machineTranslateAgain`, the blind comparison (`translation-again.ts`) and a second reading before the first write; the answer gains `left`. A body without `again` answers as before. See docs/features/translations.md.

Stage 2 part 4 (DEC-582): `POST /api/translate-test` uses `defineRoute` with staff `translations:manage`, a 2048-byte body ceiling and the strict `TranslateTestBody` from `src/lib/schemas/translate-test.ts` (`lang` in the translate body's form, optional `run`; badShape is `clientError("badShape", 400)`). One call is at most one chunk of 25 texts: no `run` starts a test through the caller's own door `admin_start_translation_test` (its refusal answered by `readFailure`: its code at the status the one table gives it, a step-up the one 428); then the hand reads the chunk, the kit is read by the hand, the press dial (`machineTranslatePress`) is spent, the step asks the models, and the hand records. Its refusals carry the `run`: 404 `unknownRun`, 409 `runAbandoned`, 409 `featureOff` and 503 `providerUnavailable` with `why`, 409 `reviewUnavailable` (one model for both stamps), 429 `rateLimited`; a finished run answers 200 with its state and asks no model. The answer is `run`, `state`, `done`, `total`, `counts`. Tests: TLR-1…6; the hand's module is imported by this route alone (GWC-15).

## A new route

```ts
export const Route = createFileRoute("/api/listings/example")({
  server: {
    handlers: {
      POST: defineRoute({
        path: "/api/listings/example",
        auth: "user",
        body: ExampleBody, // a strict zod shape from src/lib/schemas/
        rate: [{ dial: DIALS.example, key: "user" }], // a registry line in src/lib/dials.ts
        handler: async ({ supabase, body }) => {
          return doorCall(PATH, () => supabase!.rpc("example_door", { p_id: body.id }));
        },
      }),
    },
  },
});
```

Ten lines of spec; the order, the envelopes and the dials come with the mechanism.

## The two helpers (Foundations turn 3)

- **`doorCall(path, call, { translate?, raw? })`** (`src/server/door.ts`) — the door-call envelope: a door never reached is 503 (INC-574); a door error is the verdict at 200 — `translate`'s refusal when it answers (expected, so not logged — INC-368), else the door's own code (`doorRefusal`): a machine code (`notYourListing`, `rateLimited`, `illegalTransition:closed-reduced`) is a known refusal and is not logged (F1-5a, ruling 4), a sentence is logged whole and answers `doorError`; ok is `doorAnswer(data)`, or the raw data with `raw`. The seed of the door mechanism (DEC-237's door turn).
- **`ownListing(supabase, userId, listingId, columns)`** (`src/server/listings/own-listing.ts`) — "this listing is the caller's": one read as the caller carrying both the id and the seller condition (never a caller-scoped read alone, INC-830). Its three outcomes (`{row}`, `{error}`, `{row: null}`) stay distinct; each route maps them to its own answers. The columns it may name are `OWNER_READABLE_COLUMNS` (those `authenticated` holds on `listings`, column by column): it throws before its read on any other (a `*`, an alias, an embed too), naming the column — a read as the caller that names a column outside the grant is refused whole by the data API (`42501`; INC-1405); a column outside the set is read by the service client by the id the caller's read answered (OL-4…OL-6).

## The recorded bypasses of `rate:`

A dial goes in the spec unless its answer or its spending cannot be said there yet. Until the door turn gives the spec a predicate and hands a dial's answer to the handler, these stay in their handlers through `spend` (src/server/dials.ts), each with its "dial in the handler: … — INC-859" comment:

- **share and view counters** — the spent answer is 200 `{counted:false}`, neither envelope.
- **identity's imitation dial** (`identity:imitation`, 20 per 24 hours) — spent on one branch only (an alias is being named).
- **assist's per-listing budget** (`assist:listing`, 5 per 10 years) — conditional, keyed by the listing, read for its remaining count (`triesLeft`).
- **upload's draft week** (`upload:draft-week`, 50 per 7 days) — spent only for a draft (Foundations turn 4).
- **upload's size dials** (`MAX_COVER_BYTES`, `MAX_MID_BYTES`, `MAX_CARD_BYTES`, `MAX_THUMB_BYTES`) — a byte budget per file, not a rate.
- **upload's site screen budget** (`upload:screen`, key "site", 2000 per day) — site-wide, the AI gateway's (INC-861).
- **background's daily dial** (`background:day`, 10 per day) — after the AI switch, so a switched-off tool spends none of the seller's tries (D158's order; BGR-5).
- **background's per-listing tries** (`background:listing`, 2 per 10 years) — keyed by the listing, read for `x-tries-left`.
- **outline's geocode dial** (`geocode`, on a cache miss only) — a cached outline costs the seller nothing (Foundations turn 9).
- **photo-links' address dial** (`photo-links:address`, 600 per hour) — anonymous callers only; keyed by the visitor (`spendVisitor`, src/server/visitor-spend.ts): the pass, else the hashed address.

## The cached public readers on the mechanism (INC-862 T2, Foundations turn 6)

| Route                     | Auth | Params                      | Cache (key · TTL · max)                                      | ETag                              | Cache-Control                                      | Answers                                                                                                     |
| ------------------------- | ---- | --------------------------- | ------------------------------------------------------------ | --------------------------------- | -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `/api/categories/tree`    | anon | `?market=`: `marketQuery`   | the version · 0 (version read every request, INC-265) · 256  | `"cat-tree-[<market>-]<version>"` | `public, max-age=60, stale-while-revalidate=300`   | 200 `{version, nodes, pointers}`; 304; 400 `badShape`; 503/500                                              |
| `/api/locations`          | anon | none                        | `"open"` · 15 s (a 15-second time bucket as the version) · 1 | `"open-markets-<FNV-1a hex>"`     | `public, max-age=300, stale-while-revalidate=3600` | 200 `{countries}`; 304; 503/500                                                                             |
| `/api/locations/$country` | anon | `country: countryCodeLoose` | upper-case code · 15 s · 64                                  | `bundleEtag("loc-<CC>", version)` | `public, max-age=300, stale-while-revalidate=3600` | 200 `{country, version, nodes}`; 304; 400 `badCountry`; 404 `closedOrUnknownMarket` (never cached); 503/500 |
| `/api/i18n/$lang`         | anon | `lang: langCodeLoose`       | normalised code · 15 s · 32                                  | `bundleEtag(code, version)`       | `public, max-age=300, stale-while-revalidate=3600` | 200 `{lang, bundle}`; 304; 400 `badShape`; 503/500                                                          |

`/api/categories/tree` holds its body by version: two markets the door answers with one version share one built body.

`/api/categories/examples` (anon; `?market=`: `marketQuery`) is on the same mechanism: it reads `category_examples_view` once per 60 s for each market or `""` (256 held), its ETag is `"cat-examples-[<market>-]<version>"`, and it answers 200 `{version, lines}`; 304; 400 `badShape`; 503/500.

Readers: the old 502 `{error:"internal error"}` retires — a database error answers 503 `upstream unavailable` when `upstreamFailed` says the database did not answer, else `serverError` 500. A cold conditional request (If-None-Match equal to the current tag, nothing held) builds nothing and answers 304. Every JSON answer carries `charset=utf-8` and every 304 carries `Vary: Accept-Encoding`.

## The posting routes on the mechanism (INC-859 A)

- **publish** (`POST /api/listings/publish`) — auth user; `{ listingId, certified?, language? }`; the door's own dial; `doorCall`.
- **draft** (`POST /api/listings/draft`) — auth user; the sixteen DraftBody keys (coarse bounds above the door's); the door's `rate_gate('draft')`; the residency fact (service role, the verified caller's id) before the door; `doorCall` with `translate` (`listings_price_bp_check` → `price_bp`/`commissionRange`, `listings_price_mode_check` → `price_mode`/`badValue`, every other message `null`: `doorCall`'s fallback keeps a door's code as the `door` reason, a sentence is `doorError` with the constraint as detail, F1-5a).
- **alias** (`POST /api/listings/alias`) — auth user; `{ alias?, suggest?, businessName?, firstName?, lastName?, categoryId? }`; the doors' own `alias_check` dial; `check_seller_alias` or `suggest_seller_aliases` through `doorCall`, a flat door refusal rewritten into `refusals`.
- **share** (`POST /api/listings/share`) — auth optional; `{ publicId, channel }`; badShape 400; dial `listing-share:address` in the handler; answers `{counted}`.
- **view** (`POST /api/listings/view`) — auth optional; `{ publicId, session? }`; badShape 400; dials `listing-view:address`, `listing-view:session`, `listing-view:address-ad` in the handler; answers `{counted}`. INC-1134 (the app-fixes turn, part E): an ad removed between the door's read and its counter's write fails that write on its link to the ad (Postgres `23503`, read by code, never by message); the route answers `clientError("listingNotFound", 404)` with a quiet `[ad-view]` information line, no error line, and nothing written (the browser's `countView` ignores the answer). Every other door error is logged and answers `{counted:false}` as before. Proof: VWR-3 (red on the old route), VWR-4.
- **identity** (`POST /api/listings/identity`) — auth user; `{ homeCountryChange?, alias?, sellerType?, businessName?, firstName?, lastName?, homeCountryCode?, contactPref? }`; `change_home_country` alone, or the imitation dial (handler) → the imitation check (`upstream()`, 15 s; the model's name cut at 200 characters, INC-866) → the contact validator → `save_posting_identity` through `doorCall`.
- **assist** (`GET`/`POST /api/listings/assist`) — auth user; GET `?listingId`, POST the twelve AssistBody keys; dials `assist` (RATE_LIMIT_ASSIST_PER_HOUR, 30, 1 hour) and `assist:day` (RATE_LIMIT_ASSIST_PER_DAY, 60, 1 day) declared beforeParse with `refuseAs` `rate`; the per-listing budget in the handler; ownership through `ownListing`; the provider and photo fetches through `upstream()` (20 s / 10 s), a timeout answering `assist`/`providerUnavailable`.
- **photos.$id** (`DELETE`/`POST /api/listings/photos/$id`) — auth user; params `{ id: uuid }` (a non-uuid is the badShape verdict); POST `{ action?, position? }`; DELETE dials `photo-remove` (30 / hour) and `photo-remove:day` (100 / day) with `refuseAs` `photos`; the photo read then `ownListing` (403 `id`/`notYourListing`); doors through `doorCall` raw; the route deletes no file: the deleted row's files are queued by the AFTER DELETE trigger (`storage_purges`) and the `storage-purge` job deletes them.

## The media routes on the mechanism (INC-859 B, Foundations turn 4)

- **upload/photo** (`POST /api/upload/photo`) — auth user; `form: { maxBytes: 2 MiB }` — the one byte ceiling, over the sum of the four size dials (1.63 MiB), by Content-Length before the caller and by the counting reader after; a non-multipart body is 415, an unreadable multipart body the `body`/`badShape` verdict; dials `upload` (RATE_LIMIT_UPLOAD_PER_HOUR, 60, 1 hour) and `upload:day` (RATE_LIMIT_UPLOAD_PER_DAY, 200, 1 day) beforeParse with `refuseAs` `rate`; the fields read from `ctx.form` (`replaces` and `certified` by the one `uuid`); ownership through `ownListing` (403 `listingId`/`notYourListing`, 409 `status`/`listingNotOpenForPhotos`); the ad's `home_country_code` (outside the seller's column grant) is then read by `ctx.service()` by the listing's id (a failed read is the 500, no row is 404 `listingId`/`notYourListing`), and its market names the partition (404 `country`/`unknownCountry` before any dial or byte); the register/replace door's error through `doorCall` raw after the rollback of the objects just written; every 500 through `serverError`.
- **background** (`POST /api/listings/background`) — auth user; `{ listingId: uuid, photoId: uuid }` strict (a malformed id is the badShape verdict); the AI switch, then the daily and per-listing dials in the handler; ownership through `ownListing`; the cut-out through `bytes()` (no-store, `x-tries-left`).
- **media/photo-links** (`POST /api/media/photo-links`) — auth optional (a bearer is read as the caller and refused 401/403 as before; none is the anonymous client); `{ photoIds, variants? }` strict, judged by links.ts's `photoIdsOf`/`variantsOf` so a refusal names the key, and every id a UUID (a non-UUID id is `photoIds`/`badShape`, no longer a 503); the address dial for anonymous callers in the handler; a failed read or signature is 503.

## The four media deadlines (Foundations turn 4)

Each through `upstream()`; a timeout takes the branch a network error takes:

- `src/server/media/policy.ts` — the Gemini photo screen, 20 s (`gemini photo_screen`) → `providerUnavailable` with `retry`.
- `src/server/media/background.ts` — the source photo, 10 s (`photo source`) → null; Photoroom, 30 s (`photoroom segment`) → null; both `providerUnavailable`.
- `src/server/media/storage.ts` — every R2 request, 15 s (`r2 <method>`; never the key or the signed URL) → the put or delete throws, as a network error does.

## Paged public readers and signed-in options (INC-862 T3, Foundations turn 7)

The one failed-read mapping is `readFailure(path, what, error)` (answer.ts), using `readerFailure` for raw or typed errors; `readFailed(error, status?)` (reader-failure.ts) is the one factory of the typed database failure for the client's readers and the routes alike: its class is read from the door mechanism's mark (DEC-429), the given status taken as the error's own. CF-RT-7 rejects local mapping/factory copies; CF-RT-6 recognises generic boundary calls. ANS-10 proves 503/500 without diagnostic text.

| Route                         | Auth | Shape                                                                                                                     | Cache / success                                                                                                                                          | Refusals                                                                                                       |
| ----------------------------- | ---- | ------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `/api/feed`                   | anon | non-strict query category/place uuid, size 1–50 (default 20), after cursor of JSON object                                 | no in-process cache; public max-age=60, stale-while-revalidate=300; `{cards, ladder, steps, next}` plus optional cover links                             | 400 badCategory/badPlace/badSize/badCursor; 404 unknownCategory/unknownPlace; 503/500                          |
| `/api/seller`                 | anon | non-strict query key required, max 60, empty accepted; after same cursor                                                  | no in-process cache; same public headers; `{seller, cards, next}`                                                                                        | 400 badKey/badCursor/badSize; 404 unknownSeller; 503/500                                                       |
| `/api/feed` with a find       | anon | plus sort, here, photos, pmin, pmax, cur, pany, per, f (≤ 600); dial findAddress by visitor, with the robot check         | `find_page` (service); `/api/feed`'s keys plus `find`; same public headers                                                                               | plus 400 badFind/unknownFilter/badFilterValue/tooManyFilters/unknownCurrency; 409 noRate; 429                  |
| `/api/feed/cards`             | anon | ids: 1 to 30 public ids; dial findCardsAddress by visitor, with the robot check                                           | `find_cards` (service); `{cards, levels}`; public max-age=60                                                                                             | `badIds`; 429; 503/500                                                                                         |
| `/api/feed/count`             | anon | category, place, the find parameters; dial findCountAddress by visitor, with the robot check                              | `find_count` (service); `{count, capped, place}`; public max-age=30                                                                                      | the feed's find refusals; 429; 503/500                                                                         |
| `/api/robot-check`            | none | GET: none. POST: strict body `{token}` (1 to 2048 characters), 4096 bytes; dial robotCheckAddress by address, beforeParse | GET `{siteKey}` or null, public max-age=300. POST `{ok:true}` and the pass cookie, no-store; 403 `robotCheckFailed`; 503 `robotCheckOff`                 |                                                                                                                |
| `/api/feed/filters`           | anon | category uuid, optional                                                                                                   | `find_filters` (anon); the panel; public max-age=300, ETag its `version`, 304                                                                            | 400 badCategory; 404 unknownCategory; 503/500                                                                  |
| `/api/rates`                  | anon | none                                                                                                                      | `fx_table` (anon); `{day, rates}`, the reference currency at 1 (INC-2029); public max-age=3600                                                           | 503/500                                                                                                        |
| `/api/attributes/$id/options` | user | strict params id uuid; `?market=`: `marketQuery`                                                                          | versionCache market+id · 15 s · 512; private max-age=60, stale-while-revalidate=300; ETag `"attr-options-2-[<market>-]<stamp>"`; 200/304 via conditional | 404 `unknownAttribute`; 400 `badShape` (market); 429 rateLimited (not cached); shared caller refusals; 503/500 |

- Later word (F1-7d, INC-1221): `readFailure` answers a reader's gate refusal at its code's status (`door_refusal_status`, mirrored by `refusalStatus`): 428 is `stepUpRequired`, any other gate code a `clientError(code, status)` with its detail when short and code-like (ANS-13); every other failure keeps the mapping below. The feed's and the seller page's own refusals are read by code (`functionRefusalCode`, INC-1224).
- CHANGE (1): feed/seller database failures now use readFailure: 503 upstream unavailable or 500 server error with incident and no detail; INC-804 retains its test id/title and no-detail intent; malformed pages answer serverError.
- CHANGE (2): options adopts missing bearer token / not signed in 401, account is deactivated 403 and upstream unavailable 503; PR-51 matches its draft/identity siblings; ATO-1/2 and PR-6 prove refusals.
- CHANGE (3): options validates id after caller; signed-in non-uuid 404, signed-out non-uuid 401; ATO-3 proves caller-before-shape, PR-6's valid all-zero uuid stays 404.
- CHANGE (4): every options request checks caller before any cache hit; ATO-5 proves two caller checks and one version read. The baseline already checked caller before cache; this is preserved, not a new order change.

## The geo routes on the mechanism (INC-862 T4, Foundations turn 9)

| Route              | Auth | Shape                                       | Cache / success                                                          | Refusals                                                                                                           |
| ------------------ | ---- | ------------------------------------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------ |
| `/api/geo`         | none | none                                        | no-store; the guess object; a thrown guess answers `GEO_NONE`            | none                                                                                                               |
| `/api/geo/search`  | user | q optional; trimmed; under 2 → no results   | geoCached `search:<q>`; no-store; `{ok, results, cached?}`               | geocode rateLimited (dial beforeParse) · queryTooLong + length · geocoderUnavailable (not cached); caller refusals |
| `/api/geo/reverse` | user | lat `coordinate(90)`, lng `coordinate(180)` | geoCached `reverse:<lat 4dp>,<lng 4dp>`; street trimmed to 200; no-store | geocode rateLimited (dial beforeParse) · badCoordinates · geocoderUnavailable; caller refusals                     |
| `/api/geo/outline` | user | q trimmed 2–160                             | geoCached `outline:<q>`; private, max-age=604800; dial on a miss only    | geocode badQuery · rateLimited (not cached) · geocoderUnavailable; caller refusals                                 |

- CHANGE (1): reverse refuses a missing or empty lat/lng as badCoordinates instead of looking up 0,0 (GRV-1).
- CHANGE (2), corrected wording (operator ruling 2026-10-24; the saved brief is unchanged): the one geocode cache keeps the 24-hour lifetime from insertion — within the TTL no version is read; once it has passed the UTC bucket has necessarily moved and the entry rebuilds (GEC-4). The only real change is the bound: 800 entries with least-recent eviction instead of clear-all at 500 (geocode) or 300 (outline).
- CHANGE (3): a request whose client has gone answers an empty 499 and logs `[client-aborted] <METHOD> <path>` instead of `[ssr-error]` + the 500 page (ABT-1…3; ci-guards.md).
- A dial store failure on search/reverse is now the mechanism's 503 upstream unavailable (it was a 500); an undeclared throw is `serverError` with an incident id.

## The last INC-862 routes (Foundations turn 10; INC-862 closed, 15 of 15)

| Route               | Auth | Shape                                                  | Cache / success                                                                   | Refusals                                                   |
| ------------------- | ---- | ------------------------------------------------------ | --------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| `/api/catalog/find` | anon | q trimmed 2–64; lang `langCodeLoose` ≤ 3, default `en` | `public, max-age=60` + Server-Timing; `{ok, results}`                             | 400 `badQuery` · 429 `rateLimited` (clientError, no-store) |
| `/api/map/tiles`    | none | GET none; POST `{reason?: string}`                     | GET `private, max-age=3600` plan, OSM `no-store` on a throw; POST `{ok}` no-store | POST bad body or spent dial → `{ok:false}`                 |
| `/l/$id/photo.jpg`  | none | id `publicId`                                          | 302 `redirect()` to the signed https link, `private, max-age=1800`                | plain text: 404 not found · 429 rate limited · 503 · 500   |
| `/l/$id/qr.svg`     | none | id `publicId`                                          | `bytes()` SVG, `public, max-age=31536000, immutable`, nosniff                     | plain 404 not found (no-store)                             |

- Every route's outer catch answers `clientAborted(request) ?? serverError(...)`: a handler that throws after its client left is an empty 499 with one `[client-aborted]` line (RT-20; server.ts uses the same helper, ABT-4/5).
- CHANGE (1) (declared language): see i18n-runtime.md — the first byte declares the base language the server renders.
- CHANGE (2): a route whose handler throws after the client left answers 499 + `[client-aborted]`, not serverError (RT-20).
- CHANGE (3): catalog find's 400/429 come from clientError; routeJson already carried `no-store` and the charset, so the answers are byte-identical (CFR-1, CFR-4).
- CHANGE (4): tiles POST — an unreadable or non-JSON body answers `{ok:false}` with no dial and no line (TIL-3).

## The admin exports (Foundations turn 11, INC-860 part 1)

| Route                              | Auth                    | Query                                 | 200                                                   | Refusals                                                                     |
| ---------------------------------- | ----------------------- | ------------------------------------- | ----------------------------------------------------- | ---------------------------------------------------------------------------- |
| `GET /api/admin/categories/export` | staff `categories:view` | `scope?`                              | `download` text/csv; charset=utf-8, no-store, nosniff | 401 / 403 `forbidden` / 400 `badScope` / 404 `unknownCategory` / readFailure |
| `GET /api/admin/attributes/export` | staff `categories:view` | `file` definitions\|links, `scope?`   | as above                                              | 400 `badFile`, else as above                                                 |
| `GET /api/admin/locations/export`  | staff `locations:view`  | `file` countries\|locations, `scope?` | as above                                              | 400 `badFile`, 404 `unknownCountry`, else as above                           |

Changes: (5) a caller without view is refused 403 `{error:"forbidden"}` by the
boundary; an anonymous request with a bad `file` answers 401 (the caller first);
(6) every export carries the registry's columns except `action` (locations and
countries drop it; the importer treats a trailing `action` as optional);
(7) the filename is `ethio-<scope->-<file id>-YYYY-MM-DD.csv` (UTC), sent as
`attachment; filename="…"; filename*=UTF-8''…`.

## The staff imports (Foundations turn 12, INC-860 closed)

| Route                               | Factory call                           | Permission            | Metered modes |
| ----------------------------------- | -------------------------------------- | --------------------- | ------------- |
| POST /api/admin/categories/import   | `defineImportRoute("categories", …)`   | `categories:import`   | preview       |
| POST /api/admin/attributes/import   | `defineImportRoute("attributes", …)`   | `categories:import`   | preview       |
| POST /api/admin/locations/import    | `defineImportRoute("locations", …)`    | `locations:import`    | preview       |
| POST /api/admin/translations/import | `defineImportRoute("translations", …)` | `translations:update` | commit, undo  |

The boundary itself gained two rules this turn: every JSON body is decoded
with `new TextDecoder("utf-8", { fatal: true })` — invalid bytes answer
`clientError("invalidEncoding", 400)` before `JSON.parse` (RFC 8259 §8.1);
and `limits.tooLarge` names the word of BOTH 413 answers (by header and by
the counting reader; default `payloadTooLarge`). `clientError` takes 409 and
`stepUpRequired()` is the one 428. The factory and its vocabulary:
docs/features/imports.md.

## Cursor bundle C1: headers, the log line, refusal codes, the residency deadline, the sitemap

- **Security headers on every response** (fix A): `src/server.ts` runs each request in a request
  scope (`src/server/request-scope.ts`: an id and a nonce) and passes every answer of its `fetch`
  (the framework's, a 499, the error page) through `withSecurityHeaders`
  (`src/server/security-headers.ts`, rebuilt by `answer.ts`'s `rebuilt`): `X-Content-Type-Options`,
  `Referrer-Policy`, `Strict-Transport-Security`, `Permissions-Policy`, `X-Frame-Options`, a
  Content-Security-Policy (a page: its nonce, the rail script's and the error page's handler's
  hashes, the database origin, the three tile hosts and the robot check's one origin for its script and its frame (Stage 5 R5T; no other frame); anything else: `default-src 'none'`) and
  `X-Request-Id`. The router puts the nonce on its scripts (`src/router.tsx`, read through
  `src/lib/request-nonce.ts`). The dev server sends the other headers but no policy and no frame refusal (its own scripts carry no nonce).
  `scripts/conformance/security-headers.test.ts` (CF-SHD-1/2) and `e2e/security-headers.spec.ts`
  (CSP-1…3) judge it; a new outside host a browser fetches is one row of the module.
- **One server log line** (fix E): `src/server/log.ts` is the only writer in `src/server/`,
  `src/routes/api/` and `src/server.ts`; a line written inside a request carries `[req <id>]`
  (CF-LOG-1/2). `src/integrations/supabase/client.server.ts` keeps its two bare lines (platform file).
- **Codes, not sentences** (INC-1361): `generate-image`, `suggest-icon` and `translate` answer
  `featureOff` (409) or `providerUnavailable` (503) with `why` (`staff`, `budget`, `unavailable`);
  the two category routes keep `stage: "switched-off"`. RT-23's allowance for the three is gone.
- **The residency deadline** (INC-965): `src/routes/api/listings/draft.ts`'s residency write ends at
  `RESIDENCY_DEADLINE_MS` (3 s). A write that failed or ran out is logged and the door decides; when
  it then answers `residencyUnknown`, the route answers `upstreamUnavailable` (503, retried).
- **The sitemap** (INC-848; the ads' file by cursor bundle C2a): `/sitemap.xml` (an index), `/sitemap-pages.xml` and `/sitemap-ads.xml?page=<n>` are `defineRoute`
  `auth: "anon"` routes on the category tree's form (`readAllPages`, `versionCache` on
  `get_category_tree_version`, the conditional answer through `answer.ts`'s `xml`), their text built in
  `src/server/sitemap.ts`: `/`, `/terms`, `/privacy`, `/why-refused` and `/c/<slug>` of every active category, absolute
  on the request's origin and XML-escaped; a failed read is the boundary's error. `public/robots.txt`
  names the index. **The ads' file** (cursor bundle C2a): `sitemap_listing_page(p_after, p_limit)` returns the ads the public ad page opens (a live ad, or a sold one inside its window; `id`, `public_id`, `title`, `updated_at`; keyset by `id`, at most 5000 a call) and `sitemap_listing_count()` how many (both without the ads their seller's Away hides, `seller_tools.away_hides`, read once a statement: DEC-713); `/sitemap-ads.xml?page=<n>` (a strict shape, 1 or more, absent reads as 1) lists 50,000 addresses a file, each at `listingPath` with `<lastmod>` from `updated_at`, on the request's origin, reading the pages before the asked one for their last id only; a page past the last is `noSuchPage` 404 and a bad page `badPage` 400; the index reads the count and names one file per 50,000 (none when no ad is open); a failed count or read is the boundary's error, never a shorter file. The sellers' file is not built: no public seller page exists (INC-848 stays open for it). **A host the policy and the code agree on** (INC-1378): `scripts/conformance/browser-hosts.test.ts` (CF-HOSTS-1…4) reads every `http(s)` literal of the browser-side files of `src/` against the policy `security-headers.ts` builds, and the policy's hosts against the code (the tile route `src/routes/api/map/tiles.ts` counts as naming the tile hosts it hands out); a link or name that is no load stands on a line of `scripts/conformance/browser-hosts-allowlist.txt`.
- **The sitemap's readers belong to the server, and every written address is on the site's origin** (cursor stage 5 C-2; INC-846, INC-1439, INC-1440): `sitemap_listing_page` and `sitemap_listing_count` are executed by `service_role` alone (the browser roles hold no grant), so `/sitemap.xml` and `/sitemap-ads.xml` read them through the route's own `ctx.service()` and `/sitemap-pages.xml` stays on the anonymous client (it reads the category tree only). An address a route writes is built on `siteOrigin(request)` (`src/server/site-origin.ts`): the request's origin when its host is one `SITE_HOSTS` names (the published site, `ethio.com`, `www.ethio.com`, the preview, and the loopback hosts with any port), else `CANONICAL_ORIGIN`; an unlisted host gets the canonical origin and never a refusal, so a crawler always receives a valid sitemap. The three sitemaps, the jobs route and the QR route (`/l/<id>/qr.svg`) are its callers; the domain cutover changes the list's first line and nothing else. SIO-1…4 (`src/server/site-origin.test.ts`) prove the reader, SMP-11 and QRR-4 the routes, and CF SIO-5…6 (`scripts/conformance/site-origin.test.ts`; allowlist `site-origin-allowlist.txt`: `src/routes/__root.tsx` until the root route moves, `src/server/first-screen.ts` permanently, as it writes no address) refuse any other file under `src/routes/` or `src/server/` that reads `.origin` of a request URL. The browser proof is `e2e/public-readers.spec.ts` (PBR-1…4; its area in `scripts/e2e-select.ts` is `public-readers`, SEL-10).
