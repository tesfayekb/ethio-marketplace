import { useEffect, useRef } from "react";

import { StepUpCancelled, StepUpUnavailable } from "@/features/auth/mfa/mfa-service";
import { StepUpGate } from "@/features/auth/mfa/step-up-gate";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";

export type ShopStepUpProps = {
  /** What the door refused: done again once the session has passed the second step. */
  again: () => unknown;
  /** The step is over: the code was given, or it was cancelled, or it could not be asked. */
  onClose: () => void;
};

/** Runs the step once, when it is drawn; it draws nothing itself. */
function Run({ guard, again, onClose }: ShopStepUpProps & { guard: GuardFn }) {
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void guard(again).then(onClose, (error: unknown) => {
      onClose();
      // cancelled: nothing ran, and the line stays as it is
      if (error instanceof StepUpCancelled) return;
      // the code could not be asked (no authenticator any more, or the dialog did not download):
      // the door is asked again as it is, so the line says what is true now
      if (error instanceof StepUpUnavailable) return void again();
      // any other failure is `again`'s own
      throw error;
    });
  }, [guard, again, onClose]);
  return null;
}

/**
 * LSEC3 — THE SECOND STEP OF THIS SIGN-IN, ASKED WHERE A SHOP'S DOOR REFUSED FOR IT.
 *
 * A shop's doors that change its people or its state, or read its history, need the session
 * itself to have passed the second step (cursor-stage3-sec1, contract 1: `twoStepRequired` with
 * the tail `session` for an account that has an authenticator and a sign-in that has not used
 * it). This part is fetched when the person presses Enter code (shop-step-up-lazy.ts), never on
 * a page's first download: the step-up reads the session through the whole Supabase client,
 * which no shop page carries.
 *
 * It draws nothing in the page: it is the one step-up gate (step-up-gate.tsx) around a part that
 * runs the step once. The gate asks for the code in its own dialog on the top layer, raises the
 * session, and only then runs `again`.
 */
export function ShopStepUp({ again, onClose }: ShopStepUpProps) {
  return (
    <StepUpGate>{(guard) => <Run guard={guard} again={again} onClose={onClose} />}</StepUpGate>
  );
}
