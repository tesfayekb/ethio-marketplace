import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { i18nStandIn } from "@/test/i18n-stand-in";

import { am } from "@/i18n/locales/am";
import { en } from "@/i18n/locales/en";
import { HELP_PLACES } from "@/lib/help-places";
import { ownValue } from "@/lib/own-key";
import { readFailed } from "@/lib/reader-failure";
import type { ListingResult } from "./listing-result";

const language = vi.hoisted(() => ({ value: "en" as "en" | "am" }));
const reads = vi.hoisted(() => ({ result: vi.fn() }));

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
    search?: { box: string } | { question: string };
    children: ReactNode;
  }) => {
    const path = params === undefined ? to : to.replace("$listingId", params.listingId);
    const href = search === undefined ? path : `${path}?${new URLSearchParams(search)}`;
    return (
      <a href={href} {...rest}>
        {children}
      </a>
    );
  },
}));
vi.mock("./listing-result", async (original) => ({
  ...(await original<typeof import("./listing-result")>()),
  readListingResult: reads.result,
}));

import { ResultPanel } from "./result-panel";

const word = (key: string) => ownValue(language.value === "am" ? am : en, key) ?? key;
const base: ListingResult = {
  decision: null,
  by: null,
  codes: [],
  appeal: null,
  mayAppeal: false,
  appealLastDay: null,
  mayAskPerson: false,
};

function draw() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <ResultPanel listingId="ad-1" />
    </QueryClientProvider>,
  );
}

afterEach(() => {
  cleanup();
  reads.result.mockReset();
});

