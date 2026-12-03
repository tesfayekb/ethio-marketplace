import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { i18nStandIn } from "@/test/i18n-stand-in";

/**
 * INC-1468 — the seller's Edit (`textMode === "form"`): a street typed inside the map sheet is
 * the form's, as the step's own street field is, and the sheet's Save gives the pin's door the
 * lines it holds; when posting (`"door"`) the typed street rides with the pin. Seams mocked at
 * their boundaries, as in step-where-pin-failure.test.tsx; the sheet is a stand-in with a street
 * input and a Save button.
 */
const door = vi.hoisted(() => ({ clear: vi.fn(), save: vi.fn() }));
const STORED = { street: "Bole road", directions: "Blue gate" };

vi.mock("@/components/shell/location-data", () => ({
  readAreaCookie: () => ({ country: "ET", id: "c1" }),
  resolveGuess: () => null,
  anchorOf: () => null,
  useOpenMarkets: () => ({ markets: [], isLoading: false, failed: false }),
  useCountryTree: (country: string | null) => ({
    nodes: [],
    loadedCountry: country,
    isLoading: false,
    failed: false,
  }),
}));
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => ({
    ...i18nStandIn((key: string) => ownValue(en, key)),
    entities: {},
    language: "en",
  }),
}));
vi.mock("./map/map-preview", () => {
  throw new Error("offline: the map's code did not download");
});
vi.mock("./map/map-pin-dropper", () => ({
  MapPinDropper: ({
    note,
    onNote,
    onSave,
  }: {
    note: string;
    onNote: (value: string) => void;
    onSave: (value: { lat: number; lng: number; precision: string; zoom: number }) => unknown;
  }) => (
    <div>
      <input
        data-testid="stand-in-street"
        value={note}
        onChange={(event) => onNote(event.target.value)}
      />
      <button
        type="button"
        onClick={() => void onSave({ lat: 9.01, lng: 38.76, precision: "exact", zoom: 16 })}
      >
        stand-in save
      </button>
    </div>
  ),
}));
vi.mock("@/lib/on-demand-failure", async (original) => ({
  ...(await original<typeof import("@/lib/on-demand-failure")>()),
  reportOnDemandFailure: vi.fn(),
}));
vi.mock("./posting-service", async (original) => ({
  ...(await original<typeof import("./posting-service")>()),
  clearPinAnswer: door.clear,
  savePin: door.save,
  readLastListingPlaces: vi.fn(async () => null),
  readSellerPlace: vi.fn(async () => null),
  readPlaceText: vi.fn(async () => ({ ...STORED })),
  readPlaceFacts: vi.fn(async () => []),
}));

const { StepWhere } = await import("./step-where");

async function draw(textMode: "door" | "form", onTextChange = vi.fn()) {
  render(
    <StepWhere
      coverage={[]}
      refusals={[]}
      onChange={() => undefined}
      listingId="e2e-scratch-listing"
      pin={{ lat: 9.0054, lng: 38.7636, precision: "approx", street: STORED.street }}
      textMode={textMode}
      onTextChange={onTextChange}
    />,
  );
  await act(async () => {
    await Promise.resolve();
  });
  return onTextChange;
}

async function typeInSheet(street: string) {
  fireEvent.click(screen.getByTestId("post-where-pin-open"));
  const input = await screen.findByTestId("stand-in-street");
  fireEvent.change(input, { target: { value: street } });
  fireEvent.click(screen.getByRole("button", { name: "stand-in save" }));
}

describe("INC-1468 — the Edit's place step keeps the map sheet's street on the form", () => {
  beforeEach(() => {
    door.clear.mockReset().mockResolvedValue({ ok: true });
    door.save.mockReset().mockResolvedValue({ ok: true });
  });

  it("SWEP-1 in the Edit a typed street reaches onTextChange with the stored directions; Save restates the stored lines", async () => {
    const onTextChange = await draw("form");
    await typeInSheet("Kazanchis");
    expect(onTextChange).toHaveBeenCalledWith({
      street: "Kazanchis",
      directions: STORED.directions,
    });
    await waitFor(() => expect(door.save).toHaveBeenCalledTimes(1));
    expect(door.save.mock.calls[0]?.[4]).toEqual(STORED);
  });

  it("SWEP-2 when posting the typed street rides with the pin and onTextChange is not called", async () => {
    const onTextChange = await draw("door");
    await typeInSheet("Kazanchis");
    await waitFor(() => expect(door.save).toHaveBeenCalledTimes(1));
    expect(door.save.mock.calls[0]?.[4]).toEqual({
      street: "Kazanchis",
      directions: STORED.directions,
    });
    expect(onTextChange).not.toHaveBeenCalled();
  });

  it("SWEP-3 in the Edit, Remove clears the street and restates the stored directions", async () => {
    await draw("form");
    fireEvent.click(screen.getByTestId("post-pin-remove"));
    await waitFor(() =>
      expect(door.clear).toHaveBeenCalledWith("e2e-scratch-listing", {
        street: null,
        directions: STORED.directions,
      }),
    );
  });
});
