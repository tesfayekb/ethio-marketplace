import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import type { ComponentProps, ReactNode } from "react";
import { beforeEach, expect, it, vi } from "vitest";
import { doorPermission } from "@/features/permissions/use-may-call";
import { AdminScreeningPage } from "./screening-page";
import { sectionGate } from "@/features/admin/section-gate";
import { StepUpCancelled, StepUpUnavailable } from "@/features/auth/mfa/use-step-up";
import { i18nStandIn } from "@/test/i18n-stand-in";

const seams = vi.hoisted(() => ({
  decide: vi.fn(),
  refresh: vi.fn(),
  abort: null as string | null,
  rows: [] as import("./use-screening").ScreeningRow[],
  photoRead: {
    data: [] as { id: string }[] | undefined,
    error: null as Error | null,
    isLoading: false,
  },
  subject: vi.fn(),
  readRow: vi.fn(),
  queueError: null as Error | null,
  permissions: [] as string[],
  photoProps: vi.fn(),
  pager: vi.fn(),
  queueSuccess: true,
  nameChecks: { isLoading: true } as Record<string, unknown>,
  nameChecksRetry: vi.fn(),
}));
vi.mock("@/i18n", () => ({
  useI18n: () => ({ ...i18nStandIn(), language: "en", entities: {} }),
}));
vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => vi.fn(),
  // B3 — a link the line under test draws is read by its role and address; other Links stay empty.
  Link: ({ children, to }: { children?: ReactNode; to: string }) =>
    to === "/admin/safety/exceptions" ? <a href={to}>{children}</a> : null,
}));
vi.mock("@tanstack/react-query", async (original) => ({
  ...(await original<typeof import("@tanstack/react-query")>()),
  useQueryClient: () => ({}),
}));
vi.mock("@/lib/refresh-after-write", () => ({ refreshAfterWrite: seams.refresh }));
vi.mock("@/features/admin/admin-context", () => ({
  // PL1 — the carrier's own answer for these permissions (sectionGate, as the provider builds it).
  useAdminShell: () => ({
    permissions: seams.permissions,
    mayOpenSection: sectionGate(seams.permissions),
  }),
}));
// INC-1281 — the screens ask useMayCall, which reads the permissions read: the same list as the shell's.
vi.mock("@/features/permissions/usePermissions", async () => {
  const { useAdminShell } = await import("@/features/admin/admin-context");
  return {
    usePermissions: () => ({
      permissions: useAdminShell().permissions,
      loading: false,
      error: null,
    }),
  };
});
vi.mock("@/features/auth/mfa/step-up-gate", () => ({
  StepUpGate: ({
    children,
  }: {
    children: (guard: <T>(action: () => Promise<T>) => Promise<T>) => ReactNode;
  }) =>
    children(async (action) => {
      if (seams.abort === "StepUpCancelled") throw new StepUpCancelled();
      if (seams.abort === "StepUpUnavailable") throw new StepUpUnavailable();
      return action();
    }),
}));
vi.mock("@/components/shell/location-data", () => ({ useOpenMarkets: () => ({ markets: [] }) }));
vi.mock("@/features/levels/use-level-rows", () => ({ useLevelRows: () => ({ rows: [] }) }));
vi.mock("@/features/categories/category-tree", () => ({
  useCategoryTree: () => ({ tree: [] }),
  nearestCategoryPicture: () => "https://example.test/category.jpg",
}));
vi.mock("@/features/posting/use-photo-links", () => ({
  usePhotoLinks: (photos: { id: string }[]) =>
    Object.fromEntries(
      photos.map((photo) => [photo.id, { thumb: `https://example.test/${photo.id}.jpg` }]),
    ),
}));
vi.mock("@/components/ui/dialog-parts-facade", async (original) => {
  const real = await original<typeof import("@/components/ui/dialog-parts-facade")>();
  return {
    ...real,
    PanelSubject: (props: ComponentProps<typeof real.PanelSubject>) => {
      seams.subject(props);
      return <real.PanelSubject {...props} />;
    },
  };
});
vi.mock("@/features/posting/use-price-unit-labels", () => ({ usePriceUnitLabels: () => [] }));
vi.mock("@/features/posting/preview/preview-sheet", () => ({
  PreviewSheet: ({ staff, footer }: { staff?: ReactNode; footer?: ReactNode }) => (
    <div>
      <div data-testid="preview-body-slot">{staff}</div>
      <div data-testid="preview-footer-slot">{footer}</div>
    </div>
  ),
}));
vi.mock("@/features/admin-listings/listing-photos", () => ({
  ListingPhotos: (props: unknown) => {
    seams.photoProps(props);
    return <div data-testid="photos-stub" />;
  },
}));
vi.mock("./name-checks", () => ({ NameChecks: () => null }));
vi.mock("./photo-changes", () => ({ PhotoChanges: () => null }));
vi.mock("./photo-reviews", () => ({ PhotoReviews: () => null }));
vi.mock("./use-photo-changes", () => ({ useWarnedListings: () => ({ data: new Set() }) }));
vi.mock("./use-screening", async (original) => ({
  ...(await original<typeof import("./use-screening")>()),
  decideListing: seams.decide,
  readScreeningRow: seams.readRow,
  useScreeningQueue: () => ({
    data: { rows: seams.rows, total: seams.rows.length },
    error: seams.queueError,
    isLoading: false,
    isSuccess: seams.queueSuccess && seams.queueError === null,
  }),
  useScreeningPhotos: () => seams.photoRead,
  useScreeningFacts: () => ({ data: null }),
  useScreeningSchema: () => ({ data: null }),
  useNameCheckSummary: () => seams.nameChecks,
}));
// The table seam drives selected keys without inventing listing rows or a database fixture.
vi.mock("@/components/shell/data-table", () => ({
  DataTable: ({
    selection,
    selectionActions,
    error,
    errorState,
    pagination,
  }: {
    selection?: { selectedKeys: string[]; onToggleRow: (row: { id: string }, on: boolean) => void };
    selectionActions: ReactNode;
    error: unknown;
    errorState: ReactNode;
    pagination?: ReactNode;
  }) =>
    error ? (
      errorState
    ) : (
      <div>
        {selection
          ? ["first", "refused", "last"].map((id) => (
              <input
                key={id}
                type="checkbox"
                aria-label={id}
                checked={selection.selectedKeys.includes(id)}
                onChange={(event) => selection.onToggleRow({ id }, event.target.checked)}
              />
            ))
          : null}
        {selectionActions}
        {pagination}
      </div>
    ),
  DataTablePagination: (props: { total: number | undefined }) => {
    seams.pager(props);
    return null;
  },
}));

