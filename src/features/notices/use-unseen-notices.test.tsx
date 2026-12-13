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
  load: vi.fn(),
  readUnseen: vi.fn(),
}));
vi.mock("@/components/shell-context", () => ({
  useShell: () => ({ auth: { isAuthenticated: state.signedIn }, signingOut: false }),
}));
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => ({ ...i18nStandIn((key: string) => ownValue(en, key), "en"), language: "en" }),
}));
vi.mock("@/lib/load-once", () => ({
  loadOnce: () => ({ ready: () => null, load: () => state.load() }),
}));

const { UnseenNoticesRead, unseenMark, useUnseenNotices } = await import("./use-unseen-notices");
const { UNSEEN_NOTICES_KEY } = await import("./notice-keys");

function Probe({ id }: { id: string }) {
  const count = useUnseenNotices();
  return <p data-testid={id}>{count === undefined ? "none" : String(count)}</p>;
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
  state.load.mockReset();
  state.load.mockImplementation(async () => ({ readUnseen: () => state.readUnseen() }));
  state.readUnseen.mockReset();
});
afterEach(() => {
  vi.restoreAllMocks();
});

describe("useUnseenNotices (LB item 4)", () => {
  it("UUN-1 the hook queries UNSEEN_NOTICES_KEY itself", async () => {
    state.readUnseen.mockResolvedValue({ member: 3, staff: null });
    render(wrap(<UnseenNoticesRead />));
    await waitFor(() =>
      expect(client.getQueryData(UNSEEN_NOTICES_KEY)).toEqual({ member: 3, staff: null }),
    );
    expect(
      client
        .getQueryCache()
        .getAll()
        .map((query) => query.queryKey),
    ).toEqual([UNSEEN_NOTICES_KEY]);
  });

  it("UUN-2 three consumers make one read; the count reaches each and the tab's mark", async () => {
    state.readUnseen.mockResolvedValue({ member: 3, staff: null });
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
    await waitFor(() => expect(screen.getByTestId("c").textContent).toBe("3"));
    expect(screen.getByTestId("a").textContent).toBe("3");
    expect(state.readUnseen).toHaveBeenCalledTimes(1);
    expect(titleMark()).toBe("(3) ");
  });

  it("UUN-3 signed out reads nothing and draws no count or mark", async () => {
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
    expect(screen.getByTestId("a").textContent).toBe("none");
    expect(titleMark()).toBeNull();
  });

  it("UUN-4 a failed read is logged once and draws no count, mark or shell notice", async () => {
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
    await waitFor(() =>
      expect(logged).toHaveBeenCalledWith(
        expect.stringContaining("[client-error] notices.unseenRead failed to load:"),
      ),
    );
    expect(logged).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId("a").textContent).toBe("none");
    expect(screen.getByTestId("download-failures").textContent).toBe(failures);
    expect(titleMark()).toBeNull();
  });

  it("UUN-8 a failed service download raises the shell's notice and never calls the read", async () => {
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
    expect(screen.getByTestId("a").textContent).toBe("none");
    expect(titleMark()).toBeNull();
  });

  it("UUN-5 a refresh of the key after a seen mark draws the new count", async () => {
    state.readUnseen.mockResolvedValueOnce({ member: 2, staff: null });
    render(
      wrap(
        <>
          <UnseenNoticesRead />
          <Probe id="a" />
        </>,
      ),
    );
    await waitFor(() => expect(screen.getByTestId("a").textContent).toBe("2"));
    state.readUnseen.mockResolvedValueOnce({ member: 0, staff: null });
    await act(() => client.invalidateQueries({ queryKey: UNSEEN_NOTICES_KEY }));
    await waitFor(() => expect(screen.getByTestId("a").textContent).toBe("0"));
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
