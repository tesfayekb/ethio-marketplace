# Lane LI — the safety log names each row's ad by its title (INC-1582, screen half)

Base: lovable/next da891b946. CI: dev da891b9 SUCCESS (completed 2026-12-14T00:30:23Z); lovable/next 3e69e62 SUCCESS (00:18:02Z).

## Files and their tests

1. `src/features/admin-safety/safety-service.ts`
   - `SafetyVerdict` (line 644) gains `title: string` after `listingId`.
   - `safetyLogOf` (line 659) adds `title: text(row["title"], door)` beside `listingId` (line 688). A row without a string `title` is malformed through the existing `text` helper (the door's typed failure).
   - Only `safetyLogOf` changes; the other `listing_id` readers (lines 589, 608, 841) are other doors and stay.
   - Tests: the log's reader test (in `log-page-states.test.tsx`, which drives `safetyLogOf` through the fixtures) gains a malformed case: a row without `title` draws the failed read, never a row.
2. `src/features/admin-safety/log-page.tsx` — the `ad` cell (lines 58–75): the title in a `span` (`data-testid="safety-log-ad-title"`, `CutText text={row.title}`), then the id as a quiet line (`span`, `text-xs text-muted-foreground`, `data-testid="safety-log-ad-id"`, `CutText text={row.listingId}`), the INC-1562 form of `name-checks.tsx:204`. The Open ad link (`safety-log-ad-${row.id}`) stays exactly as it is. The cell has no link around it, unlike the owner cell, because Open ad already holds the link.
3. `src/features/admin-safety/log-page-states.test.tsx` — every fixture row gains a `title` (copied from a staging row's shape, not real data; synthetic text as the other fields). New SAF-L12 `uf:A36.12`: at 360, 768 and 1280 px in English and Amharic, the ad cell draws the title first and the id below it, Open ad unchanged; no-ad-permission viewer still sees title and id without Open ad; a missing `title` draws the failed read.
4. `src/components/shell/id-cells.census.test.ts` (new) — IDC-1, defined below.
5. `scripts/conformance/user-facing-manifest.txt` — after `A36.11 |`: `A36.12 | SAF-L12 | The ad cell draws the ad's title, then its id as a quiet line; Open ad unchanged; a row without a title is a failed read at every width in both catalogues` (your wording rules).
6. `docs/features/admin-safety.md` — one sentence under "## Pages and who sees them": the log's ad cell names the ad by its title, its id below it (INC-1582).

## Test ids (grep-checked on da891b946: free in src, e2e, scripts, docs)

`safety-log-ad-title`, `safety-log-ad-id`; test ids SAF-L12, IDC-1; row A36.12. Kept: `safety-log-ad-${row.id}` and every other log id.

## Census IDC-1

- Reads: every `.tsx` file under `src/features/admin*/**` and `src/components/shell/**` (kit `walkFiles`, tests and censuses skipped).
- Definition: inside a `DataTableColumn` `cell:` body, a field read `row.<name>` whose name ends in `Id` or `_id` is a hit when it is the cell's only text: drawn as `cell: (row) => row.xId`, `{row.xId}` as a JSX child, or `text={row.xId}` on `CutText`, with no other text-drawing child (a `CutText`/text node not reading an id field) in the same cell. Attributes (`params=`, `data-*`, `key=`, `id=`, `to=`, `rowKey`, `rowTestId`) do not count.
- Planted case: an in-test source string `cell: (row) => <CutText text={row.listingId} />` is a hit; the same cell with a title line before it is not.
- Hits on da891b946 (my search): `src/features/admin-safety/log-page.tsx:63` only. `name-checks.tsx:212` draws its id beside the name (not a hit); `audit-page.tsx:241/413` append `entityId` to the entity type (not a hit). After this lane: zero. No allowance line.

## Strings

None new: the title is the ad's own text, the id is data.

## Conflicts with Knowledge

- C1: the census lives under `src/components/shell/` beside the table (card A3, K3); if you want it beside `log-page.tsx` instead, say so.
- C2: until #218 merges, ethio-prod's door answers no `title`, so this screen would draw the failed read there; this lane must merge after #218 (ordering, not code).
- C3: first download unchanged: no new import (`CutText` already in the page).

## Turns (estimate)

One build turn.