describe("SRP seller's screening result", () => {
  for (const width of [360, 768, 1280])
    for (const lang of ["en", "am"] as const) {
      const at = `${width}px ${lang}`;
      const setUp = () => {
        language.value = lang;
        Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
      };

      it(`SRP-1 ${at} loading, then a failed read with its own error and Retry`, async () => {
        setUp();
        reads.result.mockRejectedValueOnce(readFailed({ message: "TypeError: Failed to fetch" }));
        reads.result.mockResolvedValueOnce({ ...base });
        draw();
        expect(screen.getByTestId("my-listing-result-loading")).toBeInTheDocument();
        const failure = await screen.findByTestId("my-listing-result-error");
        if (width === 360) {
          fireEvent.click(within(failure).getByRole("button"));
          await vi.waitFor(() =>
            expect(screen.queryByTestId("my-listing-result-error")).not.toBeInTheDocument(),
          );
          expect(reads.result).toHaveBeenCalledTimes(2);
        }
      });

      it(`SRP-2 ${at} no decision draws nothing`, async () => {
        setUp();
        reads.result.mockResolvedValueOnce({ ...base });
        draw();
        await vi.waitFor(() => expect(reads.result).toHaveBeenCalled());
        await vi.waitFor(() =>
          expect(screen.queryByTestId("my-listing-result-loading")).not.toBeInTheDocument(),
        );
        expect(screen.queryByTestId("my-listing-result")).not.toBeInTheDocument();
        expect(screen.queryByTestId("my-listing-result-held")).not.toBeInTheDocument();
      });

      it(`SRP-3 ${at} a held ad says only that a person reviews it`, async () => {
        setUp();
        reads.result.mockResolvedValueOnce({ ...base, decision: "hold", by: "automatic" });
        draw();
        expect(await screen.findByTestId("my-listing-result-held")).toHaveTextContent(
          word("myListings.result.held"),
        );
        expect(screen.queryByTestId("my-listing-reason")).not.toBeInTheDocument();
        expect(screen.queryByTestId("my-listing-fix-it")).not.toBeInTheDocument();
      });

      it(`SRP-4 ${at} an automatic refusal draws each reason, its fix and Fix it at its box`, async () => {
        setUp();
        reads.result.mockResolvedValueOnce({
          ...base,
          decision: "refuse",
          by: "automatic",
          codes: [
            { code: "contact_in_text", kind: "fixable", box: "description" },
            { code: "wrong_category", kind: "fixable", box: "category" },
            { code: "weapons", kind: "rule", box: "all" },
          ],
        });
        draw();
        const panel = await screen.findByTestId("my-listing-result");
        expect(panel).toHaveTextContent(word("myListings.result.refused"));
        expect(panel).toHaveTextContent(word("screening.reason.contact_in_text"));
        expect(panel).toHaveTextContent(word("screening.fix.contact_in_text"));
        expect(panel).toHaveTextContent(word("screening.reason.weapons"));
        expect(screen.getByTestId("my-listing-result-by")).toHaveTextContent(
          word("myListings.result.byAutomatic"),
        );
        const why = screen.getByTestId("my-listing-result-why-refused");
        expect(why).toHaveAttribute("href", "/why-refused");
        expect(why).toHaveTextContent(word("myListings.result.whyRefused"));
        if (width === 360) fireEvent.click(why);
        const help = screen.getByTestId("my-listing-result-help");
        expect(help).toHaveAttribute("href", `/help?question=${HELP_PLACES.adRefused}`);
        expect(help).toHaveTextContent(word("help.place.adRefused"));
        const fixes = screen.getAllByRole("link", { name: word("myListings.result.fixIt") });
        expect(fixes).toHaveLength(1);
        expect(fixes[0]).toHaveAttribute("href", "/my-listings/ad-1/edit?box=description");
        if (width === 360) fireEvent.click(fixes[0] as HTMLElement);
      });

      it(`SRP-5 ${at} a refusal by a person says so`, async () => {
        setUp();
        reads.result.mockResolvedValueOnce({
          ...base,
          decision: "refuse",
          by: "person",
          codes: [{ code: "scam", kind: "rule", box: "title" }],
        });
        draw();
        expect(await screen.findByTestId("my-listing-result-by")).toHaveTextContent(
          word("myListings.result.byPerson"),
        );
      });

      it(`SRP-6 ${at} a reduced ad says it is live with reduced reach and why`, async () => {
        setUp();
        reads.result.mockResolvedValueOnce({
          ...base,
          decision: "reduce",
          by: "automatic",
          codes: [{ code: "deceptive", kind: "rule", box: "price" }],
        });
        draw();
        const panel = await screen.findByTestId("my-listing-result");
        expect(panel).toHaveAttribute("data-decision", "reduce");
        expect(panel).toHaveTextContent(word("myListings.result.reduced"));
        expect(panel).toHaveTextContent(word("screening.reason.deceptive"));
        expect(screen.getByRole("link", { name: word("myListings.result.fixIt") })).toHaveAttribute(
          "href",
          "/my-listings/ad-1/edit?box=price",
        );
      });

      it(`SRP-8 ${at} a refusal whose every reason the seller can fix is headed "needs a fix", never "not published"`, async () => {
        setUp();
        reads.result.mockResolvedValueOnce({
          ...base,
          decision: "refuse",
          by: "automatic",
          codes: [
            { code: "contact_in_text", kind: "fixable", box: "description" },
            { code: "wrong_category", kind: "fixable", box: "category" },
          ],
        });
        draw();
        const panel = await screen.findByTestId("my-listing-result");
        expect(screen.getByTestId("my-listing-result-headline")).toHaveTextContent(
          word("myListings.result.needsFix"),
        );
        expect(panel).not.toHaveTextContent(word("myListings.result.refused"));
        expect(panel).toHaveTextContent(word("screening.reason.contact_in_text"));
        expect(panel).toHaveTextContent(word("screening.fix.contact_in_text"));
      });

      it(`SRP-9 ${at} a refusal that carries no code still names a reason, the general sentence`, async () => {
        setUp();
        reads.result.mockResolvedValueOnce({
          ...base,
          decision: "refuse",
          by: "automatic",
          codes: [],
        });
        draw();
        const panel = await screen.findByTestId("my-listing-result");
        expect(screen.getByTestId("my-listing-result-headline")).toHaveTextContent(
          word("myListings.result.refused"),
        );
        const reasons = within(panel).getAllByTestId("my-listing-reason");
        expect(reasons).toHaveLength(1);
        expect(reasons[0]).toHaveTextContent(word("screening.reason.general"));
      });

      it(`SRP-7 ${at} a code with no words, or a severe one, is said by the general sentence, never its id`, async () => {
        setUp();
        reads.result.mockResolvedValueOnce({
          ...base,
          decision: "refuse",
          by: "automatic",
          codes: [
            { code: "added_later", kind: null, box: null },
            { code: "child_safety", kind: "severe", box: "all" },
          ],
        });
        draw();
        const panel = await screen.findByTestId("my-listing-result");
        const reasons = within(panel).getAllByTestId("my-listing-reason");
        for (const reason of reasons)
          expect(reason).toHaveTextContent(word("screening.reason.general"));
        expect(panel).not.toHaveTextContent("added_later");
        expect(panel).not.toHaveTextContent("child_safety");
      });
    }
});
