import { state, word, writes, answer, draw, open, confirm } from "./exceptions-test-support";
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StepUpCancelled, StepUpUnavailable } from "@/features/auth/mfa/mfa-service";
import { fill } from "@/lib/refusal";
import { SAFETY_OVERVIEW_KEY, SAFETY_LOG_KEY } from "./safety-service";

describe("SAF-E Exceptions decisions", () => {
  for (const action of ["release", "refuse", "uphold", "overturn"] as const) {
    it(`SAF-E5 ${action} confirms with a trimmed reason, steps up, rereads both lists and invalidates Overview`, async () => {
      const client = draw();
      const dialog = await open(action);
      expect(dialog).toHaveTextContent(word(`admin.safety.exceptions.${action}.body`));
      await confirm(dialog);
      const held = action === "release" || action === "refuse";
      await waitFor(() =>
        expect(state.rpc).toHaveBeenCalledWith(
          held ? "admin_decide_exception" : "admin_decide_appeal",
          held
            ? { p_listing: "held-ad", p_decision: action, p_reason: "Reason for decision" }
            : {
                p_appeal: "person-appeal",
                p_outcome: action === "uphold" ? "upheld" : "overturned",
                p_reason: "Reason for decision",
              },
        ),
      );
      expect(state.guard).toHaveBeenCalledTimes(1);
      expect(await screen.findByTestId("safety-exceptions-notice")).toHaveTextContent(
        word(
          `admin.safety.exceptions.done.${action === "release" ? "released" : action === "refuse" ? "refused" : action === "uphold" ? "upheld" : "overturned"}`,
        ),
      );
      expect(screen.queryByRole("alertdialog")).toBeNull();
      expect(client.getQueryState(SAFETY_OVERVIEW_KEY)?.isInvalidated).toBe(true);
      expect(client.getQueryState(SAFETY_LOG_KEY)?.isInvalidated).toBe(true);
      for (const kind of ["held", "appeal"])
        expect(
          state.rpc.mock.calls.filter(
            ([name, args]) => name === "admin_screening_exceptions" && args?.p_kind === kind,
          ).length,
        ).toBeGreaterThan(1);
    });
    for (const [code, key] of [
      ["notHeld", "admin.safety.exceptions.error.notHeld"],
      ["staleAppeal", "admin.safety.exceptions.error.staleAppeal"],
      ["appealNotForPerson", "admin.safety.exceptions.error.appealNotForPerson"],
      ["ownListing", "admin.safety.exceptions.error.ownListing"],
      ["listingNotFound", "admin.safety.exceptions.error.listingNotFound"],
      ["notYourListing", "admin.safety.exceptions.error.listingNotFound"],
      ["illegalTransition", "admin.safety.exceptions.error.illegal"],
      ["noteRequired", "admin.safety.confirm.reasonRequired"],
      ["noteTooLong", "admin.safety.confirm.reasonTooLong"],
      ["badValue", "admin.safety.error.badFilter"],
      ["permissionDenied", "failure.noAccess"],
      ["notSignedIn", "failure.noAccess"],
      ["accountDeactivated", "failure.noAccess"],
      ["stepUpRequired", "failure.stepUp"],
      ["P0009", "failure.stepUp"],
      ["rateLimited", "admin.error.rateLimited"],
      ["unwordedFailure", "common.error"],
    ] as const) {
      it(`SAF-E6 ${action} ${code} keeps the reason and dialog, shows the family's words and never claims success`, async () => {
        for (const language of ["en", "am"]) {
          cleanup();
          state.rpc.mockClear();
          state.guard.mockClear();
          state.language = language;
          answer(code);
          draw();
          const dialog = await open(action);
          await confirm(dialog);
          expect(
            await within(dialog).findByTestId("safety-exceptions-confirm-problem"),
          ).toHaveTextContent(fill(word(key), { max: "500" }));
          expect(within(dialog).getByRole("textbox")).toHaveValue("  Reason for decision  ");
          expect(screen.queryByTestId("safety-exceptions-notice")).toBeNull();
          expect(writes()).toHaveLength(1);
          if (
            code === "notHeld" ||
            code === "staleAppeal" ||
            code === "appealNotForPerson" ||
            code === "listingNotFound" ||
            code === "notYourListing" ||
            code === "illegalTransition"
          )
            expect(
              state.rpc.mock.calls.filter(([name]) => name === "admin_screening_exceptions").length,
            ).toBeGreaterThan(2);
          if (code === "ownListing")
            expect(
              state.rpc.mock.calls.filter(([name]) => name === "admin_screening_exceptions"),
            ).toHaveLength(2);
          if (
            code === "appealNotForPerson" ||
            code === "listingNotFound" ||
            code === "notYourListing"
          )
            expect(
              within(dialog).getByTestId("safety-exceptions-confirm-problem"),
            ).toHaveTextContent(word("admin.safety.exceptions.listUpdated"));
        }
      });
    }
  }
  for (const action of ["release", "refuse", "uphold", "overturn"] as const) {
    it(`SAF-E7 ${action} cancelling confirmation or either failed step-up sends no decision and keeps the pending answers`, async () => {
      draw();
      let dialog = await open(action);
      fireEvent.click(within(dialog).getByRole("button", { name: word("common.cancel") }));
      await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
      expect(writes()).toHaveLength(0);
      for (const error of [new StepUpCancelled(), new StepUpUnavailable()]) {
        state.guard.mockRejectedValueOnce(error);
        dialog = await open(action);
        await confirm(dialog);
        await waitFor(() =>
          expect(within(dialog).getByTestId("safety-exceptions-confirm-go")).toBeEnabled(),
        );
        expect(within(dialog).getByRole("textbox")).toHaveValue("  Reason for decision  ");
        expect(writes()).toHaveLength(0);
        if (error instanceof StepUpUnavailable)
          expect(
            await within(dialog).findByTestId("safety-exceptions-confirm-problem"),
          ).toHaveTextContent(word("mfa.stepUpUnavailableHint"));
        else expect(within(dialog).queryByTestId("safety-exceptions-confirm-problem")).toBeNull();
        fireEvent.click(within(dialog).getByRole("button", { name: word("common.cancel") }));
        await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
      }
    });
  }
  for (const action of ["release", "refuse", "uphold", "overturn"] as const) {
    it(`SAF-E10 ${action} rejects blank and 501-character reasons before step-up or a write`, async () => {
      draw();
      const dialog = await open(action);
      fireEvent.click(within(dialog).getByTestId("safety-exceptions-confirm-go"));
      expect(
        within(dialog).getByTestId("safety-exceptions-confirm-reason-refusal"),
      ).toHaveTextContent(word("admin.safety.confirm.reasonRequired"));
      expect(state.guard).not.toHaveBeenCalled();
      expect(writes()).toHaveLength(0);
      fireEvent.change(within(dialog).getByRole("textbox"), { target: { value: "x".repeat(501) } });
      fireEvent.click(within(dialog).getByTestId("safety-exceptions-confirm-go"));
      expect(
        within(dialog).getByTestId("safety-exceptions-confirm-reason-refusal"),
      ).toHaveTextContent(fill(word("admin.safety.confirm.reasonTooLong"), { max: 500 }));
      expect(state.guard).not.toHaveBeenCalled();
      expect(writes()).toHaveLength(0);
    });
    it(`SAF-E11 ${action} disables confirm, cancel and reason while the step-up is pending`, async () => {
      state.guard.mockImplementation(() => new Promise(() => undefined));
      draw();
      const dialog = await open(action);
      await confirm(dialog);
      await waitFor(() =>
        expect(within(dialog).getByTestId("safety-exceptions-confirm-go")).toBeDisabled(),
      );
      expect(within(dialog).getByRole("textbox")).toBeDisabled();
      expect(within(dialog).getByRole("button", { name: word("common.cancel") })).toBeDisabled();
      expect(writes()).toHaveLength(0);
      expect(screen.queryByTestId("safety-exceptions-notice")).toBeNull();
    });
  }
});
