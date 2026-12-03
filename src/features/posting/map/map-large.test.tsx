import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { en } from "@/i18n/locales/en";
import { am } from "@/i18n/locales/am";
import { ownValue } from "@/lib/own-key";
import { i18nStandIn } from "@/test/i18n-stand-in";

const language = vi.hoisted(() => ({ amharic: false }));
vi.mock("@/i18n", () => ({
  useI18n: () => ({ ...i18nStandIn((key: string) => ownValue(language.amharic ? am : en, key)) }),
}));
vi.mock("./leaflet", async (original) => {
  const real = await original<typeof import("./leaflet")>();
  return {
    ...real,
    loadLeaflet: async () => ({
      ...(await real.loadLeaflet()),
      circle: () => ({ addTo: vi.fn() }),
    }),
    loadTilePlan: async () => ({ plan: real.OSM_PLAN, reason: null }),
    addTileLayers: () => [],
  };
});

import { MapLarge } from "./map-large";

it("MPR-2 the large map is a named group that exposes its real zoom controls", async () => {
  for (const amharic of [false, true]) {
    language.amharic = amharic;
    for (const audience of ["seller", "buyer"] as const) {
      for (const precision of ["exact", "approx"] as const) {
        const words = amharic ? am : en;
        const key =
          audience === "buyer"
            ? precision === "approx"
              ? "adPage.map.approx"
              : "adPage.map.label"
            : precision === "approx"
              ? "post.pin.previewApprox"
              : "post.pin.previewExact";
        render(<MapLarge lat={9.0054} lng={38.7636} precision={precision} audience={audience} />);
        const map = screen.getByRole("group", { name: words[key] });
        await waitFor(() => expect(map).toHaveAttribute("data-zoom"));
        const zoom = within(map).getAllByRole("button");
        expect(zoom).toHaveLength(2);
        for (const control of zoom) {
          control.focus();
          expect(control).toHaveFocus();
        }
        expect(map.tabIndex).toBe(0);
        expect(screen.queryByTestId("map-large-failed")).not.toBeInTheDocument();
        cleanup();
      }
    }
  }
});
