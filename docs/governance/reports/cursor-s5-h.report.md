# Stage 5, Cursor's lane R5T (DEC-880; INC-2049, INC-2055): a visitor over a find or search limit is asked for the robot check, and every key a visitor is counted under comes from one helper — report

Base: fccd552edce4570ef14fe3d5b65384d46b548a59 · Final commit: 27bc295a86868d9c61a04f050906ddaccfa429f9 · Brief: docs/governance/briefs/cursor-s5-h.md (sha256 f278f1f11e585b493af1046817e6986538d3bc2f97a9f69b124e3630927322aa) · Ruling 1: docs/governance/briefs/cursor-s5-h-ruling-1.md (sha256 d4d6d4870ff05074c9fc084eb6400f9fd693143cddbac7202aa7dbc5b24b4716)
Review: READY · 0 BLOCKER · 0 MAJOR · 1 MINOR · on 27bc295 · tree b34a1399a4e28fd612fc74bc1f9157a8cdf5e0d0

## 1. Done / not done, by part and step

- STEP 0: done. `fccd552ed` is an ancestor of `origin/dev`; dev's tree was `daca3a2875cceb0ff9888abc61819416a9fe12fe`; brief and patch sha256 proven; `git apply --index` refused no hunk; `check-go` "no finding".
- STEP 1: done (section 4).
- STEP 2: done. Both generated files came out byte for byte. One finding, the STOP: with a pass the category finder answered 500 (`stop-1.md`).
- Ruling 1: done. Ruling saved by copy; `r5t-ruling-1.patch` (sha256 `5b5a6e4e619bbb0465004520d02135081b9f1c3ac92fc51069bf9f2a5b236e6d`) applied clean; the nine EXPECTED lines `OK`; decision 3 mended in `routes.md`.
- STEP 3: done (section 5).
- STEP 4: done: typecheck, lint, `bun run checks`, `check-go --at` ("no finding"), review.
- Not done here: the box a visitor sees (L5T), INC-2056 (R5K), INC-2062 (R5K).

## 2. Files changed

`git diff --name-only fccd552edce4570ef14fe3d5b65384d46b548a59` before this report's commit (this report adds one more):

```
docs/features/rate-dials.md
docs/features/routes.md
docs/governance/briefs/cursor-s5-h-ruling-1.md
docs/governance/briefs/cursor-s5-h.md
docs/governance/reports/cursor-s5-h.stop-1.md
e2e/find.spec.ts
e2e/helpers/address-key.ts
e2e/helpers/currencies.ts
e2e/robot-check.spec.ts
e2e/search.spec.ts
e2e/security-headers.spec.ts
roadmap.md
scripts/conformance/address-requests.test.ts
scripts/conformance/address-requests.ts
scripts/conformance/screening-hooks.txt
scripts/conformance/visitor-keys.test.ts
scripts/conformance/wired.test.ts
scripts/e2e-select.ts
src/features/permissions/door-permissions.generated.ts
src/lib/dials.ts
src/lib/robot-check.ts
src/routeTree.gen.ts
src/routes/api/categories.examples.test.ts
src/routes/api/categories.tree.test.ts
src/routes/api/feed.cards.ts
src/routes/api/feed.count.ts
src/routes/api/feed.ts
src/routes/api/i18n.lang.test.ts
src/routes/api/listings/alias.test.ts
src/routes/api/listings/assist.test.ts
src/routes/api/listings/draft.test.ts
src/routes/api/listings/identity.test.ts
src/routes/api/listings/photos.test.ts
src/routes/api/locations.country.test.ts
src/routes/api/locations.test.ts
src/routes/api/map/tiles.ts
src/routes/api/media/photo-links.test.ts
src/routes/api/media/photo-links.ts
src/routes/api/public/contact.test.ts
src/routes/api/public/contact.ts
src/routes/api/public/telegram.ts
src/routes/api/public/unsubscribe.test.ts
src/routes/api/publish.test.ts
src/routes/api/robot-check.test.ts
src/routes/api/robot-check.ts
src/routes/api/screen.test.ts
src/routes/api/search.ts
src/routes/api/upload/photo.test.ts
src/routes/sitemap.test.ts
src/server/ad-page.test.ts
src/server/ad-page.ts
src/server/ad-photo.ts
src/server/ad-share.test.ts
src/server/ad-share.ts
src/server/ad-view.test.ts
src/server/ad-view.ts
src/server/catalog-find.server.ts
src/server/catalog-find.test.ts
src/server/imports/route.test.ts
src/server/robot-check.server.test.ts
src/server/robot-check.server.ts
src/server/route.test.ts
src/server/route.ts
src/server/security-headers.test.ts
src/server/security-headers.ts
src/server/visitor-key.test.ts
src/server/visitor-key.ts
src/server/visitor-pass.test.ts
src/server/visitor-pass.ts
src/server/visitor-spend.test.ts
src/server/visitor-spend.ts
```

