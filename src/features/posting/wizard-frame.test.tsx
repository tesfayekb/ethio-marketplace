import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, expect, it, vi } from "vitest";
import { en } from "@/i18n/locales/en";
import { am } from "@/i18n/locales/am";
import { ownValue } from "@/lib/own-key";
import { buildTree, type CategoryTree } from "@/features/categories/category-tree";
import type { AttrDef, PostingSchema } from "./posting-service";
import type { UseDraft } from "./use-draft";
import type { UseEditDraft } from "./use-edit-draft";
import { i18nStandIn } from "@/test/i18n-stand-in";

const state = vi.hoisted(() => ({
  authLoading: false,
  amharic: false,
  draft: null as UseDraft | null,
  edit: null as UseEditDraft | null,
  schema: null as PostingSchema | null,
  tree: {} as { tree: CategoryTree; isLoading: boolean },
  /** What the category step was given at each draw: "loading", or the ids of the list. */
  steps: [] as string[],
  country: vi.fn(),
  /** What the form asks for a category's questions, and the pointer a step's text opens. */
  questions: vi.fn(),
  move: null as ((slug: string) => void) | null,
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
vi.mock("@/components/shell-context", () => ({
  useShell: () => ({ user: { id: "member-1" }, authLoading: state.authLoading }),
}));
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  useNavigate: () => vi.fn(),
  Link: ({ to, children }: { to: string; children: import("react").ReactNode }) => (
    <a href={to}>{children}</a>
  ),
}));
vi.mock("@/features/categories/category-tree", async (original) => ({
  ...(await original<typeof import("@/features/categories/category-tree")>()),
  useCategoryTree: () => ({ ...state.tree, error: false, failure: null, retry: vi.fn() }),
}));
vi.mock("@/components/shell/location-data", () => ({
  readAreaCookie: () => null,
  useOpenMarkets: () => ({ markets: [] }),
}));
vi.mock("./use-draft", () => ({ useDraft: () => state.draft }));
vi.mock("./use-edit-draft", () => ({ useEditDraft: () => state.edit }));
vi.mock("./posting-service", () => ({
  readSellerIdentity: async () => null,
  readPlaceCountry: state.country,
  readPostingSchema: state.questions,
  readPostingSchemaAnswer: async () => ({ schema: state.schema, rateLimited: false }),
}));
vi.mock("./step-category", () => ({
  StepCategory: (step: { tree: CategoryTree; isLoading: boolean }) => {
    state.move = useCatalogScope().moveTo;
    state.steps.push(step.isLoading ? "loading" : step.tree.nodes.map((node) => node.id).join(" "));
    return null;
  },
}));
vi.mock("./step-details", () => ({ StepDetails: () => null }));
vi.mock("./step-review", () => ({ StepReview: () => null }));
vi.mock("./step-specifications", () => ({ StepSpecifications: () => null }));
vi.mock("./step-photos", () => ({ StepPhotos: () => null }));
vi.mock("./step-pricing", () => ({ StepPricing: () => null }));
vi.mock("./step-where", () => ({ StepWhere: () => null }));
vi.mock("./step-who", () => ({ StepWho: () => null }));
vi.mock("@/features/legal/certify-block", () => ({ CertifyBlock: () => null }));
import { useCatalogScope } from "./catalog-scope";
import { PostingWizard, EditWizard } from "./wizard";

