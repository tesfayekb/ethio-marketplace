import { am } from "@/i18n/locales/am";
import { readFailed } from "@/lib/reader-failure";
import { act, cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import { expect, it, vi } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { en } from "@/i18n/locales/en";
import { readWithValues } from "@/i18n/read-with-values";
import { ownValue } from "@/lib/own-key";
import type { DraftValues } from "./use-draft";
import { i18nStandIn } from "@/test/i18n-stand-in";

const readMyListing = vi.hoisted(() => vi.fn());
vi.mock("@/features/my-listings/my-listing", () => ({ readMyListing }));
vi.mock("./use-price-unit-labels", () => ({ usePriceUnitLabels: () => null }));

const area = vi.hoisted(() => ({ country: null as string | null }));
const state = vi.hoisted(() => ({
  amharic: false,
  identityFailure: null as unknown,
  identityReads: 0,
  publish: vi.fn(),
  reasonLoads: 0,
  schema: vi.fn(),
  line: vi.fn(),
}));
vi.mock("@/features/admin-listings/reason-note", () => ({
  get ReasonNote() {
    state.reasonLoads += 1;
    throw new TypeError("the review step imports no staff code (L4 ruling 3)");
  },
}));
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => ({
    ...i18nStandIn(
      (key: string) => ownValue(state.amharic ? am : en, key),
      state.amharic ? "am" : "en",
    ),
    language: state.amharic ? "am" : "en",
    entities: { map: {}, lang: state.amharic ? "am" : "en" },
  }),
}));
vi.mock("@/components/shell/location-data", async (original) => ({
  ...(await original<typeof import("@/components/shell/location-data")>()),
  readAreaCookie: () => (area.country === null ? null : { country: area.country }),
  useCountryTree: (country: string | null) => ({
    loadedCountry: country,
    nodes: country === "ET" ? [{ id: "scratch-city", nameEn: "Adama", slug: "scratch-city" }] : [],
  }),
}));
vi.mock("./posting-service", async (original) => ({
  ...(await original<typeof import("./posting-service")>()),
  readSellerIdentity: async () => {
    state.identityReads += 1;
    if (state.identityFailure !== null) throw state.identityFailure;
    return null;
  },
  readSellerLine: state.line,
  readPostingSchema: state.schema,
  publishListing: (...args: unknown[]) => state.publish(...args),
}));
vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, children }: { to: string; children: React.ReactNode }) => (
    <a href={to}>{children}</a>
  ),
  // Bundle 22 turn 4 — the review step's certification refusal navigates (certifyRefusal).
  useNavigate: () => () => undefined,
}));
// Bundle 22 turn 4 — no publishing statement applies in these tests (the block reports "none").
vi.mock("@/features/legal/legal-reader", () => ({
  myListingCertification: async () => ({ statements: [], acceptance_pending: false }),
}));

import { EDIT_REASONS } from "@/features/admin-listings/edit-listing";
import { StepReview } from "./step-review";

state.line.mockResolvedValue(null);
state.schema.mockResolvedValue({ attributes: [] });

state.publish.mockResolvedValue({ ok: true });

const values: DraftValues = {
  categoryId: null,
  attributes: {},
  title: "Scratch draft",
  description: "",
  videoUrl: "",
  priceMode: "contact",
  priceAmount: null,
  priceCurrency: null,
  pricePeriod: null,
  priceBp: null,
  priceNegotiable: false,
  posterExpiresAt: "",
  coverage: ["scratch-city"],
  contactPref: { messages: true },
};

it("RV-1 the review card and sheet name the draft's city, not the visitor's other-country or absent area (INC-724)", async () => {
  for (const country of ["US", null]) {
    area.country = country;
    const { unmount } = render(
      <QueryClientProvider client={new QueryClient()}>
        <StepReview
          listingId={null}
          categoryPath="Scratch category"
          tier={null}
          placeCountry="ET"
          values={values}
          photos={[]}
          illustrationUrl={null}
          expiryDays={null}
          refusals={[]}
          onChangeExpiry={vi.fn()}
          onGoTo={vi.fn()}
          maxPhotos={null}
        />
      </QueryClientProvider>,
    );
    await waitFor(() =>
      expect(screen.getByTestId("post-review-places")).toHaveTextContent("Adama"),
    );
    fireEvent.click(screen.getByTestId("post-preview-open"));
    await waitFor(() =>
      expect(screen.getByTestId("listing-detail-places")).toHaveTextContent("Adama"),
    );
    fireEvent.click(screen.getByTestId("post-preview-close"));
    expect(screen.queryByTestId("post-preview-sheet")).toBeNull();
    unmount();
  }
});

