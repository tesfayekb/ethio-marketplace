import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { i18nStandIn } from "@/test/i18n-stand-in";

import { DIALOG_FIELD } from "@/components/ui/dialog-look";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";

import type { LocationNode } from "./locations-service";
import { deleteLocation, listLocations, reorderLocations } from "./locations-service";
import {
  LocationDeleteDialog,
  LocationMoveDialog,
  LocationReorderDialog,
} from "./location-verb-dialogs";
import { useAdminLocations } from "./use-locations";

vi.mock("@/i18n", () => ({
  useI18n: () => ({
    ...i18nStandIn(),
    language: "en",
    setLanguage: () => {},
    publicLanguages: [],
  }),
}));

vi.mock("@/components/ui/category-modal", () => ({
  CategoryModal: ({
    children,
    testid,
    footer,
    subject,
    description,
  }: {
    children: ReactNode;
    testid: string;
    footer?: ReactNode;
    subject?: ReactNode;
    description?: string;
  }) => (
    <div data-testid={testid}>
      {description}
      {subject}
      {children}
      {footer}
    </div>
  ),
}));

vi.mock("./locations-service", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./locations-service")>()),
  listLocations: vi.fn(),
  reorderLocations: vi.fn(),
  deleteLocation: vi.fn(),
}));

const guard: GuardFn = (action) => Promise.resolve(action());

function place(id: string, slug: string, displayOrder: number): LocationNode {
  return {
    id,
    parentId: "parent-1",
    level: "city",
    countryCode: "ET",
    regionId: null,
    cityId: null,
    slug,
    nameEn: slug,
    iso: null,
    aliases: [],
    displayOrder,
    centerLat: null,
    centerLng: null,
    isActive: true,
    source: "test",
    path: `Ethiopia › ${slug}`,
    childCount: 0,
    listingCount: 0,
    coverageCount: 0,
    profileDefaultCount: 0,
    depth: 1,
    key: `ethiopia/${slug}`,
  };
}

/** The console page's own read, so the test can count the re-reads. */
function RosterProbe() {
  useAdminLocations("ET");
  return null;
}

describe("LocationReorderDialog (INC-814)", () => {
  it("a save refused notAChild re-reads the roster and drops the unsaved order", async () => {
    const peers = [place("loc-a", "adama", 1), place("loc-b", "bishoftu", 2)];
    vi.mocked(listLocations).mockResolvedValue(peers);
    vi.mocked(reorderLocations).mockRejectedValue({
      message: "notAChild",
      code: "P0001",
      details: null,
      hint: null,
    });

    render(
      <QueryClientProvider
        client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
      >
        <RosterProbe />
        <LocationReorderDialog row={peers[0]!} roster={peers} guard={guard} onClose={() => {}} />
      </QueryClientProvider>,
    );

    // The dialog's open re-read the roster (the probe's first read + the
    // dialog's refresh), then a swap gave the draft order [bishoftu, adama].
    await waitFor(() => expect(vi.mocked(listLocations)).toHaveBeenCalledTimes(2));
    fireEvent.click(screen.getByTestId("location-reorder-up-1"));
    expect(screen.getByTestId("location-reorder-item-0")).toHaveTextContent("bishoftu");

    fireEvent.click(screen.getByTestId("location-reorder-submit"));

    // The refusal is a plain object, not an Error: the branch must still run.
    // (Probe's first read, the dialog's open refresh, the mutation's own
    // settled refresh, then the refusal's re-read.)
    await waitFor(() => expect(vi.mocked(listLocations)).toHaveBeenCalledTimes(4));
    // The unsaved order is dropped: the list shows the read's own order again.
    await waitFor(() =>
      expect(screen.getByTestId("location-reorder-item-0")).toHaveTextContent("adama"),
    );
    expect(screen.getByTestId("location-reorder-item-1")).toHaveTextContent("bishoftu");
  });
});

describe("LocationMoveDialog (turn S6-2)", () => {
  it("LVD-1 the new parent is chosen in the one native select's control look, the panel's field fill included", () => {
    const city = place("loc-a", "adama", 1);
    const region = { ...place("loc-r", "oromia", 1), level: "region" };
    render(
      <QueryClientProvider client={new QueryClient()}>
        <LocationMoveDialog row={city} roster={[city, region]} guard={guard} onClose={() => {}} />
      </QueryClientProvider>,
    );
    const parent = screen.getByTestId("location-move-parent");
    expect(parent.tagName).toBe("SELECT");
    for (const cls of ["md:pointer-fine:h-9", "w-full", ...DIALOG_FIELD.split(/\s+/)])
      expect(parent).toHaveClass(cls);
    expect(parent).not.toHaveClass("bg-background");
    expect(screen.getByRole("option", { name: region.path })).toBeInTheDocument();
  });
});

describe("the move and delete dialogs on the one Field and gate (L3, DEC-339)", () => {
  it("KFP-6 the move's parent sits in the one Field under its label, with no required mark", () => {
    const city = place("loc-a", "adama", 1);
    const region = { ...place("loc-r", "oromia", 1), level: "region" };
    render(
      <QueryClientProvider client={new QueryClient()}>
        <LocationMoveDialog row={city} roster={[city, region]} guard={guard} onClose={() => {}} />
      </QueryClientProvider>,
    );
    const parent = screen.getByTestId("location-move-parent");
    expect(parent).toHaveAttribute("id", "location-move-parent");
    expect(screen.getByLabelText(/admin\.locations\.move\.parent/)).toBe(parent);
    expect(screen.getByTestId("location-move-dialog")).toHaveTextContent(
      "admin.locations.move.hint",
    );
  });

  it("KFP-7 a blank delete confirmation is marked by the gate under its Field and nothing is sent", async () => {
    vi.mocked(deleteLocation).mockReset();
    const city = place("loc-a", "adama", 1);
    render(
      <QueryClientProvider client={new QueryClient()}>
        <LocationDeleteDialog row={city} guard={guard} onClose={() => {}} />
      </QueryClientProvider>,
    );
    fireEvent.click(screen.getByTestId("location-delete-submit"));
    const confirm = screen.getByTestId("location-delete-confirm");
    await waitFor(() => expect(confirm).toHaveAttribute("aria-invalid", "true"));
    expect(screen.getByTestId("form-field-refusal")).toHaveTextContent("post.refusal.required");
    expect(vi.mocked(deleteLocation)).not.toHaveBeenCalled();
  });
});
