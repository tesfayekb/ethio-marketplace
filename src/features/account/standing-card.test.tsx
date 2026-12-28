import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { en } from "@/i18n/locales/en";
import { formatDate } from "@/lib/format";
import { ownValue } from "@/lib/own-key";
import { readFailed } from "@/lib/reader-failure";
import { failureReasonOf } from "@/test/failure-reason";
import { i18nStandIn } from "@/test/i18n-stand-in";

const service = vi.hoisted(() => ({ readStanding: vi.fn(), appealStrike: vi.fn() }));

vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  // The Amharic of this part's keys lands after it (ruling 1): these tests draw English.
  useI18n: () => ({ ...i18nStandIn((key: string) => ownValue(en, key), "en"), language: "en" }),
}));
vi.mock("@/features/messages/messages-service", async (original) => ({
  ...(await original<typeof import("@/features/messages/messages-service")>()),
  ...service,
}));
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  Link: ({ to, children, ...rest }: { to: string; children: ReactNode }) => (
    <a href={to} {...rest}>
      {children}
    </a>
  ),
}));

import { STRIKE_AD, STRIKE_MESSAGE, STRIKE_SEVERE } from "@/features/messages/message-fixture";
import type { Standing } from "@/features/messages/messages-service";

import { StandingCard } from "./standing-card";
import { StrikeAppealDialog } from "./strike-appeal-dialog";
import { strikeReason } from "./strike-reason";

const CLEAR: Standing = {
  posting: { strikes: 0, limitEnds: null },
  messaging: { strikes: 0, limitEnds: null },
  frozen: false,
  list: [],
  minor: null,
};
const STRIKES: Standing = {
  posting: { strikes: 1, limitEnds: null },
  messaging: { strikes: 2, limitEnds: "2027-01-03T00:00:00+00:00" },
  frozen: false,
  list: [
    {
      id: STRIKE_AD,
      track: "posting",
      code: "weapons",
      severe: false,
      at: "2026-12-10T08:00:00+00:00",
    },
    {
      id: STRIKE_MESSAGE,
      track: "messaging",
      code: "scam",
      severe: false,
      at: "2026-12-18T09:00:00+00:00",
    },
    {
      id: STRIKE_SEVERE,
      track: "messaging",
      code: "child_safety",
      severe: true,
      at: "2026-12-12T09:00:00+00:00",
    },
  ],
  minor: null,
};

function card() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <StandingCard />
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  service.readStanding.mockReset().mockResolvedValue(STRIKES);
  service.appealStrike.mockReset().mockResolvedValue(undefined);
});