/** D218 rule proofs: timing, cap and stop paths, never styling or copy. */
const listingAnswer = (status = "screening", publicId: string | null = null) => ({
  listing: { status, publicId, title: "Scratch", priceUnit: null, priceUnitText: null },
});
async function publishedReview() {
  const view = render(
    <QueryClientProvider client={new QueryClient()}>
      <StepReview
        listingId="scratch-listing"
        categoryPath="Scratch category"
        tier={null}
        values={values}
        photos={[]}
        illustrationUrl={null}
        expiryDays={null}
        refusals={[]}
        onChangeExpiry={vi.fn()}
        onGoTo={vi.fn()}
        maxPhotos={null}
      />
    </QueryClientProvider>,
  );
  // Bundle 22 turn 4 — Publish opens once the statement read answers "none" (no statement applies).
  await act(async () => {
    if (vi.isFakeTimers()) await vi.advanceTimersByTimeAsync(0);
    else await new Promise((resolve) => setTimeout(resolve, 0));
  });
  expect(screen.getByTestId("post-publish")).toHaveProperty("disabled", false);
  await act(async () => fireEvent.click(screen.getByTestId("post-publish")));
  return view;
}

it("D218 reads immediately, at 10-second intervals, and never more than 12 times", async () => {
  vi.useFakeTimers();
  readMyListing.mockReset().mockResolvedValue(listingAnswer());
  let view: Awaited<ReturnType<typeof publishedReview>> | undefined;
  try {
    view = await publishedReview();
    expect(readMyListing).toHaveBeenCalledExactlyOnceWith("scratch-listing");
    await act(() => vi.advanceTimersByTimeAsync(9_999));
    expect(readMyListing).toHaveBeenCalledTimes(1);
    await act(() => vi.advanceTimersByTimeAsync(1));
    expect(readMyListing).toHaveBeenCalledTimes(2);
    await act(() => vi.advanceTimersByTimeAsync(100_000));
    expect(readMyListing).toHaveBeenCalledTimes(12);
    await act(() => vi.advanceTimersByTimeAsync(120_000));
    expect(readMyListing).toHaveBeenCalledTimes(12);
  } finally {
    view?.unmount();
    vi.useRealTimers();
  }
});

it("D218 stops on the first active answer with a string public id", async () => {
  vi.useFakeTimers();
  readMyListing
    .mockReset()
    .mockResolvedValueOnce(listingAnswer("active", null))
    .mockResolvedValueOnce(listingAnswer("screening", "2345678923"))
    .mockResolvedValueOnce(listingAnswer("active", "2345678923"));
  let view: Awaited<ReturnType<typeof publishedReview>> | undefined;
  try {
    view = await publishedReview();
    expect(screen.queryByTestId("listing-share-open")).toBeNull();
    await act(() => vi.advanceTimersByTimeAsync(10_000));
    expect(screen.queryByTestId("listing-share-open")).toBeNull();
    await act(() => vi.advanceTimersByTimeAsync(10_000));
    expect(screen.getByTestId("listing-share-open")).toBeEnabled();
    await act(() => vi.advanceTimersByTimeAsync(120_000));
    expect(readMyListing).toHaveBeenCalledTimes(3);
  } finally {
    view?.unmount();
    vi.useRealTimers();
  }
});