beforeEach(() => {
  seams.decide.mockReset();
  seams.refresh.mockReset();
  seams.abort = null;
  seams.rows = [];
  seams.photoRead = { data: [], error: null, isLoading: false };
  seams.subject.mockClear();
  seams.readRow.mockReset();
  seams.queueError = null;
  seams.permissions = [doorPermission("admin_screening_queue")];
  seams.photoProps.mockClear();
  seams.pager.mockClear();
  seams.queueSuccess = true;
  seams.nameChecks = { isLoading: true };
  seams.nameChecksRetry.mockReset();
});
function open(ids: string[]) {
  render(<AdminScreeningPage />);
  for (const id of ids) fireEvent.click(screen.getByRole("checkbox", { name: id }));
  fireEvent.click(screen.getByTestId("admin-screening-bulk-approve"));
  fireEvent.click(screen.getByTestId("admin-screening-confirm-go"));
}

it("SF-16 a failed reopening read is surfaced through the shared refusal reader", async () => {
  seams.readRow.mockRejectedValue(new Error("permissionDenied"));
  render(<AdminScreeningPage openId="refused" />);
  await waitFor(() =>
    expect(screen.getByTestId("admin-screening-notice")).toHaveTextContent(
      "admin.listings.move.error.denied",
    ),
  );
  expect(seams.readRow).toHaveBeenCalledWith("refused");
});

it("SF-17 the queue's failed read uses the same refusal reader, not an empty page", () => {
  seams.queueError = new Error("permissionDenied");
  render(<AdminScreeningPage />);
  expect(screen.getByText("admin.listings.move.error.denied")).toBeInTheDocument();
  expect(screen.queryByTestId("admin-screening-empty")).toBeNull();
});

