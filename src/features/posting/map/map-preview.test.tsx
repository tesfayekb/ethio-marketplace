import { cleanup, render, screen, waitFor } from "@testing-library/react";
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
    // Real Leaflet creates the container and marker DOM; no network tiles are needed.
    loadLeaflet: async () => ({
      ...(await real.loadLeaflet()),
      // jsdom has no SVG renderer; circle geometry is outside this accessibility proof.
      circle: () => ({ addTo: vi.fn() }),
    }),
    loadTilePlan: async () => ({ plan: real.OSM_PLAN, reason: null }),
    addTileLayers: () => [],
  };
});

import { MapPreview } from "./map-preview";

it("MPR-1 the still map is a named image with no focusable children after Leaflet draws it", async () => {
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
        render(<MapPreview lat={9.0054} lng={38.7636} precision={precision} audience={audience} />);
        const map = screen.getByRole("img", { name: words[key] });
        await waitFor(() => expect(map).toHaveAttribute("data-zoom"));
        if (precision === "exact") expect(map.querySelector(".leaflet-marker-icon")).not.toBeNull();
        expect(
          map.querySelectorAll(
            'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"]), [contenteditable="true"]',
          ),
        ).toHaveLength(0);
        expect(screen.queryByTestId("map-failed")).not.toBeInTheDocument();
        cleanup();
      }
    }
  }
});
