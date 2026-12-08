import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { i18nStandIn } from "@/test/i18n-stand-in";

import { am } from "@/i18n/locales/am";
import { en } from "@/i18n/locales/en";
import { dateFormatter } from "@/lib/format";
import { ownValue } from "@/lib/own-key";

vi.mock("./screen-start", () => ({ startScreening: vi.fn() }));

const language = vi.hoisted(() => ({ value: "en" as "en" | "am" }));
const door = vi.hoisted(() => ({
  calls: [] as Array<{ name: string; args: unknown }>,
  answers: {} as Record<string, Array<{ data: unknown; error: unknown }>>,
  hold: null as null | Promise<void>,
}));

vi.mock("@/lib/supabase-door", () => ({
  rpc: async (name: string, args: unknown) => {
    door.calls.push({ name, args });
    if ((name === "appeal_listing" || name === "appeal_to_person") && door.hold !== null)
      await door.hold;
    const queue = door.answers[name] ?? [];
    const next = queue.length > 1 ? queue.shift() : queue[0];
    return next ?? { data: null, error: { message: "notSignedIn", code: "P0D01" } };
  },
}));
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => ({
    ...i18nStandIn(
      (key: string) => ownValue(language.value === "am" ? am : en, key),
      language.value,
    ),
    language: language.value,
  }),
}));
vi.mock("@tanstack/react-router", () => ({
  Link: ({
    to,
    params,
    search,
    children,
    ...rest
  }: {
    to: string;
    params?: { listingId: string };
    search?: { box: string };
    children: ReactNode;
  }) => {
    const path = params === undefined ? to : to.replace("$listingId", params.listingId);
    return (
      <a href={`${path}${search ? `?box=${search.box}` : ""}`} {...rest}>
        {children}
      </a>
    );
  },
}));

import { ResultPanel } from "./result-panel";

const word = (key: string) => ownValue(language.value === "am" ? am : en, key) ?? key;
const LAST_DAY = "2026-12-20T09:00:00+00:00";
const refusedAnswer = (over: Record<string, unknown> = {}) => ({
  data: {
    decision: "refuse",
    by: "automatic",
    codes: [{ code: "contact_in_text", kind: "fixable", box: "description" }],
    appeal: null,
    may_appeal: true,
    may_ask_person: false,
    appeal_last_day: LAST_DAY,
    ...over,
  },
  error: null,
});

function draw() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <ResultPanel listingId="ad-1" />
    </QueryClientProvider>,
  );
}

async function openBox() {
  fireEvent.click(await screen.findByRole("button", { name: word("myListings.appeal.open") }));
  return screen.getByRole("textbox", {
    name: (name) => name.startsWith(word("myListings.appeal.label")),
  });
}

afterEach(() => {
  cleanup();
  door.calls.length = 0;
  door.answers = {};
  door.hold = null;
});

const REFUSALS: Array<{ code: string; key: string; next: "readAgain" | "editAd" | "none" }> = [
  { code: "alreadyAppealed", key: "myListings.appeal.refusal.alreadyAppealed", next: "readAgain" },
  {
    code: "appealWindowClosed",
    key: "myListings.appeal.refusal.appealWindowClosed",
    next: "editAd",
  },
  { code: "severeNoAppeal", key: "myListings.appeal.refusal.severeNoAppeal", next: "readAgain" },
  { code: "personDecided", key: "myListings.appeal.refusal.personDecided", next: "readAgain" },
  { code: "autoOff", key: "myListings.appeal.refusal.autoOff", next: "readAgain" },
  { code: "notRefused", key: "myListings.appeal.refusal.notRefused", next: "readAgain" },
  { code: "notYourListing", key: "myListings.error.notYours", next: "readAgain" },
  { code: "rateLimited", key: "myListings.appeal.refusal.rateLimited", next: "none" },
];

