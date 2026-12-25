import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { isoDay, nextDayStart } from "@/components/shell/date-day";
import { en } from "@/i18n/locales/en";
import { formatDate } from "@/lib/format";
import { ownValue } from "@/lib/own-key";
import { readFailed } from "@/lib/reader-failure";
import { failureReasonOf } from "@/test/failure-reason";
import { i18nStandIn } from "@/test/i18n-stand-in";

/**
 * LX1 part 2 (DEC-713) — Seller settings' section Away mode and its form (S23.8 to S23.10). Seams:
 * the seller's tools' read and the Away door's two calls, the router's navigate, and the shared
 * date control (its own states are date-field.test.tsx): here it is a plain day box that shows the
 * bounds the form gives it.
 */
const service = vi.hoisted(() => ({
  readSellerTools: vi.fn(),
  setAway: vi.fn(),
  endAway: vi.fn(),
}));
const page = vi.hoisted(() => ({ navigate: vi.fn() }));

vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  // The Amharic of this part's keys lands after it (ruling 1): these tests draw English.
  useI18n: () => ({ ...i18nStandIn((key: string) => ownValue(en, key), "en"), language: "en" }),
}));
vi.mock("./messages-service", async (original) => ({
  ...(await original<typeof import("./messages-service")>()),
  ...service,
}));
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  useNavigate: () => page.navigate,
}));
vi.mock("@/components/shell/date-field", () => ({
  DateField: ({
    id,
    testid,
    value,
    onChange,
    min,
    max,
  }: {
    id?: string;
    testid: string;
    value: string;
    onChange: (next: string) => void;
    min?: string;
    max?: string;
  }) => (
    <input
      id={id}
      data-testid={testid}
      data-min={min}
      data-max={max}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
  ),
}));

import { AwaySection } from "./away-section";
import type { Away, SellerTools } from "./messages-service";

const dayAhead = (days: number) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return isoDay(date);
};
/** The end of a day in this machine's own time zone, as the form sends it. */
const endOf = (day: string) => {
  const next = nextDayStart(day);
  if (next === null) throw new Error(`not a day: ${day}`);
  return new Date(next.getTime() - 1).toISOString();
};
const shown = (instant: string) => formatDate("day", instant, "en");
const OFF: Away = { on: false, until: null, text: null, hide: false };
const tools = (away: Away): SellerTools => ({ replies: [], away });
const UNTIL = endOf(dayAhead(10));
const ON_HIDDEN: Away = { on: true, until: UNTIL, text: "Back after the holiday.", hide: true };
const ON_VISIBLE: Away = { ...ON_HIDDEN, hide: false };

function section() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <AwaySection />
    </QueryClientProvider>,
  );
}
const day = () => screen.findByRole("textbox", { name: /Back on/ });
const answer = () => screen.findByRole("textbox", { name: /Answer to buyers/ });
async function openForm(name = "Set time away") {
  fireEvent.click(await screen.findByRole("button", { name }));
  return screen.findByTestId("away-form");
}

beforeEach(() => {
  page.navigate.mockReset();
  service.readSellerTools.mockReset().mockResolvedValue(tools(OFF));
  service.setAway.mockReset().mockResolvedValue({ away: true, until: UNTIL, hide: true });
  service.endAway.mockReset().mockResolvedValue(undefined);
});

