import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { tableViewTestShell } from "@/components/shell/table-view-test-shell";
import { StepUpCancelled, type GuardFn } from "@/features/auth/mfa/use-step-up";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { i18nStandIn } from "@/test/i18n-stand-in";

import {
  AgainWaits,
  aiTranslateAgain,
  listTranslations,
  type AiAgainResult,
  type ListedTranslationRow,
} from "./translations-service";

/**
 * Lane LRT, item 2 — what a person meets at "Translate again": the confirmation, the run and its Stop,
 * each reason a run stops for with Go on, the run kept from before, another tab's run, and the summary.
 */
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => ({ ...i18nStandIn((key: string) => ownValue(en, key)), language: "en" }),
}));
vi.mock("@tanstack/react-router", () => ({ useNavigate: () => vi.fn(), Link: () => null }));
vi.mock("@/lib/error-report", () => ({ reportBrowserFailure: vi.fn() }));
vi.mock("@/features/permissions/usePermissions", () => ({
  usePermissions: () => ({ permissions: [], loading: false, error: null }),
}));
vi.mock("./translations-service", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./translations-service")>()),
  listTranslations: vi.fn(),
  aiTranslateAgain: vi.fn(),
}));

import { AiBulkBar } from "./ai-bulk-bar";

const WIDTHS = [360, 768, 1280] as const;
const widthBefore = window.innerWidth;
const ALL = { status: "all", search: "", mark: "all" } as const;
const guard: GuardFn = async (action) => action();

const row = (key: string): ListedTranslationRow => ({
  key,
  langCode: "sw",
  value: `old ${key}`,
  sourceValue: `English ${key}`,
  status: "machine",
  machine: true,
  flagged: false,
  flagNote: null,
  updatedBy: null,
  updatedAt: "2026-12-29T00:00:00Z",
  approvedBy: null,
  approvedAt: null,
  orphaned: false,
  context: "",
  mark: "none",
  reasons: null,
});
const answer = (over: Partial<AiAgainResult> = {}): AiAgainResult => ({
  done: 1,
  flagged: 0,
  failed: [],
  outcomes: [],
  unshaped: 0,
  left: [],
  ...over,
});

function atWidth(width: number) {
  Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
}

function draw(
  over: {
    filters?: typeof ALL | { status: string; search: string; mark: "all" };
    aiApproval?: boolean;
    guard?: GuardFn;
  } = {},
  account = "again-account",
) {
  const Shell = tableViewTestShell(account);
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <Shell>
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    </Shell>
  );
  return render(
    <AiBulkBar
      lang="sw"
      untranslated={1}
      guard={over.guard ?? guard}
      countRead={{ error: null, onRetry: () => {} }}
      again={{ filters: over.filters ?? ALL, aiApproval: over.aiApproval ?? true }}
    />,
    { wrapper },
  );
}

async function confirm() {
  fireEvent.click(screen.getByTestId("ai-again-start"));
  const go = await screen.findByTestId("ai-again-run");
  await waitFor(() => expect(go).toBeEnabled());
  return go;
}
const text = (id: string) => screen.getByTestId(id).textContent;
const why = async (words: string) => waitFor(() => expect(text("ai-again-why")).toBe(words));

beforeEach(() => {
  vi.mocked(listTranslations).mockReset();
  vi.mocked(listTranslations).mockResolvedValue({ rows: [row("a"), row("b")], totalCount: 2 });
  vi.mocked(aiTranslateAgain).mockReset();
  vi.mocked(aiTranslateAgain).mockResolvedValue(answer());
});
afterEach(() => {
  cleanup();
  localStorage.clear();
  atWidth(widthBefore);
  Reflect.deleteProperty(navigator, "locks");
});