describe("SAB the seller's appeal of a refusal", () => {
  for (const width of [360, 768, 1280])
    for (const lang of ["en", "am"] as const) {
      const at = `${width}px ${lang}`;
      const setUp = () => {
        language.value = lang;
        Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
      };

      it(`SAB-1 ${at} no appeal is offered when the result does not allow one`, async () => {
        setUp();
        door.answers["my_listing_result"] = [refusedAnswer({ may_appeal: false })];
        draw();
        await screen.findByTestId("my-listing-result");
        expect(
          screen.queryByRole("button", { name: word("myListings.appeal.open") }),
        ).not.toBeInTheDocument();
        expect(screen.queryByTestId("my-listing-appeal-state")).not.toBeInTheDocument();
      });

      it(`SAB-2 ${at} the empty box: its words, the last day in the reader's language, Send closed`, async () => {
        setUp();
        door.answers["my_listing_result"] = [refusedAnswer()];
        draw();
        const box = await openBox();
        expect(box).toHaveValue("");
        const appeal = screen.getByTestId("my-listing-appeal");
        expect(appeal).toHaveTextContent(word("myListings.appeal.help"));
        const day = dateFormatter("day", lang).format(new Date(LAST_DAY));
        expect(screen.getByTestId("my-listing-appeal-last-day")).toHaveTextContent(
          word("myListings.appeal.lastDay").replace("{date}", day),
        );
        expect(screen.getByTestId("my-listing-appeal-count")).toHaveTextContent(
          word("myListings.appeal.count").replace("{count}", "0").replace("{max}", "500"),
        );
        expect(screen.getByRole("button", { name: word("myListings.appeal.send") })).toBeDisabled();
        expect(screen.queryByRole("button", { name: /ask a person/i })).not.toBeInTheDocument();
        if (width === 360) {
          fireEvent.click(screen.getByRole("button", { name: word("common.cancel") }));
          expect(screen.queryByTestId("my-listing-appeal")).not.toBeInTheDocument();
          expect(
            screen.getByRole("button", { name: word("myListings.appeal.open") }),
          ).toBeInTheDocument();
        }
      });

      it(`SAB-3 ${at} at 500 characters Send opens; over 500 the box says why and Send closes`, async () => {
        setUp();
        door.answers["my_listing_result"] = [refusedAnswer()];
        draw();
        const box = await openBox();
        fireEvent.change(box, { target: { value: "a".repeat(500) } });
        const send = screen.getByRole("button", { name: word("myListings.appeal.send") });
        expect(send).toBeEnabled();
        expect(box).not.toHaveAttribute("aria-invalid");
        fireEvent.change(box, { target: { value: "a".repeat(501) } });
        expect(send).toBeDisabled();
        expect(box).toHaveAttribute("aria-invalid", "true");
        expect(screen.getByTestId("my-listing-appeal")).toHaveTextContent(
          word("myListings.appeal.refusal.badSentence"),
        );
        expect(screen.getByTestId("my-listing-appeal-count")).toHaveAttribute("data-over", "true");
      });

      it(`SAB-4 ${at} sending, then the result is read again and says the appeal is open`, async () => {
        setUp();
        door.answers["my_listing_result"] = [
          refusedAnswer(),
          refusedAnswer({
            appeal: { appeal_id: "11111111-1111-1111-1111-111111111111", level: 1, state: "open" },
            may_appeal: false,
          }),
        ];
        door.answers["appeal_listing"] = [{ data: { ok: true, level: 1 }, error: null }];
        let release = () => {};
        door.hold = new Promise<void>((resolve) => {
          release = resolve;
        });
        draw();
        const box = await openBox();
        fireEvent.change(box, { target: { value: "  The phone is my shop's line.  " } });
        fireEvent.click(screen.getByRole("button", { name: word("myListings.appeal.send") }));
        const sending = await screen.findByRole("button", {
          name: word("myListings.appeal.sending"),
        });
        expect(sending).toBeDisabled();
        release();
        const state = await screen.findByTestId("my-listing-appeal-state");
        expect(state).toHaveAttribute("data-state", "open");
        expect(state).toHaveTextContent(word("myListings.appeal.stateOpen"));
        expect(door.calls.find((call) => call.name === "appeal_listing")?.args).toEqual({
          p_listing: "ad-1",
          p_sentence: "The phone is my shop's line.",
        });
        expect(door.calls.filter((call) => call.name === "my_listing_result")).toHaveLength(2);
        expect(
          screen.queryByRole("button", { name: word("myListings.appeal.open") }),
        ).not.toBeInTheDocument();
      });

      for (const state of ["open", "upheld", "overturned"] as const)
        it(`SAB-5 ${at} an appeal ${state} says its state and offers no second appeal`, async () => {
          setUp();
          door.answers["my_listing_result"] = [
            refusedAnswer({
              appeal: { appeal_id: "11111111-1111-1111-1111-111111111111", level: 1, state },
              may_appeal: false,
            }),
          ];
          draw();
          const line = await screen.findByTestId("my-listing-appeal-state");
          const key = {
            open: "myListings.appeal.stateOpen",
            upheld: "myListings.appeal.stateUpheld",
            overturned: "myListings.appeal.stateOverturned",
          }[state];
          expect(line).toHaveTextContent(word(key));
          expect(
            screen.queryByRole("button", { name: word("myListings.appeal.open") }),
          ).not.toBeInTheDocument();
        });

      for (const refusal of REFUSALS)
        it(`SAB-6 ${at} ${refusal.code} is said in words with its next step; the sentence stays`, async () => {
          setUp();
          door.answers["my_listing_result"] = [refusedAnswer()];
          door.answers["appeal_listing"] = [
            { data: null, error: { message: refusal.code, code: "P0D01" } },
          ];
          draw();
          const box = await openBox();
          fireEvent.change(box, { target: { value: "It is my own shop." } });
          fireEvent.click(screen.getByRole("button", { name: word("myListings.appeal.send") }));
          const shown = await screen.findByTestId("my-listing-appeal-refusal");
          expect(within(shown).getByRole("alert")).toHaveTextContent(word(refusal.key));
          expect(box).toHaveValue("It is my own shop.");
          const again = within(shown).queryByRole("button", {
            name: word("myListings.appeal.readAgain"),
          });
          const edit = within(shown).queryByRole("link", {
            name: word("myListings.appeal.editAd"),
          });
          expect(again !== null).toBe(refusal.next === "readAgain");
          expect(edit !== null).toBe(refusal.next === "editAd");
          if (edit !== null) expect(edit).toHaveAttribute("href", "/my-listings/ad-1/edit");
          if (again !== null && width === 360) {
            fireEvent.click(again);
            await vi.waitFor(() =>
              expect(door.calls.filter((call) => call.name === "my_listing_result")).toHaveLength(
                2,
              ),
            );
          }
          if (refusal.next === "none")
            expect(
              screen.getByRole("button", { name: word("myListings.appeal.send") }),
            ).toBeEnabled();
        });

      it(`SAB-7 ${at} the dial's refusal says when to try again`, async () => {
        setUp();
        const until = new Date(Date.now() + 3_600_000).toISOString();
        door.answers["my_listing_result"] = [refusedAnswer()];
        door.answers["appeal_listing"] = [
          { data: null, error: { message: `rateLimited:${until}`, code: "P0D01" } },
        ];
        draw();
        const box = await openBox();
        fireEvent.change(box, { target: { value: "It is my own shop." } });
        fireEvent.click(screen.getByRole("button", { name: word("myListings.appeal.send") }));
        const alert = within(await screen.findByTestId("my-listing-appeal-refusal")).getByRole(
          "alert",
        );
        const [head] = word("myListings.appeal.refusal.rateLimitedWhen").split("{when}");
        expect(alert).toHaveTextContent((head ?? "").trim());
        expect(alert).not.toHaveTextContent("{when}");
        expect(alert).not.toHaveTextContent(until);
      });

      it(`SAB-8 ${at} the door's badValue on the sentence is said on the box`, async () => {
        setUp();
        door.answers["my_listing_result"] = [refusedAnswer()];
        door.answers["appeal_listing"] = [
          { data: null, error: { message: "badValue:sentence", code: "P0D01" } },
        ];
        draw();
        const box = await openBox();
        fireEvent.change(box, { target: { value: "x" } });
        fireEvent.click(screen.getByRole("button", { name: word("myListings.appeal.send") }));
        await vi.waitFor(() => expect(box).toHaveAttribute("aria-invalid", "true"));
        expect(screen.getByTestId("my-listing-appeal")).toHaveTextContent(
          word("myListings.appeal.refusal.badSentence"),
        );
        expect(screen.queryByTestId("my-listing-appeal-refusal")).not.toBeInTheDocument();
        expect(box).toHaveValue("x");
      });
    }
});