beforeEach(() => {
  state.authLoading = false;
  state.amharic = false;
  state.schema = null;
  state.tree = { tree: buildTree([], []), isLoading: false };
  state.steps = [];
  state.country.mockReset();
  state.country.mockResolvedValue(null);
  state.questions.mockReset();
  state.move = null;
  state.draft = {
    listingId: null,
    step: 1,
    draftStep: 1,
    values: {
      categoryId: null,
      attributes: {},
      title: "",
      description: "",
      videoUrl: "",
      priceMode: "fixed",
      priceAmount: null,
      priceCurrency: null,
      pricePeriod: null,
      priceBp: null,
      priceNegotiable: false,
      posterExpiresAt: "",
      coverage: [],
      contactPref: { messages: true },
    },
    saveState: "idle",
    refusals: [],
    goTo: vi.fn(),
    change: vi.fn(),
    saveAt: vi.fn(async () => false),
    rewindTo: vi.fn(async () => false),
    retry: vi.fn(),
    nextBlockedByTransport: false,
    pauseSeconds: 0,
    photos: [],
    reloadPhotos: vi.fn(),
    pin: null,
    setPin: vi.fn(),
    directions: null,
    setDirections: vi.fn(),
    photosSoon: false,
    setPhotosSoon: vi.fn(),
    tier: null,
    loading: false,
    loadError: null,
    loadFailure: null,
    reload: vi.fn(),
  };
  state.edit = {
    ...state.draft,
    mode: "edit",
    actor: "seller",
    locked: [1],
    outcome: null,
    problem: null,
    placeText: { streetAddress: null, directions: null },
    setPlaceText: vi.fn(),
    reason: { reason: "", note: "" },
    setReason: vi.fn(),
    status: "active",
    caps: null,
    discard: vi.fn(),
    setCertification: vi.fn(),
  };
});
const QUESTION: AttrDef = {
  attributeId: "",
  attrKey: "",
  attrType: "text",
  nameEn: "",
  nameAm: null,
  helpTextEn: null,
  helpTextAm: null,
  isRequired: false,
  isFilterable: false,
  unit: null,
  minBound: null,
  maxBound: null,
  decimals: null,
  format: null,
  preset: null,
  maxLength: null,
  optionCount: 0,
  allowOther: false,
  allowedOptions: null,
  defaultValue: null,
  visibleWhen: null,
  cardRank: null,
  factRank: null,
};
async function draw(edit = false) {
  await act(async () => {
    render(
      <QueryClientProvider client={new QueryClient()}>
        {edit ? (
          <EditWizard listingId="member-ad" actor="seller" onDone={vi.fn()} />
        ) : (
          <PostingWizard listingId={null} />
        )}
      </QueryClientProvider>,
    );
  });
}
it("UFW-1 the opening form draws its loading caption uf:S7.2", async () => {
  state.authLoading = true;
  await draw();
  expect(screen.getByTestId("post-loading")).toHaveTextContent(en["post.loading"]);
});
it("UFW-2 a paused save draws the remaining seconds uf:S7.7", async () => {
  if (state.draft === null) throw new Error("missing draft");
  state.draft.pauseSeconds = 17;
  await draw();
  expect(screen.getByTestId("post-save-paused").textContent).toBe(
    en["post.save.paused"].replace("{seconds}", "17"),
  );
});
it("UFW-3 the edit frame draws its problem words uf:S7.8", async () => {
  if (state.edit === null) throw new Error("missing edit");
  state.edit.problem = "myListings.error.failed";
  await draw(true);
  expect(screen.getByTestId("post-edit-problem")).toHaveTextContent(en["myListings.error.failed"]);
});
it("UFW-4 submit refusals reach the wizard summary as words uf:S7.15", async () => {
  if (state.draft === null) throw new Error("missing draft");
  for (const [reason, key] of [
    ["notYourListing", "post.refusal.notYourListing"],
    ["notADraft", "post.refusal.alreadySubmitted"],
    ["listingNotFound", "post.refusal.listingNotFound"],
  ] as const) {
    state.draft.refusals = [{ field: "title", reason }];
    await draw();
    expect(screen.getByText(en[key])).toBeVisible();
    cleanup();
  }
});
it("UFW-5 the frame draws the Amharic catalogue uf:S7.17", async () => {
  state.amharic = true;
  state.authLoading = true;
  await draw();
  expect(screen.getByTestId("post-loading")).toHaveTextContent(am["post.loading"]);
  if (am["post.loading"] !== en["post.loading"])
    expect(screen.queryByText(en["post.loading"])).not.toBeInTheDocument();
});
it("UFW-7 a category refusal at Next draws the category words in the wizard uf:S7s1.10", async () => {
  if (state.draft === null) throw new Error("missing draft");
  state.draft.refusals = [{ field: "category_id", reason: "categoryNotPostable" }];
  await draw();
  expect(screen.getByText(en["post.refusal.categoryNotPostable"])).toBeVisible();
});

it("HPF-6 a held submit draws its end and Open account, with no Try again uf:S7.15", async () => {
  if (state.draft === null) throw new Error("missing draft");
  state.draft.refusals = [
    {
      field: "door",
      reason: "postingHeld",
      detail: new Date(Date.now() + 3_600_000 + 30_000).toISOString(),
    },
  ];
  await draw();
  expect(screen.getByTestId("post-refusal")).toHaveTextContent("You can post ads again in 1 hour.");
  expect(screen.getByRole("link", { name: "Open account" })).toHaveAttribute("href", "/account");
  expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();
});

