import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import { en } from "@/i18n/locales/en";
import { fill } from "@/lib/refusal";
import { ownValue } from "@/lib/own-key";

import { i18nStandIn } from "@/test/i18n-stand-in";

vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => i18nStandIn((key: string) => ownValue(en, key), "en"),
}));

import { REPORT_REFUSALS } from "@/features/admin-inbox/inbox-refusals";

import { SafetyConfirm } from "./safety-confirm";

const word = (key: string) => ownValue(en, key) ?? key;
const TITLE = word("admin.safety.overview.held");

afterEach(cleanup);

function draw(onConfirm = vi.fn(), onCancel = vi.fn(), refusal: string | null = null) {
  render(
    <SafetyConfirm
      testid="safety-test-confirm"
      open
      title={TITLE}
      body={TITLE}
      action={TITLE}
      busy={false}
      refusal={refusal}
      onCancel={onCancel}
      onConfirm={onConfirm}
    />,
  );
  return { onConfirm, onCancel };
}

describe("SAF-C the reason-and-confirm piece", () => {
  it("SAF-C1 a blank reason sends nothing and says so under the box", async () => {
    const { onConfirm } = draw();
    fireEvent.click(await screen.findByTestId("safety-test-confirm-go"));
    expect(onConfirm).not.toHaveBeenCalled();
    expect(screen.getByTestId("safety-test-confirm-reason-refusal").textContent).toBe(
      word("admin.safety.confirm.reasonRequired"),
    );
    expect(screen.getByLabelText(new RegExp(word("admin.safety.confirm.reason")))).toHaveAttribute(
      "aria-invalid",
      "true",
    );
  });

  it("SAF-C2 a reason over 500 characters sends nothing and names the limit", async () => {
    const { onConfirm } = draw();
    fireEvent.change(await screen.findByTestId("safety-test-confirm-reason"), {
      target: { value: "x".repeat(501) },
    });
    fireEvent.click(screen.getByTestId("safety-test-confirm-go"));
    expect(onConfirm).not.toHaveBeenCalled();
    expect(screen.getByTestId("safety-test-confirm-reason-refusal").textContent).toBe(
      fill(word("admin.safety.confirm.reasonTooLong"), { max: 500 }),
    );
  });

  it("SAF-C3 a given reason is handed back trimmed; Cancel sends nothing", async () => {
    const { onConfirm, onCancel } = draw();
    fireEvent.change(await screen.findByTestId("safety-test-confirm-reason"), {
      target: { value: "  scratch reason  " },
    });
    fireEvent.click(screen.getByTestId("safety-test-confirm-go"));
    expect(onConfirm).toHaveBeenCalledWith("scratch reason");
    fireEvent.click(screen.getByTestId("safety-test-confirm-cancel"));
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it("SAF-C4 the door's refusal is drawn in the words handed in", async () => {
    draw(vi.fn(), vi.fn(), TITLE);
    expect((await screen.findByTestId("safety-test-confirm-problem")).textContent).toBe(TITLE);
  });

  // lovable-lx2 part 2a (decision F) — an act whose door takes a reason of its own length.
  it("SAF-C5 an act with its own limits says them, refuses a reason outside them before any call, and hands back one inside them; the sentence is the calling act's own family's; the area's 1 to 500 stays without them", async () => {
    const onConfirm = vi.fn();
    render(
      <SafetyConfirm
        testid="safety-test-confirm"
        open
        title={TITLE}
        body={TITLE}
        action={TITLE}
        busy={false}
        refusal={null}
        limits={{ min: 10, max: 280 }}
        family={REPORT_REFUSALS}
        onCancel={vi.fn()}
        onConfirm={onConfirm}
      />,
    );
    const dialog = await screen.findByRole("alertdialog");
    expect(dialog).toHaveTextContent("Kept in the audit trail. 10 to 280 characters.");
    const box = screen.getByTestId("safety-test-confirm-reason");
    const go = screen.getByTestId("safety-test-confirm-go");
    for (const bad of ["", "too short", "x".repeat(281)]) {
      fireEvent.change(box, { target: { value: bad } });
      fireEvent.click(go);
      expect(screen.getByTestId("safety-test-confirm-reason-refusal")).toHaveTextContent(
        "Write 10 to 280 characters.",
      );
      expect(box).toBeInvalid();
    }
    expect(onConfirm).not.toHaveBeenCalled();
    fireEvent.change(box, { target: { value: "  exactly ten  " } });
    expect(screen.queryByTestId("safety-test-confirm-reason-refusal")).toBeNull();
    fireEvent.click(go);
    expect(onConfirm).toHaveBeenCalledWith("exactly ten");
  });

  it("SAF-C6 a plain act draws the plain header and button; a dangerous one (the default) the red ones; the reason's label can be the act's own", async () => {
    render(
      <SafetyConfirm
        testid="safety-test-confirm"
        open
        title={TITLE}
        body={TITLE}
        action={TITLE}
        busy={false}
        refusal={null}
        tone="plain"
        reasonLabel="Note"
        onCancel={vi.fn()}
        onConfirm={vi.fn()}
      />,
    );
    const dialog = await screen.findByRole("alertdialog");
    expect(dialog.querySelector("[data-tone]")).toHaveAttribute("data-tone", "plain");
    expect(screen.getByRole("textbox", { name: /Note/ })).toBeInTheDocument();
    cleanup();
    draw();
    const red = await screen.findByRole("alertdialog");
    expect(red.querySelector("[data-tone]")).toHaveAttribute("data-tone", "danger");
    expect(
      screen.getByRole("textbox", {
        name: (name) => name.includes(word("admin.safety.confirm.reason")),
      }),
    ).toBeInTheDocument();
  });
});