it("D218 stops at notYours and never enables sharing", async () => {
  vi.useFakeTimers();
  readMyListing.mockReset().mockResolvedValue("notYours");
  let view: Awaited<ReturnType<typeof publishedReview>> | undefined;
  try {
    view = await publishedReview();
    await act(() => vi.advanceTimersByTimeAsync(120_000));
    expect(readMyListing).toHaveBeenCalledTimes(1);
    // D223 — the diamond is gone; only the note stands, never a grey button.
    expect(screen.queryByTestId("post-review-share-checking")).toBeNull();
    expect(screen.queryByTestId("post-review-share-wait")).toBeNull();
    expect(screen.queryByTestId("listing-share-open")).toBeNull();
    expect(screen.getByTestId("post-review-share-note")).toHaveTextContent(
      en["post.review.shareWait"],
    );
  } finally {
    view?.unmount();
    vi.useRealTimers();
  }
});

it("D218 stops and warns exactly once on a thrown read, keeping Share disabled", async () => {
  vi.useFakeTimers();
  const failure = new Error("scratch read failure");
  const warning = vi.spyOn(console, "warn").mockImplementation(() => {});
  readMyListing.mockReset().mockRejectedValue(failure);
  let view: Awaited<ReturnType<typeof publishedReview>> | undefined;
  try {
    view = await publishedReview();
    await act(() => vi.advanceTimersByTimeAsync(120_000));
    expect(readMyListing).toHaveBeenCalledTimes(1);
    expect(warning).toHaveBeenCalledExactlyOnceWith("[post-review-share] read failed", failure);
    // D223 — a failed read ends the diamond; only the note stands.
    expect(screen.queryByTestId("post-review-share-checking")).toBeNull();
    expect(screen.queryByTestId("post-review-share-wait")).toBeNull();
    expect(screen.queryByTestId("listing-share-open")).toBeNull();
    expect(screen.getByTestId("post-review-share-note")).toHaveTextContent(
      en["post.review.shareWait"],
    );
  } finally {
    view?.unmount();
    warning.mockRestore();
    vi.useRealTimers();
  }
});

it("D218 unmount clears subsequent reads", async () => {
  vi.useFakeTimers();
  readMyListing.mockReset().mockResolvedValue(listingAnswer());
  let view: Awaited<ReturnType<typeof publishedReview>> | undefined;
  try {
    view = await publishedReview();
    view.unmount();
    await act(() => vi.advanceTimersByTimeAsync(120_000));
    expect(readMyListing).toHaveBeenCalledTimes(1);
  } finally {
    view?.unmount();
    vi.useRealTimers();
  }
});

