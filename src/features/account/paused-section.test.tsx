import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { MinorPause, Standing } from "@/features/messages/messages-service";
import { en } from "@/i18n/locales/en";
import { formatDate } from "@/lib/format";
import { ownValue } from "@/lib/own-key";
import { readFailed } from "@/lib/reader-failure";
import { i18nStandIn } from "@/test/i18n-stand-in";

/**
 * lovable-lx2 part 2b (DEC-724, DEC-725) — the paused account's section (S11.13 to S11.17): the
 * real section, composer, step and refusal family, beside the real standing card; the standing's
 * read and the appeal's call are the seams.
 */
const service = vi.hoisted(() => ({ readStanding: vi.fn(), appealStrike: vi.fn() }));
const contact = vi.hoisted(() => ({ openMinorAppeal: vi.fn() }));

vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  // The Amharic of this part's keys lands after it (ruling 1): these tests draw English.
  useI18n: () => ({ ...i18nStandIn((key: string) => ownValue(en, key), "en"), language: "en" }),
}));
vi.mock("@/features/messages/messages-service", async (original) => ({
  ...(await original<typeof import("@/features/messages/messages-service")>()),
  ...service,
}));
vi.mock("@/features/contact/contact-service", async (original) => ({
  ...(await original<typeof import("@/features/contact/contact-service")>()),
  ...contact,
}));
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  Link: ({ to, children, ...rest }: { to: string; children: ReactNode }) => (
    <a href={to} {...rest}>
      {children}
    </a>
  ),
}));

import { PausedSection } from "./paused-section";
import { StandingCard } from "./standing-card";

const LAST_DAY = "2027-01-03T08:00:00+00:00";
const QUOTE = ["Scratch words ", "<i>", "as written", "</i>"].join("");
const pause = (over: Partial<MinorPause> = {}): MinorPause => ({
  quote: QUOTE,
  by: "ai",
  at: "2026-12-20T08:00:00+00:00",
  appeal: null,
  canAppeal: true,
  lastDay: LAST_DAY,
  ...over,
});
const standing = (minor: MinorPause | null, over: Partial<Standing> = {}): Standing => ({
  posting: { strikes: 0, limitEnds: null },
  messaging: { strikes: 0, limitEnds: null },
  frozen: false,
  list: [],
  minor,
  ...over,
});
/** A refusal a write door returns, as the service throws it. */
const refused = (code: string) => readFailed(code, 400);

function draw() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <PausedSection />
      <StandingCard />
    </QueryClientProvider>,
  );
}
const box = async () => {
  fireEvent.click(await screen.findByRole("button", { name: /^Appeal$/ }));
  return screen.findByRole("textbox", { name: "Is this wrong? Tell us in your own words." });
};
const type = (target: HTMLElement, value: string) =>
  fireEvent.change(target, { target: { value } });
const sendAppeal = () => fireEvent.click(screen.getByRole("button", { name: "Send my appeal" }));

beforeEach(() => {
  service.readStanding.mockReset().mockResolvedValue(standing(pause()));
  contact.openMinorAppeal.mockReset().mockResolvedValue("reading");
});