describe("Seller settings' section Away mode (LX1 part 2)", () => {
  it("AWAY-1 loading, then off: the section's title, what Away does and Set time away; a failed read draws the failure notice with what failed and Retry, which reads again uf:S23.8", async () => {
    service.readSellerTools
      .mockReset()
      .mockRejectedValueOnce(readFailed("route 503", 503))
      .mockResolvedValue(tools(OFF));
    section();
    const card = screen.getByTestId("away-section");
    expect(within(card).getByRole("heading", { name: "Away mode" })).toBeInTheDocument();
    expect(screen.getByTestId("away-loading")).toBeInTheDocument();
    const failed = await screen.findByTestId("away-read-failed");
    expect(await failureReasonOf(failed)).toBe("server");
    fireEvent.click(within(failed).getByRole("button", { name: en["common.retry"] }));
    expect(await screen.findByTestId("away-off")).toHaveTextContent(
      "Going away? Hide your ads until you're back, and buyers who write get your answer.",
    );
    expect(screen.getByRole("button", { name: "Set time away" })).toBeEnabled();
    expect(screen.queryByRole("button", { name: "I'm back" })).toBeNull();
  });

  it.each([
    ["hidden", ON_HIDDEN, `You're away until ${shown(UNTIL)}. Your ads are hidden.`],
    ["visible", ON_VISIBLE, `You're away until ${shown(UNTIL)}. Your ads stay visible.`],
  ] as const)(
    "AWAY-2 on with the ads %s: until when and what became of the ads, with Change and I'm back, and no Set time away uf:S23.8",
    async (_what, away, words) => {
      service.readSellerTools.mockResolvedValue(tools(away));
      section();
      expect(await screen.findByTestId("away-on")).toHaveTextContent(words);
      expect(screen.getByRole("button", { name: "Change" })).toBeEnabled();
      expect(screen.getByRole("button", { name: "I'm back" })).toBeEnabled();
      expect(screen.queryByRole("button", { name: "Set time away" })).toBeNull();
    },
  );

  it.each([
    ["hidden", ON_HIDDEN, "Welcome back. Your ads show again within a few minutes."],
    ["visible", ON_VISIBLE, "Welcome back."],
  ] as const)(
    "AWAY-3 I'm back turns Away off at one tap, with no confirm; the ads were %s, so it says its own welcome, and the section reads again and is off uf:S23.8",
    async (_what, away, welcome) => {
      service.readSellerTools.mockResolvedValueOnce(tools(away)).mockResolvedValue(tools(OFF));
      section();
      fireEvent.click(await screen.findByRole("button", { name: "I'm back" }));
      const line = await screen.findByTestId("away-welcome");
      expect(line.textContent).toBe(welcome);
      expect(service.endAway).toHaveBeenCalledTimes(1);
      expect(screen.queryByRole("alertdialog")).toBeNull();
      expect(await screen.findByTestId("away-off")).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Set time away" })).toBeEnabled();
    },
  );

  it("AWAY-4 an Away whose day has passed reads as off, with its old end and text never drawn uf:S23.8", async () => {
    service.readSellerTools.mockResolvedValue(
      tools({ on: false, until: "2026-01-01T20:59:59.999Z", text: "Old answer.", hide: false }),
    );
    section();
    expect(await screen.findByTestId("away-off")).toBeInTheDocument();
    expect(screen.queryByTestId("away-on")).toBeNull();
    expect(screen.getByTestId("away-section")).not.toHaveTextContent("Old answer.");
  });

  it("AWAY-5 I'm back when Away had ended already says nothing and reads the section again; the dial and a call that did not arrive draw the failure under Your time away could not be saved, with Retry, which asks again uf:S23.10", async () => {
    service.readSellerTools.mockResolvedValueOnce(tools(ON_HIDDEN)).mockResolvedValue(tools(OFF));
    service.endAway.mockRejectedValueOnce(readFailed("nothingChanged", 400));
    const first = section();
    fireEvent.click(await screen.findByRole("button", { name: "I'm back" }));
    expect(await screen.findByTestId("away-off")).toBeInTheDocument();
    expect(screen.queryByTestId("away-back-failed")).toBeNull();
    expect(screen.queryByTestId("away-welcome")).toBeNull();
    expect(service.readSellerTools).toHaveBeenCalledTimes(2);
    first.unmount();

    const until = new Date(Date.now() + 5 * 60_000).toISOString();
    service.readSellerTools.mockReset().mockResolvedValue(tools(ON_VISIBLE));
    service.endAway
      .mockReset()
      .mockRejectedValueOnce(readFailed(`rateLimited:${until}`, 429, until))
      .mockRejectedValueOnce(readFailed(new TypeError("Failed to fetch")))
      .mockResolvedValue(undefined);
    section();
    fireEvent.click(await screen.findByRole("button", { name: "I'm back" }));
    const limited = await screen.findByTestId("away-back-failed");
    expect(await failureReasonOf(limited)).toBe("rateLimited");
    expect(limited).toHaveTextContent("Your time away could not be saved.");
    fireEvent.click(screen.getByRole("button", { name: "I'm back" }));
    await waitFor(async () =>
      expect(await failureReasonOf(screen.getByTestId("away-back-failed"))).toBe("network"),
    );
    fireEvent.click(
      within(screen.getByTestId("away-back-failed")).getByRole("button", {
        name: en["common.retry"],
      }),
    );
    expect(await screen.findByTestId("away-welcome")).toHaveTextContent("Welcome back.");
    expect(service.endAway).toHaveBeenCalledTimes(3);
  });
});