it("SDR-7 a refused decision stays in its open dialog, not the page notice; Cancel closes it", async () => {
  seams.decide.mockRejectedValue({ message: "ownListing" });
  open(["refused"]);
  const problem = await screen.findByTestId("admin-screening-confirm-problem");
  expect(problem).toHaveTextContent("admin.screening.error.ownListing");
  expect(within(screen.getByTestId("admin-screening-confirm")).getByRole("alert")).toBe(problem);
  expect(screen.getByTestId("admin-screening-notice")).toBeEmptyDOMElement();
  await waitFor(() => expect(seams.refresh).toHaveBeenCalledTimes(1));
  fireEvent.click(
    within(screen.getByTestId("admin-screening-confirm")).getByRole("button", {
      name: "common.cancel",
    }),
  );
  await waitFor(() => expect(screen.queryByTestId("admin-screening-confirm")).toBeNull());
});

it("SDR-8 bulk stops at the refusal, keeping only the undecided suffix; retry does not repeat the decided prefix", async () => {
  seams.decide.mockResolvedValueOnce(undefined).mockRejectedValueOnce({ message: "rateLimited" });
  open(["first", "refused", "last"]);
  await screen.findByTestId("admin-screening-confirm-problem");
  expect(seams.decide.mock.calls).toEqual([
    ["first", "active", null],
    ["refused", "active", null],
  ]);
  expect(screen.getByRole("checkbox", { name: "first", hidden: true })).not.toBeChecked();
  expect(screen.getByRole("checkbox", { name: "refused", hidden: true })).toBeChecked();
  expect(screen.getByRole("checkbox", { name: "last", hidden: true })).toBeChecked();
  seams.decide.mockResolvedValue(undefined);
  fireEvent.click(screen.getByTestId("admin-screening-confirm-go"));
  await waitFor(() =>
    expect(screen.getByTestId("admin-screening-notice")).toHaveTextContent(
      "admin.screening.approved",
    ),
  );
  expect(seams.decide.mock.calls.slice(2)).toEqual([
    ["refused", "active", null],
    ["last", "active", null],
  ]);
  expect(screen.queryByTestId("admin-screening-confirm")).toBeNull();
});

it("SDR-11 a bulk Reject asks once, then sends the one reason and note with every ad's own call", async () => {
  seams.decide.mockResolvedValue(undefined);
  render(<AdminScreeningPage />);
  for (const id of ["first", "refused"])
    fireEvent.click(screen.getByRole("checkbox", { name: id }));
  fireEvent.click(screen.getByTestId("admin-screening-bulk-reject"));
  fireEvent.click(screen.getByTestId("admin-screening-confirm-go"));
  expect(seams.decide).not.toHaveBeenCalled();
  expect(screen.getByTestId("admin-screening-confirm-problem")).toHaveTextContent(
    "admin.listings.move.pickReason",
  );
  fireEvent.click(screen.getByTestId("admin-screening-confirm-reason-other"));
  fireEvent.change(screen.getByTestId("admin-screening-confirm-note"), {
    target: { value: "Not an ad." },
  });
  fireEvent.click(screen.getByTestId("admin-screening-confirm-go"));
  await waitFor(() =>
    expect(screen.getByTestId("admin-screening-notice")).toHaveTextContent(
      "admin.screening.rejected",
    ),
  );
  expect(seams.decide.mock.calls).toEqual([
    ["first", "rejected", { reason: "other", note: "Not an ad." }],
    ["refused", "rejected", { reason: "other", note: "Not an ad." }],
  ]);
});

it("SDR-9 no second factor is said in the dialog without calling the door", async () => {
  seams.abort = "StepUpUnavailable";
  open(["refused"]);
  expect(await screen.findByTestId("admin-screening-confirm-problem")).toHaveTextContent(
    "mfa.stepUpUnavailableHint",
  );
  expect(seams.decide).not.toHaveBeenCalled();
});

it("SDR-10 cancelling step-up leaves the decision open silently and writes nothing", async () => {
  seams.abort = "StepUpCancelled";
  open(["refused"]);
  await waitFor(() => expect(seams.refresh).toHaveBeenCalledTimes(1));
  expect(screen.getByTestId("admin-screening-confirm")).toBeVisible();
  expect(screen.queryByTestId("admin-screening-confirm-problem")).toBeNull();
  expect(seams.decide).not.toHaveBeenCalled();
});

