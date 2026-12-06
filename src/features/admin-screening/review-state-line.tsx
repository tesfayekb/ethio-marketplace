import { Link } from "@tanstack/react-router";

import { useMayCall } from "@/features/permissions/use-may-call";
import { useI18n, type MessageKey } from "@/i18n";

/**
 * Lovable stage 2 part B turn 5 (B3) — where an ad that is not in review meets a review decision.
 * `gone`: the ad left review (decided, or waiting for a person on Exceptions; the page cannot tell
 * which). `held`: it is decided on Exceptions. `refused`: a seller's appeal of it is decided there.
 * Open Exceptions is drawn only for a caller who may read the Exceptions lists.
 */
export type ReviewState = "gone" | "held" | "refused";

const WORDS = {
  gone: "admin.screening.notInReview",
  held: "admin.screening.heldLine",
  refused: "admin.screening.refusedLine",
} as const satisfies Record<ReviewState, MessageKey>;

export function ReviewStateLine({
  state,
  testid,
  after = null,
}: {
  state: ReviewState;
  testid: string;
  /** A second sentence the place adds (the queue's re-read), drawn after the line. */
  after?: MessageKey | null;
}) {
  const { t } = useI18n();
  const permissions = useMayCall();
  const mayOpen =
    !permissions.loading && permissions.mayCall({ door: "admin_screening_exceptions" });
  return (
    <p role="status" data-testid={testid} className="text-sm text-foreground">
      {t(WORDS[state])}
      {after === null ? null : <> {t(after)}</>}
      {mayOpen ? (
        <>
          {" "}
          <Link
            to="/admin/safety/exceptions"
            data-testid={`${testid}-exceptions`}
            className="inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-2"
          >
            {t("admin.screening.openExceptions")}
          </Link>
        </>
      ) : null}
    </p>
  );
}