describe("Translate again (lane LRT, item 2)", () => {
  for (const width of WIDTHS)
    it(`AGN-20 ${width}px the confirmation names the count, that approved texts stay while AI approval is off, and asks about a person's texts; the run sends that choice and ends with its summary uf:A14.29`, async () => {
      atWidth(width);
      vi.mocked(aiTranslateAgain).mockResolvedValue(
        answer({ left: [{ key: "b", why: "approvalOff" }] }),
      );
      draw({ aiApproval: false });
      const go = await confirm();
      expect(text("ai-again-count")).toBe(
        "2 texts will be translated again. An old text is replaced only by a better one. This uses AI credit.",
      );
      expect(text("ai-again-approval-off")).toBe(
        "AI approval is off for this language, so approved texts stay as they are.",
      );
      fireEvent.click(screen.getByTestId("ai-again-person"));
      fireEvent.click(go);
      await waitFor(() => expect(text("ai-again-progress")).toBe("Finished: 2 asked."));
      expect(vi.mocked(aiTranslateAgain).mock.calls[0]?.[0]).toMatchObject({
        lang: "sw",
        person: true,
        work: {
          scope: "ui",
          items: [
            { key: "a", source: "English a" },
            { key: "b", source: "English b" },
          ],
        },
      });
      expect(text("ai-again-written")).toBe("1 written.");
      expect(text("ai-again-left")).toBe("1 left: approved, and AI approval is off.");
      expect(screen.queryByTestId("ai-again-resume")).toBeNull();
    });

  it("AGN-21 with a filter set the button says so and the run reads what the filter shows; approval on says nothing of it", async () => {
    draw({ filters: { status: "machine", search: "price", mark: "all" } });
    expect(text("ai-again-start")).toBe("Translate the filtered again");
    fireEvent.click(await confirm());
    expect(screen.queryByTestId("ai-again-approval-off")).toBeNull();
    await waitFor(() => expect(aiTranslateAgain).toHaveBeenCalledTimes(1));
    expect(vi.mocked(listTranslations)).toHaveBeenLastCalledWith(
      expect.objectContaining({ lang: "sw", status: "machine", search: "price" }),
    );
  });

  it("AGN-22 while a run goes on the fill and a second run wait, and Stop ends it after the press in flight, with Go on", async () => {
    let release: (value: AiAgainResult) => void = () => {};
    vi.mocked(listTranslations).mockResolvedValue({
      rows: Array.from({ length: 100 }, (_, index) => row(`k${index}`)),
      totalCount: 250,
    });
    vi.mocked(aiTranslateAgain).mockImplementation(
      () => new Promise((resolve) => (release = resolve)),
    );
    draw();
    fireEvent.click(await confirm());
    await waitFor(() => expect(text("ai-again-progress")).toBe("0 of 250 asked…"));
    expect(screen.getByTestId("ai-again-start")).toBeDisabled();
    expect(screen.getByTestId("ai-bulk-start")).toBeDisabled();
    fireEvent.click(screen.getByTestId("ai-again-stop"));
    expect(text("ai-again-progress")).toBe("Stopping after this step…");
    expect(screen.getByTestId("ai-again-stop")).toBeDisabled();
    await act(async () => release(answer({ done: 100 })));
    await waitFor(() =>
      expect(text("ai-again-progress")).toBe("Stopped after 100 of 250. What was written stays."),
    );
    expect(aiTranslateAgain).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId("ai-again-resume")).toBeEnabled();
  });

  it("AGN-23 the second sign-in's end and an AI that answers for nothing each stop the run with their words, and Go on asks again", async () => {
    vi.mocked(aiTranslateAgain).mockResolvedValueOnce(
      answer({ done: 1, failed: [{ key: "b", reason: "stepUp" }] }),
    );
    vi.mocked(aiTranslateAgain).mockResolvedValueOnce(
      answer({ done: 0, failed: [{ key: "b", reason: "providerUnavailable" }] }),
    );
    draw();
    fireEvent.click(await confirm());
    await why("Your second sign-in has ended. Go on to sign in again.");
    fireEvent.click(screen.getByTestId("ai-again-resume"));
    await why("The AI answered for none of the last texts. Go on to try them again.");
    fireEvent.click(screen.getByTestId("ai-again-resume"));
    await waitFor(() => expect(text("ai-again-progress")).toBe("Finished: 2 asked."));
    expect(vi.mocked(aiTranslateAgain).mock.calls[2]?.[0].work.items).toHaveLength(1);
    expect(text("ai-again-written")).toBe("2 written.");
  });

  it("AGN-24 at the hour's limit the run says when it goes on; Stop ends the wait", async () => {
    vi.mocked(aiTranslateAgain).mockRejectedValue(
      new AgainWaits(new Date(Date.now() + 600_000).toISOString()),
    );
    draw();
    fireEvent.click(await confirm());
    await waitFor(() =>
      expect(text("ai-again-progress")).toMatch(
        /^The hour's limit is reached\. The run goes on at /,
      ),
    );
    fireEvent.click(screen.getByTestId("ai-again-stop"));
    await waitFor(() => expect(screen.getByTestId("ai-again-resume")).toBeEnabled());
  });

  it("AGN-25 a failed press draws the one failure notice and Go on; a count that failed draws it with Retry, and nothing can start", async () => {
    vi.mocked(aiTranslateAgain).mockRejectedValue(new TypeError("network"));
    draw();
    fireEvent.click(await confirm());
    expect(await screen.findByTestId("ai-again-failed")).toBeInTheDocument();
    expect(screen.getByTestId("ai-again-resume")).toBeEnabled();
    cleanup();
    vi.mocked(listTranslations).mockRejectedValue(new TypeError("network"));
    draw({}, "again-other");
    fireEvent.click(screen.getByTestId("ai-again-start"));
    expect(await screen.findByTestId("ai-again-count-error")).toBeInTheDocument();
    expect(screen.getByTestId("ai-again-run")).toBeDisabled();
  });

  it("AGN-26 a run over the whole language left part-way is offered where it stood and goes on from there; a filtered one is not kept", async () => {
    vi.mocked(listTranslations).mockResolvedValue({
      rows: Array.from({ length: 100 }, (_, index) => row(`k${index}`)),
      totalCount: 250,
    });
    vi.mocked(aiTranslateAgain).mockResolvedValueOnce(answer());
    vi.mocked(aiTranslateAgain).mockRejectedValueOnce(new TypeError("network"));
    draw();
    fireEvent.click(await confirm());
    await screen.findByTestId("ai-again-failed");
    cleanup();

    draw();
    expect(text("ai-again-progress")).toBe("Stopped after 100 of 250. What was written stays.");
    vi.mocked(listTranslations).mockClear();
    vi.mocked(listTranslations).mockResolvedValue({ rows: [row("z")], totalCount: 250 });
    vi.mocked(aiTranslateAgain).mockResolvedValue(answer());
    fireEvent.click(screen.getByTestId("ai-again-resume"));
    await waitFor(() => expect(text("ai-again-progress")).toBe("Finished: 101 asked."));
    expect(vi.mocked(listTranslations).mock.calls[0]?.[0]).toMatchObject({ after: "k99" });
    expect(localStorage).toHaveLength(0);
    cleanup();

    vi.mocked(aiTranslateAgain).mockRejectedValue(new TypeError("network"));
    draw({ filters: { status: "machine", search: "", mark: "all" } });
    fireEvent.click(await confirm());
    await screen.findByTestId("ai-again-failed");
    expect(localStorage).toHaveLength(0);
  });

  it("AGN-27 another tab's run is said and nothing is sent; a cancelled second sign-in says nothing", async () => {
    Object.defineProperty(navigator, "locks", {
      configurable: true,
      value: {
        request: async (_name: string, _options: unknown, hold: (lock: null) => unknown) =>
          hold(null),
      },
    });
    draw();
    fireEvent.click(await confirm());
    await waitFor(() =>
      expect(text("ai-again-elsewhere")).toBe("A run is going on in another tab."),
    );
    expect(aiTranslateAgain).not.toHaveBeenCalled();
    cleanup();

    const cancelled: GuardFn = async () => Promise.reject(new StepUpCancelled());
    draw({ guard: cancelled }, "again-cancel");
    fireEvent.click(await confirm());
    await waitFor(() => expect(screen.queryByTestId("ai-again-confirm")).toBeNull());
    expect(screen.queryByTestId("ai-again-error")).toBeNull();
    expect(aiTranslateAgain).not.toHaveBeenCalled();
  });
});