it("PMR-1 a place in another country: what does not fit is said in words, named, and one press leads to its step uf:S7.18", async () => {
  if (state.draft === null) throw new Error("missing draft");
  const goTo = vi.fn();
  const question = (key: string, nameEn: string): AttrDef => ({
    ...QUESTION,
    attributeId: `id-${key}`,
    attrKey: key,
    nameEn,
  });
  state.schema = {
    details: 2,
    required: 0,
    attributes: [question("plate", "Plate number"), question("fuel", "Fuel")],
    category: null,
    plan: null,
  };
  Object.assign(state.draft, { step: 2, draftStep: 6, goTo });
  state.draft.values.categoryId = "cars";
  state.draft.refusals = [
    { field: "category_id", reason: "categoryNotInMarket", detail: "KE" },
    { field: "plate", reason: "questionNotInMarket" },
    { field: "fuel", reason: "optionNotInMarket", detail: "benzin" },
  ];
  await draw();
  expect(screen.getAllByText(en["post.refusal.notHere"])).toHaveLength(3);
  const named = screen.getAllByTestId("post-refusal-summary-field");
  expect(named.map((entry) => [entry.textContent, entry.dataset["step"]])).toEqual([
    ["Fix Category: Category", "1"],
    ["Fix Specifications: Plate number", "3"],
    ["Fix Specifications: Fuel", "3"],
  ]);
  // No step of this visit drew the questions: the category's own read names them.
  fireEvent.click(screen.getByText("Fix Specifications: Plate number"));
  expect(goTo).toHaveBeenCalledWith(3);
});

it("PMR-2 the list on screen stays while another country's list is read: the step says it is loading only before its first list", async () => {
  const list = (id: string) =>
    buildTree(
      [
        {
          id,
          nameEn: id,
          nameAm: null,
          slug: id,
          icon: null,
          allowListings: true,
          isCatchall: false,
          imageUrl: null,
          imageThumbUrl: null,
          displayOrder: 0,
        },
      ],
      [],
    );
  const last = () => state.steps.at(-1);
  state.tree = { tree: buildTree([], []), isLoading: true };
  const client = new QueryClient();
  const form = () => (
    <QueryClientProvider client={client}>
      <PostingWizard listingId={null} />
    </QueryClientProvider>
  );
  const view = render(form());
  await act(async () => undefined);
  expect(last()).toBe("loading");
  const redraw = async (tree: CategoryTree, isLoading: boolean) => {
    state.tree = { tree, isLoading };
    await act(async () => view.rerender(form()));
  };
  await redraw(list("first"), false);
  expect(last()).toBe("first");
  // the form learned its country: the new list is on its way, and the step is not taken away
  await redraw(buildTree([], []), true);
  expect(last()).toBe("first");
  await redraw(list("second"), false);
  expect(last()).toBe("second");
  expect(state.steps.indexOf("loading", state.steps.indexOf("first"))).toBe(-1);
});

it("SFD-11 the country of the ad's place that could not be read is said on the form, and Retry reads it again uf:S7.18", async () => {
  if (state.draft === null) throw new Error("missing draft");
  state.draft.values.coverage = ["scratch-place"];
  state.country.mockRejectedValueOnce(new TypeError("Failed to fetch")).mockResolvedValue("KE");
  await draw();
  const said = screen.getByTestId("post-place-country-error");
  expect(said).toHaveTextContent(en["post.category.countryError"]);
  await act(async () => fireEvent.click(screen.getByTestId("post-place-country-error-retry")));
  expect(screen.queryByTestId("post-place-country-error")).toBeNull();
  expect(state.country).toHaveBeenCalledTimes(2);
});

it("SFD-14 a move to another category whose questions could not be read moves nothing: no answer is dropped, and Try again asks again uf:S7.18", async () => {
  if (state.draft === null) throw new Error("missing draft");
  const change = vi.fn();
  Object.assign(state.draft, { change });
  state.draft.values.attributes = { colour: "red", plate: "AA-1" };
  const node = {
    id: "vans",
    nameEn: "Vans",
    nameAm: null,
    slug: "vans",
    icon: null,
    allowListings: true,
    isCatchall: false,
    imageUrl: null,
    imageThumbUrl: null,
    displayOrder: 0,
  };
  state.tree = { tree: buildTree([node], []), isLoading: false };
  state.questions.mockRejectedValueOnce(new TypeError("Failed to fetch"));
  await draw();
  await act(async () => state.move?.("vans"));
  await act(async () => fireEvent.click(screen.getByTestId("post-category-move-yes")));
  expect(screen.getByTestId("post-category-move-error")).toHaveTextContent(
    en["post.catalog.moveError"],
  );
  expect(change).not.toHaveBeenCalled();
  expect(state.draft.values.attributes).toEqual({ colour: "red", plate: "AA-1" });
  state.questions.mockResolvedValue({ attributes: [] });
  await act(async () => fireEvent.click(screen.getByTestId("post-category-move-error-retry")));
  await act(async () => fireEvent.click(screen.getByTestId("post-category-move-yes")));
  expect(screen.queryByTestId("post-category-move-error")).toBeNull();
  expect(change).toHaveBeenCalled();
});
