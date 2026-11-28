import { waitFor } from "@testing-library/react";

import { KINDS, loadFailureReader, type FailureKind } from "@/components/shell/failure-reason";

/**
 * INC-1360 (cursor-bundle-8c-3c ruling 1, decision 3) — THE ONE WAY A TEST READS A NOTICE'S REASON.
 *
 * The failure notice reads an error twice by design (INC-864): at once from what the error carries,
 * then again once `@/lib/reader-failure` arrives (`useFailureKind`). A test that reads the notice's
 * `data-failure-reason` at its first draw passes or fails on how fast the reader loads (TD-8 read
 * `server` for a refusal). This waits for the reader, then for the notice's reading made with it
 * (its `data-failure-class` no longer carries the pending reading's mark), and answers the reason.
 *
 * Judged by scripts/conformance/failure-reason-reads.ts (CF-FRR): a unit test names the attribute
 * only through this helper.
 */
export async function failureReasonOf(notice: HTMLElement): Promise<FailureKind> {
  await loadFailureReader();
  return waitFor(() => {
    const reason = notice.getAttribute("data-failure-reason");
    const reading = notice.getAttribute("data-failure-class") ?? "";
    if (reason === null) throw new Error("the notice carries no reason");
    if (reading.includes(PENDING)) throw new Error(`the notice's reading is pending: ${reading}`);
    if (!isKind(reason)) throw new Error(`the notice's reason is not a failure kind: ${reason}`);
    return reason;
  });
}

/** `readFailure`'s mark on a reading made before the reader arrived. */
const PENDING = "(reader pending)";

function isKind(value: string): value is FailureKind {
  return Object.hasOwn(KINDS, value);
}