// Held row copied by script from use-screening.test.ts SF-5, not a database write.
const held = {
  id: "l-1",
  countryCode: "ET",
  tier: null,
  title: "Fridge",
  description: "Cold",
  categoryId: "c-1",
  locationId: "p-1",
  priceMode: "fixed",
  priceAmount: 1500,
  priceCurrency: "ETB",
  pricePeriod: "once",
  priceBp: null,
  priceNegotiable: false,
  priceUnit: null,
  priceUnitText: null,
  attributes: { colour: "red" },
  photosSoon: false,
  updatedAt: "2026-10-16T00:00:00Z",
  category: { name_en: "Fridges", name_am: null },
  place: { name_en: "Bole", name_am: null },
  sellerAlias: null,
  sellerBusinessName: null,
  sellerEmail: null,
} satisfies import("./use-screening").ScreeningRow;

function ask(ids: string[]) {
  render(<AdminScreeningPage />);
  for (const id of ids) fireEvent.click(screen.getByRole("checkbox", { name: id }));
  fireEvent.click(screen.getByTestId("admin-screening-bulk-approve"));
}

it("DP-U25 several held ads make one counted subject with three held titles", () => {
  seams.rows = ["first", "refused", "last"].map((id) => ({ ...held, id }));
  ask(["first", "refused", "last"]);
  expect(seams.subject).toHaveBeenLastCalledWith(
    expect.objectContaining({
      title: "3 prim.table.selected",
      lines: [held.title, held.title, held.title],
    }),
  );
});

it.each([
  ["unanswered", undefined, null, false, 0],
  ["loading", [], null, true, 0],
  ["failed", [], new Error("offline"), false, 0],
  ["empty", [], null, false, 1],
  ["one", [{ id: "first" }], null, false, 1],
  ["two", [{ id: "first" }, { id: "refused" }], null, false, 2],
  ["three", [{ id: "first" }, { id: "refused" }, { id: "last" }], null, false, 3],
] as const)(
  "DP-U26 the %s photos state never substitutes a category picture for a pending or failed read",
  (_name, data, error, isLoading, count) => {
    seams.rows = [{ ...held, id: "first" }];
    seams.photoRead = { data: data === undefined ? undefined : [...data], error, isLoading };
    ask(["first"]);
    const panel = screen.getByTestId("admin-screening-confirm");
    expect(panel.querySelectorAll("[data-picture-frame]")).toHaveLength(count);
    const pictures = Array.from(panel.querySelectorAll("img"), (image) =>
      image.getAttribute("src"),
    );
    expect(pictures).toEqual(
      count === 0
        ? []
        : data?.length === 0
          ? ["https://example.test/category.jpg"]
          : (data ?? []).map((photo) => `https://example.test/${photo.id}.jpg`),
    );
    if (error !== null)
      expect(seams.subject).toHaveBeenLastCalledWith(
        expect.objectContaining({ picture: undefined }),
      );
  },
);

it.each([
  [[], false, false, false, false],
  [[doorPermission("admin_screening_queue")], false, true, false, true],
  [[doorPermission("admin_edit_listing")], false, false, true, false],
  // INC-1310 (DEC-507) — the photos with their marks are switched by the door they read
  // (`admin_listing_photos`, listings:view), no longer by the Edit door's permission.
  [[doorPermission("admin_listing_photos")], true, false, false, false],
  [
    [doorPermission("admin_screening_queue"), doorPermission("admin_listing_photos")],
    true,
    true,
    false,
    true,
  ],
  [
    [
      doorPermission("admin_screening_queue"),
      doorPermission("admin_edit_listing"),
      doorPermission("admin_listing_photos"),
    ],
    true,
    true,
    true,
    true,
  ],
] as const)(
  "SCP-U1 staff content and footer actions keep the existing permissions %j",
  async (permissions, photos, note, edit, review) => {
    seams.permissions = [...permissions];
    seams.photoRead.data = [{ id: "photo", unscreened: true } as { id: string }];
    seams.readRow.mockResolvedValue(held);
    render(<AdminScreeningPage openId={held.id} />);
    const body = await screen.findByTestId("preview-body-slot");
    const footer = screen.getByTestId("preview-footer-slot");
    expect(within(body).queryByTestId("photos-stub") !== null).toBe(photos);
    expect(within(body).queryByTestId("admin-screening-preview-unscreened") !== null).toBe(note);
    expect(within(footer).queryByTestId("admin-screening-preview-edit") !== null).toBe(edit);
    expect(within(footer).queryByTestId("admin-screening-preview-approve") !== null).toBe(review);
    expect(within(footer).queryByTestId("admin-screening-preview-reject") !== null).toBe(review);
    expect(within(footer).queryByTestId("photos-stub")).toBeNull();
    expect(within(footer).queryByTestId("admin-screening-preview-unscreened")).toBeNull();
    if (photos)
      expect(seams.photoProps).toHaveBeenLastCalledWith(
        expect.objectContaining({ listingId: held.id, mayRemove: false, mayAllow: review }),
      );
  },
);

