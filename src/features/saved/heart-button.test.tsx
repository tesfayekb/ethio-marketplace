import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { tableViewTestShell } from "@/components/shell/table-view-test-shell";
import { failureReasonOf } from "@/test/failure-reason";
import { i18nStandIn } from "@/test/i18n-stand-in";

import { HeartButton } from "./heart-button";
import { forgetMarks } from "./saved-marks";

/** Stage 5 (L5C) — HTB-1 to HTB-7: the heart on a card, its one read, its press and its refusals. */

const door = vi.hoisted(() => ({
  rpc: vi.fn<(name: string, args: Record<string, unknown>) => Promise<unknown>>(),
  went: vi.fn(),
}));
vi.mock("@/lib/supabase-door", async (original) => ({
  ...(await original<typeof import("@/lib/supabase-door")>()),
  rpc: door.rpc,
}));
vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => door.went,
  Link: ({ children, to, ...props }: { children?: ReactNode; to?: string }) => (
    <a {...props} href={to}>
      {children}
    </a>
  ),
}));
vi.mock("@/i18n", () => ({ useI18n: () => ({ ...i18nStandIn(), language: "en" }) }));

const page = (user: string | null, ids: string[], authLoading = false) =>
  tableViewTestShell(authLoading ? undefined : user)({
    children: ids.map((id) => <HeartButton key={id} publicId={id} title={`ad ${id}`} />),
  });
const hearts = () => screen.getAllByTestId("listing-card-heart");
/** The first card's heart. */
const heart = () => screen.getAllByTestId("listing-card-heart").at(0) ?? document.body;
const asked = (name: string) =>
  door.rpc.mock.calls.filter(([called]) => called === name).map(([, args]) => args);

beforeEach(() => {
  vi.clearAllMocks();
  forgetMarks();
  window.history.replaceState(null, "", "/c/cars?sort=new");
  door.rpc.mockImplementation(async (name) =>
    name === "saved_state"
      ? { data: { saved: ["b"] }, error: null }
      : { data: { ok: true, saved: name === "save_listing", count: 1 }, error: null },
  );
});