const FIRST = "11111111-1111-1111-1111-111111111111";
const upheldFirst = (over: Record<string, unknown> = {}) =>
  refusedAnswer({
    appeal: { appeal_id: FIRST, level: 1, state: "upheld" },
    may_appeal: false,
    may_ask_person: true,
    ...over,
  });
const ASK_REFUSALS: Array<{ code: string; key: string; next: "readAgain" | "none" }> = [
  { code: "notYourAppeal", key: "myListings.ask.refusal.notYourAppeal", next: "readAgain" },
  { code: "badValue", key: "myListings.ask.refusal.badValue", next: "readAgain" },
  { code: "alreadyAsked", key: "myListings.ask.refusal.alreadyAsked", next: "readAgain" },
  { code: "notRefused", key: "myListings.ask.refusal.notRefused", next: "readAgain" },
  { code: "personDecided", key: "myListings.ask.refusal.personDecided", next: "readAgain" },
  { code: "appealNotSettled", key: "myListings.ask.refusal.appealNotSettled", next: "none" },
  { code: "appealWindowClosed", key: "myListings.ask.refusal.appealWindowClosed", next: "none" },
  { code: "rateLimited", key: "myListings.ask.refusal.rateLimited", next: "none" },
];
const askButton = () => screen.findByRole("button", { name: word("myListings.ask.open") });
async function confirmAsk() {
  fireEvent.click(await askButton());
  const dialog = await screen.findByTestId("my-listing-ask-confirm");
  fireEvent.click(within(dialog).getByRole("button", { name: word("myListings.ask.confirm") }));
}

