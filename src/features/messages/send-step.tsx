import { Link } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n";

import type { SendStep as Step } from "./message-refusals";

const STEP_LINK =
  "inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4";

/** Where "All messages" leads: the buyer's inbox or the seller's. */
export type StepList = "/account/messages" | "/my-listings/messages";

/**
 * lovable-lx2 part 2b (INC-1743) — THE ONE NEXT STEP OF A REFUSED SEND, drawn one way for every
 * box that sends: a message, a public question, a seller's answer, a request to the staff. The
 * refusal's reader names the step (`SendStep`, message-refusals.ts); this component is the only
 * place that turns a step into its link or button (send-step.census.test.ts).
 *
 * `notifications`, `setName` and `requests` are links of their own. `allMessages` leads
 * to `list`. `viewAd` leads to `ad`; on the ad's own page (`ad: "here"`) it is the step of
 * `leave`, and with no ad known it draws nothing. `leave`: nothing here can work any more, so the
 * box closes (`leave`, a button) or, where there is none to close, the way back to `list`.
 * `retry` and `mend` draw nothing: Try again is the composer's own, and mending happens in the box.
 */
export function SendStep({
  step,
  prefix,
  list,
  ad = null,
  leave,
}: {
  step: Step;
  /** The test ids' stem: `<prefix>-step-notices`, `-name`, `-all`, `-ad`, `-requests`. */
  prefix: string;
  list?: StepList;
  /** The ad's address segment, "here" on the ad's own page, null when no ad is known. */
  ad?: Readonly<{ slug: string }> | "here" | null;
  /** Closing the box, where there is one to close. */
  leave?: Readonly<{ testid: string; run: () => void }>;
}) {
  const { t } = useI18n();
  const back =
    list === undefined ? null : (
      <Link to={list} data-testid={`${prefix}-step-all`} className={STEP_LINK}>
        {t("messages.back")}
      </Link>
    );
  const close =
    leave === undefined ? (
      back
    ) : (
      <Button
        type="button"
        variant="outline"
        size="touch"
        data-testid={leave.testid}
        onClick={leave.run}
      >
        {t("common.close")}
      </Button>
    );
  switch (step) {
    case "notifications":
      return (
        <Link
          to="/account/notifications"
          data-testid={`${prefix}-step-notices`}
          className={STEP_LINK}
        >
          {t("nav.notifications")}
        </Link>
      );
    case "setName":
      return (
        <Link to="/settings" data-testid={`${prefix}-step-name`} className={STEP_LINK}>
          {t("messages.refused.setName")}
        </Link>
      );
    case "requests":
      return (
        <Link to="/account/requests" data-testid={`${prefix}-step-requests`} className={STEP_LINK}>
          {t("nav.requests")}
        </Link>
      );
    case "allMessages":
      return back;
    case "viewAd":
      return ad === "here" ? (
        close
      ) : ad === null ? null : (
        <Link to="/l/$slug" params={ad} data-testid={`${prefix}-step-ad`} className={STEP_LINK}>
          {t("messages.head.viewAd")}
        </Link>
      );
    case "leave":
      return close;
    default:
      return null;
  }
}

export default SendStep;
