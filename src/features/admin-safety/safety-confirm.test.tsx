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

import { SafetyConfirm } from "./safety-confirm";

const word = (key: string) => ownValue(en, key) ?? key;
const TITLE = word("admin.safety.confirm.reason");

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
});
