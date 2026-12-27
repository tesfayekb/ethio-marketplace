import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import { en } from "@/i18n/locales/en";
import { formatDate } from "@/lib/format";
import { ownValue } from "@/lib/own-key";
import { readFailed } from "@/lib/reader-failure";
import { i18nStandIn } from "@/test/i18n-stand-in";

/**
 * lovable-lx6 (item 5) — the Telegram card and a kind's Telegram cell, on My settings (S18.31 to
 * S18.33) and on Seller settings (S23.12 to S23.14): the same section draws both pages, so each
 * case runs for both panels. Seams: the service's calls and `window.open`; the words are the real
 * English catalogue.
 */
const service = vi.hoisted(() => ({
  readNoticePrefs: vi.fn(),
  setNoticePref: vi.fn(),
  readTelegram: vi.fn(),
  startTelegramLink: vi.fn(),
  unlinkTelegram: vi.fn(),
}));
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => ({ ...i18nStandIn((key: string) => ownValue(en, key), "en"), language: "en" }),
}));
vi.mock("./notices-service", async (original) => ({
  ...(await original<typeof import("./notices-service")>()),
  readNoticePrefs: service.readNoticePrefs,
  setNoticePref: service.setNoticePref,
  readTelegram: service.readTelegram,
}));
vi.mock("./telegram-service", () => ({
  startTelegramLink: service.startTelegramLink,
  unlinkTelegram: service.unlinkTelegram,
}));

import { NoticeSettings } from "./notice-settings";
import { WORDED_EVENTS } from "./notice-words";
import type { NoticePrefs, TelegramLink } from "./notices-service";

const SINCE = "2026-12-20T08:00:00+00:00";
const ENDS = "2026-12-27T12:30:00+00:00";
/** A scratch address of the provider's host; its code is no real one. */
const URL_ASKED = "https://t.me/scratch_bot?start=scratch-code";
const link = (over: Partial<TelegramLink> = {}): TelegramLink => ({
  linked: false,
  since: null,
  bot: "scratch_bot",
  open: true,
  ...over,
});
const eventOf = (word: string) => {
  const found = WORDED_EVENTS.find((name) => name.endsWith(word));
  if (found === undefined) throw new Error(`no event ends with ${word}`);
  return found;
};
const HELD = eventOf(".held");
const channel = (name: string) => ({ channel: name, on: true, mayMute: true });
/** No kind of notice at all: the section draws nothing of its own. */
const NO_KIND: NoticePrefs = { events: [], staff: null };
const WITH_TELEGRAM = (panel: Panel): NoticePrefs => ({
  events: [{ event: HELD, panel, channels: [channel("email"), channel("telegram")] }],
  staff: null,
});

type Panel = "account" | "selling";
/** The two Settings pages the one section draws: every case runs for both. */
const PAGES: readonly { panel: Panel }[] = [{ panel: "account" }, { panel: "selling" }];

function draw(panel: Panel) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <NoticeSettings panel={panel} quiet={panel === "account"} />
    </QueryClientProvider>,
  );
}
const opened = vi.fn();
const logged = {
  log: vi.spyOn(console, "log"),
  info: vi.spyOn(console, "info"),
  warn: vi.spyOn(console, "warn"),
  error: vi.spyOn(console, "error"),
};
const everythingLogged = () =>
  Object.values(logged)
    .flatMap((spy) => spy.mock.calls)
    .map((call) => call.map(String).join(" "))
    .join("\n");