New files, proven by `git ls-files` (`--diff-filter=A`):

```
docs/governance/briefs/cursor-s5-h-ruling-1.md
docs/governance/briefs/cursor-s5-h.md
docs/governance/reports/cursor-s5-h.stop-1.md
e2e/helpers/address-key.ts
e2e/robot-check.spec.ts
scripts/conformance/visitor-keys.test.ts
src/lib/robot-check.ts
src/routes/api/robot-check.test.ts
src/routes/api/robot-check.ts
src/server/robot-check.server.test.ts
src/server/robot-check.server.ts
src/server/visitor-key.test.ts
src/server/visitor-key.ts
src/server/visitor-pass.test.ts
src/server/visitor-pass.ts
src/server/visitor-spend.test.ts
src/server/visitor-spend.ts
```

## 3. Behaviour contract

| Route or function | At the Base | Now |
| --- | --- | --- |
| `/api/feed` with a find, `/api/feed/count`, `/api/feed/cards`, `/api/search` (search and typing) | counted by the address hash; over: 429 `rateLimited`, `resetsAt` | counted by the visitor (pass, else address hash); over, with no pass, `x-robot-check: 1` and the check on: 429 `robotCheck`, `siteKey`, `resetsAt`; else as at the Base |
| `/api/catalog/find` | `catalog_search` given the address hash (typing: of `typing:<address>`) | the same without a pass; with one, the hash of `pass:<id>` (typing: of `typing:pass:<id>`); its refusal unchanged |
| ad page, ad photo | counted by the address as it came; `{kind:"rate"}`, 429 `rate limited` | counted by the visitor; refusals unchanged |
| `/api/media/photo-links`, signed out | counted by the address hash | counted by the visitor; refusal unchanged |
| ad view | `listingViewAddress` under the raw address; `listingViewAddressAd` under `<address>:<publicId>` | the address hash in both; the door's rate key unchanged |
| ad share | `listingShareAddress` under the raw address | the address hash; `p_rate_key` unchanged |
| error reports, Contact (network and e-mail), confirm, unsubscribe, map tiles, search-miss mark, Telegram, view session | a hash | the same value, from `visitor-key.ts` |
| `/api/robot-check` | none | GET `{siteKey}` or null; POST `{ok:true}` and the cookie; 400 `badShape`; 403 `robotCheckFailed`; 429 `rateLimited`; 503 `robotCheckOff`; 503 when Turnstile cannot be asked |
| security headers | `frame-src 'none'` | `frame-src` and `script-src` list `https://challenges.cloudflare.com` |
| `seedCurrency` (tests) | inserts | first removes a scratch currency of a dead run under the drawn code |

No screen sends `x-robot-check` yet, so every screen gets today's answers.

## 4. Censuses

