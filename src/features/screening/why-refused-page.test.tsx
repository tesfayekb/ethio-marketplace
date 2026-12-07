import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { am } from "@/i18n/locales/am";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { readFailed } from "@/lib/reader-failure";
import { i18nStandIn } from "@/test/i18n-stand-in";

const language = vi.hoisted(() => ({ value: "en" as "en" | "am" }));
const reads = vi.hoisted(() => ({ reasons: vi.fn() }));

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
vi.mock("./screening-reasons", async (original) => ({
  ...(await original<typeof import("./screening-reasons")>()),
  readScreeningReasons: reads.reasons,
}));

import { WhyRefusedPage } from "./why-refused-page";

const word = (key: string) => ownValue(language.value === "am" ? am : en, key) ?? key;

function draw() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <WhyRefusedPage />
    </QueryClientProvider>,
  );
}

afterEach(() => {
  cleanup();
  reads.reasons.mockReset();
});

describe("WFR the public reasons page", () => {
  for (const width of [360, 768, 1280])
    for (const lang of ["en", "am"] as const) {
      const at = `${width}px ${lang}`;
      const setUp = () => {
        language.value = lang;
        Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
      };

      it(`WFR-3 ${at} loading, then a failed read with its own error and Retry`, async () => {
        setUp();
        reads.reasons.mockReturnValueOnce(new Promise(() => undefined));
        draw();
        expect(screen.getByTestId("why-refused-loading")).toBeInTheDocument();
        cleanup();

        reads.reasons.mockReset();
        reads.reasons.mockRejectedValueOnce(readFailed("route 503", 503));
        reads.reasons.mockResolvedValueOnce([]);
        draw();
        const failure = await screen.findByTestId("why-refused-error");
        expect(failure).toHaveAttribute("data-failure-class", "server 503");
        if (width === 360) {
          fireEvent.click(within(failure).getByTestId("why-refused-error-retry"));
          expect(await screen.findByTestId("why-refused-empty")).toHaveTextContent(
            word("common.empty"),
          );
          expect(reads.reasons).toHaveBeenCalledTimes(2);
        }
      });

      it(`WFR-4 ${at} rules come before fixes, each with its fixed sentence and fix line`, async () => {
        setUp();
        reads.reasons.mockResolvedValueOnce([
          { code: "contact_in_text", kind: "fixable" },
          { code: "weapons", kind: "rule" },
        ]);
        draw();
        expect(await screen.findByTestId("why-refused-rules")).toHaveTextContent(
          word("screening.reason.weapons"),
        );
        const rules = screen.getByTestId("why-refused-rules");
        const fixable = screen.getByTestId("why-refused-fixable");
        expect(rules).toHaveTextContent(word("screening.fix.weapons"));
        expect(fixable).toHaveTextContent(word("screening.reason.contact_in_text"));
        expect(fixable).toHaveTextContent(word("screening.fix.contact_in_text"));
        expect(
          rules.compareDocumentPosition(fixable) & Node.DOCUMENT_POSITION_FOLLOWING,
        ).toBeTruthy();
      });

      it(`WFR-5 ${at} an unknown code gets the general sentence and a planted severe code is never drawn`, async () => {
        setUp();
        reads.reasons.mockResolvedValueOnce([
          { code: "added_later", kind: "fixable" },
          { code: "child_safety", kind: "severe" },
        ]);
        draw();
        const group = await screen.findByTestId("why-refused-fixable");
        expect(group).toHaveTextContent(word("screening.reason.general"));
        expect(screen.getAllByTestId("why-refused-reason")).toHaveLength(1);
        expect(screen.queryByTestId("why-refused-rules")).toBeNull();
        expect(screen.getByTestId("why-refused-page")).not.toHaveTextContent("added_later");
        expect(screen.getByTestId("why-refused-page")).not.toHaveTextContent("child_safety");
        expect(screen.getByTestId("why-refused-reason").querySelectorAll("p")).toHaveLength(1);
      });

      it(`WFR-6 ${at} an empty answer says so and keeps the seller's next steps`, async () => {
        setUp();
        reads.reasons.mockResolvedValueOnce([]);
        draw();
        expect(await screen.findByTestId("why-refused-empty")).toHaveTextContent(
          word("common.empty"),
        );
        expect(screen.queryByTestId("why-refused-reason")).toBeNull();
        expect(screen.getByTestId("why-refused-page")).toHaveTextContent(
          word("whyRefused.whatYouCanDo"),
        );
      });
    }
});
