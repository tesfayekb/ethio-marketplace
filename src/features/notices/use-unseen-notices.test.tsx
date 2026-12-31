import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { i18nStandIn } from "@/test/i18n-stand-in";
import { en } from "@/i18n/locales/en";
import { useOnDemandFailures } from "@/lib/on-demand-failure";
import { ownValue } from "@/lib/own-key";
import { titleMark } from "@/lib/title-mark";

/** LB item 4 — the one unseen read: who reads, how often, what a failure draws, and the one form. */
const state = vi.hoisted(() => ({
  signedIn: true,
  signingOut: false,
  load: vi.fn(),
  readUnseen: vi.fn(),
  failureKind: vi.fn(),
}));
vi.mock("@/components/shell-context", () => ({
  useShell: () => ({
    auth: { isAuthenticated: state.signedIn },
    signingOut: state.signingOut,
  }),
}));
vi.mock("@/components/shell/failure-reason", async (original) => ({
  ...(await original<typeof import("@/components/shell/failure-reason")>()),
  useFailureKind: (error: unknown) => state.failureKind(error),
}));
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => ({ ...i18nStandIn((key: string) => ownValue(en, key), "en"), language: "en" }),
}));
vi.mock("@/lib/load-once", () => ({
  loadOnce: () => ({ ready: () => null, load: () => state.load() }),
}));

const { UNSEEN_AWAY_MS, UnseenNoticesRead, panelUnseen, unseenMark, useUnseenNotices } =
  await import("./use-unseen-notices");
const { UNSEEN_NOTICES_KEY } = await import("./notice-keys");

/** No unread message in either panel. */
const NONE = { account: 0, selling: 0 } as const;

function Probe({ id }: { id: string }) {
  const unseen = useUnseenNotices();
  return (
    <p
      data-testid={id}
      data-kind={unseen?.kind ?? "none"}
      data-reason={unseen?.kind === "failed" ? unseen.reason : undefined}
      data-diagnostic={unseen?.kind === "failed" ? unseen.diagnostic : undefined}
    >
      {unseen === undefined
        ? "none"
        : unseen.kind === "counts"
          ? `${unseen.counts.account}/${unseen.counts.selling}/${String(unseen.counts.admin)}`
          : "failed"}
    </p>
  );
}

function DownloadFailures() {
  return <p data-testid="download-failures">{useOnDemandFailures()}</p>;
}

let client: QueryClient;
const wrap = (children: ReactNode) => (
  <QueryClientProvider client={client}>{children}</QueryClientProvider>
);

beforeEach(() => {
  client = new QueryClient();
  state.signedIn = true;
  state.signingOut = false;
  state.load.mockReset();
  state.load.mockImplementation(async () => ({ readUnseen: () => state.readUnseen() }));
  state.readUnseen.mockReset();
  state.failureKind.mockReset();
  state.failureKind.mockReturnValue({ kind: "server", diagnostic: "server 503", until: undefined });
});
afterEach(() => {
  vi.restoreAllMocks();
});

