# LC6 — INC-1591: form (c) of CF-NUM-1 (plan only)

Base: lovable/next 9bb6d55ec. All nine hits re-read at this head; line numbers unchanged from bb5eaa3f4.

## The nine hits

| # | File:line | Kind | Proving line |
|---|---|---|---|
| 1 | admin-listings/listings-page.tsx:266 `const total = query.data?.total ?? 0` | (1) not yet read | 265 `query.data?.rows` — data is undefined before the read answers; readers already gate: 696 `resultCount={query.isSuccess ? total : undefined}`, 762 `total={query.isSuccess ? total : undefined}` |
| 2 | admin-listings/use-admin-listings.ts:113 `number(raw[0]?.["total_count"]) ?? 0` | (2) real zero | it runs only after the door answered (inside `listAdminListings`, after the error check); `raw[0]` is undefined only when the answer holds no row, i.e. zero ads |
| 3 | admin/audit/audit-page.tsx:180 `list.data?.totalCount ?? 0` | (1) not yet read | 176 `useAuditList(…, keptReady && filtersReady)`; readers: 381 `list.isSuccess && …`, 439 `list.isSuccess ? total : undefined`, plus two ungated readers 442 (`total > 10000`) and 445 (Next's `< total`) |
| 4 | admin/users/users-list.tsx:157 `data?.totalCount ?? 0` | (1) not yet read | 146 `useAdminUsers(…, keptReady && filtersReady)`; readers 284 and 308 gate on `data !== undefined && !error` |
| 5 | translations/language-ai-cell.tsx:77 `test.step?.total ?? listed?.total ?? 0` | (1) not yet read | `use-language-test.ts:45` sets `step: null` on Start; until the first step arrives the run's size is unknown, and with no listed test the line says "of 0" |
| 6 | translations/languages-page.tsx:519 `entry?.total ?? 0` | (1) not yet read | 518 `dataByLang.get(row.code)` — undefined when the content-stats read has not answered, failed, or holds no row for the language; LC5's Q1: no row = not read |
| 7 | translations/languages-page.tsx:520 `entry?.approved ?? 0` | (1) | same as 6 |
| 8 | translations/translations-service.ts:203 `stats?.total ?? 0` (base branch) | (1) not yet read | 198 `stats: TranslationStats \| undefined`; for the base language undefined is a stats read with no row, never "0 keys" |
| 9 | translations/translations-service.ts:204 `stats?.approved ?? 0` | (1) | same as 8 |

## Changes, file by file

1. **listings-page.tsx** — `const total = query.isSuccess ? query.data.total : undefined`; 696/762 pass `total` directly. Drawing unchanged (already gated).
2. **use-admin-listings.ts** — a real zero written the allowed way: `const total = raw.length === 0 ? 0 : number(raw[0]["total_count"])`; a row that holds no readable `total_count` is a malformed answer and throws the typed `ReaderError` (reader-failure.ts) instead of drawing 0 (see Q1). Return type stays `total: number`.
3. **audit-page.tsx** — `total = list.isSuccess ? list.data.totalCount : undefined`; 381 `total !== undefined && total <= 10000 ? total : undefined`; 442 `total !== undefined && total > 10000`; 445 Next advances only when `total !== undefined`. State touched: while loading or failed, the pager's Next does not step (today it compares against an invented 0, so it also does not step — no visible change).
4. **users-list.tsx** — `total = data !== undefined && !error ? data.totalCount : undefined`; 284/308 pass it. No visible change.
5. **language-ai-cell.tsx** — `total` stays undefined until a step or the listed test names it; while undefined the cell draws no progress line (nothing), and the line appears with the first step. `done` is not a count name and stays. State touched: the first instant after Start (before the first step) — today "Test running: 0 of 0", after: no line. No new string (locales closed).
6. **languages-page.tsx 518–521 and its card twin 506–514** — no entry → no meter: the cell draws its heading only (testid kept on the wrapper), the card meter is not drawn. Same rule as LC5's strings screen. State touched: content coverage column while its read loads/fails or holds no row.
7. **translations-service.ts `coverageAgainstBase`** — base branch with `stats === undefined` returns `undefined`; return type `{…} | undefined`. Readers at languages-page.tsx 458, 473 (meters: no meter when undefined) and 591 (the public switch's gate: when undefined, no "remaining" hint, and the switch is not blocked by an unknown count — the door decides, F3; see Q2). The non-base branch (INC-790's "0 of N") is unchanged; it is not a form-(c) hit.
8. **scripts/conformance/read-numbers.ts** — form (c): a `VariableDeclaration` whose name is an identifier in COUNT_NAMES and whose initializer `isZeroFallback` (chains `a ?? b ?? 0` included, since they parse as `(a ?? b) ?? 0`). No allowance line. Header comment names (c).
9. **scripts/conformance/read-numbers.test.ts** — CFN-2 gains two planted lines: `const total = q.data?.total ?? 0;` refused; `const total = rows.length === 0 ? 0 : count(rows[0]);` passes. Expected-lines array grows by one. CFN-1 (the tree) stays at zero findings after the nine fixes.

## Tests

- `use-admin-listings.test.ts`: an empty answer gives `total: 0`; a row without `total_count` rejects with `ReaderError`.
- `listings-page-states.test.tsx`, `audit-page-states.test.tsx`, `users-list-states.test.tsx`: a failed list read draws no result count and no pager total (one case each, where not already covered).
- `languages-page-ai-states.test.tsx`: after Start, before the first step, no progress line; after the step, "of N".
- `languages-page-states.test.tsx`: stats with no row for a language draw no content meter and no interface meter for the base; an answered zero draws "0 of 0".
- `coverage-against-base.test.ts`: line 76's case changes to `toBeUndefined()` (the rule changed, ruled here; not a weakened assertion).
- read-numbers.test.ts as above.

Layout reads: none expected; every change draws less only in the unread state. TR- and AT- specs measure answered screens.

## Questions

1. use-admin-listings.ts: a row with no readable `total_count` — throw `ReaderError` (my proposal), or count it as `rows.length`?
2. The public switch's gate (languages-page 591) for the base language with unread stats: unblocked with no hint (proposal), or blocked until read?

## Conflicts with Knowledge

None. No locale, SQL, closed or Cursor file touched; all nine files are outside cursor-stage2-notices.

## Findings (not fixed here)

- `translations-service.ts:207` `Math.min(stats?.approved ?? 0, baseTotal)` and `:221` `?? 0` in `baseTotalOf`: zero fallbacks in call arguments/returns that form (c) does not see; for a non-base language they read a failed stats read as "0 of N". Proposed as a new item.
- `use-admin-listings.ts:108` `photoCount … ?? 0` — not a count name; reported only.

## Estimate

One build turn.
