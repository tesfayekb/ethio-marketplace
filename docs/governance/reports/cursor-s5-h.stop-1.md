STOP — cursor-s5-h STEP 2: with a pass, the category finder answers 500 (a caller the database refuses)
DONE: steps 0, 1 (census below), 2, 3, and of step 4 typecheck, lint, checks, the GO check at the Base and the review
LEFT: the ruling and its fix; the pull request marked ready (so the lanes run); the final report
CI: the Base, from `ci-evidence` (`docs/tracking/ci-status.md`); no run of this branch had been made when this was written

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `fccd552edce4570ef14fe3d5b65384d46b548a59` (short `fccd552`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2027-01-02T09:28:21Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53275214969
```

FILES: `git diff --name-only fccd552ed` before this report (69)

```
docs/features/rate-dials.md
docs/features/routes.md
docs/governance/briefs/cursor-s5-h.md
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

Review: READY · 0 BLOCKER · 1 MAJOR · 5 MINOR · on 0635052 · tree d018d51c149f7cb707bb7cd2fce153de66c6259f

(READY is rule 80's word for "no BLOCKER". It does not mean this may be merged: do not merge until the MAJOR is ruled.)

## The question

**What happens.** The patch counts a pass holder under `pass:<id>` (`typing:pass:<id>` while typing) and hands that key to `catalog_search` (`src/server/catalog-find.server.ts`). The database takes a hash alone: `consume_catalog_find_rate` raises `badRateInput` unless the key matches `^[a-f0-9]{64}$` (`supabase/migrations/20261229100000_6d0c2b8f-7e41-4a95-b3c8-1f5a90e7d264.sql`:236). So every `GET /api/catalog/find` from a browser that holds a pass answers 500, for the pass's whole day. The posting finder and the search box's category matches both read that route.

**The rule.** `.cursor/rules/00-protocol.mdc`: "These are STOPs: … a caller the schema would refuse". Contract 7 says this key "count[s] by visitor and keep[s] [its] own refusal"; with a pass it does neither. The brief's STEP 2 forbids editing the patch.

**Why nothing is red.** The unit tests mock the database call, and RBT-3 reads `/api/search`, never the finder.

**Reach today: none.** No pass can be earned until the three values are set, and no screen draws the box until L5T.

**Proof** (one-off probe through `bun run e2e:local`, `mobile-360`, run from `/tmp/ethio-scratch/cursor-s5-h/probe`):

```
[probe] finder without a pass: 200
[probe] pass asked: 200
[ssr-error] /api/catalog/find [incident 7e96da1f-a2a8-41f1-be0c-437d0121de95] Error: catalog search: badRateInput
[probe] with a pass /api/catalog/find?q=car&lang=en: 500 {"error":"server error","incident":"7e96da1f-a2a8-41f1-be0c-437d0121de95"}
[ssr-error] /api/catalog/find [incident 5aaf0a31-6674-4a73-afc4-8183bfb7481d] Error: catalog search: badRateInput
[probe] with a pass /api/catalog/find?q=car&lang=en&for=typing: 500 {"error":"server error","incident":"5aaf0a31-6674-4a73-afc4-8183bfb7481d"}
```

**The ruling asked for.** I recommend A.

- **A (no migration, three files, all in the brief's SCOPE).** In `src/server/catalog-find.server.ts`, when the visitor has a pass, hand the door `subjectKey(visitor.key)`. Address keys keep their value, and each pass is still counted alone. Add one case to `src/server/catalog-find.test.ts` (with a pass the key is 64 hex characters) and one browser assertion in `e2e/robot-check.spec.ts` (with a pass the finder answers 200).
- **B.** `visitorKey` answers a hash for a pass too. This changes contract 1, VK-5 and RBT-3's counter read.
- **C.** A migration that loosens the door. The brief's `no-migration` flag forbids it.

## Census (STEP 1)

- **consumers.** Every one on the CONSUMERS line is in the patch and now takes `visitor-key`. By visitor: `feed.ts` (`spendVisitor`), `feed.count.ts`, `feed.cards.ts`, `search.ts` (two entries), `catalog-find.server.ts` (`visitorKey`), `ad-page.ts`, `ad-photo.ts`, `photo-links.ts`. By address: `error-reports.ts`, `contact.ts` (network entry), `contact.confirm.ts`, `unsubscribe.ts` (all four through the boundary's `addressKey`), `map/tiles.ts`, `ad-view.ts`, `ad-share.ts`, the search-miss mark in `search.ts`. By subject: `contact.ts` (e-mail), `telegram.ts`, `ad-view.ts` (session).
- **definition.** Read by grep of `spend(`, `spendVisitor(`, `p_rate_key`, `p_who`, `consumeRate(` and `key: "…"` over `src/`. Every signed-out key comes from `visitor-key.ts`. The other `spend` calls pass a user id, a listing id or `"site"`. VKC-1 reads 0 findings, so no other source file names an address header. Of the doors given a visitor's key, only `catalog_search` checks its form; `consume_rate_limit` takes any text.
- **tests.** VK-1–6, VPS-1–7, VSP-1–4, RBK-1–6, RCR-1–7, RT-42–44, VKC-1–4 pass in the unit run; RBT-1–3 pass on both projects. RED LAW (a): `rg -l -F 'clientAddress: ()' src | wc -l` reads 20 on the Base and 0 after. (b): SH-3, VW-2, VW-4, VW-5 expect hashes; the three address cases are now VK-1–3.
- **lists.** `screening-hooks.txt` (`screening-hooks.test.ts`), `address-requests.test.ts` exact list (CF-ADDR-1), `wired.test.ts`, `scripts/e2e-select.ts` area `robot-check` (`--self-test`, PASS in checks), `routeTree.gen.ts` and `door-permissions.generated.ts` (both regenerated byte for byte: `bun run build` and `bun scripts/doors/door-types.ts` left no diff), `rate-dials.md`, `routes.md`.
- **old-file-readers.** `git grep -n "clientAddress\|hashAddress" fccd552ed -- src e2e scripts`: the source files of CONSUMERS, `catalog-find.server.ts`, their tests and `address-requests.ts`:10. After the patch, `git grep` answers: `address-requests.ts`:10 (a comment), `visitor-key.ts`:22 and :34 (a private `clientAddress`), and local `hashAddress` helpers in `ad-share.test.ts`, `ad-view.test.ts`, `catalog-find.test.ts`. So the READERS line's "stand in no source file" holds for exports, not for the text.
- **second-readers.** `limits_reached_read` (`20261230180100_…sql`) groups by `r.key` and answers no key; a pass counts as one key.
- **chunk-graph.** 448 client files on both trees. Two grew (below), so "no client code changes" is not quite right.
- **environments.** `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`, `VISITOR_PASS_SECRET`; each optional. No build option changes.
- **mechanisms.** `link-token.ts`, `upstream.ts`, `stand-in.ts`, `dials.ts`, `route.ts` read before the patch was applied.
- **first-download.** Base built lock-exact (`bun install --frozen-lockfile`) from `/tmp/ethio-scratch/cursor-s5-h/base`. Entry 141.2 KiB, unchanged. `wizard` chunk +39 gzip bytes (the `robotCheckAddress` entry of `DIALS`); `use-may-call` chunk +9 gzip bytes (the `/api/robot-check` line of the door permissions). Every other difference in those two is a renamed hash. 44 pages read +0.1 or +0.2 KiB (the two at +0.2: `/post_/$listingId`, `/my-listings_/$listingId_/edit`). Smallest margin 0.5 KiB (`/auth`, `/offline`), so no ceiling moves.
- **premises.**
  - (1) `git grep -n "visitor-key\|robot-check"` on `origin/dev` before the apply: nothing.
  - (2) Red first, on the Base with the patch's two test files and the census laid over it: SH-3, VW-2, VW-4, VW-5 fail; VKC-1 names `catalog-find.server.ts`:32, :34, :35 (VKC-2 and VKC-3 also fail, their files being absent).
  - (3) PROBE-2, output and method below.
  - (4) RBT-1 passes on both projects. CI's lanes set `E2E_FAKE_TRANSLATE` (`local-backend-proof.yml`:200).
  - (5) INC-2056 not touched; VK-1 holds the key's form.
- **callee-codes.** `verifyRobotToken`: `passed` → 200 and the cookie; `failed` → 403; `off`, or no secret → 503 `robotCheckOff`; throws → 503. `spend`: sites keep their Base handling of a throw. `catalog_search` raising on a pass key is the question above.
- **whole-app-calls.** Dial census: affected (one dial), passes. Route census: affected (one route), passes. Failure crawl: not affected. Security lints (Semgrep): pass.
- **findings.** Below.
- **gate-reach.** Holds, see premise (4). **seeded-gates.** None. **user-cases.** No screen changes. **permission-owner.** Not applicable.
- **queued.** `rg -n "cursor-s5-h|R5T|INC-2049|INC-2055"`: this brief, `roadmap.md` line 3, and `cursor-s5-g`'s brief, ruling 2 and report, which leave both findings to this lane.
- **callers.** `seedCurrency`: `exchange-rates.spec.ts`:54 and `find.spec.ts`:113 are the two call sites (inside helpers). `addressKeyOf` of the new helper: `find.spec.ts`, `search.spec.ts`, `robot-check.spec.ts`.
- **STEP 0.** `fccd552ed` is an ancestor of `origin/dev`; dev's tree is `daca3a2875cceb0ff9888abc61819416a9fe12fe`, the supervisor's. Brief sha256 `f278f1f11e585b493af1046817e6986538d3bc2f97a9f69b124e3630927322aa`; patch sha256 `4af0b1d99e2f8d1ab8d264b024659d4db1d3fa08c5d5994cdb0f173e522656c2`; `git apply --index` refused no hunk. GO check at STEP 0 and `--at fccd552ed`: `[check-go] no finding`.

## Premise (3): the control

It ran on the E2E harness's backend (ethio-staging), not a local stack: rule 50 lets only `db:proof` talk to a local one. The scratch copy's `scratchCountryCode` got one first line, `if (process.env["PROBE_CODE"]) return process.env["PROBE_CODE"];`, so that one chosen code reached the unchanged `seedCurrency`. The script, without its imports:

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

## Checks

- `bun run typecheck` and `bun run lint`: exit 0.
- `bunx vitest run src/server src/routes scripts`: `Test Files 400 passed (400)`, `Tests 2659 passed | 1 skipped (2660)`.
- `bunx vitest run census`: `Test Files 76 passed (76)`, `Tests 228 passed (228)`.
- Browser, the OWED RUN (five spec files whole, `mobile-360` and `desktop-1280`, `--retries=0`): `96 passed (8.0m)`; `[ssr-error]` lines in that log: 0. The `@webkit` test of `search.spec.ts` was not run in WebKit here.
- `bun run checks`: `checks: 40 PASS · 0 FAIL · 30 NOT RUN · 1197s`. NOT RUN, by kind:
  - GitHub only: `scope` (2), `lovable-guard-ran`, `red-law` (2), the `e2e` merge and verdict steps (6), `promote` (4), the SARIF upload and its warning.
  - Dependencies already installed: the seven `Install dependencies` steps, and `e2e-preflight`'s cache steps (2).
  - Pinned linux binary on darwin/arm64: `actionlint`, `gitleaks`.
  - A fetch that would make the clone shallow: dev's job times.
  - Staging parity preflight (no migration in this lane).

## The review (rule 80)

1. **Scope.** The patch's 67 paths plus the brief and `roadmap.md` line 3. None outside. `src/lib/robot-check.ts` is in contract 9, though SCOPE's `src/lib/` note says "the dial registry alone".
2. **Behaviour.** MAJOR, the question above. Otherwise as the contracts say: a caller without `x-robot-check` gets the Base's 429.
3. **Banned patterns.** None in added lines (`as unknown as`, `any`, `@ts-`, `.only(`, `waitForTimeout`, `.first()`). MINOR 2 below.
4. **One mechanism.** Siblings under section K2.
5. **Tests.** MINOR 1; no test asks the finder with a pass (part of the MAJOR).
6. **Migrations.** None.
7. **Docs.** MINOR 3 and 4. No string, no deletion, no allowlist line.
8. **Security.** Both bodies and the cookie are checked at the boundary; no provider text reaches a caller. MINOR 5.

## Findings

- **MAJOR.** `src/server/catalog-find.server.ts` (the `visitorKey` line): the finder with a pass, above.
- **MINOR 1.** `src/server/visitor-pass.test.ts`, VPS-3: `mac.slice(0, -2) + "AA"` equals the true mac when its last ten bits are zero, about 1 run in 1,024, and the test then fails. `e2e/robot-check.spec.ts` RBT-3's forged value has the same shape at about 1 in 65,536. By reading, not seen.
- **MINOR 2.** `robot-check.test.ts`, `robot-check.server.test.ts`, `visitor-pass.test.ts` use secret-shaped literals (`"pass-secret"`, `"unit-secret"`); rule 50 asks for `randomBytes`.
- **MINOR 3.** `docs/features/rate-dials.md`:34 still reads `<address>:<publicId>` for `listingViewAddressAd`; it is the hash now.
- **MINOR 4.** `docs/features/routes.md`, the `/api/robot-check` row: the refusals sit in the success column, and 400, 429 and Turnstile's 503 are not listed.
- **MINOR 5.** A wrong `TURNSTILE_SECRET_KEY` answers every visitor 403 `robotCheckFailed`, and the only log is Turnstile's 200 line (`src/server/robot-check.server.ts`, the `success` read).
- **Known and left (the brief's).** `rate-dials.md`'s table lists no find, search, contact or Telegram dial; `routes.md` has no row for `/api/search`.

## K2: siblings left

`e2e/helpers/find-scene.ts`:22 and `e2e/error-reports.spec.ts`:50 keep their own address-key hash (lane R5K). `src/server/visitor-pass.ts` signs and compares as `src/server/mail/link-token.ts` does, a second copy of that form, as the brief asked.

## Departures

- The OWED RUN ran five spec files whole, as the brief says; rule 20 would run changed test ids only.
- The premise (3) control ran on ethio-staging (above).
- Scratch copies under `/tmp/ethio-scratch/cursor-s5-h/` (`base`, `probe`, logs) are yours to remove.
- One compound command of mine was refused by the `beforeShellExecution` hook (it named the E2E env file). I did not read the file; I checked the three variable names in the form rule 50 gives.

## Limits

- No lane has run: a draft pull request skips them. `gitleaks` and `actionlint` are CI's.
- The check is off on every deploy until its three values are set, and no screen asks for it until L5T. With Cloudflare's test keys it passes everybody. A pass lives a day. Rows kept under a raw address stay up to 31 days.

## Records (for the records turn; no numbers)

- `INC — a visitor's pass key reaches a door that takes a hash alone (consume_catalog_find_rate): the category finder would answer 500 to every pass holder; found before merge, lane cursor-s5-h, STOP.`
- `DEC — the brief's RECORDS (DEC-880; INC-2049 and INC-2055 closed; INC-2056 open, lane R5K; the register's row; the changelog line) wait for the ruled fix.`
