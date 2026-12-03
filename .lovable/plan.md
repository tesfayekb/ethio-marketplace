# Close-out bundle L11b, L12, INC-1466 — plan (base b085c2146, branch lovable/next)

Base check: head b085c2146, no change from base. Nothing was changed this turn.

## Part A — L11b

**1. Hand-fills move to `tv`.** One way for all eight modules: each one takes `tv` beside `t`, through one shared type, `Translate = Pick<I18nValue, "t" | "tv">`, kept in `src/i18n/read-with-values.ts`. Callers pass `useI18n()` as it is (`priceLine(row, i18n)`), never two loose functions. This applies to select-list (its `countLabel`/`maxLabel` props become keys plus `tv`), monetisation-order, my-listing (`actionOutcomeText`, `bulkNotice`), state-line, deal-lines and price-line. `page-head.ts` runs on the server before the provider exists, so it calls `readWithValues` directly with its `base` catalogue as both `own` and `english`. `page-head-client.ts` takes `tv`. The build lists each caller and its test with `rg` before editing.
FINDING: `src/features/ad-page/address.ts` is not a hand-fill. `/\p{M}+/gu` is a false hit (see 5). It needs no move: only the census changes.

**2. Messages whose words change with the number.** These are the keys in A2 of the plan at 9e6145b29, read again at this base: about 75 keys. Each gets new keys `<key>.one` and `<key>.other` (D5), and the old key leaves both catalogues once nothing reads it. The build turn's first commit is the full table (key, today's English, new English for one and other), generated from the locale files by script. The sandbox reads the English, so nothing is retyped. Amharic comes from you, byte for byte. Keys with two counts take labels, the L11a form, so no word changes with a number:
- `post.where.planLine`: "Cities: {used} of {max} · Regions: {regions}"
- `admin.ai.days.total`: "Days: {days} · Calls: {calls}"
- `admin.attributes.coverage.tooltip`: "Options covered: {count} of {total}"
- `admin.attributes.merge.confirm`: "Merging — options: {n} · categories: {m}"
- `post.assist.triesLeft`: "Tries left: {left} of {max}"
- `admin.listings.history.more`: "Changes shown: {shown} of {total}"

**3. Numbers passed as text.** Values that are not quantities are passed as `String(...)`: versions (Version {n}), years, public ids, codes, page and step numbers where the design keeps digits as written, and the countdown "{count}/240" (stays a number). The build lists every site from `rg` over the `tv(` values objects. Each site is a value named `version|year|id|code|step|page`.

**4. One stand-in for the translation hook in tests.** File: `src/test/i18n-stand-in.ts`, with `i18nStandIn(catalogue?)`. It returns `{ t, tv, has, language: "en", … }`. `tv` calls the real `readWithValues`:
- with a catalogue: `own = english = (k) => catalogue[k]`
- with no catalogue (the key answers itself): `own = (k) => k`, english undefined
Files that move: the 240 test files that mock the hook with `vi.mock` (of the 242 that name it, the rest render the real provider). Only files whose component calls `tv` after Part A must move in this bundle (the build counts them). The rest move too, to keep one way.
Census: `src/test/i18n-stand-in.census.test.ts` (ISC-1/2). It refuses a `tv:` property or a `tv =` written inside a test file other than the stand-in. Planted proof: a file with `{ t, tv: (k) => k }` fails, and a file using `i18nStandIn()` passes.