- **consumers.** Every one on the brief's CONSUMERS line now takes `visitor-key`. By visitor: `feed.ts` (`spendVisitor`), `feed.count.ts`, `feed.cards.ts`, `search.ts` (two entries), `catalog-find.server.ts` (`visitorKey`), `ad-page.ts`, `ad-photo.ts`, `photo-links.ts`. By address: `error-reports.ts`, `contact.ts`, `contact.confirm.ts`, `unsubscribe.ts` (through the boundary's `addressKey`), `map/tiles.ts`, `ad-view.ts`, `ad-share.ts`, the search-miss mark. By subject: `contact.ts` (e-mail), `telegram.ts`, `ad-view.ts` (session).
- **definition.** Grep of `spend(`, `spendVisitor(`, `p_rate_key`, `p_who`, `consumeRate(` and `key: "…"` over `src/`: every signed-out key comes from `visitor-key.ts`; the other `spend` calls pass a user id, a listing id or `"site"`. Of the doors given a visitor's key only `catalog_search` checks its form (`supabase/migrations/20261229100000_6d0c2b8f-7e41-4a95-b3c8-1f5a90e7d264.sql`:236).
- **callers after the ruling.** `rg -n 'visitorKey\(|passKeyOf' src e2e scripts`: `visitorKey` is called by `catalog-find.server.ts`:60 and `visitor-spend.ts`:23; the rest are `visitor-key.test.ts`, `e2e/helpers/address-key.ts`:15 and `e2e/robot-check.spec.ts`. Nothing reads the `pass:` prefix of a key; `pass:abc` in `route.test.ts`:790 and `visitor-spend.test.ts`:63 is a mock's key.
- **tests.** Section 5.
- **lists.** `screening-hooks.txt`, `address-requests.test.ts`'s exact list, `wired.test.ts`, `scripts/e2e-select.ts` area `robot-check`, `routeTree.gen.ts`, `door-permissions.generated.ts`, `rate-dials.md`, `routes.md`.
- **old-file-readers.** `git grep -n "clientAddress\|hashAddress" fccd552ed -- src e2e scripts`: the source files of CONSUMERS, `catalog-find.server.ts`, their tests and `address-requests.ts`:10. After: `address-requests.ts`:10 (a comment), `visitor-key.ts` (a private `clientAddress`), and local `hashAddress` helpers in `ad-share.test.ts`, `ad-view.test.ts`, `catalog-find.test.ts`. Neither name is exported.
- **second-readers.** `limits_reached_read` groups by the key and answers no key; a pass counts as one key.
- **chunk-graph.** 448 client files on both trees; two grew (first-download).
- **environments.** `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`, `VISITOR_PASS_SECRET`, each optional.
- **mechanisms.** `link-token.ts`, `upstream.ts`, `stand-in.ts`, `dials.ts`, `route.ts`, read before the patch was applied.
- **first-download.** Measured on `063505234` against a lock-exact Base build: entry 141.2 KiB unchanged; `wizard` chunk +39 gzip bytes (the `robotCheckAddress` entry of `DIALS`); `use-may-call` +9 (the route's line of the door permissions); 44 pages +0.1 or +0.2 KiB; smallest margin 0.5 KiB (`/auth`, `/offline`); no ceiling moved. The ruling changes no client code; the budget check passed on the final tree with 0 NEAR.
- **premises.**
  - (1) `git grep -n "visitor-key\|robot-check"` on `origin/dev` before the apply: nothing.
  - (2) On the Base with the patch's two test files and the census: SH-3, VW-2, VW-4, VW-5 fail; VKC-1 names `catalog-find.server.ts`:32, :34, :35.
  - (3) Below.
  - (4) RBT-1 passes on both projects.
  - (5) INC-2056 not touched.
- **callee-codes.** `verifyRobotToken`: `passed` → 200 and the cookie; `failed` → 403; `off`, or no secret → 503 `robotCheckOff`; throws → 503. `spend`: each site keeps its Base handling of a throw.
- **whole-app-calls.** Dial census and route census: affected, pass. Failure crawl: not affected. Semgrep: pass.
- **gate-reach.** Holds. **seeded-gates.** None. **user-cases.** No screen changes. **permission-owner.** Not applicable.
- **queued.** `rg -n "cursor-s5-h|R5T|INC-2049|INC-2055"` at STEP 1: this brief, `roadmap.md` line 3, and `cursor-s5-g`'s records, which leave both findings to this lane.
- **callers of the helpers.** `seedCurrency`: `exchange-rates.spec.ts`, `find.spec.ts`. `addressKeyOf` of the new helper: `find.spec.ts`, `search.spec.ts`, `robot-check.spec.ts`.

Premise (3), the control, ran on the harness's backend (ethio-staging). A scratch copy's `scratchCountryCode` got one first line returning `process.env["PROBE_CODE"]` when set, so one chosen code reached the unchanged `seedCurrency`. The script, without its imports:

```ts
const db = adminClient();
const country = await scratchCountryCode();
const code = `${country}N`;
const stale = { code, name_en: `e2e-currency-stale-${code}`, minor_units: 2 };
try {
  await db.from("currencies").insert(stale); // no error
  const again = await db.from("currencies").insert(stale); // the Base's case
  process.env["PROBE_CODE"] = country;
  const seeded = await seedCurrency();
  const rows = await db.from("currencies").select("code, name_en").eq("code", code);
  // seeded === code, one row, not the stale name
} finally {
  delete process.env["PROBE_CODE"];
  await destroyCurrency(code);
}
```

```
[probe] a second insert as at Base: 23505
[probe] seeded QUN; rows [{"code":"QUN","name_en":"e2e-currency-local-QUN"}]
[probe] rows after cleanup: 0
```

## 5. Tests

- **Added:** VK-1 to VK-7, VPS-1 to VPS-7, VSP-1 to VSP-4, RBK-1 to RBK-6, RCR-1 to RCR-7, RT-42 to RT-44, VKC-1 to VKC-4 (VKC-4 is the planted bypass), RBT-1 to RBT-3, and one case in `catalog-find.test.ts` (with a pass the counter is handed a hash).
- **Changed, as the brief names:** (a) 20 files' mocks moved to `@/server/visitor-key`; (b) SH-3, VW-2, VW-4, VW-5 expect hashes; three address cases moved to VK-1 to VK-3; SHD-1 and CSP-1 expect the frame source; CF-ADDR-1's exact list gains the route.
- **Changed by ruling 1 (this lane's own):** VK-5 compares hashes; VPS-3 and RBT-3 forge the mac's first character; RBT-3 reads the pass's counter by `passKeyOf` and the finder twice; five test files make their secrets with `randomBytes`.
- **Red first, ruling 1:** with `1a8bb5b18`'s `visitor-key.ts` under the new tests, VK-5, VK-7 and the finder's case fail (`Tests 3 failed | 8 passed (11)`). In the browser, the red is the STOP's probe: 500 `badRateInput` on both finder reads with a pass. RBT-3 now reads 200 on both.
- **Unit, final tree:** `bunx vitest run src/server src/routes scripts/conformance/visitor-keys.test.ts scripts/test-ids.test.ts`: `Test Files 160 passed (160)`, `Tests 1274 passed (1274)`. At the STOP, on `063505234`: `src/server src/routes scripts` `2659 passed | 1 skipped (2660)` and `census` `228 passed (228)`. The whole unit set runs in `checks`.
- **Browser, final tree:** `e2e/robot-check.spec.ts` whole, `mobile-360` and `desktop-1280`, `--retries=0`: `6 passed (12.6s)`; `[ssr-error]` lines: 0.
- **Browser, at the STOP, on `063505234`:** robot-check, find, search, exchange-rates and security-headers whole, both projects: `96 passed (8.0m)`; `[ssr-error]`: 0.
- `bun run typecheck` exit 0; `bun run lint` exit 0.
- `checks (fast): 28 PASS · 0 FAIL · 1142s`
- `checks: 40 PASS · 0 FAIL · 30 NOT RUN · 1250s`. NOT RUN:
  - GitHub only (17): `scope` (2), `lovable-guard-ran` (1), `red-law` (2), the `e2e` merge and verdict steps (6), `promote` (4), the SARIF upload and its warning (2).
  - Dependencies already installed (6): `Install dependencies` of build-and-check, bundle-budget, changed-tests, component-tests, dependency-audit, i18n-usage-map.
  - Staging parity preflight (4): the script never holds the staging credentials.
  - Pinned linux binary on darwin/arm64 (2): `actionlint`, `gitleaks`.
  - A fetch that would make the clone shallow (1): dev's job times.
- J-audit (`e2e/**` changed): each RBT test has its own random address tag; `afterEach` removes the rows under that tag and under both of every pass's keys; RBT-2 and RBT-3 set a counter for their own tag only; no real row, `.first()`, `waitForTimeout` or `test.only`.

## 6. K2 — siblings that bypass the mechanism

Greps: `rg -n 'createHash\("sha256"\)' e2e`, `rg -n 'addressKeyOf =' e2e src`, `rg -l 'timingSafeEqual|createHmac' src/server`, VKC-1.

- `e2e/helpers/find-scene.ts`:22 and `e2e/error-reports.spec.ts`:50 keep their own address-key hash (lane R5K).
- `src/server/visitor-pass.ts` signs and compares as `src/server/mail/link-token.ts` does, a second copy of that form, as the brief asked.
- VKC-1 finds no other source file that reads an address header.

## 7. Allowlists and guards

- `scripts/conformance/screening-hooks.txt`: 97 → 98 lines; the new line is `route#src/routes/api/robot-check.ts | no-content | checks a robot check's token and sets the visitor's own pass; it stores no text or file of a person`.
- No `*-allowlist.*` file changed (`git diff --stat` over them is empty).
- New guard `visitor-keys.test.ts`, no allowlist, named in `wired.test.ts`. `e2e-select --self-test`: PASS in `checks`.

## 8. Strings

None.

## 9. Migrations

None.

## 10. Departures

- **STOP 1 and ruling 1.** The patch's pass key (`pass:<id>`) was refused by `consume_catalog_find_rate`. Ruling 1 (option B at the helper) replaces contract 1's sentence: a pass is counted under the sha256 of `pass:<id>`.
- **`routes.md` (ruling 1, decision 3).** In my words, the `/api/robot-check` row's refusal column now reads: 400 `badShape`; 403 `robotCheckFailed`; 429 `rateLimited`; 503 `robotCheckOff`, or Turnstile not asked.
- The pull request was opened as a draft at the STOP (rule 00) and is marked ready after this push.
- A second, report-only push follows when CI is green (rule 00 step 10), after the brief's one push of code and report.
- The brief's SCOPE names `scripts/e2e-select.test.ts`; it needed no change. Its `src/lib/` note says "the dial registry alone"; contract 9 also adds `src/lib/robot-check.ts`.
- The brief's OWED RUN ran five spec files whole, as written; rule 20 would run changed ids only.
- Premise (3) ran on ethio-staging, not a local stack: rule 50 lets only `db:proof` talk to a local one.
- One compound command of mine was refused by the `beforeShellExecution` hook (it named the E2E env file). I did not read the file.
- For the red-first run I wrote the old `visitor-key.ts` from `git show` and restored it from the index the same way.
- Scratch under `/tmp/ethio-scratch/cursor-s5-h/` is the operator's to remove.

## 11. CI

The Base, read at STEP 0 from `ci-evidence` (conclusion SUCCESS, commit equals the Base):

```
- Commit: `fccd552edce4570ef14fe3d5b65384d46b548a59` (short `fccd552`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2027-01-02T09:28:21Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53275214969
```

`origin/dev` moved to `daa463b4f` during the task (Lovable's L5W, five account files; none in this lane's diff). Its CI: SUCCESS, run 53287093309. No merge or rebase was made.

The draft run on `1a8bb5b18`: SUCCESS, lanes skipped (draft), run 53284183474.

This lane's run, on the ready pull request (`90a4df1e9`: the code of `27bc295a8` and this report; run 53290589337), from `branches/cursor/s5-h/ci-status.md`:

```
- Commit: `90a4df1e913f7b522fd97779aadcb1244c7a95bf` (short `90a4df1`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2027-01-02T11:52:29Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53290589337
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-89f243d5a6b0… (0 read)
```

`gh pr checks 322`: 46 pass, 0 fail, 3 skipping (`Promote to main`, and the `E2E lanes` and `Lovable branch guard` entries of runs that judge nothing here). The repeat lane repeated 48 of 48 tests. Errors outside any test: none.

While the run started, `gh pr checks` showed two fails (`E2E (Playwright, ethio-staging)`, `Promote to main`): both belonged to run 53290587579, the draft-push run that marking the request ready cancelled (rule 40 class (d)). No re-run was made. No red of an earlier turn needed a fix.

Two tests failed once and passed on retry (non-gating):

- `webkit-1280` `sage-tiers.spec.ts` STG-1: `page.goto` of a category page never reached `load` in 60 s; the page had drawn its cards.
- `mobile-360` `admin-guides.spec.ts` AG-1, part 2: the staff gate's read of the session failed on `net::ERR_FAILED` requests to Supabase (INC-1382).

## 12. Limits

- INC-2062: a wrong `TURNSTILE_SECRET_KEY` answers every visitor 403 `robotCheckFailed` with no line naming the cause. Open, lane R5K.
- The check is off on every deploy until its three values are set, and no screen asks for it until L5T. With Cloudflare's test keys it passes everybody.
- A pass lives a day and cannot be taken back sooner than a change of its secret.
- Rows kept under an address as it came stay up to 31 days.
- `gitleaks` and `actionlint` are CI's. The `@webkit` test of `search.spec.ts` was not run in WebKit here.
- `find.spec.ts` and `search.spec.ts` were not run locally after the ruling (not owed); CI's run passed.
- The two tests that passed on retry (section 11) are in files this lane does not change. Nothing in their bodies names a path this turn changed; CI's ledger holds them.

## 13. Findings

- `docs/features/rate-dials.md`'s table lists no find, search, contact or Telegram dial; `docs/features/routes.md` has no row for `/api/search` (known and left by the brief).
- Correction to `stop-1.md`: it gave "no migration in this lane" as the reason the parity preflight did not run; `checks` says the script never holds the staging credentials.
- Correction to `stop-1.md`: it said no `any` in added lines; the generated `src/routeTree.gen.ts` adds one `as any`, the generator's own output.

## 14. Records

- `DEC — DEC-880 (the operator, 30 December 10:02 New York: "build the check now").`
- `INC — INC-2049 closed by this lane's code, its old rows leaving by the prune within 31 days.`
- `INC — INC-2055 closed.`
- `INC — INC-2056 (by its number; lane R5K, before launch) open.`

Ruling 1's words, copied by script:

```
- INC-2061, the supervisor's slip S1665 (class: a key's form is changed where it is made while a door checks the form; INC-2016 was the first). CAUSE: read: `src/server/visitor-key.ts`:43: the patch kept a pass as the text `pass:<id>`; read: `supabase/migrations/20261229100000_6d0c2b8f-7e41-4a95-b3c8-1f5a90e7d264.sql`:229: `consume_catalog_find_rate`, whose first statement raises `badRateInput` for every key that is not 64 hex characters. The patch was the supervisor's; your stop was right, and so is your reading of it. FIX: at the one home of the keys, not at the one caller: `visitorKey` answers the sha256 of `pass:<id>` (of `<scope>:pass:<id>` with a scope), the form `addressKey` already has, so no door, today's or a later one, is handed another form. Your option A would mend the finder alone and leave the next door that checks the form to fail the same way. PREVENTION: VK-7 (added by the patch) holds the one form for every key the helper makes; the finder's unit case and RBT-3's two finder reads hold the door's side; the supervisor's gate `key-form.py` (added today, run before every patch leaves) refuses a key helper that answers anything but a hash; proven on the patch that slipped (refused).
4. MINOR 5 is INC-2062 (class: a wrong secret answered to the visitor as the visitor's failure, with no line that names the cause; DEC-464), open, owner lane R5K. It is not mended here. Name it under Limits by its number and one line.
```

- `register row — | — | A limit on what a signed-out visitor reads protects the service without locking out the people behind the same address, and no key a visitor is counted under is the address as it came (a visitor's keys and the robot check) | src/server/visitor-key.ts (every key, 64 hex characters), src/server/visitor-pass.ts (the signed pass), src/server/robot-check.server.ts (Cloudflare Turnstile), src/server/visitor-spend.ts, src/routes/api/robot-check.ts; a route asks by a rate entry key: "visitor", challenge: true | scripts/conformance/visitor-keys.test.ts (VKC-1 to VKC-4), VK-7 | none | a new verifier user takes the box's token and this module; a market, language or currency changes nothing | INC-2049, INC-2061; the box is lane L5T's |`
- `changelog — 2027-01-02 — Stage 5 lane R5T (DEC-880): a visitor over a find or search limit can be asked for the Cloudflare Turnstile check and reads again under a signed day pass; every visitor key comes from one helper and is a hash (INC-2049); a dead run's scratch currency is removed before a seed (INC-2055). The check is off until its three server values are set.`