beforeEach(() => {
  service.readNoticePrefs.mockReset().mockResolvedValue(NO_KIND);
  service.setNoticePref.mockReset().mockResolvedValue(undefined);
  service.readTelegram.mockReset().mockResolvedValue(link());
  service.startTelegramLink.mockReset().mockResolvedValue({ url: URL_ASKED, endsAt: ENDS });
  service.unlinkTelegram.mockReset().mockResolvedValue(undefined);
  opened.mockReset();
  vi.stubGlobal("open", opened);
  for (const spy of Object.values(logged)) spy.mockClear();
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe.each(PAGES)("the Telegram card on $panel settings (lovable-lx6 item 5)", ({ panel }) => {
  it("TGC-1 the card is drawn while Telegram notices are open with a bot set, with no kind of notice on the page; shut, or with no bot, and no link: no card at all; nothing is drawn while the read is out uf:S18.31 uf:S23.12", async () => {
    let answer: (value: TelegramLink) => void = () => undefined;
    service.readTelegram.mockReturnValueOnce(
      new Promise<TelegramLink>((resolve) => {
        answer = resolve;
      }),
    );
    draw(panel);
    await waitFor(() => expect(service.readTelegram).toHaveBeenCalled());
    expect(screen.queryByTestId("telegram-card")).toBeNull();
    answer(link());
    const card = await screen.findByTestId("telegram-card");
    expect(within(card).getByRole("heading", { level: 2 })).toHaveTextContent(
      "Get your notices in Telegram",
    );
    expect(within(card).getByRole("button", { name: "Connect Telegram" })).toBeEnabled();
    cleanup();

    for (const shut of [link({ open: false }), link({ bot: null })]) {
      service.readTelegram.mockReset().mockResolvedValue(shut);
      draw(panel);
      await waitFor(() => expect(service.readTelegram).toHaveBeenCalled());
      await waitFor(() => expect(service.readNoticePrefs).toHaveBeenCalled());
      expect(screen.queryByTestId("telegram-card")).toBeNull();
      cleanup();
    }
  });

  it("TGC-2 a link that stands keeps its card with Disconnect even when Telegram notices are shut for the site uf:S18.31 uf:S23.12", async () => {
    service.readTelegram.mockResolvedValue(
      link({ linked: true, since: SINCE, open: false, bot: null }),
    );
    draw(panel);
    const card = await screen.findByTestId("telegram-card");
    expect(within(card).getByTestId("telegram-connected")).toHaveTextContent(
      `Connected since ${formatDate("day", SINCE, "en")}`,
    );
    expect(within(card).getByRole("button", { name: "Disconnect" })).toBeEnabled();
    expect(within(card).queryByRole("button", { name: "Connect Telegram" })).toBeNull();
  });

  it("TGC-3 a failed read says so with Retry, and Retry reads again uf:S18.31 uf:S23.12", async () => {
    service.readTelegram.mockRejectedValueOnce(readFailed("route 503", 503));
    draw(panel);
    const failed = await screen.findByTestId("telegram-failed");
    expect(failed).toHaveTextContent("Your Telegram connection could not be read.");
    service.readTelegram.mockResolvedValue(link());
    fireEvent.click(await screen.findByTestId("telegram-failed-retry"));
    expect(await screen.findByRole("button", { name: "Connect Telegram" })).toBeEnabled();
    expect(screen.queryByTestId("telegram-failed")).toBeNull();
  });

  it("TGC-4 Connect Telegram asks for the address once and draws it as the link Open Telegram, which opens a new tab that cannot reach the page, and says until when it works; no window is opened by code; the code is no text and no log line; a double tap asks once; I pressed Start reads the link again uf:S18.32 uf:S23.13", async () => {
    let answer: (value: { url: string; endsAt: string }) => void = () => undefined;
    service.startTelegramLink.mockReturnValueOnce(
      new Promise((resolve) => {
        answer = resolve;
      }),
    );
    draw(panel);
    const connect = await screen.findByRole("button", { name: "Connect Telegram" });
    fireEvent.click(connect);
    fireEvent.click(connect);
    // On its way: the button says so and answers no second press.
    const waiting = await screen.findByRole("button", { name: "Making your link…" });
    expect(waiting).toBeDisabled();
    expect(service.startTelegramLink).toHaveBeenCalledTimes(1);
    answer({ url: URL_ASKED, endsAt: ENDS });
    const said = await screen.findByTestId("telegram-start");
    expect(said.textContent).toBe(
      `Press Start in Telegram. This link works until ${formatDate("dayTime", ENDS, "en")}.`,
    );
    const leads = screen.getByRole("link", { name: "Open Telegram" });
    expect(leads).toHaveAttribute("href", URL_ASKED);
    expect(leads).toHaveAttribute("target", "_blank");
    expect(leads).toHaveAttribute("rel", "noopener noreferrer");
    expect(opened).not.toHaveBeenCalled();
    expect(screen.queryByTestId("telegram-connect")).toBeNull();
    expect(document.body.textContent).not.toContain("scratch-code");
    expect(document.body.textContent).not.toContain("t.me");
    expect(everythingLogged()).not.toContain("scratch-code");

    const before = service.readTelegram.mock.calls.length;
    service.readTelegram.mockResolvedValue(link({ linked: true, since: SINCE }));
    fireEvent.click(screen.getByRole("button", { name: "I pressed Start" }));
    expect(await screen.findByTestId("telegram-connected")).toHaveTextContent(
      `Connected since ${formatDate("day", SINCE, "en")}`,
    );
    expect(service.readTelegram.mock.calls.length).toBeGreaterThan(before);
    expect(screen.queryByTestId("telegram-start")).toBeNull();
  });

  it("TGC-8 I pressed Start with no link made keeps the address while it works, and past its time gives Connect Telegram back uf:S18.32 uf:S23.13", async () => {
    const soon = new Date(Date.now() + 60_000).toISOString();
    service.startTelegramLink.mockResolvedValueOnce({ url: URL_ASKED, endsAt: soon });
    draw(panel);
    fireEvent.click(await screen.findByRole("button", { name: "Connect Telegram" }));
    fireEvent.click(await screen.findByRole("button", { name: "I pressed Start" }));
    await waitFor(() => expect(service.readTelegram).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(screen.getByTestId("telegram-started")).toBeEnabled());
    expect(screen.getByRole("link", { name: "Open Telegram" })).toBeInTheDocument();

    const late = vi.spyOn(Date, "now").mockReturnValue(Date.parse(soon) + 1);
    fireEvent.click(screen.getByTestId("telegram-started"));
    expect(await screen.findByRole("button", { name: "Connect Telegram" })).toBeEnabled();
    expect(screen.queryByTestId("telegram-open")).toBeNull();
    late.mockRestore();
  });

  it("TGC-5 a refused address says why and opens nothing: not open yet in its own words, the dial with when to try again, anything else as a change that could not be made uf:S18.32 uf:S23.13", async () => {
    draw(panel);
    const connect = await screen.findByRole("button", { name: "Connect Telegram" });
    service.startTelegramLink.mockRejectedValueOnce(readFailed("notOpen", 400));
    fireEvent.click(connect);
    expect(await screen.findByTestId("telegram-refused")).toHaveTextContent(
      "Telegram notices are not open yet.",
    );
    await waitFor(() => expect(connect).toBeEnabled());

    service.startTelegramLink.mockRejectedValueOnce(readFailed("rateLimited", 429));
    fireEvent.click(connect);
    await waitFor(() =>
      expect(screen.getByTestId("telegram-refused")).toHaveTextContent(
        "Too many tries in a short time. Try again in a little while.",
      ),
    );
    await waitFor(() => expect(connect).toBeEnabled());

    service.startTelegramLink.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    fireEvent.click(connect);
    await waitFor(() =>
      expect(screen.getByTestId("telegram-refused")).toHaveTextContent(
        "Your Telegram connection could not be changed.",
      ),
    );
    expect(opened).not.toHaveBeenCalled();
    expect(screen.queryByTestId("telegram-start")).toBeNull();
  });

  it("TGC-6 Disconnect asks first; Cancel changes nothing; a refusal stands in the confirm; Disconnect ends the link and the card and the notice settings read again uf:S18.33 uf:S23.14", async () => {
    service.readTelegram.mockResolvedValue(link({ linked: true, since: SINCE }));
    draw(panel);
    fireEvent.click(await screen.findByRole("button", { name: "Disconnect" }));
    let confirm = await screen.findByTestId("telegram-disconnect-confirm");
    expect(confirm).toHaveTextContent("Disconnect Telegram?");
    expect(confirm).toHaveTextContent("Your notices will no longer arrive in Telegram.");
    fireEvent.click(within(confirm).getByRole("button", { name: "Cancel" }));
    await waitFor(() => expect(screen.queryByTestId("telegram-disconnect-confirm")).toBeNull());
    expect(service.unlinkTelegram).not.toHaveBeenCalled();

    service.unlinkTelegram.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    fireEvent.click(screen.getByTestId("telegram-disconnect"));
    confirm = await screen.findByTestId("telegram-disconnect-confirm");
    fireEvent.click(within(confirm).getByRole("button", { name: "Disconnect" }));
    expect(await screen.findByTestId("telegram-disconnect-refused")).toHaveTextContent(
      "Your Telegram connection could not be changed.",
    );
    expect(screen.getByTestId("telegram-connected")).toBeInTheDocument();

    const prefsBefore = service.readNoticePrefs.mock.calls.length;
    service.readTelegram.mockResolvedValue(link());
    fireEvent.click(within(confirm).getByRole("button", { name: "Disconnect" }));
    expect(await screen.findByRole("button", { name: "Connect Telegram" })).toBeEnabled();
    expect(service.unlinkTelegram).toHaveBeenCalledTimes(2);
    expect(screen.queryByTestId("telegram-disconnect-confirm")).toBeNull();
    expect(service.readNoticePrefs.mock.calls.length).toBeGreaterThan(prefsBefore);
  });

  it("TGC-7 a kind's Telegram cell is the channel's own, drawn like e-mail's from the door's row, and only while the link stands uf:S18.33 uf:S23.14", async () => {
    service.readNoticePrefs.mockResolvedValue(WITH_TELEGRAM(panel));
    service.readTelegram.mockResolvedValue(link({ linked: true, since: SINCE }));
    draw(panel);
    const cell = await screen.findByTestId(`notice-setting-${HELD}-telegram`);
    expect(cell).toHaveAttribute("role", "switch");
    expect(screen.getByRole("switch", { name: "Telegram" })).toBe(cell);
    expect(screen.getByRole("switch", { name: "Email" })).toBeInTheDocument();
    fireEvent.click(cell);
    await waitFor(() =>
      expect(service.setNoticePref).toHaveBeenCalledWith(HELD, "telegram", false),
    );
    cleanup();

    service.readTelegram.mockResolvedValue(link());
    draw(panel);
    expect(await screen.findByRole("switch", { name: "Email" })).toBeInTheDocument();
    await screen.findByTestId("telegram-card");
    expect(screen.queryByTestId(`notice-setting-${HELD}-telegram`)).toBeNull();
    expect(screen.queryByRole("switch", { name: "Telegram" })).toBeNull();
  });
});
