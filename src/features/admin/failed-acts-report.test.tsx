// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { StepUpCancelled } from "@/features/auth/mfa/mfa-service";
import { readFailed } from "@/lib/reader-failure";
import { i18nStandIn } from "@/test/i18n-stand-in";

const report = vi.hoisted(() => vi.fn());
vi.mock("@/lib/error-report", async (original) => ({
  ...(await original<typeof import("@/lib/error-report")>()),
  reportBrowserFailure: report,
}));
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => ({ ...i18nStandIn((key: string) => key, "en"), has: () => false }),
}));

import { aiDayRefusalOf, aiRefusalOf } from "@/features/admin-ai/ai-refusals";
import { useCategoryRefusal } from "@/features/admin-categories/category-refusals";
import { useMonetisationError } from "@/features/admin-monetisation/use-monetisation-error";

/**
 * INC-1946 (lovable-lx6 item 8) — A FAILURE THAT IS NO REFUSAL FILES ITS REPORT in the consoles
 * that draw their own line for it: Pricing, AI and Categories. Each console's own reader is run
 * with the real `noteFailure`; the report's sender alone is stood in. A worded refusal, a
 * cancelled second sign-in and an offline device file none.
 */
const CONSOLES: ReadonlyArray<readonly [string, (error: unknown) => void]> = [
  [
    "Pricing",
    (error) => {
      const view = renderHook(() => useMonetisationError());
      act(() => view.result.current.fail(error));
      view.unmount();
    },
  ],
  ["AI, a feature", (error) => void aiRefusalOf(error)],
  ["AI, a day budget", (error) => void aiDayRefusalOf(error)],
  [
    "Categories",
    (error) => {
      const view = renderHook(() => useCategoryRefusal());
      act(() => view.result.current.fail(error));
      view.unmount();
    },
  ],
];
/** Lets the reader's on-demand module and the report's promise settle. */
const settle = async () => {
  for (let turn = 0; turn < 20; turn += 1) await Promise.resolve();
  await new Promise((resolve) => setTimeout(resolve, 0));
};

let lines: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  report.mockReset();
  lines = vi.spyOn(console, "error").mockImplementation(() => undefined);
});
afterEach(() => lines.mockRestore());

describe("a failed staff action files its report (INC-1946)", () => {
  for (const [name, fail] of CONSOLES) {
    it(`FAR-1 ${name}: a server's failure is written to the console once and reported once`, async () => {
      const failure = readFailed({ message: "upstream broke" }, 500);
      fail(failure);
      await vi.waitFor(() => expect(report).toHaveBeenCalledTimes(1));
      expect(report.mock.calls[0]?.[0]).toMatchObject({ kind: "notice", error: failure });
      expect(lines).toHaveBeenCalledTimes(1);
      await settle();
      expect(report).toHaveBeenCalledTimes(1);
    });

    it(`FAR-2 ${name}: a worded refusal, a cancelled second sign-in and an offline device report nothing`, async () => {
      fail({ message: "permissionDenied", code: "P0D01", details: "", hint: "" });
      fail(new StepUpCancelled());
      fail(readFailed(new TypeError("Failed to fetch")));
      await settle();
      expect(report).not.toHaveBeenCalled();
    });
  }
});
