import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { failureReasonOf } from "@/test/failure-reason";
import { i18nStandIn } from "@/test/i18n-stand-in";

import { am } from "@/i18n/locales/am";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { readFailed } from "@/lib/reader-failure";

const language = vi.hoisted(() => ({ value: "en" as "en" | "am" }));
const session = vi.hoisted(() => vi.fn());
const maybeSingle = vi.hoisted(() => vi.fn());
const readMyListings = vi.hoisted(() => vi.fn());
const readSellerReview = vi.hoisted(() => vi.fn());
const member = vi.hoisted(() => ({ id: "member-1" }));
const readPanelNotices = vi.hoisted(() => vi.fn());

vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => ({
    ...i18nStandIn(
      (key: string) => ownValue(language.value === "am" ? am : en, key),
      language.value,
    ),
    language: language.value,
    entities: { map: {}, lang: language.value },
  }),
}));
vi.mock("@/components/shell-context", () => ({
  useShell: () => ({ user: member }),
}));
vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, children, ...rest }: { to: string; children: ReactNode }) => (
    <a href={to} {...rest}>
      {children}
    </a>
  ),
}));
vi.mock("@/components/shell/page-guide", () => ({ PageGuide: () => null }));
vi.mock("@/lib/supabase-door", () => ({ currentSession: session }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      select: () => ({ eq: () => ({ maybeSingle }) }),
    }),
  },
}));
vi.mock("@/features/my-listings/my-listings", async (original) => ({
  ...(await original<typeof import("@/features/my-listings/my-listings")>()),
  readMyListings,
}));
vi.mock("@/features/seller/seller-review", () => ({ readSellerReview }));
// LX1 part 3 — the standing card has its own read and its own states test (standing-card.test.tsx);
// here, only its place.
vi.mock("./standing-card", () => ({
  StandingCard: () => <section data-testid="account-standing-card" />,
}));
// lovable-lx2 part 2b — the paused section has its own read and its own test
// (paused-section.test.tsx); here, only its place.
vi.mock("./paused-section", () => ({
  PausedSection: () => <section data-testid="account-paused" />,
}));
// The design review of 2 Jan 2027, item 6 — the Saved card has its own read and its own test
// (saved-newest.test.tsx); here, only its place.
vi.mock("./saved-newest", () => ({
  SavedNewest: () => <p data-testid="account-saved-newest-place" />,
}));
vi.mock("@/features/notices/notices-service", async (original) => ({
  ...(await original<typeof import("@/features/notices/notices-service")>()),
  readPanelNotices,
}));

import { memberPage } from "@/features/notices/notice-fixture";
import { AccountOverview } from "./account-overview";

/** LS2H Part 2 — the card reads notices through react-query: each draw gets its own client. */
function draw() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <AccountOverview />
    </QueryClientProvider>,
  );
}

const counts = {
  live: 0,
  review: 0,
  attention: 0,
  closed: 0,
  sold: 0,
  drafts: 0,
};
const profile = {
  seller_alias: "scratch",
  seller_type: "individual",
  business_name: null,
  display_name: "Scratch",
  home_country_code: "ET",
  first_name: "A",
  last_name: "Member",
  contact_prefs: null,
};
const goodSession = {
  failed: false,
  session: { user: { created_at: "2026-01-01T00:00:00Z" } },
};

beforeEach(() => {
  language.value = "en";
  session.mockReset();
  maybeSingle.mockReset();
  readMyListings.mockReset();
  readSellerReview.mockReset();
  session.mockResolvedValue(goodSession);
  maybeSingle.mockResolvedValue({ data: profile, error: null });
  readMyListings.mockResolvedValue({
    counts,
    rows: [],
    renewAllowed: true,
    renewDays: 30,
  });
  readSellerReview.mockResolvedValue(false);
  readPanelNotices.mockReset().mockResolvedValue({ items: [], next: null, unseen: 0 });
});

