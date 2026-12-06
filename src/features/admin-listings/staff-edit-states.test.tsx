import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import type { ComponentProps, ReactNode } from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import type { DraftValues } from "@/features/posting/use-draft";
import { i18nStandIn } from "@/test/i18n-stand-in";

const state = vi.hoisted(() => ({
  decide: vi.fn(),
  navigate: vi.fn(),
  guard: vi.fn(),
  may: true,
  exceptions: true,
}));
/**
 * UFA-21 draws the decision dialog twenty times (two decisions by ten refusals), so its work is
 * larger than the default timeout allows for: 3159 ms on CI's run 46526045270. This timeout keeps
 * a run twice as slow under half of it (INC-1394).
 */
const TWENTY_DRAWS_MS = 15_000;
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => ({
    ...i18nStandIn((key: string) => ownValue(en, key)),
    language: "en",
    entities: { map: {}, lang: "en" },
  }),
}));
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  useNavigate: () => state.navigate,
  Link: ({ children, to }: { children: ReactNode; to: string }) => <a href={to}>{children}</a>,
}));
vi.mock("@/features/permissions/use-may-call", () => ({
  useMayCall: () => ({
    loading: false,
    mayCall: ({ door }: { door: string }) =>
      door === "admin_screening_exceptions" ? state.exceptions : state.may,
  }),
}));
vi.mock("@/features/auth/mfa/step-up-gate", () => ({
  StepUpGate: ({ children }: { children: (guard: unknown) => ReactNode }) => children(state.guard),
}));
vi.mock("@/features/admin-screening/use-screening", async (original) => ({
  ...(await original<typeof import("@/features/admin-screening/use-screening")>()),
  decideListing: state.decide,
}));
vi.mock("@/features/posting/posting-service", async (original) => ({
  ...(await original<typeof import("@/features/posting/posting-service")>()),
  readSellerIdentity: vi.fn(),
  readSellerLine: vi.fn(),
  readPostingSchema: vi.fn(),
}));
vi.mock("@/features/posting/listing-preview", () => ({ ListingPreview: () => null }));
vi.mock("@/features/posting/use-price-unit-labels", () => ({ usePriceUnitLabels: () => null }));
vi.mock("@/components/shell/location-data", async (original) => ({
  ...(await original<typeof import("@/components/shell/location-data")>()),
  readAreaCookie: () => null,
  useCountryTree: () => ({ loadedCountry: null, nodes: [] }),
}));
vi.mock("@/features/posting/wizard", () => ({
  EditWizard: ({
    actor,
    onDone,
    onDecide,
  }: ComponentProps<typeof import("@/features/posting/wizard").EditWizard>) => (
    <StepReview
      listingId="l1"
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
        actor: actor ?? "admin",
        reason: { reason: "other", note: "" },
        onReason: vi.fn(),
        onDone,
        onDecide,
      }}
    />
  ),
}));
import { StepReview } from "@/features/posting/step-review";
import { Route } from "@/routes/admin.listings_.$listingId_.edit";
import { decisionRefusalKey } from "@/features/admin-screening/use-screening";
import { readSellerIdentity } from "@/features/posting/posting-service";
import { adminListingKey } from "@/features/admin-listings/use-admin-listing";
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
  coverage: [],
  contactPref: { messages: true },
};
/** The wizard's own read fills the ad's entry; `null` draws before it has. */
function draw(status: string | null = "screening") {
  const Component = Route.options.component;
  if (typeof Component !== "function") throw new Error("Missing staff edit component");
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  if (status !== null) client.setQueryData(adminListingKey("l1"), { listing: { status } });
  render(
    <QueryClientProvider client={client}>
      <Component />
    </QueryClientProvider>,
  );
}
beforeEach(() => {
  vi.mocked(readSellerIdentity).mockReset();
  state.decide.mockReset();
  state.navigate.mockReset();
  state.guard.mockReset();
  state.may = true;
  state.exceptions = true;
  state.guard.mockImplementation(async (run: () => Promise<void>) => run());
  vi.spyOn(Route, "useParams").mockReturnValue({ listingId: "l1" });
  vi.spyOn(Route, "useSearch").mockReturnValue({ from: "screening" });
});
it("UFA-20 staff edit skips a failing seller identity read and draws no identity failure uf:A7.3", async () => {
  vi.mocked(readSellerIdentity).mockRejectedValue(new Error("identity read failed"));
  draw();
  expect(await screen.findByTestId("post-review")).toBeInTheDocument();
  expect(readSellerIdentity).not.toHaveBeenCalled();
  expect(screen.queryByTestId("post-review-identity-error")).toBeNull();
  expect(screen.queryByText(en["failure.server"])).toBeNull();
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
it(
  "UFA-21 Approve and Reject ask confirmation before step-up and the door; ownListing, shared and badValue refusals show their real words uf:A7.5",
  async () => {
    const order: string[] = [];
    state.guard.mockImplementation(async (run: () => Promise<void>) => {
      order.push("step-up");
      return run();
    });
    for (const next of ["active", "rejected"] as const) {
      for (const code of [
        "ownListing",
        "listingNotFound",
        "illegalTransition",
        "severeRestore",
        "rateLimited",
        "permissionDenied",
        "noteRequired",
        "noteTooLong",
        "noFreeSlot",
        "badValue:status",
      ]) {
        const refusal = new Error(code);
        state.decide.mockReset().mockImplementation(async () => {
          order.push("door");
          throw refusal;
        });
        state.guard.mockClear();
        order.length = 0;
        draw();
        const action = screen.getByRole("button", {
          name: en[next === "active" ? "admin.screening.approve" : "admin.screening.reject"],
        });
        action.focus();
        fireEvent.keyDown(action, { key: "Enter" });
        fireEvent.click(action, { detail: 0 });
        expect(screen.getByTestId("post-edit-confirm")).toBeInTheDocument();
        expect(state.decide).not.toHaveBeenCalled();
        expect(state.guard).not.toHaveBeenCalled();
        if (next === "rejected") {
          fireEvent.click(screen.getByTestId("post-edit-confirm-reason-other"));
          fireEvent.change(screen.getByTestId("post-edit-confirm-note"), {
            target: { value: "Staff note" },
          });
        }
        fireEvent.click(screen.getByTestId("post-edit-confirm-go"));
        expect(await screen.findByTestId("post-edit-decide-problem")).toHaveTextContent(
          en[decisionRefusalKey(refusal)],
        );
        expect(state.decide).toHaveBeenCalledWith(
          "l1",
          next,
          next === "rejected" ? { reason: "other", note: "Staff note" } : null,
        );
        expect(order).toEqual(["step-up", "door"]);
        expect(state.navigate).not.toHaveBeenCalled();
        cleanup();
      }
    }
  },
  TWENTY_DRAWS_MS,
);
it("UFA-21p without the review door permission neither decision is offered uf:A7.5", () => {
  state.may = false;
  draw();
  expect(screen.queryByRole("button", { name: en["admin.screening.approve"] })).toBeNull();
  expect(screen.queryByRole("button", { name: en["admin.screening.reject"] })).toBeNull();
  expect(state.decide).not.toHaveBeenCalled();
});

it("RSL-E1 an ad in review keeps Approve and Reject and draws no Exceptions line", async () => {
  draw("screening");
  expect(await screen.findByRole("button", { name: en["admin.screening.approve"] })).toBeVisible();
  expect(screen.queryByTestId("post-edit-review-state")).toBeNull();
});
it("RSL-E2 a held ad offers no decision and says it is decided on Exceptions, with the link", async () => {
  draw("held");
  expect(await screen.findByTestId("post-edit-review-state")).toHaveTextContent(
    en["admin.screening.heldLine"],
  );
  expect(screen.queryByRole("button", { name: en["admin.screening.approve"] })).toBeNull();
  expect(screen.queryByRole("button", { name: en["admin.screening.reject"] })).toBeNull();
  expect(screen.getByRole("link", { name: en["admin.screening.openExceptions"] })).toHaveAttribute(
    "href",
    "/admin/safety/exceptions",
  );
});
it("RSL-E3 a refused ad says a seller's appeal is decided on Exceptions, with the link", async () => {
  draw("rejected");
  expect(await screen.findByTestId("post-edit-review-state")).toHaveTextContent(
    en["admin.screening.refusedLine"],
  );
  expect(screen.queryByRole("button", { name: en["admin.screening.approve"] })).toBeNull();
  expect(screen.getByRole("link", { name: en["admin.screening.openExceptions"] })).toBeVisible();
});
it("RSL-E4 any other state says the ad is no longer in review; without the Exceptions read, no link", async () => {
  state.exceptions = false;
  draw("active");
  const line = await screen.findByTestId("post-edit-review-state");
  expect(line).toHaveTextContent(en["admin.screening.notInReview"]);
  expect(line).not.toHaveTextContent(en["admin.screening.queueReread"]);
  expect(screen.queryByRole("button", { name: en["admin.screening.approve"] })).toBeNull();
  expect(screen.queryByRole("link", { name: en["admin.screening.openExceptions"] })).toBeNull();
});
it("RSL-E5 before the wizard's read fills the ad's entry, no decision and no line is drawn", async () => {
  draw(null);
  expect(await screen.findByTestId("post-review")).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: en["admin.screening.approve"] })).toBeNull();
  expect(screen.queryByTestId("post-edit-review-state")).toBeNull();
});