describe("Away mode's form (LX1 part 2)", () => {
  it("AWAY-6 the form: Back on takes a day from tomorrow to day 59; Hide my ads until I'm back is chosen, beside Keep my ads visible, with the line that the ads' days keep running; the answer is empty until a day is chosen, then holds the default sentence, whose date follows the day until the text is edited uf:S23.9", async () => {
    section();
    const form = within(await openForm());
    const box = await day();
    expect(box).toHaveAttribute("data-min", dayAhead(1));
    expect(box).toHaveAttribute("data-max", dayAhead(59));
    expect(box).toHaveValue("");
    const choices = within(form.getByRole("radiogroup", { name: "While you are away" }));
    expect(choices.getByRole("radio", { name: "Hide my ads until I'm back" })).toBeChecked();
    expect(choices.getByRole("radio", { name: "Keep my ads visible" })).not.toBeChecked();
    expect(form.getByTestId("away-days-run")).toHaveTextContent("Your ads' days keep running.");
    const words = await answer();
    expect(words).toBeRequired();
    expect(words).toHaveValue("");
    fireEvent.change(box, { target: { value: dayAhead(3) } });
    expect(words).toHaveValue(
      `I'm away until ${shown(endOf(dayAhead(3)))}. I'll answer when I'm back.`,
    );
    fireEvent.change(box, { target: { value: dayAhead(7) } });
    expect(words).toHaveValue(
      `I'm away until ${shown(endOf(dayAhead(7)))}. I'll answer when I'm back.`,
    );
    fireEvent.change(words, { target: { value: "Gone fishing." } });
    fireEvent.change(box, { target: { value: dayAhead(9) } });
    expect(words).toHaveValue("Gone fishing.");
    expect(screen.getByRole("button", { name: "Turn on" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Cancel" })).toBeEnabled();
  });

  it("AWAY-7 Turn on sends the end of the chosen day in the reader's own time zone, the answer and the choice, then the section reads again and says what is set; Cancel closes the form and writes nothing uf:S23.9", async () => {
    section();
    await openForm();
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(await screen.findByTestId("away-off")).toBeInTheDocument();
    expect(service.setAway).not.toHaveBeenCalled();

    await openForm();
    fireEvent.change(await day(), { target: { value: dayAhead(10) } });
    fireEvent.click(screen.getByRole("radio", { name: "Keep my ads visible" }));
    service.readSellerTools.mockResolvedValue(tools(ON_VISIBLE));
    fireEvent.click(screen.getByRole("button", { name: "Turn on" }));
    await waitFor(() =>
      expect(service.setAway).toHaveBeenCalledWith(
        UNTIL,
        `I'm away until ${shown(UNTIL)}. I'll answer when I'm back.`,
        false,
      ),
    );
    expect(await screen.findByTestId("away-on")).toHaveTextContent(
      `You're away until ${shown(UNTIL)}. Your ads stay visible.`,
    );
    expect(screen.queryByTestId("away-form")).toBeNull();
  });

  it("AWAY-8 Change opens the form with what is set: its day, its choice and its own text, which a new day never rewrites; Save changes sends them uf:S23.8", async () => {
    service.readSellerTools.mockResolvedValue(tools(ON_VISIBLE));
    section();
    await openForm("Change");
    expect(await day()).toHaveValue(dayAhead(10));
    expect(screen.getByRole("radio", { name: "Keep my ads visible" })).toBeChecked();
    expect(await answer()).toHaveValue("Back after the holiday.");
    fireEvent.change(await day(), { target: { value: dayAhead(12) } });
    expect(await answer()).toHaveValue("Back after the holiday.");
    fireEvent.click(screen.getByRole("radio", { name: "Hide my ads until I'm back" }));
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
    await waitFor(() =>
      expect(service.setAway).toHaveBeenCalledWith(
        endOf(dayAhead(12)),
        "Back after the holiday.",
        true,
      ),
    );
  });

  it("AWAY-9 the day and the text are each refused under their own field and nothing is sent: no day, a day outside the bounds, an empty answer and one over 1,000 characters; the door's bad value is said under the day uf:S23.10", async () => {
    section();
    await openForm();
    fireEvent.click(screen.getByRole("button", { name: "Turn on" }));
    const last = shown(endOf(dayAhead(59)));
    expect(await screen.findByTestId("away-day-refused")).toHaveTextContent(
      `Choose a day from tomorrow to ${last}.`,
    );
    expect(screen.getByTestId("away-text-refused")).toHaveTextContent(
      "Write an answer of up to 1,000 characters.",
    );
    // INC-1744 — the refusal is the box's own: the box is marked, and the control names it.
    for (const id of ["away-day-refused", "away-text-refused"]) {
      const refusal = screen.getByTestId(id);
      expect(refusal).toHaveAttribute("role", "alert");
      expect(refusal.closest("[data-form-field]")).toHaveAttribute("data-refused", "1");
    }
    expect(screen.getByTestId("away-words")).toHaveAttribute("aria-invalid", "true");
    for (const bad of [dayAhead(0), dayAhead(60)]) {
      fireEvent.change(await day(), { target: { value: bad } });
      fireEvent.click(screen.getByRole("button", { name: "Turn on" }));
      expect(screen.getByTestId("away-day-refused")).toBeInTheDocument();
    }
    fireEvent.change(await day(), { target: { value: dayAhead(5) } });
    expect(screen.queryByTestId("away-day-refused")).toBeNull();
    expect(screen.queryByTestId("away-text-refused")).toBeNull();
    fireEvent.change(await answer(), { target: { value: "x".repeat(1001) } });
    expect(screen.getByTestId("away-text-refused")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Turn on" }));
    expect(service.setAway).not.toHaveBeenCalled();
    fireEvent.change(await answer(), { target: { value: "x".repeat(1000) } });
    expect(screen.queryByTestId("away-text-refused")).toBeNull();
    service.setAway.mockRejectedValueOnce(readFailed("badValue", 400));
    fireEvent.click(screen.getByRole("button", { name: "Turn on" }));
    expect(await screen.findByTestId("away-day-refused")).toHaveTextContent(
      `Choose a day from tomorrow to ${last}.`,
    );
    expect(screen.queryByTestId("away-failed")).toBeNull();
    expect(await answer()).toHaveValue("x".repeat(1000));
  });

  it("AWAY-10 an owed acceptance goes to the acceptance screen and says nothing; the dial is read as the rate limit and a call that did not arrive offers Retry, which sends the same answers; the form keeps them throughout uf:S23.10", async () => {
    const until = new Date(Date.now() + 5 * 60_000).toISOString();
    service.setAway
      .mockReset()
      .mockRejectedValueOnce(readFailed("acceptanceRequired", 400))
      .mockRejectedValueOnce(readFailed(`rateLimited:${until}`, 429, until))
      .mockRejectedValueOnce(readFailed(new TypeError("Failed to fetch")))
      .mockResolvedValue({ away: true, until: UNTIL, hide: true });
    section();
    await openForm();
    fireEvent.change(await day(), { target: { value: dayAhead(10) } });
    fireEvent.click(screen.getByRole("button", { name: "Turn on" }));
    await waitFor(() =>
      expect(page.navigate).toHaveBeenCalledWith(
        expect.objectContaining({ to: "/legal/accept", replace: true }),
      ),
    );
    expect(screen.queryByTestId("away-failed")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Turn on" }));
    const limited = await screen.findByTestId("away-failed");
    expect(await failureReasonOf(limited)).toBe("rateLimited");
    expect(limited).toHaveTextContent("Your time away could not be saved.");
    fireEvent.click(screen.getByRole("button", { name: "Turn on" }));
    await waitFor(async () =>
      expect(await failureReasonOf(screen.getByTestId("away-failed"))).toBe("network"),
    );
    expect(await day()).toHaveValue(dayAhead(10));
    service.readSellerTools.mockResolvedValue(tools(ON_HIDDEN));
    fireEvent.click(
      within(screen.getByTestId("away-failed")).getByRole("button", { name: en["common.retry"] }),
    );
    expect(await screen.findByTestId("away-on")).toBeInTheDocument();
    expect(service.setAway).toHaveBeenCalledTimes(4);
    for (const call of service.setAway.mock.calls)
      expect(call).toEqual([
        UNTIL,
        `I'm away until ${shown(UNTIL)}. I'll answer when I'm back.`,
        true,
      ]);
  });
});