**5. Census fix.** `REGEX_PLACEHOLDER = /\\\{[A-Za-z]\w*\\?\}|(?<!\\[pPu])\{[A-Za-z]\w*\}/`. A `{name}` preceded by `\p`, `\P` or `\u` is a property, not a placeholder. Planted proofs: `.replace(/\p{M}+/gu,"")` is not a hand-fill, and `.replace(/\{count\}/g, n)` is one.
Once no line is left: the allowlist file is deleted (and listed in intentional-deletions, by your text). Clause (c) becomes "every hand-fill fails, no allowance". MVC tests assert `handFillsOf` over `src/` equals `[]`. `.prettierignore:95` leaves (the line is mine to remove, being the file's own; the 94 comment is reworded to name only the logical-directions file).

**6. Readers outside `src/`.** The build `rg`s every changed key across `e2e/` and `scripts/` and lists each hit by file and test id. Seen so far: `e2e/ad-page.spec.ts:278` (feed.views, adPage.counts.*) and `e2e/my-listings-page.spec.ts:807` (myListings.bulk.title). Specs move to the `.one/.other` key by count. A hit under `e2e/helpers/` is named and stops there.

**7. First downloads.** Not measured: a build writes output, which plan mode forbids. The build turn's first step, before any edit, runs `bun run build` and `scripts/check-bundle-size.mjs` at b085c2146 and reports every page against its ceiling. The earlier ruling-2 build timed out in this sandbox; if it does again, I say so.

## Part B

**8. Touch size.** The kit's grammar takes the keys as they are: three cells split on `|` (no key or reason holds a `|`), and every `until` is `DEC-537` or `2027-04-24`. One difference: the kit's `readAllowlist` needs the found keys, for its stale check. The census therefore passes `found.map(f => `${f.file}#${matchedText}`)` and `judge` matches by key. The constant and the local `readAllowlist` (line 309, not 365, at this base) leave. The new file is `src/components/ui/touch-size-allowlist.txt`. Its `.prettierignore` line: `src/components/ui/touch-size-allowlist.txt`.

**9. input-otp.** Confirmed: `allowanceLines` takes `/^(?:INC|DEC)-\d+$/`, so `DEC-541` is valid. Lines 3–6 change only their `until`.

## Part C — L12 (INC-1462)

**10. Causes and shared pieces.**
- `/admin/audit` svg-img-alt: `audit-page.tsx:54` has `role="img"` and no name. The fix is `aria-label` from an existing summary key, or a new key (English from me). Only screen: the audit log.
- `/dev/primitives` definition-list: `DetailPanel` (`src/components/shell/detail-panel.tsx:82`) puts the hint `<p>` inside the `<div>` group of a `<dl>`. The fix moves the hint inside `<dd>`. Every DetailPanel screen changes (the build lists them by `rg DetailPanel`), with no visible change.
- `/c/$slug` list and listitem: the feed grid (`src/components/marketplace/feed.tsx:67, :288`) and/or `feed-fallback.tsx:29`. The likely cause is a non-`li` child or an `aria-hidden` list. This is not confirmed: the line does not name the node, and the sandbox cannot run the audit. The build confirms it from CI's crawl detail before editing. Every page drawing the feed (home, category, search) changes.
- Colour contrast, three lines (35, 19 and 2 places): the cause is not confirmed. `--muted-foreground` #4A515A on `--background` #EEF3EF is about 7:1, so the token itself passes. The likely cause is an opacity variant or a state colour in a shared console piece (DataTable toolbar, Badge, rail). I need the crawl's node and colour detail (CI's e2e failure file), then name the piece, today's two colours and ratio, the proposed colour and its ratio (≥4.5:1). Screens for your walk follow from that piece.

**11.** All seven lines are removed only (no add or change). Proofs before CI: a component test per piece. Since `@axe-core/playwright` is browser-only, they are role and name assertions:
- the audit chart has an accessible name
- DetailPanel's `dl` children are only `dt` and `dd` in groups
- the feed `ul` children are all `li`
- for colours, a token-pair ratio test on the changed token

The crawl judges in CI.

## Part D — INC-1466

**12.** In `wiredDomain`, the first branch becomes `if (name.endsWith(".test.ts")) continue;` placed before the `check-`/`.sh` test (lines 32 and 37 then simplify). Planted proofs in `wired.test.ts`, in a temp root:
- (a) `scripts/check-x.test.ts` naming only itself is outside the domain
- (b) `scripts/check-y.ts` named only by `scripts/check-y.test.ts` fails, because callers are read with the domain file's own test excluded (its caller text drops the self-test)

## Conflicts with my Knowledge
- D2: Amharic for every new key and the label forms in 2 is yours. The build cannot pass the paired-form census until it arrives.
- Deleting the allowlist file needs its line in `docs/tracking/intentional-deletions.txt`: your exact text (ROLE exception).
- Ceilings in `scripts/route-budgets.mjs` are yours.
- E2E specs: Knowledge J3 gives e2e/** to Cursor, but the brief admits `e2e/*.spec.ts` through the branch check. I need a ruling naming those two spec files.
- `wired.test.ts` sits under `scripts/conformance/`: allowed when a ruling names it (ROLE).

## Files I may not touch that the plan needs
`docs/tracking/intentional-deletions.txt` (your text), `scripts/route-budgets.mjs` (your lines), `e2e/helpers/*` (named only).

## FINDINGS
1. `address.ts` is a false hit of the census (not a hand-fill); it is counted in the 96 lines.
2. Touch size's local `readAllowlist` is at line 309 at this base, not 365 (365 is its caller in TSZ-2).
3. Contrast and list causes cannot be confirmed without the crawl's node detail.
