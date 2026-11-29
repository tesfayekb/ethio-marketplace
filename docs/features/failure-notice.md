# The failure notice (DEC-464; register row 183)

**Concern.** A screen's failed load or action shows one notice with one working next step.

**Mechanism.** `src/components/shell/failure-notice.tsx` draws the notice; `src/components/shell/failure-reason.ts`
decides its kind (`failureKind`, by status first; `isRetryable`). The notice carries the kind as
`data-failure-reason` and its reading as `data-failure-class`.

## Two readings of one error (INC-864)

The reader of a failure, `src/lib/reader-failure.ts`, loads on demand (`loadFailureReader`). Until it
arrives, `useFailureKind` reads the error from what it carries, and that reading's
`data-failure-class` ends in `(reader pending)`; once the reader arrives the notice reads the error
again and draws the reader's kind. The first reading can differ from the second (a refusal can read
as `server` before the reader has seen its code).

The reader can land after the notice's first draw and before its effect runs (another notice, or a
test's `failureReasonOf`, started the same download). The effect then finds the reader ready and
marks it arrived, so the notice redraws with the reader's reading; before INC-1366 it returned
without a redraw, and the first reading stayed until something else drew. FR-U21
(`src/components/shell/failure-reason.test.ts`) proves it, red on the base hook.

## How a test reads the reason (cursor-bundle-8c-3c, INC-1360)

A component test reads a notice's reason only through `failureReasonOf(notice)`
(`src/test/failure-reason.ts`): it waits for the reader, then for the notice's reading made with it
(no `(reader pending)` mark), and answers the reason as a failure kind; a notice with no reason, or
a reason that is no kind, fails the wait. A test that read `data-failure-reason` at the first draw
passed or failed on how fast the reader loaded (TD-8). CF-FRR-1…4
(`scripts/conformance/failure-reason-reads.ts`) refuse, in any `*.test.ts` or `*.test.tsx` under
`src/`, the attribute's name or a `useFailureKind(` call in code outside the helper; the notice's own
test and the reader's own test are the two `permanent` lines of
`failure-reason-reads-allowlist.txt`. The census reads the component tests under `src/` only; the
browser tests under `e2e/` are not its subject.