describe("the heart on a card (lane L5C)", () => {
  it("HTB-1 a page of cards asks once, after it is drawn, and each heart says its own state", async () => {
    render(page("u1", ["a", "b", "c"]));
    expect(hearts().map((heart) => heart.dataset["state"])).toEqual([
      "unknown",
      "unknown",
      "unknown",
    ]);
    await waitFor(() =>
      expect(hearts().map((heart) => heart.dataset["state"])).toEqual([
        "unsaved",
        "saved",
        "unsaved",
      ]),
    );
    expect(asked("saved_state")).toEqual([{ p_public_ids: ["a", "b", "c"] }]);
    expect(hearts()[1]).toHaveAttribute("aria-pressed", "true");
  });

  it("HTB-2 more than fifty cards ask fifty at a time, and a signed-out visitor asks nothing", async () => {
    const many = Array.from({ length: 51 }, (_, at) => `m${at}`);
    const shown = render(page("u1", many));
    await waitFor(() => expect(asked("saved_state")).toHaveLength(2));
    expect(asked("saved_state").map((args) => (args["p_public_ids"] as string[]).length)).toEqual([
      50, 1,
    ]);
    shown.unmount();
    forgetMarks();
    door.rpc.mockClear();
    render(page(null, ["a"]));
    await act(async () => new Promise((done) => setTimeout(done, 5)));
    expect(door.rpc).not.toHaveBeenCalled();
    expect(hearts()[0]?.dataset["state"]).toBe("signedOut");
  });

  it("HTB-3 a press fills the heart before the answer, sends one save, and a second press takes it away", async () => {
    let answer = (_value: unknown) => {};
    render(page("u1", ["a"]));
    await waitFor(() => expect(hearts()[0]?.dataset["state"]).toBe("unsaved"));
    door.rpc.mockImplementationOnce(() => new Promise((done) => (answer = done)));
    fireEvent.click(heart());
    await waitFor(() => expect(hearts()[0]?.dataset["state"]).toBe("saved"));
    fireEvent.click(heart());
    await act(async () => answer({ data: { ok: true, saved: true, count: 4 }, error: null }));
    expect(asked("save_listing")).toEqual([{ p_public_id: "a" }]);
    fireEvent.click(heart());
    await waitFor(() => expect(hearts()[0]?.dataset["state"]).toBe("unsaved"));
    expect(asked("unsave_listing")).toEqual([{ p_public_id: "a" }]);
  });

  it.each([
    ["savedLimit:500", "adPage.save.limit", true],
    ["ownListing", "adPage.save.own", false],
    ["listingNotAvailable", "failure.gone", false],
    ["rateLimited", "adPage.save.rateLimited", false],
    ["somethingElse", "adPage.save.failed", false],
  ])(
    "HTB-4 refused with %s the heart goes back and the card says why",
    async (code, words, leads) => {
      render(page("u1", ["a"]));
      await waitFor(() => expect(hearts()[0]?.dataset["state"]).toBe("unsaved"));
      door.rpc.mockResolvedValueOnce({ data: null, error: { message: code, code } });
      fireEvent.click(heart());
      const notice = await screen.findByTestId("listing-card-heart-notice");
      expect(notice).toHaveTextContent(words);
      expect(hearts()[0]?.dataset["state"]).toBe("unsaved");
      expect(screen.queryByTestId("listing-card-heart-saved") !== null).toBe(leads);
      fireEvent.click(screen.getByTestId("listing-card-heart-notice-close"));
      await waitFor(() => expect(screen.queryByTestId("listing-card-heart-notice")).toBeNull());
    },
  );

  it("HTB-5 signed out a press goes to sign-in with the list and the ad, and the return saves it once", async () => {
    const shown = render(page(null, ["a"]));
    fireEvent.click(heart());
    expect(door.went).toHaveBeenCalledWith({
      to: "/auth",
      search: { return: "/c/cars?sort=new#save-a" },
    });
    shown.unmount();
    window.history.replaceState(null, "", "/c/cars?sort=new#save-a");
    render(page("u1", ["z", "a"]));
    await waitFor(() => expect(asked("save_listing")).toEqual([{ p_public_id: "a" }]));
    await waitFor(() => expect(hearts()[1]?.dataset["state"]).toBe("saved"));
    expect(window.location.hash).toBe("");
    expect(window.location.search).toBe("?sort=new");
  });

  it("HTB-6 a press made before the session is known waits for it and saves once (INC-2034), and another person sees none of the last one's hearts", async () => {
    const shown = render(page(null, ["a"], true));
    fireEvent.click(heart());
    fireEvent.click(heart());
    expect(door.rpc).not.toHaveBeenCalled();
    shown.rerender(page("u1", ["a"]));
    await waitFor(() => expect(hearts()[0]?.dataset["state"]).toBe("saved"));
    expect(asked("save_listing")).toEqual([{ p_public_id: "a" }]);
    expect(asked("unsave_listing")).toEqual([]);
    expect(door.went).not.toHaveBeenCalled();
    door.rpc.mockResolvedValue({ data: { saved: [] }, error: null });
    shown.rerender(page("u2", ["a"]));
    expect(hearts()[0]?.dataset["state"]).toBe("unknown");
    await waitFor(() => expect(hearts()[0]?.dataset["state"]).toBe("unsaved"));
  });

  it("HTB-7 a read that fails says so on each heart, by the failed mark and in its name, and logs one line; a press still saves and clears it", async () => {
    const said = vi.spyOn(console, "error").mockImplementation(() => {});
    door.rpc.mockResolvedValueOnce({
      data: null,
      error: { message: "TypeError: Failed to fetch" },
    });
    render(page("u1", ["a"]));
    await waitFor(() =>
      expect(said).toHaveBeenCalledWith("[save-error] saved_state", "TypeError: Failed to fetch"),
    );
    expect(hearts()[0]?.dataset["state"]).toBe("unknown");
    const mark = await screen.findByTestId("listing-card-heart-failed");
    expect(await failureReasonOf(mark)).toBe("network");
    expect(heart()).toHaveAccessibleName(/ad a\. failure\.network/);
    fireEvent.click(heart());
    await waitFor(() => expect(hearts()[0]?.dataset["state"]).toBe("saved"));
    expect(screen.queryByTestId("listing-card-heart-failed")).toBeNull();
    // an answer that is no list is a failed read too
    forgetMarks();
    door.rpc.mockResolvedValueOnce({ data: { saved: 1 }, error: null });
    render(page("u1", ["z"]));
    expect(await screen.findByTestId("listing-card-heart-failed")).toBeInTheDocument();
    said.mockRestore();
  });
});