async function drawReview() {
  await act(async () => {
    render(
      <QueryClientProvider client={new QueryClient()}>
        <StepReview
          listingId="uf-review"
          categoryPath=""
          tier={null}
          values={values}
          photos={[]}
          illustrationUrl={null}
          expiryDays={null}
          refusals={[]}
          onChangeExpiry={vi.fn()}
          onGoTo={vi.fn()}
          maxPhotos={null}
        />
      </QueryClientProvider>,
    );
  });
}
it("UFW-41 a failed summary identity read says so and Retry rereads uf:S7s8.2", async () => {
  state.identityFailure = readFailed(new TypeError("Failed to fetch"));
  state.identityReads = 0;
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  try {
    await drawReview();
    expect(screen.getByTestId("post-review-identity-error")).toHaveTextContent(
      en["post.who.readFailed"],
    );
    const retry = await screen.findByRole("button", { name: en["common.retry"] });
    state.identityFailure = null;
    fireEvent.click(retry);
    await waitFor(() =>
      expect(screen.queryByTestId("post-review-identity-error")).not.toBeInTheDocument(),
    );
    expect(state.identityReads).toBe(2);
  } finally {
    state.identityFailure = null;
    log.mockRestore();
  }
});
it("UFW-42 the take-down switch opens the date and turning it off clears the answer uf:S7s8.4", async () => {
  const change = vi.fn();
  await act(async () => {
    render(
      <QueryClientProvider client={new QueryClient()}>
        <StepReview
          listingId="uf-date"
          categoryPath=""
          tier={null}
          values={{ ...values, posterExpiresAt: "2027-01-01" }}
          photos={[]}
          illustrationUrl={null}
          expiryDays={null}
          refusals={[]}
          onChangeExpiry={change}
          onGoTo={vi.fn()}
          maxPhotos={null}
        />
      </QueryClientProvider>,
    );
  });
  const toggle = screen.getByRole("switch", {
    name: (label) => label.startsWith(en["post.review.takeDownSwitch"]),
  });
  expect(toggle).toBeChecked();
  expect(screen.getByTestId("post-active-until")).toBeVisible();
  fireEvent.click(toggle);
  expect(change).toHaveBeenCalledExactlyOnceWith("");
  expect(screen.queryByTestId("post-active-until")).not.toBeInTheDocument();
  fireEvent.click(toggle);
  expect(screen.getByTestId("post-active-until")).toBeVisible();
});
it("UFW-43 publish refusals draw words and Fix opens the named step uf:S7s8.7", async () => {
  for (const [field, reason, key, step] of [
    ["title", "required", "post.refusal.required", 5],
    ["coverage", "listingNotPlaced", "post.refusal.listingNotPlaced", 6],
  ] as const) {
    state.publish.mockResolvedValue({ ok: false, refusals: [{ field, reason }] });
    const goTo = vi.fn();
    await act(async () => {
      render(
        <QueryClientProvider client={new QueryClient()}>
          <StepReview
            listingId="uf-refusal"
            categoryPath=""
            tier={null}
            values={values}
            photos={[]}
            illustrationUrl={null}
            expiryDays={null}
            refusals={[]}
            onChangeExpiry={vi.fn()}
            onGoTo={goTo}
            maxPhotos={null}
          />
        </QueryClientProvider>,
      );
    });
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: en["post.review.publish"] }));
    });
    expect(screen.getByTestId("post-review-refusal")).toHaveTextContent(en[key]);
    fireEvent.click(
      screen.getByRole("button", {
        name: en["post.review.fixStep"].replace("{step}", String(step)),
      }),
    );
    expect(goTo).toHaveBeenCalledExactlyOnceWith(step);
    cleanup();
  }
  state.publish.mockResolvedValue({ ok: true });
});
it("UFW-44 an unreachable Publish says the draft is unsaved uf:S7s8.8", async () => {
  state.publish.mockResolvedValue({ ok: false, unreachable: true, refusals: [] });
  await drawReview();
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: en["post.review.publish"] }));
  });
  expect(screen.getByTestId("post-review-failed")).toHaveTextContent(en["post.save.unsaved"]);
  state.publish.mockResolvedValue({ ok: true });
});
it("RVPC-1 the review names the preferred contact only when it is a channel buyers see uf:S7s8.12", async () => {
  const kept = values.contactPref;
  try {
    values.contactPref = {
      messages: true,
      telegram: { show: true, value: "abebe_owner" },
      preferred: "telegram",
    };
    await drawReview();
    expect(screen.getByTestId("post-review-preferred")).toHaveTextContent(
      "Best way to reach you: Telegram",
    );
    cleanup();
    values.contactPref = { messages: true, telegram: { show: true, value: "abebe_owner" } };
    await drawReview();
    expect(screen.queryByTestId("post-review-preferred")).not.toBeInTheDocument();
    cleanup();
    values.contactPref = {
      messages: true,
      telegram: { show: false, value: "abebe_owner" },
      preferred: "telegram",
    };
    await drawReview();
    expect(screen.queryByTestId("post-review-preferred")).not.toBeInTheDocument();
  } finally {
    values.contactPref = kept;
  }
});
it("UFW-45 the review screen uses the Amharic catalogue uf:S7s8.11", async () => {
  state.amharic = true;
  try {
    await drawReview();
    expect(screen.getByRole("button", { name: am["post.review.publish"] })).toBeVisible();
    expect(screen.getByText(am["post.review.summaryLabel"])).toBeVisible();
    if (am["post.review.summaryLabel"] !== en["post.review.summaryLabel"])
      expect(screen.queryByText(en["post.review.summaryLabel"])).not.toBeInTheDocument();
  } finally {
    state.amharic = false;
  }
});