describe("useUnseenNotices (LB item 4)", () => {
  it("UUN-1 the hook queries UNSEEN_NOTICES_KEY itself", async () => {
    state.readUnseen.mockResolvedValue({ account: 1, selling: 2, admin: null, messages: NONE });
    render(wrap(<UnseenNoticesRead />));
    await waitFor(() =>
      expect(client.getQueryData(UNSEEN_NOTICES_KEY)).toEqual({
        account: 1,
        selling: 2,
        admin: null,
        messages: NONE,
      }),
    );
    expect(
      client
        .getQueryCache()
        .getAll()
        .map((query) => query.queryKey),
    ).toEqual([UNSEEN_NOTICES_KEY]);
  });

  it("UUN-2 three consumers make one read; each panel's count reaches each, and the tab's mark is their sum uf:S6a.8", async () => {
    state.readUnseen.mockResolvedValue({ account: 1, selling: 2, admin: null, messages: NONE });
    render(
      wrap(
        <>
          <UnseenNoticesRead />
          <Probe id="a" />
          <Probe id="b" />
          <Probe id="c" />
        </>,
      ),
    );
    await waitFor(() => expect(screen.getByTestId("c").textContent).toBe("1/2/null"));
    expect(screen.getByTestId("a").textContent).toBe("1/2/null");
    expect(state.readUnseen).toHaveBeenCalledTimes(1);
    expect(titleMark()).toBe("(3) ");
  });

  it("UUN-3 signed out reads nothing, creates no unseen query and draws no count or title mark", async () => {
    state.signedIn = false;
    render(
      wrap(
        <>
          <UnseenNoticesRead />
          <Probe id="a" />
        </>,
      ),
    );
    await act(() => new Promise((resolve) => setTimeout(resolve, 20)));
    expect(state.readUnseen).not.toHaveBeenCalled();
    expect(client.getQueryCache().find({ queryKey: UNSEEN_NOTICES_KEY })).toBeUndefined();
    expect(screen.getByTestId("a").textContent).toBe("none");
    expect(titleMark()).toBeNull();
  });

  it("UUN-4 a failed read is logged once, exposes its failed reading and draws no title mark or shell notice", async () => {
    const logged = vi.spyOn(console, "error").mockImplementation(() => undefined);
    state.readUnseen.mockRejectedValue(new Error("down"));
    render(
      wrap(
        <>
          <UnseenNoticesRead />
          <Probe id="a" />
          <DownloadFailures />
        </>,
      ),
    );
    const failures = screen.getByTestId("download-failures").textContent;
    await waitFor(() => expect(screen.getByTestId("a").getAttribute("data-kind")).toBe("failed"));
    expect(logged).toHaveBeenCalledWith(
      expect.stringContaining("[client-error] notices.unseenRead failed to load:"),
    );
    expect(logged).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId("a").getAttribute("data-reason")).toBe("server");
    expect(screen.getByTestId("a").getAttribute("data-diagnostic")).not.toBe("");
    expect(screen.getByTestId("a").textContent).toBe("failed");
    expect(screen.getByTestId("download-failures").textContent).toBe(failures);
    expect(titleMark()).toBeNull();
  });

  it("UUN-8 a failed service download raises the shell's notice, exposes its failed reading and never calls the read", async () => {
    const logged = vi.spyOn(console, "error").mockImplementation(() => undefined);
    state.load.mockRejectedValue(new Error("offline"));
    const view = render(wrap(<DownloadFailures />));
    const failures = Number(screen.getByTestId("download-failures").textContent);
    view.rerender(
      wrap(
        <>
          <UnseenNoticesRead />
          <Probe id="a" />
          <DownloadFailures />
        </>,
      ),
    );
    await waitFor(() =>
      expect(Number(screen.getByTestId("download-failures").textContent)).toBe(failures + 1),
    );
    expect(logged).toHaveBeenCalledWith(
      expect.stringContaining("[client-error] notices.unseenRead failed to load:"),
    );
    expect(state.readUnseen).not.toHaveBeenCalled();
    await waitFor(() => expect(screen.getByTestId("a").getAttribute("data-kind")).toBe("failed"));
    expect(screen.getByTestId("a").getAttribute("data-reason")).toBe("server");
    expect(titleMark()).toBeNull();
  });

  it("UUN-9 signing out unmounts the observer before the hard reset, so no unseen query survives", async () => {
    state.readUnseen.mockResolvedValue({ account: 1, selling: 2, admin: null, messages: NONE });
    const view = render(wrap(<UnseenNoticesRead />));
    await waitFor(() =>
      expect(client.getQueryData(UNSEEN_NOTICES_KEY)).toEqual({
        account: 1,
        selling: 2,
        admin: null,
        messages: NONE,
      }),
    );
    state.signingOut = true;
    view.rerender(wrap(<UnseenNoticesRead />));
    act(() => client.clear());
    expect(client.getQueryCache().find({ queryKey: UNSEEN_NOTICES_KEY })).toBeUndefined();
  });

  it("UUN-5 a refresh of the key after a seen mark draws the new count", async () => {
    state.readUnseen.mockResolvedValueOnce({ account: 0, selling: 2, admin: null, messages: NONE });
    render(
      wrap(
        <>
          <UnseenNoticesRead />
          <Probe id="a" />
        </>,
      ),
    );
    await waitFor(() => expect(screen.getByTestId("a").textContent).toBe("0/2/null"));
    expect(titleMark()).toBe("(2) ");
    state.readUnseen.mockResolvedValueOnce({ account: 0, selling: 0, admin: null, messages: NONE });
    await act(() => client.invalidateQueries({ queryKey: UNSEEN_NOTICES_KEY }));
    await waitFor(() => expect(screen.getByTestId("a").textContent).toBe("0/0/null"));
    expect(titleMark()).toBeNull();
  });

  it("UUN-7 with no query client the read is not drawn and no count is read", async () => {
    render(
      <>
        <UnseenNoticesRead />
        <Probe id="a" />
      </>,
    );
    await act(() => new Promise((resolve) => setTimeout(resolve, 20)));
    expect(state.readUnseen).not.toHaveBeenCalled();
    expect(screen.getByTestId("a").textContent).toBe("none");
  });

  it("UUN-10 the title's sum counts the Admin panel too and caps at 99+; a failed read draws no title mark uf:S6a.8", async () => {
    state.readUnseen.mockResolvedValue({ account: 40, selling: 30, admin: 30, messages: NONE });
    render(
      wrap(
        <>
          <UnseenNoticesRead />
          <Probe id="a" />
        </>,
      ),
    );
    await waitFor(() => expect(screen.getByTestId("a").textContent).toBe("40/30/30"));
    expect(titleMark()).toBe("(99+) ");
  });

  it("UUN-11 one panel's part of the read: its own count, 0 for an Admin panel that is null, the failed reading for every panel, nothing for Marketplace or while unread", () => {
    const counts = {
      kind: "counts",
      counts: { account: 4, selling: 0, admin: null, messages: NONE },
    } as const;
    expect(panelUnseen(counts, "account")).toEqual({ kind: "count", count: 4 });
    expect(panelUnseen(counts, "selling")).toEqual({ kind: "count", count: 0 });
    expect(panelUnseen(counts, "admin")).toEqual({ kind: "count", count: 0 });
    expect(panelUnseen(counts, null)).toBeUndefined();
    expect(panelUnseen(undefined, "account")).toBeUndefined();
    const failed = { kind: "failed", reason: "network", diagnostic: "network" } as const;
    for (const panel of ["account", "selling", "admin"] as const)
      expect(panelUnseen(failed, panel)).toBe(failed);
  });

  it("UUN-12 a panel's number is its notices plus its unread messages, each part read alone for its row; Admin holds no messages; the title's sum counts the messages too (LX1 part 2, INC-1693) uf:S6a.8", async () => {
    const counts = {
      kind: "counts",
      counts: { account: 4, selling: 0, admin: 1, messages: { account: 3, selling: 5 } },
    } as const;
    expect(panelUnseen(counts, "account")).toEqual({ kind: "count", count: 7 });
    expect(panelUnseen(counts, "account", "notices")).toEqual({ kind: "count", count: 4 });
    expect(panelUnseen(counts, "account", "messages")).toEqual({ kind: "count", count: 3 });
    expect(panelUnseen(counts, "selling")).toEqual({ kind: "count", count: 5 });
    expect(panelUnseen(counts, "admin")).toEqual({ kind: "count", count: 1 });
    expect(panelUnseen(counts, "admin", "messages")).toEqual({ kind: "count", count: 0 });
    state.readUnseen.mockResolvedValue({
      account: 1,
      selling: 2,
      admin: null,
      messages: { account: 3, selling: 4 },
    });
    render(
      wrap(
        <>
          <UnseenNoticesRead />
          <Probe id="a" />
        </>,
      ),
    );
    await waitFor(() => expect(screen.getByTestId("a").textContent).toBe("1/2/null"));
    expect(titleMark()).toBe("(10) ");
  });

  it("UUN-13 back in view with counts older than the away time they are asked once more; fresher counts and a page left hidden ask nothing (INC-1790)", async () => {
    const view = (visible: boolean) => {
      Object.defineProperty(document, "visibilityState", {
        configurable: true,
        get: () => (visible ? "visible" : "hidden"),
      });
      document.dispatchEvent(new Event("visibilitychange", { bubbles: true }));
    };
    const clock = vi.spyOn(Date, "now");
    const start = 1_800_000_000_000;
    clock.mockReturnValue(start);
    state.readUnseen.mockResolvedValueOnce({ account: 1, selling: 0, admin: null, messages: NONE });
    render(
      wrap(
        <>
          <UnseenNoticesRead />
          <Probe id="a" />
        </>,
      ),
    );
    await waitFor(() => expect(screen.getByTestId("a").textContent).toBe("1/0/null"));
    expect(state.readUnseen).toHaveBeenCalledTimes(1);
    try {
      // back with fresh counts: nothing is asked
      act(() => view(false));
      clock.mockReturnValue(start + UNSEEN_AWAY_MS - 1);
      act(() => view(true));
      await act(async () => void (await Promise.resolve()));
      expect(state.readUnseen).toHaveBeenCalledTimes(1);
      // hidden past the away time: nothing while hidden, one read on the return
      act(() => view(false));
      clock.mockReturnValue(start + 3 * UNSEEN_AWAY_MS);
      await act(async () => void (await Promise.resolve()));
      expect(state.readUnseen).toHaveBeenCalledTimes(1);
      state.readUnseen.mockResolvedValueOnce({
        account: 1,
        selling: 2,
        admin: null,
        messages: NONE,
      });
      act(() => view(true));
      await waitFor(() => expect(screen.getByTestId("a").textContent).toBe("1/2/null"));
      expect(state.readUnseen).toHaveBeenCalledTimes(2);
    } finally {
      view(true);
    }
  });

  it("UUN-6 the one form: nothing at 0, 1 and 99 as read, 99+ at 100, in the reader's numerals", () => {
    expect(unseenMark(undefined, "en")).toBeNull();
    expect(unseenMark(0, "en")).toBeNull();
    expect(unseenMark(1, "en")).toEqual({ count: "1", title: "(1) " });
    expect(unseenMark(99, "en")).toEqual({ count: "99", title: "(99) " });
    expect(unseenMark(100, "en")).toEqual({ count: "99+", title: "(99+) " });
    const am = new Intl.NumberFormat("am").format(99);
    expect(unseenMark(100, "am")?.count).toBe(`${am}+`);
  });
});
