# LC7 — three small Stage 2 client fixes (base lovable/next 005076d66)

## Item 1 — INC-1315, server line
- `src/server.ts` lines 41–43 become: `const stack = (errorStack(error) ?? "").split("\n").slice(1, 4).join("\n");` (import `errorStack` beside `errorText`; the eslint-disable comment on the stack line goes, since the line reads no `.stack`). Same log form: a non-Error still gives `""`, an Error the first three stack lines after the message.
- `src/lib/error-stack.census.test.ts`: the `src/server.ts` entry of `EXCEPTIONS` removed in the same commit (ESC-1 would otherwise fail it as stale).
- Tests: ESC-1/ESC-2 run; `vitest related src/server.ts`.

## Item 2 — INC-1593, one mark-once hook
- New `src/features/notices/use-mark-seen-once.ts`: `useMarkSeenOnce(audience: "member" | "staff", read: boolean)`. Holds the ref, calls `markSeen(audience)` once after the first successful read, refreshes `UNSEEN_NOTICES_KEY` through `refreshAfterWrite` on success; on failure logs once and draws nothing.
- `notifications-page.tsx` (lines 36–45) and `admin-safety/notices-page.tsx` (lines 36–44) call the hook; their `useRef`/`useEffect`/`markSeen`/`refreshAfterWrite` imports go.
- New census `src/features/notices/mark-seen.census.test.ts` (MSC-1: no `markSeen(` call in `src/**` outside `use-mark-seen-once.ts`, `notices-service.ts` and tests; MSC-2: a planted `markSeen("member")` in a page file is refused, the hook's own text passes).
- Tests: in `notifications-page-states.test.tsx` and `notices-page-states.test.tsx`, a failed mark logs one line and the rows stay drawn; the existing once-only/never-on-failed-read cases keep passing.

## Item 3 — INC-1594, focus keeps Show more
- `use-notice-pages.ts`: `refetchOnWindowFocus: () => !hasHeld` (a ref updated with the held pages for the current stamp), so focus never refetches while further pages are drawn; `refetch()` (Retry) and `refreshAfterWrite` invalidations keep INC-1592's rule (fresh first page drops held pages). Doc comment updated.
- Test in `notifications-page-states.test.tsx`: Show more, then a `focus`/`visibilitychange` event; every row of both pages stays drawn and the read count does not grow.

## Screen states touched
Item 1: none (server log line only). Item 2: none drawn; only a log line on a failed mark. Item 3: the list after Show more, on window focus (stays unfolded).

## Files
`src/server.ts`, `src/lib/error-stack.census.test.ts`, `src/features/notices/use-mark-seen-once.ts` (new), `src/features/notices/mark-seen.census.test.ts` (new), `src/features/notices/notifications-page.tsx`, `src/features/notices/notifications-page-states.test.tsx`, `src/features/notices/use-notice-pages.ts`, `src/features/admin-safety/notices-page.tsx`, `src/features/admin-safety/notices-page-states.test.tsx`. No strings, no test ids, no locales.

## Conflicts / questions
1. "The shared failure logger": `reportBrowserFailure` (src/lib/error-report.ts) is closed by the reporter census to its three triggers, and `@/server/log` is server-only. Proposal: `console.error("[notices] mark seen failed", errorWithStack(error))` inside the hook, the same form `error-report.ts` uses for its own failed send. Or name the logger you mean.
2. ROLE lists `src/server/**` as NEVER; `src/server.ts` is a separate file and the ruling names it, so I read it as in scope. Confirm.
3. Census form: a new standalone census under src/ (K3), not a `scripts/conformance` kit census — confirm.

## Estimate
One build turn.