it("RVL-1 each drawn review term and definition belongs directly to its dl row, including the Edit definition", async () => {
  await drawReview();
  const rows = screen.getAllByTestId("post-review-section");
  expect(rows.length).toBeGreaterThan(0);
  for (const row of rows) {
    expect(row.parentElement?.tagName).toBe("DL");
    const terms = within(row).getAllByRole("term");
    const definitions = within(row).getAllByRole("definition");
    expect(terms).toHaveLength(1);
    expect(row.firstElementChild).toBe(terms[0]);
    for (const element of [...terms, ...definitions]) expect(element.parentElement).toBe(row);
    expect([...row.children].map((child) => child.tagName)).toEqual([
      "DT",
      ...definitions.map(() => "DD"),
    ]);
    const edit = within(row).queryByRole("button", { name: en["post.review.edit"] });
    if (edit !== null) {
      expect(edit.parentElement?.tagName).toBe("DD");
      expect(edit.parentElement?.parentElement).toBe(row);
    }
  }
});

it("L4 the review step imports no staff code: the seller's review loads none, and staff's reason block is the one its caller hands in", async () => {
  await drawReview();
  expect(screen.queryByTestId("post-edit-reason-box")).toBeNull();
  expect(state.reasonLoads).toBe(0);
  cleanup();
  const handed = vi.fn((props: { testid: string; reasons: readonly string[] }) => (
    <p data-testid="handed-reason-note">{`${props.testid}:${props.reasons.join(",")}`}</p>
  ));
  render(
    <QueryClientProvider client={new QueryClient()}>
      <StepReview
        listingId="uf-review"
        categoryPath=""
        tier={null}
        values={values}
        photos={[]}
        illustrationUrl={null}
        expiryDays={null}
        refusals={[]}
        onChangeExpiry={vi.fn()}
        onGoTo={vi.fn()}
        maxPhotos={null}
        edit={{
          actor: "admin",
          reason: { reason: "", note: "" },
          onReason: vi.fn(),
          reasonNote: handed,
          onDone: vi.fn(),
        }}
      />
    </QueryClientProvider>,
  );
  const note = await screen.findByTestId("handed-reason-note");
  expect(screen.getByTestId("post-edit-reason-box")).toContainElement(note);
  expect(note).toHaveTextContent(`post-edit:${EDIT_REASONS.join(",")}`);
  expect(state.reasonLoads).toBe(0);
});

it("HPF-3 Publish held until an end says when with Open account, not a fix or retry uf:S7s8.7", async () => {
  const until = new Date(Date.now() + 3_600_000 + 30_000).toISOString();
  state.publish.mockResolvedValue({
    ok: false,
    refusals: [{ field: "door", reason: "postingHeld", detail: until }],
  });
  await publishedReview();
  expect(screen.getByTestId("post-review-refusal")).toHaveTextContent(
    "You can post ads again in 1 hour.",
  );
  expect(screen.getByRole("link", { name: "Open account" })).toHaveAttribute("href", "/account");
  expect(screen.queryByTestId("post-review-fix")).toBeNull();
  expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();
  state.publish.mockResolvedValue({ ok: true });
});

it("SFD-12 the questions or the seller's line that could not be read are said above the sections, and Retry reads each again uf:S7s8.1", async () => {
  const logged = vi.spyOn(console, "error").mockImplementation(() => undefined);
  state.schema.mockRejectedValueOnce(new TypeError("Failed to fetch"));
  state.line.mockRejectedValueOnce(new TypeError("Failed to fetch"));
  render(
    <QueryClientProvider client={new QueryClient()}>
      <StepReview
        listingId={null}
        categoryPath="Scratch category"
        tier={null}
        values={{ ...values, categoryId: "category-1" }}
        photos={[]}
        illustrationUrl={null}
        expiryDays={null}
        refusals={[]}
        onChangeExpiry={vi.fn()}
        onGoTo={vi.fn()}
        maxPhotos={null}
      />
    </QueryClientProvider>,
  );
  for (const [testid, key] of [
    ["post-review-schema-error", "post.review.answersError"],
    ["post-review-seller-line-error", "post.review.sellerLineError"],
  ] as const) {
    expect(await screen.findByTestId(testid)).toHaveTextContent(en[key]);
    fireEvent.click(screen.getByTestId(`${testid}-retry`));
    await waitFor(() => expect(screen.queryByTestId(testid)).toBeNull());
  }
  logged.mockRestore();
});