describe("the paused account's section (lovable-lx2 part 2b)", () => {
  it("PAS-1 a paused person reads the rule with no number, their own quoted words as plain text, who decided and what still works; a person who is not paused meets no section uf:S11.13", async () => {
    const first = draw();
    const section = await screen.findByTestId("account-paused");
    expect(within(section).getByRole("heading", { name: "Your account is paused" })).toBeVisible();
    expect(section).toHaveTextContent("Our rules say members must be adults.");
    // No number is written: the rule's sentence names no age.
    expect(en["paused.rule"]).not.toMatch(/\d/);
    expect(en["paused.title"]).not.toMatch(/\d/);
    expect(section).toHaveTextContent("This is what we read:");
    const quote = within(section).getByTestId("account-paused-quote");
    expect(quote.textContent).toBe(QUOTE);
    expect(quote.querySelector("i")).toBeNull();
    expect(within(section).getByTestId("account-paused-by")).toHaveTextContent(
      "An automatic check decided this.",
    );
    expect(within(section).getByTestId("account-paused-works")).toHaveTextContent(
      "You can still read your messages and your ads.",
    );
    first.unmount();

    service.readStanding.mockResolvedValue(standing(pause({ by: "person" })));
    const second = draw();
    expect(await screen.findByTestId("account-paused-by")).toHaveTextContent(
      "Our staff decided this.",
    );
    second.unmount();

    service.readStanding.mockResolvedValue(standing(null));
    draw();
    expect(await screen.findByTestId("account-standing-clear")).toBeInTheDocument();
    expect(screen.queryByTestId("account-paused")).toBeNull();
  });

  it("PAS-2 while the pause stands the standing card does not say the freeze: with nothing else to say it is not drawn, and with a strike it draws the strike alone uf:S11.13", async () => {
    service.readStanding.mockResolvedValue(standing(pause(), { frozen: true }));
    const first = draw();
    await screen.findByTestId("account-paused");
    expect(screen.queryByTestId("account-standing-card")).toBeNull();
    expect(screen.queryByTestId("account-standing-frozen")).toBeNull();
    expect(screen.queryByTestId("account-standing-clear")).toBeNull();
    first.unmount();

    service.readStanding.mockResolvedValue(
      standing(pause(), {
        frozen: true,
        list: [
          {
            id: "5d0f6c1e-3b7a-4e52-9c84-1f2a6b9d7e09",
            track: "messaging",
            code: "scam",
            severe: true,
            at: "2026-12-18T09:00:00+00:00",
          },
        ],
      }),
    );
    draw();
    await screen.findByTestId("account-paused");
    expect(await screen.findByTestId("account-standing-strike")).toBeInTheDocument();
    expect(screen.queryByTestId("account-standing-frozen")).toBeNull();
  });

  it("PAS-3 Appeal opens the dialog once: a box of 10 to 500 characters with the last day; shorter and longer are the box's own refusal and nothing is sent uf:S11.14", async () => {
    draw();
    await screen.findByTestId("account-paused");
    expect(screen.queryByRole("textbox")).toBeNull();
    const words = await box();
    expect(screen.getByTestId("account-paused-last-day")).toHaveTextContent(
      `You can appeal once, until ${formatDate("day", LAST_DAY, "en")}.`,
    );
    type(words, "Too short");
    sendAppeal();
    expect(await screen.findByTestId("message-too-long")).toHaveTextContent(
      "Write 10 to 500 characters.",
    );
    expect(words).toHaveAttribute("aria-invalid", "true");
    type(words, "y".repeat(501));
    expect(screen.getByTestId("message-too-long")).toHaveTextContent("Write 10 to 500 characters.");
    expect(screen.getByRole("button", { name: "Send my appeal" })).toBeDisabled();
    expect(contact.openMinorAppeal).not.toHaveBeenCalled();
    // Exactly ten characters pass.
    type(words, "0123456789");
    expect(screen.queryByTestId("message-too-long")).toBeNull();
    sendAppeal();
    await waitFor(() => expect(contact.openMinorAppeal).toHaveBeenCalledWith("0123456789"));
  });

  it.each([
    ["reading", "We are reading your appeal."],
    ["person", "A person is reading your appeal. We tell you when it is decided."],
  ] as const)(
    "PAS-4 a sent appeal that the door answers %s says so at once, offers no second box, and the standing reads again uf:S11.15",
    async (answer, words) => {
      contact.openMinorAppeal.mockResolvedValue(answer);
      draw();
      type(await box(), "I am an adult, this is wrong.");
      fireEvent.submit(screen.getByTestId("message-composer"));
      fireEvent.submit(screen.getByTestId("message-composer"));
      expect(await screen.findByTestId("account-paused-appeal-state")).toHaveTextContent(words);
      expect(contact.openMinorAppeal).toHaveBeenCalledTimes(1);
      expect(screen.queryByTestId("account-paused-appeal-dialog")).toBeNull();
      expect(
        screen.queryByRole("textbox", { name: "Is this wrong? Tell us in your own words." }),
      ).toBeNull();
      await waitFor(() => expect(service.readStanding).toHaveBeenCalledTimes(2));
    },
  );

  it("PAS-5 the standing's own appeal state is said with no box: reading, a person reading, and read with the pause kept uf:S11.15", async () => {
    for (const [appeal, words] of [
      ["reading", "We are reading your appeal."],
      ["person", "A person is reading your appeal. We tell you when it is decided."],
      ["kept", "Your appeal was read and the pause stays."],
    ] as const) {
      service.readStanding.mockResolvedValue(standing(pause({ appeal, canAppeal: false })));
      const drawn = draw();
      expect(await screen.findByTestId("account-paused-appeal-state")).toHaveTextContent(words);
      expect(screen.getByTestId("account-paused")).toHaveAttribute("data-appeal", appeal);
      expect(screen.queryByTestId("message-composer")).toBeNull();
      expect(screen.queryByTestId("account-paused-over")).toBeNull();
      drawn.unmount();
    }
  });

  it("PAS-6 not appealed and past the last day: the time has passed, with Contact us and no box uf:S11.16", async () => {
    service.readStanding.mockResolvedValue(standing(pause({ canAppeal: false })));
    draw();
    const over = await screen.findByTestId("account-paused-over");
    expect(over).toHaveTextContent("The time to appeal has passed.");
    expect(within(over).getByRole("link", { name: "Contact us" })).toHaveAttribute(
      "href",
      "/help/contact",
    );
    expect(screen.queryByTestId("message-composer")).toBeNull();
  });

  it.each(["alreadyAppealed", "notRefused", "appealWindowClosed"] as const)(
    "PAS-7 %s means the standing changed: it reads again and the section draws what is true uf:S11.17",
    async (code) => {
      contact.openMinorAppeal.mockRejectedValue(refused(code));
      draw();
      type(await box(), "I am an adult, this is wrong.");
      service.readStanding.mockResolvedValue(
        code === "notRefused"
          ? standing(null)
          : standing(
              pause(
                code === "alreadyAppealed"
                  ? { appeal: "reading", canAppeal: false }
                  : { canAppeal: false },
              ),
            ),
      );
      sendAppeal();
      await waitFor(() => expect(service.readStanding).toHaveBeenCalledTimes(2));
      if (code === "notRefused")
        await waitFor(() => expect(screen.queryByTestId("account-paused")).toBeNull());
      else if (code === "alreadyAppealed")
        expect(await screen.findByTestId("account-paused-appeal-state")).toHaveTextContent(
          "We are reading your appeal.",
        );
      else
        expect(await screen.findByTestId("account-paused-over")).toHaveTextContent(
          "The time to appeal has passed.",
        );
      expect(screen.queryByTestId("message-send-failed")).toBeNull();
    },
  );

  it("PAS-8 a statement the door refuses is mended in the box; a call that did not arrive keeps the words with Try again uf:S11.17", async () => {
    contact.openMinorAppeal
      .mockRejectedValueOnce(refused("badValue:statement"))
      .mockRejectedValueOnce(new TypeError("Failed to fetch"))
      .mockResolvedValueOnce("reading");
    draw();
    const words = await box();
    type(words, "I am an adult, this is wrong.");
    sendAppeal();
    let failed = await screen.findByTestId("message-send-failed");
    expect(failed).toHaveTextContent("Write 10 to 500 characters.");
    expect(within(failed).queryByRole("button")).toBeNull();
    expect(words).toHaveValue("I am an adult, this is wrong.");
    sendAppeal();
    await waitFor(() => expect(contact.openMinorAppeal).toHaveBeenCalledTimes(2));
    failed = await screen.findByTestId("message-send-failed");
    await waitFor(() =>
      expect(within(failed).getByRole("button", { name: "Try again" })).toBeEnabled(),
    );
    expect(failed).toHaveTextContent("Your appeal could not be sent.");
    expect(words).toHaveValue("I am an adult, this is wrong.");
    fireEvent.click(within(failed).getByRole("button", { name: "Try again" }));
    expect(await screen.findByTestId("account-paused-appeal-state")).toHaveTextContent(
      "We are reading your appeal.",
    );
  });
});