describe("UF-1 the account overview", () => {
  it("UFM-10 the overview draws loading, its failed read, and Retry reads again uf:S11.1", async () => {
    session.mockReset();
    session
      .mockResolvedValueOnce({ failed: true, session: null })
      .mockResolvedValueOnce(goodSession);
    draw();
    expect(screen.getByText(en["common.loading"])).toBeInTheDocument();
    expect(await screen.findByTestId("account-overview-failed")).toHaveTextContent(
      en["account.overview.loadError"],
    );
    fireEvent.click(screen.getByRole("button", { name: en["common.retry"] }));
    expect(await screen.findByTestId("account-profile-card")).toBeInTheDocument();
    expect(session).toHaveBeenCalledTimes(2);
  });

  it("UFM-11 Edit profile is a named link to Settings uf:S11.3", async () => {
    draw();
    const link = await screen.findByRole("link", { name: en["account.overview.editProfile"] });
    expect(link).toHaveAttribute("href", "/settings");
  });

  it("UFM-12 the Saved card holds its own part, and the notifications card draws its empty words uf:S11.5", async () => {
    draw();
    const saved = await screen.findByTestId("account-saved-card");
    expect(saved).toHaveTextContent(en["account.overview.saved"]);
    expect(within(saved).getByTestId("account-saved-newest-place")).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getByTestId("account-notifications-card")).toHaveTextContent(
        en["notices.empty.account"],
      ),
    );
  });

  it("ANC-1 the notifications card draws the Account panel's three newest notices and links to its page uf:S21.7", async () => {
    readPanelNotices.mockResolvedValue({ ...memberPage, items: memberPage.items.slice(0, 3) });
    draw();
    await waitFor(() => expect(screen.getAllByTestId("notice-row")).toHaveLength(3));
    expect(readPanelNotices).toHaveBeenCalledWith("account", 3);
    expect(screen.queryByTestId("notice-list-more")).toBeNull();
    expect(screen.getByTestId("account-notifications-more")).toHaveAttribute(
      "href",
      "/account/notifications",
    );
  });

  it("ANC-2 a failed notices read draws the card's failure with Retry, and the rest of the page uf:S21.7", async () => {
    readPanelNotices
      .mockRejectedValueOnce(readFailed("route 503", 503))
      .mockResolvedValueOnce({ items: [], next: null, unseen: 0 });
    draw();
    expect(await screen.findByTestId("notice-list-failed")).toBeInTheDocument();
    expect(screen.getByTestId("account-saved-card")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: en["common.retry"] }));
    expect(await screen.findByTestId("notice-list-empty")).toBeInTheDocument();
  });

  it("UFM-13 both quick actions are named links to their own screens uf:S11.7", async () => {
    draw();
    expect(await screen.findByRole("link", { name: en["nav.postListing"] })).toHaveAttribute(
      "href",
      "/post",
    );
    expect(screen.getByRole("link", { name: en["nav.signInSecurity"] })).toHaveAttribute(
      "href",
      "/settings",
    );
  });

  it("UFM-14 a seller name held for review draws the shared notice uf:S11.8", async () => {
    readSellerReview.mockResolvedValue(true);
    draw();
    expect(await screen.findByTestId("account-seller-review")).toHaveTextContent(
      en["post.seller.underReview"],
    );
  });

  it("AOV-6 the seller's kind and the home country are words in the reader's language, never their codes (INC-1646) uf:S11.2", async () => {
    for (const [shown, kind, word, country] of [
      ["en", "person", en["post.who.typePerson"], "Ethiopia"],
      ["en", "business", en["post.who.typeBusiness"], "Ethiopia"],
      ["am", "person", am["post.who.typePerson"], "ኢትዮጵያ"],
      ["am", "business", am["post.who.typeBusiness"], "ኢትዮጵያ"],
    ] as const) {
      language.value = shown;
      maybeSingle.mockResolvedValue({ data: { ...profile, seller_type: kind }, error: null });
      const { unmount } = draw();
      const card = await screen.findByTestId("account-profile-card");
      expect(card, `${shown} ${kind}`).toHaveTextContent(word);
      expect(within(card).queryByText(kind, { exact: true })).toBeNull();
      expect(screen.getByTestId("account-home-country")).toHaveTextContent(country);
      unmount();
    }
    // Neither answered yet, or a kind this page has no word for: the line says "Not set", never the code.
    for (const [shown, words, kind] of [
      ["en", en, null],
      ["am", am, null],
      ["en", en, "scratch-kind"],
      ["am", am, "scratch-kind"],
    ] as const) {
      language.value = shown;
      maybeSingle.mockResolvedValue({
        data: { ...profile, seller_type: kind, home_country_code: null },
        error: null,
      });
      const { unmount } = draw();
      const card = await screen.findByTestId("account-profile-card");
      const notSet = words["account.overview.notSet"];
      const kindRow = within(card).getByText(words["account.overview.sellerType"]);
      expect(kindRow.nextElementSibling, `${shown} ${kind}`).toHaveTextContent(notSet);
      expect(within(card).queryByText("scratch-kind")).toBeNull();
      expect(screen.getByTestId("account-home-country")).toHaveTextContent(notSet);
      unmount();
    }
  });

  it("UFM-15 the overview's own words are the Amharic catalogue's uf:S11.9", async () => {
    language.value = "am";
    readSellerReview.mockResolvedValue(true);
    draw();
    expect(await screen.findByTestId("account-profile-card")).toBeInTheDocument();
    const keys = [
      "account.overview.title",
      "account.overview.profile",
      "account.overview.editProfile",
      "account.overview.saved",
      "account.overview.quickActions",
      "nav.postListing",
      "nav.signInSecurity",
      "post.seller.underReview",
    ] as const;
    for (const key of keys) {
      expect(document.body.textContent).toContain(am[key]);
      if (am[key] !== en[key]) expect(document.body.textContent).not.toContain(en[key]);
    }
  });
});

