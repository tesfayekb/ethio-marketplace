# LC5 — INC-1471 and INC-1315's client line (plan, A0)

Base lovable/next 13c99fcb6. LS2H Part 2 is not built here (it went to Cursor). Nothing changed this turn except this plan.

## Item 1 — INC-1471: no invented zero on the two translation screens

What the screens already draw while a read is out: the chip labels go through `countedLabel` (counted-label.ts:5), which draws the name alone until the read answers; the meters line only draws under `stats.isSuccess && entityStats.isSuccess`; the AI bar takes `countState` and `countRead` (its own loading and failure); the table's result count and pager take `undefined`; the page has `LoadingState` and `FailureNotice`.

So the not-read form on each count is: **no number**, drawn in the place's existing loading or failed form, never "0".

strings-page.tsx
- :180–188 `counts` becomes `Record<string, number | undefined>` with no `?? 0`; the chips already show the name alone while `countedLabel` has no answer.
- :313 `reviewable` becomes `langStats?.reviewable` (number | undefined). The approve bar takes `reviewable: number | undefined`: while it is undefined, the bar draws its button disabled with no count, and the "nothing to approve" line is held back (see Q2).
- :318 `total` becomes `list.data?.totalCount`; :541/:610 already pass `undefined` unless the read succeeded; the :614 page step is guarded by `total !== undefined`.
- :363–366 meters: drawn only when `langStats` and `dataStats` both hold a row; otherwise the line is not drawn (same as while loading). See Q1.
- :453 `untranslated={counts["untranslated"]}`; the AI bar's `untranslated` becomes `number | undefined`. It already draws its count state from `countState`/`countRead`, so `undefined` reads as "not read".

data-scope.tsx
- :134–140 `chipCounts` the same as `counts`.
- :194 `reviewable` is undefined unless `langStats` answered; otherwise it is the sum.
- :196 `total`, the same as strings-page :318; the :338 step is guarded.
- :238 `untranslated={langStats?.untranslated}`.

Files this touches beyond the two named: `approve-bar.tsx` and `ai-bulk-bar.tsx` (each prop's type widens to number | undefined, with the not-read draw). If they are outside the ruling, the fallback is that both screens hold the bar back until the count answers, with no prop change (Q3).

Tests
- strings-page and data-scope states tests (their existing files; I will name them by rg in the build): stats loading, stats failed, and stats answered with no row for the language. Each one checks that no "0" is drawn in the chips, the meters, the approve bar or the AI bar, and that an answered real 0 still draws "0".
- approve-bar.test.tsx and ai-bulk-bar.test.tsx: a case where the count is undefined.

Census: CF-NUM-1 widens in place
- `scripts/conformance/read-numbers.ts:19` `COUNT_NAMES` gains the names these screens use: `all`, `untranslated`, `machine`, `edited`, `approved`, `flagged`, `orphaned`, `reviewable`, `uiApproved`, `uiTotal`, `dataApproved`, `dataTotal`.
- A new form (c) is added: a `const` named in `COUNT_NAMES` whose initializer is `x ?? 0`. This catches :313/:318/:196.
- `all` is a common word, so the build first runs the widened census over the tree. Any hit outside the two screens is reported (K2) and is a STOP, never allowlisted by me.
- `scripts/conformance/read-numbers.test.ts`: CFN-2 gains planted cases: `{ untranslated: s?.untranslated ?? 0 }`, `<ApproveAllBar reviewable={s?.reviewable ?? 0} />` and `const total = d?.totalCount ?? 0;` are refused, while a real 0 (`?? undefined`, a literal `0`) passes. CFN-1 (the tree) then passes once the screens are fixed.

## Item 2 — INC-1315 client line

- `src/lib/lovable-error-reporting.ts:54` becomes `stack: errorStack(error)`, imported from error-text.ts. This is the same value for an Error and undefined for anything else; one difference is that an Error with no stack now sends "" instead of undefined (Q4).
- NEW `src/lib/error-stack.census.test.ts`, census **ESC-1** (card A3, beside the code). It walks src/**/*.{ts,tsx} without tests and refuses any `.stack` property read outside `src/lib/error-text.ts`. A matched name is reported, never a `BAND_LOOK.stack`-style false hit: the check reads only `x.stack` where `x` is typed or narrowed as Error, or as a catch/unknown value.
  - Simplest exact form: a PropertyAccess `.stack` whose object is not an identifier named `BAND_LOOK`. Too loose. Chosen form: the TypeScript checker is not used; the check flags `.stack` on any expression except member reads of a declared `const` object literal in the same file. The census proves app-shell.tsx:1165/1186 pass.
  - One exception, in code: `src/server.ts` (reason: Cursor's server file; its own lane fixes :43), held in a `{ file, reason }` list. If the file no longer reads `.stack`, the exception is stale and fails.
  - Planted: `const s = (e as Error).stack;` is refused, `errorStack(e)` passes, the exception's stale case fails.
- The existing error-text tests stay; one test is added in lovable-error-reporting's test file (if one exists; otherwise inside ESC-1's file) proving that the stack sent is the Error's.

## Questions
- Q1: when the read answers but holds no row for the language, is that "not read" (hide the meters) or a true zero? My plan treats it as not read, which is what INC-1471 says.
- Q2: while the approve bar's count is unread, should it show a disabled button with no number, or not be drawn at all?
- Q3: are approve-bar.tsx and ai-bulk-bar.tsx in this ruling's scope?
- Q4: is it accepted that an Error with no stack now sends "" instead of undefined?

## Conflicts with Knowledge
- New strings: none. Allowlist lines: none (the server.ts exception lives in the census, as the task says).
- `.lovable/plan.md` is written back from base at the last step.

## Turns (estimate)
One build turn, or two if the widened CF-NUM-1 finds hits outside the two screens.

## K2
- `counted-label.ts:6` `count ?? 0` inside an answered branch (a true read; reported, not a bypass).
- `src/server.ts:43` `.stack` (Cursor's).