describe("Account's standing card (LX1 part 3)", () => {
  for (const width of [360, 768, 1280])
    it(`STND-1 at ${width} px the card is titled Your account standing, draws its loading, and with no live strike says No restrictions on your account uf:S11.10`, async () => {
      Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
      service.readStanding.mockResolvedValue(CLEAR);
      card();
      const section = screen.getByTestId("account-standing-card");
      expect(
        within(section).getByRole("heading", { name: "Your account standing" }),
      ).toBeInTheDocument();
      expect(screen.getByTestId("account-standing-loading")).toBeInTheDocument();
      expect(await screen.findByTestId("account-standing-clear")).toHaveTextContent(
        "No restrictions on your account.",
      );
      expect(screen.queryByTestId("account-standing-strikes")).toBeNull();
      expect(screen.queryByTestId("account-standing-help")).toBeNull();
    });

  it("STND-2 each strike's row says its track, its policy's name or the general line for a code with no name, and its date; never the raw code uf:S11.10", async () => {
    expect(strikeReason("scam")).toBe("screening.policy.scam");
    expect(strikeReason("child_safety")).toBe("standing.reason.general");
    card();
    const rows = await screen.findAllByTestId("account-standing-strike");
    expect(rows).toHaveLength(3);
    const [ad, message, severe] = rows as [HTMLElement, HTMLElement, HTMLElement];
    expect(ad).toHaveAttribute("data-track", "posting");
    expect(ad).toHaveTextContent("Posting · Weapons");
    expect(ad).toHaveTextContent(formatDate("day", "2026-12-10T08:00:00+00:00", "en"));
    expect(message).toHaveAttribute("data-track", "messaging");
    expect(message).toHaveTextContent("Messages · Scam or fraud");
    expect(message).toHaveTextContent(formatDate("day", "2026-12-18T09:00:00+00:00", "en"));
    expect(severe).toHaveTextContent("Messages · This broke our rules.");
    expect(severe).toHaveTextContent(formatDate("day", "2026-12-12T09:00:00+00:00", "en"));
    expect(severe).not.toHaveTextContent("child_safety");
    expect(screen.queryByTestId("account-standing-clear")).toBeNull();
  });

  it("STND-3 each track's limit says until when, and the freeze says posting and messaging are paused; a standing with only a limit or only the freeze is not clear uf:S11.10", async () => {
    const day = formatDate("day", "2027-01-03T00:00:00+00:00", "en");
    const first = card();
    const limit = await screen.findByTestId("account-standing-limit");
    expect(limit).toHaveAttribute("data-track", "messaging");
    expect(limit).toHaveTextContent(`You can't send messages until ${day}.`);
    const help = screen.getByTestId("account-standing-help");
    expect(help).toHaveTextContent("Why an account is limited, and what to do");
    expect(help.getAttribute("href")).toMatch(/^\/help/);
    expect(screen.queryByTestId("account-standing-frozen")).toBeNull();
    first.unmount();

    service.readStanding.mockResolvedValue({
      ...CLEAR,
      posting: { strikes: 0, limitEnds: "2027-01-03T00:00:00+00:00" },
      frozen: true,
    });
    card();
    expect(await screen.findByTestId("account-standing-frozen")).toHaveTextContent(
      "Posting and messaging are paused until our team reviews your account.",
    );
    const posting = screen.getByTestId("account-standing-limit");
    expect(posting).toHaveAttribute("data-track", "posting");
    expect(posting).toHaveTextContent(`You can't post ads until ${day}.`);
    expect(screen.queryByTestId("account-standing-clear")).toBeNull();
  });

  it("STND-4 a failed read draws the failure notice with what failed and Retry, which reads again uf:S11.10", async () => {
    service.readStanding
      .mockReset()
      .mockRejectedValueOnce(readFailed("route 503", 503))
      .mockResolvedValue(CLEAR);
    card();
    const failed = await screen.findByTestId("account-standing-failed");
    expect(await failureReasonOf(failed)).toBe("server");
    expect(failed).toHaveTextContent(en["standing.loadError"]);
    fireEvent.click(within(failed).getByRole("button", { name: en["common.retry"] }));
    expect(await screen.findByTestId("account-standing-clear")).toBeInTheDocument();
    expect(service.readStanding).toHaveBeenCalledTimes(2);
  });

  it("STND-5 a Posting strike's row links to My listings with Appeal from the ad, in My listings; a Messages strike that is not severe offers Appeal; a severe one offers none uf:S11.11", async () => {
    card();
    const [ad, message, severe] = (await screen.findAllByTestId("account-standing-strike")) as [
      HTMLElement,
      HTMLElement,
      HTMLElement,
    ];
    expect(
      within(ad).getByRole("link", { name: "Appeal from the ad, in My listings" }),
    ).toHaveAttribute("href", "/my-listings");
    expect(within(ad).queryByRole("button")).toBeNull();
    expect(within(message).getByRole("button", { name: "Appeal" })).toBeEnabled();
    expect(within(message).queryByRole("link")).toBeNull();
    expect(within(severe).queryByRole("button")).toBeNull();
    expect(within(severe).queryByRole("link")).toBeNull();
  });

  it("STND-7 a strike whose appeal is set says its state and offers no Appeal button, on both tracks: open reads Appeal sent, upheld that the strike stands; a Posting strike's link then reads See the ad in My listings; a state the card does not know leaves the row without its button and says nothing (LX1 part 2) uf:S11.12", async () => {
    const withAppeals = (states: readonly [string, string, string]): Standing => ({
      ...STRIKES,
      list: STRIKES.list.map((strike, index) => ({
        ...strike,
        severe: false,
        appeal: states[index] ?? "open",
      })),
    });
    for (const [state, words] of [
      ["open", "Appeal sent"],
      ["upheld", "Your appeal was answered. The strike stands."],
    ] as const) {
      service.readStanding.mockResolvedValue(withAppeals([state, state, state]));
      const { unmount } = card();
      const rows = await screen.findAllByTestId("account-standing-strike");
      expect(rows.map((row) => row.getAttribute("data-track"))).toEqual([
        "posting",
        "messaging",
        "messaging",
      ]);
      for (const row of rows) {
        const line = within(row).getByTestId("account-standing-appeal-state");
        expect(line.textContent).toBe(words);
        expect(line).toHaveAttribute("data-state", state);
        expect(within(row).queryByRole("button")).toBeNull();
      }
      const [ad, message] = rows as [HTMLElement, HTMLElement];
      expect(within(ad).getByRole("link", { name: "See the ad in My listings" })).toHaveAttribute(
        "href",
        "/my-listings",
      );
      expect(within(ad).queryByRole("link", { name: /Appeal from the ad/ })).toBeNull();
      expect(within(message).queryByRole("link")).toBeNull();
      unmount();
    }
    service.readStanding.mockResolvedValue(withAppeals(["withdrawn", "withdrawn", "withdrawn"]));
    card();
    for (const row of await screen.findAllByTestId("account-standing-strike")) {
      expect(within(row).queryByTestId("account-standing-appeal-state")).toBeNull();
      expect(within(row).queryByRole("button")).toBeNull();
      expect(row).not.toHaveTextContent("withdrawn");
    }
  });

  it("STND-6 Appeal opens the dialog with the strike's rule and its sentence box; sent, the row says Appeal sent for this visit and offers no second appeal uf:S11.11", async () => {
    card();
    const message = (await screen.findAllByTestId("account-standing-strike"))[1] as HTMLElement;
    fireEvent.click(within(message).getByRole("button", { name: "Appeal" }));
    const dialog = await screen.findByRole("dialog", { name: "Appeal this strike" });
    expect(dialog).toHaveTextContent("Scam or fraud");
    fireEvent.change(within(dialog).getByRole("textbox", { name: "Why is this wrong?" }), {
      target: { value: "  It was a joke between friends.  " },
    });
    fireEvent.click(within(dialog).getByRole("button", { name: "Send appeal" }));
    await waitFor(() =>
      expect(service.appealStrike).toHaveBeenCalledWith(
        STRIKE_MESSAGE,
        "It was a joke between friends.",
      ),
    );
    expect(await within(dialog).findByTestId("standing-appeal-sent")).toHaveTextContent(
      "Appeal sent",
    );
    expect(await within(message).findByTestId("account-standing-appeal-sent")).toHaveTextContent(
      "Appeal sent",
    );
    expect(within(message).queryByRole("button", { name: "Appeal" })).toBeNull();
  });
});