describe("APB Ask a person on the seller's appeal", () => {
  for (const width of [360, 768, 1280])
    for (const lang of ["en", "am"] as const) {
      const at = `${width}px ${lang}`;
      const setUp = () => {
        language.value = lang;
        Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
      };

      it(`APB-1 ${at} nothing of the ask is drawn when the result does not allow it`, async () => {
        setUp();
        door.answers["my_listing_result"] = [upheldFirst({ may_ask_person: false })];
        draw();
        await screen.findByTestId("my-listing-appeal-state");
        expect(screen.queryByTestId("my-listing-ask-help")).not.toBeInTheDocument();
        expect(
          screen.queryByRole("button", { name: word("myListings.ask.open") }),
        ).not.toBeInTheDocument();
      });

      it(`APB-2 ${at} under an upheld first appeal: the state line, the help and Ask a person`, async () => {
        setUp();
        door.answers["my_listing_result"] = [upheldFirst()];
        draw();
        expect(await screen.findByTestId("my-listing-appeal-state")).toHaveTextContent(
          word("myListings.appeal.stateUpheld"),
        );
        expect(screen.getByTestId("my-listing-ask-help")).toHaveTextContent(
          word("myListings.ask.help"),
        );
        expect(await askButton()).toBeEnabled();
        expect(screen.queryByTestId("my-listing-ask-confirm")).not.toBeInTheDocument();
      });

      for (const state of ["upheld", "overturned"] as const)
        it(`APB-9 ${at} a level-2 appeal ${state} keeps its own words and offers no ask`, async () => {
          setUp();
          door.answers["my_listing_result"] = [
            upheldFirst({
              appeal: { appeal_id: FIRST, level: 2, state },
              may_ask_person: false,
            }),
          ];
          draw();
          const key =
            state === "upheld"
              ? "myListings.appeal.stateUpheld"
              : "myListings.appeal.stateOverturned";
          expect(await screen.findByTestId("my-listing-appeal-state")).toHaveTextContent(word(key));
          expect(screen.queryByTestId("my-listing-ask-open")).not.toBeInTheDocument();
        });

      if (width !== 360) continue;

      it(`APB-3 ${at} the confirm says its words; Cancel sends nothing`, async () => {
        setUp();
        door.answers["my_listing_result"] = [upheldFirst()];
        draw();
        fireEvent.click(await askButton());
        const dialog = await screen.findByTestId("my-listing-ask-confirm");
        expect(
          within(dialog).getByRole("heading", { name: word("myListings.ask.confirmTitle") }),
        ).toBeInTheDocument();
        expect(dialog).toHaveTextContent(word("myListings.ask.confirmBody"));
        fireEvent.click(within(dialog).getByRole("button", { name: word("common.cancel") }));
        await vi.waitFor(() =>
          expect(screen.queryByTestId("my-listing-ask-confirm")).not.toBeInTheDocument(),
        );
        expect(door.calls.some((call) => call.name === "appeal_to_person")).toBe(false);
        expect(door.calls.filter((call) => call.name === "my_listing_result")).toHaveLength(1);
      });

      it(`APB-4 ${at} while it runs the action is closed; on ok the result is read again and says a person will decide`, async () => {
        setUp();
        door.answers["my_listing_result"] = [
          upheldFirst(),
          upheldFirst({
            appeal: { appeal_id: FIRST, level: 2, state: "open" },
            may_ask_person: false,
          }),
        ];
        door.answers["appeal_to_person"] = [{ data: { ok: true, level: 2 }, error: null }];
        let release = () => {};
        door.hold = new Promise<void>((resolve) => {
          release = resolve;
        });
        draw();
        await confirmAsk();
        const dialog = screen.getByTestId("my-listing-ask-confirm");
        await vi.waitFor(() =>
          expect(
            within(dialog).getByRole("button", { name: word("myListings.ask.confirm") }),
          ).toBeDisabled(),
        );
        release();
        await vi.waitFor(() =>
          expect(screen.getByTestId("my-listing-appeal-state")).toHaveTextContent(
            word("myListings.ask.done"),
          ),
        );
        expect(screen.queryByTestId("my-listing-ask-confirm")).not.toBeInTheDocument();
        expect(screen.queryByTestId("my-listing-ask-open")).not.toBeInTheDocument();
        expect(
          door.calls.filter((call) => call.name === "appeal_to_person").map((c) => c.args),
        ).toEqual([{ p_appeal: FIRST }]);
        expect(door.calls.filter((call) => call.name === "my_listing_result")).toHaveLength(2);
      });

      for (const refusal of ASK_REFUSALS)
        it(`APB-5 ${at} ${refusal.code} is said in words with its next step`, async () => {
          setUp();
          door.answers["my_listing_result"] = [upheldFirst()];
          door.answers["appeal_to_person"] = [
            { data: null, error: { message: refusal.code, code: "P0D01" } },
          ];
          draw();
          await confirmAsk();
          const shown = await screen.findByTestId("my-listing-ask-refusal");
          expect(within(shown).getByRole("alert")).toHaveTextContent(word(refusal.key));
          expect(screen.queryByTestId("my-listing-ask-confirm")).not.toBeInTheDocument();
          const again = within(shown).queryByRole("button", {
            name: word("myListings.appeal.readAgain"),
          });
          expect(again !== null).toBe(refusal.next === "readAgain");
          if (again !== null) {
            fireEvent.click(again);
            await vi.waitFor(() =>
              expect(door.calls.filter((call) => call.name === "my_listing_result")).toHaveLength(
                2,
              ),
            );
          }
        });

      it(`APB-6 ${at} rateLimited with its time says when to try again`, async () => {
        setUp();
        const until = new Date(Date.now() + 3_600_000).toISOString();
        door.answers["my_listing_result"] = [upheldFirst()];
        door.answers["appeal_to_person"] = [
          { data: null, error: { message: `rateLimited:${until}`, code: "P0D01" } },
        ];
        draw();
        await confirmAsk();
        const alert = within(await screen.findByTestId("my-listing-ask-refusal")).getByRole(
          "alert",
        );
        const [head] = word("myListings.ask.refusal.rateLimitedWhen").split("{when}");
        expect(alert).toHaveTextContent((head ?? "").trim());
        expect(alert).not.toHaveTextContent(word("myListings.ask.refusal.rateLimited"));
        expect(alert).not.toHaveTextContent("{when}");
        expect(alert).not.toHaveTextContent(until);
      });

      it(`APB-7 ${at} a failed send says so and keeps Ask a person pressable for a second press`, async () => {
        setUp();
        door.answers["my_listing_result"] = [upheldFirst()];
        door.answers["appeal_to_person"] = [
          { data: null, error: { message: "unknownDial", code: "P0D01" } },
        ];
        draw();
        await confirmAsk();
        const shown = await screen.findByTestId("my-listing-ask-refusal");
        expect(within(shown).getByRole("alert")).toHaveTextContent(
          word("myListings.ask.refusal.failed"),
        );
        expect(within(shown).queryByRole("button")).not.toBeInTheDocument();
        await confirmAsk();
        await vi.waitFor(() =>
          expect(door.calls.filter((call) => call.name === "appeal_to_person")).toHaveLength(2),
        );
      });

      it(`APB-8 ${at} a refusal with no next step draws the words only`, async () => {
        setUp();
        door.answers["my_listing_result"] = [upheldFirst()];
        door.answers["appeal_to_person"] = [
          { data: null, error: { message: "appealNotSettled", code: "P0D01" } },
        ];
        draw();
        await confirmAsk();
        const shown = await screen.findByTestId("my-listing-ask-refusal");
        expect(within(shown).getByRole("alert")).toHaveTextContent(
          word("myListings.ask.refusal.appealNotSettled"),
        );
        expect(within(shown).queryByRole("button")).not.toBeInTheDocument();
        expect(within(shown).queryByRole("link")).not.toBeInTheDocument();
      });
    }
});