/**
 * INC-1692 — each of the four reads is caught to its own failure: the notice says the reason of
 * the read that failed, and nothing rejects out of the page (FCR-30's page error).
 */
describe("AOV the account overview's reads fail one by one (INC-1692)", () => {
  it("AOV-1 only the seller line fails: the notice draws with that read's reason uf:S11.1", async () => {
    readSellerReview.mockRejectedValue(readFailed("route 503", 503));
    draw();
    const notice = await screen.findByTestId("account-overview-failed");
    expect(notice).toHaveTextContent(en["account.overview.loadError"]);
    expect(notice).toHaveAttribute("data-failure-class", "server 503");
    expect(screen.queryByTestId("account-profile-card")).toBeNull();
  });

  it("AOV-2 only the listings read fails: the notice draws with that read's reason and no rejection goes unhandled uf:S11.1", async () => {
    const unhandled: unknown[] = [];
    const onUnhandled = (reason: unknown) => unhandled.push(reason);
    process.on("unhandledRejection", onUnhandled);
    try {
      readMyListings.mockRejectedValue(readFailed("route 503", 503));
      draw();
      const notice = await screen.findByTestId("account-overview-failed");
      expect(notice).toHaveAttribute("data-failure-class", "server 503");
      // A rejection out of the effect is reported a turn of the loop later.
      await new Promise((resolve) => setTimeout(resolve, 20));
      expect(unhandled).toEqual([]);
    } finally {
      process.off("unhandledRejection", onUnhandled);
    }
  });

  it("AOV-3 the session and the profile failing alone each draw their own reason uf:S11.1", async () => {
    maybeSingle.mockResolvedValue({ data: null, error: readFailed("route 500", 500) });
    const first = draw();
    expect(await screen.findByTestId("account-overview-failed")).toHaveAttribute(
      "data-failure-class",
      "server 500",
    );
    first.unmount();
    maybeSingle.mockResolvedValue({ data: profile, error: null });
    session.mockResolvedValue({ failed: true, session: null });
    draw();
    expect(await failureReasonOf(await screen.findByTestId("account-overview-failed"))).toBe(
      "network",
    );
  });

  it("AOV-4 the standing card sits right under the profile card, and a failed overview draws neither uf:S11.10", async () => {
    const first = draw();
    const profileCard = await screen.findByTestId("account-profile-card");
    const standing = screen.getByTestId("account-standing-card");
    expect(profileCard.nextElementSibling).toBe(standing);
    first.unmount();
    session.mockReset().mockResolvedValue({ failed: true, session: null });
    draw();
    expect(await screen.findByTestId("account-overview-failed")).toBeInTheDocument();
    expect(screen.queryByTestId("account-standing-card")).toBeNull();
    expect(screen.queryByTestId("account-profile-card")).toBeNull();
  });

  it("AOV-5 the paused section is first on Account, above every other section, and stays when the overview's own read fails uf:S11.13", async () => {
    const first = draw();
    const profileCard = await screen.findByTestId("account-profile-card");
    const paused = screen.getByTestId("account-paused");
    expect(
      paused.compareDocumentPosition(profileCard) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    for (const card of screen.getAllByTestId(/^account-.*-card$/))
      expect(paused.compareDocumentPosition(card) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    first.unmount();
    session.mockReset().mockResolvedValue({ failed: true, session: null });
    draw();
    expect(await screen.findByTestId("account-overview-failed")).toBeInTheDocument();
    expect(screen.getByTestId("account-paused")).toBeInTheDocument();
  });
});