describe("the appeal of a Messages strike (LX1 part 3)", () => {
  const onOpenChange = vi.fn();
  const onSent = vi.fn();
  const onReread = vi.fn();
  const draw = () =>
    render(
      <StrikeAppealDialog
        strike={STRIKE_MESSAGE}
        rule="Scam or fraud"
        open
        onOpenChange={onOpenChange}
        onSent={onSent}
        onReread={onReread}
      />,
    );
  const box = () => screen.getByRole("textbox", { name: en["standing.appeal.label"] });
  const send = () => screen.getByTestId("standing-appeal-send");
  beforeEach(() => {
    onOpenChange.mockReset();
    onSent.mockReset();
    onReread.mockReset();
  });

  it("SAPL-1 the sentence box takes at most 500 characters: empty and longer keep Send appeal closed, and longer says so; while it sends the button says Sending… uf:S11.11", async () => {
    let land: () => void = () => {};
    service.appealStrike.mockReturnValue(
      new Promise<void>((resolve) => {
        land = resolve;
      }),
    );
    draw();
    await screen.findByRole("dialog", { name: en["standing.appeal.title"] });
    expect(send()).toBeDisabled();
    fireEvent.change(box(), { target: { value: "x".repeat(501) } });
    expect(screen.getByTestId("standing-appeal-too-long")).toHaveTextContent(
      "Write one sentence of up to 500 characters.",
    );
    expect(send()).toBeDisabled();
    // INC-1744 — the refusal is the box's own: the box is marked, and the control names it.
    expect(box()).toHaveAttribute("aria-invalid", "true");
    expect(box().getAttribute("aria-describedby")?.split(" ")).toContain(
      screen.getByTestId("standing-appeal-too-long").id,
    );
    fireEvent.change(box(), { target: { value: "x".repeat(500) } });
    expect(screen.queryByTestId("standing-appeal-too-long")).toBeNull();
    expect(send()).toBeEnabled();
    fireEvent.click(send());
    await waitFor(() => expect(send()).toHaveTextContent(en["standing.appeal.sending"]));
    expect(send()).toBeDisabled();
    land();
    expect(await screen.findByTestId("standing-appeal-sent")).toBeInTheDocument();
    expect(onSent).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId("standing-appeal-close")).toHaveTextContent(en["common.close"]);
    fireEvent.click(screen.getByTestId("standing-appeal-close"));
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(onReread).not.toHaveBeenCalled();
  });

  for (const [code, words] of [
    ["alreadyAppealed", "You have already appealed this strike."],
    ["appealWindowClosed", "The time to appeal this strike has passed."],
    ["severeNoAppeal", "This kind of strike cannot be appealed."],
    ["notRefused", "This strike no longer stands. Read your standing again."],
    ["personDecided", "A member of our team decided this. It cannot be appealed."],
  ] as const)
    it(`SAPL-2 ${code} says its own sentence, takes the box away and offers Close, which reads the standing again uf:S11.11`, async () => {
      service.appealStrike.mockRejectedValue(readFailed(code, 400));
      draw();
      await screen.findByRole("dialog");
      fireEvent.change(box(), { target: { value: "It was a joke." } });
      fireEvent.click(send());
      const refusal = await screen.findByTestId("standing-appeal-failed");
      expect(refusal).toHaveAttribute("data-code", code);
      expect(refusal).toHaveTextContent(words);
      expect(screen.queryByRole("textbox")).toBeNull();
      expect(screen.queryByTestId("standing-appeal-send")).toBeNull();
      expect(onSent).not.toHaveBeenCalled();
      expect(screen.getByTestId("standing-appeal-close")).toHaveTextContent(en["common.close"]);
      fireEvent.click(screen.getByTestId("standing-appeal-close"));
      expect(onOpenChange).toHaveBeenCalledWith(false);
      expect(onReread).toHaveBeenCalledTimes(1);
    });

  it("SAPL-3 a sentence the door refuses says so and keeps the box to mend it; a call that did not arrive keeps the sentence and offers Retry, which sends it again uf:S11.11", async () => {
    service.appealStrike
      .mockRejectedValueOnce(readFailed("badValue:sentence", 400))
      .mockRejectedValueOnce(readFailed(new TypeError("Failed to fetch")))
      .mockResolvedValueOnce(undefined);
    draw();
    await screen.findByRole("dialog");
    fireEvent.change(box(), { target: { value: "It was a joke." } });
    fireEvent.click(send());
    const bad = await screen.findByTestId("standing-appeal-failed");
    expect(bad).toHaveTextContent("Write one sentence of up to 500 characters.");
    expect(box()).toHaveValue("It was a joke.");
    fireEvent.click(send());
    await waitFor(async () =>
      expect(await failureReasonOf(screen.getByTestId("standing-appeal-failed"))).toBe("network"),
    );
    const failed = screen.getByTestId("standing-appeal-failed");
    expect(failed).toHaveTextContent("Your appeal could not be sent.");
    expect(box()).toHaveValue("It was a joke.");
    fireEvent.click(within(failed).getByRole("button", { name: en["common.retry"] }));
    await waitFor(() => expect(service.appealStrike).toHaveBeenCalledTimes(3));
    expect(service.appealStrike).toHaveBeenLastCalledWith(STRIKE_MESSAGE, "It was a joke.");
    expect(await screen.findByTestId("standing-appeal-sent")).toBeInTheDocument();
  });
});