it("SCRN-U1 the queue's pager gets no total until the queue's read has answered", () => {
  seams.queueSuccess = false;
  render(<AdminScreeningPage />);
  expect(seams.pager).toHaveBeenCalled();
  for (const [props] of seams.pager.mock.calls) expect(props.total).toBeUndefined();
});

it("SCRN-U2 a failed name-check read draws the shared notice with Retry, never a zero", () => {
  // PL2 — the count is drawn for a viewer who may call its door.
  seams.permissions = [...seams.permissions, doorPermission("admin_name_check_summary")];
  seams.nameChecks = {
    isLoading: false,
    error: new TypeError("TypeError: Failed to fetch"),
    data: undefined,
    refetch: seams.nameChecksRetry,
  };
  render(<AdminScreeningPage />);
  const failed = screen.getByTestId("admin-screening-name-checks");
  expect(failed).toHaveTextContent("admin.screening.nameChecks.error");
  expect(failed).toHaveAttribute("role", "alert");
  fireEvent.click(screen.getByTestId("admin-screening-name-checks-retry"));
  expect(seams.nameChecksRetry).toHaveBeenCalledTimes(1);
});

it("SCRN-U3 a name-check read that answered keeps its plain line", () => {
  // PL2 — the count is drawn for a viewer who may call its door.
  seams.permissions = [...seams.permissions, doorPermission("admin_name_check_summary")];
  seams.nameChecks = {
    isLoading: false,
    error: null,
    data: { unchecked: 0, oldestSince: null },
    refetch: seams.nameChecksRetry,
  };
  render(<AdminScreeningPage />);
  const line = screen.getByTestId("admin-screening-name-checks");
  expect(line).toHaveTextContent("admin.screening.nameChecks.none");
  expect(line).not.toHaveAttribute("role", "alert");
});

const EXCEPTIONS = doorPermission("admin_screening_exceptions");
function expectNotInReview(withLink: boolean) {
  const line = screen.getByTestId("admin-screening-not-in-review");
  expect(line).toHaveTextContent("admin.screening.notInReview");
  expect(line).toHaveTextContent("admin.screening.queueReread");
  const link = screen.queryByRole("link", { name: "admin.screening.openExceptions" });
  if (withLink) expect(link).toHaveAttribute("href", "/admin/safety/exceptions");
  else expect(link).toBeNull();
}
it("RSL-S1 a single decision refused illegalTransition says the ad left review, closes the dialog and reads the queue again", async () => {
  seams.permissions = [...seams.permissions, EXCEPTIONS];
  seams.decide.mockRejectedValue(new Error("illegalTransition"));
  open(["first"]);
  await waitFor(() => expectNotInReview(true));
  expect(screen.queryByTestId("admin-screening-confirm")).toBeNull();
  expect(seams.refresh).toHaveBeenCalled();
});
it("RSL-S2 a decision of several stops at an illegalTransition with the same line; without the Exceptions read, no link", async () => {
  seams.decide
    .mockResolvedValueOnce(undefined)
    .mockRejectedValueOnce(new Error("illegalTransition"));
  open(["first", "last"]);
  await waitFor(() => expectNotInReview(false));
  expect(seams.decide).toHaveBeenCalledTimes(2);
  expect(screen.queryByTestId("admin-screening-confirm")).toBeNull();
  expect(seams.refresh).toHaveBeenCalled();
});
it("RSL-S3 a reopen address whose ad left the queue says so with Open Exceptions and reads the queue again", async () => {
  seams.permissions = [...seams.permissions, EXCEPTIONS];
  seams.readRow.mockResolvedValue(null);
  render(<AdminScreeningPage openId="gone" />);
  await waitFor(() => expectNotInReview(true));
  expect(seams.refresh).toHaveBeenCalled();
});
it("RSL-S4 the reopen path without the Exceptions read says the line with no link", async () => {
  seams.readRow.mockResolvedValue(null);
  render(<AdminScreeningPage openId="gone" />);
  await waitFor(() => expectNotInReview(false));
});
