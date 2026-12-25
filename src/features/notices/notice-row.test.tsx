import { render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";

import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { i18nStandIn } from "@/test/i18n-stand-in";

/**
 * lovable-lx2 part 1 — a member notice with no ad's title that leads somewhere by the place's own
 * words (S21.10, S22.8), and every other row as before (S21.5, S22.4). The real row and the real
 * words; the router's Link is the seam.
 */
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  // The Amharic of this part's keys lands after it (ruling 1): these tests draw English.
  useI18n: () => ({ ...i18nStandIn((key: string) => ownValue(en, key), "en"), language: "en" }),
}));
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  Link: ({
    to,
    params,
    search,
    children,
    ...rest
  }: {
    to: string;
    params?: Record<string, string>;
    search?: Record<string, string>;
    children: ReactNode;
  }) => (
    <a
      href={`${to.replace(/\$(\w+)/g, (_, name: string) => params?.[name] ?? "")}${
        search === undefined ? "" : `?${new URLSearchParams(search).toString()}`
      }`}
      {...rest}
    >
      {children}
    </a>
  ),
}));

import { NoticeRow } from "./notice-row";
import type { MemberNotice } from "./notices-service";

const AD = "6f1c2a52-8d3e-4b7a-9c10-1e2f3a4b5c6d";
const notice = (over: Partial<MemberNotice>): MemberNotice => ({
  id: "00000000-0000-4000-8000-000000000001",
  event: "questions.to_answer",
  facts: { question: AD, listing: "ab23cd45ef" },
  created_at: "2026-12-10T09:30:00Z",
  seen: false,
  listing: null,
  ...over,
});
const row = (item: MemberNotice) => {
  render(
    <ul>
      <NoticeRow notice={item} />
    </ul>,
  );
  return within(screen.getByTestId("notice-row"));
};

describe("a member notice that leads by its own link's words (lovable-lx2 part 1)", () => {
  it("NRW-1 the notice of a published answer: its sentence and View ad, to the ad by its public id uf:S21.10", () => {
    const drawn = row(notice({ event: "questions.published" }));
    expect(screen.getByTestId("notice-row")).toHaveTextContent(
      en["notices.event.questionPublished"],
    );
    expect(drawn.getByRole("link", { name: "View ad" })).toHaveAttribute("href", "/l/ab23cd45ef");
    expect(drawn.getAllByRole("link")).toHaveLength(1);
    expect(screen.getByTestId("notice-row")).not.toHaveTextContent("questions.published");
  });

  it("NRW-2 the notice of a question to answer: its sentence and See questions, which opens the Seller Centre's Questions view uf:S22.8", () => {
    const drawn = row(notice({}));
    expect(screen.getByTestId("notice-row")).toHaveTextContent(
      en["notices.event.questionToAnswer"],
    );
    expect(drawn.getByRole("link", { name: "See questions" })).toHaveAttribute(
      "href",
      "/my-listings/messages?view=questions",
    );
    expect(drawn.getAllByRole("link")).toHaveLength(1);
  });

  it("NRW-3 a published answer whose fact is no public id draws its sentence alone; a row with an ad's title keeps the title as its link and gains no second one uf:S21.5 uf:S22.4", () => {
    const first = render(
      <ul>
        <NoticeRow notice={notice({ event: "questions.published", facts: { listing: AD } })} />
      </ul>,
    );
    expect(screen.getByTestId("notice-row")).toHaveTextContent(
      en["notices.event.questionPublished"],
    );
    expect(screen.queryByRole("link")).toBeNull();
    first.unmount();
    const drawn = row(
      notice({
        event: "listing.refused",
        facts: { listing: AD },
        listing: { id: AD, public_id: "ab23cd45ef", title: "Toyota Vitz 2012" },
      }),
    );
    expect(drawn.getByRole("link", { name: "Toyota Vitz 2012" })).toHaveAttribute(
      "href",
      `/my-listings/${AD}`,
    );
    expect(drawn.getAllByRole("link")).toHaveLength(1);
    expect(drawn.queryByTestId("notice-row-place")).toBeNull();
  });
});
