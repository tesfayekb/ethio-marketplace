# LOVABLE LANE LB — the notice bell, the phone's dot and the tab's mark (PLAN, A0)

Base: lovable/next 19119fe40. Nothing changed in this turn.

## Mechanism (G0, K1)
- Unseen reader: `readUnseen` (notices-service.ts:171) under `UNSEEN_NOTICES_KEY` (:19). It stays the only reader.
- Title: `applyPageHead` (page-head-client.ts:7) stays the only writer of `document.title`.
- Searched first (B1): `useNavAlerts`, `RowMark`, `failed-mark.tsx`, `formatNumber`, `loadOnce`. None reads unseen notices, so one new hook is added.

## Item 4 — the one hook
- New file `src/features/notices/use-unseen-notices.ts`, exporting `useUnseenNotices(): number | undefined` (the member's count; `undefined` while unread, signed out, or after a failed read).
- It reads `useShell().auth`. `enabled` only when `isAuthenticated && !signingOut`, and only after the first paint (a mounted flag set in an effect). It runs one `useQuery` on `UNSEEN_NOTICES_KEY` with `staleTime: Infinity` and no focus refetch, so there is one read per session. `useMarkSeenOnce`'s existing `refreshAfterWrite` refreshes it.
- The query function reaches the service through `loadOnce(() => import("./notices-service"))`. The service (which imports `rpc` from supabase-door) stays out of the entry. A failed download goes through `logOnDemandFailure("notices.unseen", …)` and the hook returns `undefined`. It is silent on purpose (see conflict C1).
- New pure helper in the same file: `unseenMark(count, language)`. It returns `null` for undefined/0, `formatNumber(n, language)` for 1–99, and `formatNumber(99, language) + "+"` for ≥100. All three places use it.
- New census `src/features/notices/unseen-reader.census.test.ts`, on `walkFiles` (kit.ts, as CF-ADOPT-1 requires):
  - UNR-1: no `readUnseen(` call anywhere in src outside `use-unseen-notices.ts`, `notices-service.ts` (its declaration) and `*.test.*`.
  - UNR-2: a planted `readUnseen()` in `src/components/shell/app-header.tsx` is refused, and the hook's own call passes.
- Tests: `use-unseen-notices.test.tsx` covers the reader not called while signed out, one call for three consumers, a failed read giving `undefined`, a seen mark's refresh giving the new count, and `unseenMark` at 0/1/99/100 in EN and AM.

## Item 1 — the bell (`src/components/shell/app-header.tsx`)
- Only when signed in (same gate as `account-menu`), with the class `hidden md:inline-flex`. It is a `Link to="/account/notifications"` with `ICON_BUTTON`, lucide `Bell` (aria-hidden) and `aria-label={t("nav.notifications")}`. When `unseenMark` is not null, a small count pill (`aria-hidden`) shows it. The test id is `header-notices` and its pill `header-notices-count` (both new; checked free across src/e2e/scripts per K7).
- States: 0 → link and no pill; 1 → "1"; 99 → "99"; 100 → "99+"; failed read → link and no pill; signed out → no bell; session still being read → no bell.
- Tests: new `app-header-notices.test.tsx`. It checks the bell's role and name at 360 (hidden), 768 and 1280, plus every state above, in EN and AM (AM numerals through formatNumber).

## Item 2 — the phone's dot (`src/components/shell/bottom-bar.tsx`)
- `bottom-bar-account` gets a dot `span` (aria-hidden, test id `bottom-bar-account-dot`, new) while the count is above 0. The item's name stays `panel.account`.
- States: 0, failed and unread → no dot; 1, 99 and 100 → dot; signed out → Sign in, no dot.
- Tests: new `bottom-bar-notices.test.tsx` at 360 and 768 (the bar is md:hidden; at 1280 it is not drawn). It checks the dot's presence, and that the accessible name is unchanged at each count.

## Item 3 — the tab's mark (`src/lib/page-head-client.ts`, `src/i18n/provider.tsx`)
- `applyPageHead` gains one input: `mark: string | null`. The title it writes is `mark ? "(" + mark + ") " + text : text`. It also needs a title even in the base language, and today it runs only for a non-base catalog (provider.tsx:768 returns early). So the provider's effect also runs when the mark is not null, and returns early only when the language is base, the mark is null and the client was never loaded. Once loaded, the client keeps the title in step, and clears the "(n) " when the count falls to 0.
- The provider reads the mark from a small store the hook writes (`setUnseenTitleMark`), not the query. That keeps the i18n provider free of the notices feature and of react-query state, and it stays the one title writer. See question Q2.
- States: 0, failed, unread and signed out → plain title; 1 → "(1) …"; 99 → "(99) …"; 100 → "(99+) …"; AM numerals in AM.
- Tests: `page-head.test.ts` gets PGH cases for the mark at 0/1/99/100 and for clearing; `provider` gets one test that in the base language a count loads the client and writes the title once.

## First paint (G3) — estimate, measured by the supervisor
- Entry `index.js`: the hook file, the bell markup with lucide `Bell` and the dot (an estimated 0.5–0.8 KiB gz) on every page, plus the provider's small branch.
- On demand: `notices-service.js` (already a chunk) and `page-head-client` (already a chunk). For the base language, the latter now also loads for a signed-in person with unseen notices.
- The query starts after the first paint (mounted flag), so the first paint makes no read.
- `ENTRY_CLOSURE`: none expected, because the hook imports only from the entry (shell-context, react-query) and load-once. If the build shows the bundler cutting a module out of the entry, I will STOP and name it.

## New words
- None. The bell's name is `nav.notifications`. "+" and "(" ")" are symbols built around formatNumber; see Q1.

## Conflicts with Knowledge
- C1, INC-911 vs a silent bell: a failed service download is logged through `logOnDemandFailure` (one `[client-error]` line), with no notice and no blank. The ruling's "nothing on a failed read" holds. This needs the census `on-demand-failure.test.ts` (scripts/, closed) to accept the new loader caller. If it needs a line, the supervisor supplies it.
- C2, J1: three new user-facing controls (the bell, its count and the dot) need manifest rows from the supervisor.
- C3: `src/i18n/provider.tsx` and `src/lib/page-head-client.ts` must be in the ruling's file list.

## Files
New: `src/features/notices/use-unseen-notices.ts`, `use-unseen-notices.test.tsx`, `unseen-reader.census.test.ts`, `src/components/shell/app-header-notices.test.tsx`, `bottom-bar-notices.test.tsx`.
Changed: `app-header.tsx`, `bottom-bar.tsx`, `page-head-client.ts`, `page-head.test.ts`, `src/i18n/provider.tsx` (+ one provider test). The i18n usage maps are regenerated (new files).

## Questions
- Q1: is a literal "+" and "( ) " acceptable to the hardcoded-strings check, or should they be the keys `notices.countCapped` ("{n}+") and `notices.titleMark` ("({n}) {title}")? Those would be two new words.
- Q2: the mark reaches the provider through a tiny store (`src/features/notices/unseen-title-mark.ts`) rather than the provider calling the hook. Is that approved?
- Q3: should the bell's link name also say the count to assistive reading (that needs a new word), or is the name-only form approved, matching the dot's rule?

## Estimate
One build turn, plus a ceiling ruling after measurement.
