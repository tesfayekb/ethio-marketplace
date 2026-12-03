import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { i18nStandIn } from "@/test/i18n-stand-in";

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { DIALOG_LAYER, SCREEN_PANEL } from "@/components/ui/dialog-look";

import type { GalleryPhoto } from "../photo-links";

import { PhotoGallery } from "./photo-gallery";

vi.mock("@/i18n", () => ({
  useI18n: () => ({
    ...i18nStandIn(),
    language: "en",
    setLanguage: () => {},
    entities: {},
  }),
}));

const link = (id: string, size: string) =>
  `https://staging.example/storage/v1/object/sign/listing-photos/default/u/l/${id}/${size}.webp?token=t`;

/** A photo stored before the middle size (D162): the page offers its cover. */
const photo = (id: string): GalleryPhoto => ({
  id,
  main: link(id, "card"),
  middle: null,
  large: link(id, "cover"),
  thumb: link(id, "thumb"),
});

const THREE = [photo("p1"), photo("p2"), photo("p3")];

function mainImage() {
  const image = screen.getByTestId("gallery-main").querySelector("img");
  expect(image).not.toBeNull();
  return image!;
}

/** A finger (or a mouse) pressed at one x and lifted at another, as the page sees it. */
function drag(element: HTMLElement, fromX: number, toX: number) {
  fireEvent.pointerDown(element, { clientX: fromX, clientY: 100, pointerType: "touch" });
  fireEvent.pointerUp(element, { clientX: toX, clientY: 100, pointerType: "touch" });
}

/**
 * D161 (the operator, 2026-10-13) — the listing's photos as a gallery: the photo
 * shown large, the thumbnails beside or under it, a swipe and the arrows to
 * move, and a full-screen viewer on a tap.
 */
describe("PhotoGallery (D161)", () => {
  it("GAL-1 one photo: no arrows, no counter, no thumbnails; a tap opens the viewer (the one dialog's screen, on the viewer layer) at the cover size, and Close gives the focus back to the photo", async () => {
    render(<PhotoGallery photos={[photo("p1")]} />);
    expect(mainImage()).toHaveAttribute("src", link("p1", "card"));
    expect(mainImage()).toHaveAttribute(
      "srcset",
      `${link("p1", "card")} 480w, ${link("p1", "cover")} 1600w`,
    );
    expect(screen.queryByTestId("gallery-previous")).toBeNull();
    expect(screen.queryByTestId("gallery-count")).toBeNull();
    expect(screen.queryByTestId("gallery-thumbs")).toBeNull();

    // A browser's click focuses the button it presses; jsdom's does not.
    const main = screen.getByTestId("gallery-main");
    main.focus();
    fireEvent.click(main);
    const viewer = await screen.findByTestId("gallery-viewer");
    expect(viewer).toHaveAttribute("role", "dialog");
    expect(viewer).toHaveAttribute("data-dialog-panel");
    expect(viewer).toHaveClass(...SCREEN_PANEL.split(/\s+/).filter(Boolean), DIALOG_LAYER.viewer);
    expect(within(viewer).getByTestId("gallery-viewer-image")).toHaveAttribute(
      "src",
      link("p1", "cover"),
    );
    expect(within(viewer).queryByTestId("gallery-viewer-thumbs")).toBeNull();
    fireEvent.click(within(viewer).getByTestId("gallery-viewer-close"));
    await waitFor(() => expect(screen.queryByTestId("gallery-viewer")).toBeNull());
    await waitFor(() => expect(main).toHaveFocus());
  });

  it("GAL-2 several photos: a counter, a thumbnail each at its thumb size; a thumbnail shows its photo; the arrows stop at the ends", () => {
    render(<PhotoGallery photos={THREE} />);
    expect(screen.getByTestId("gallery-count")).toHaveTextContent("1 / 3");
    const thumbs = screen.getAllByTestId("gallery-thumb");
    expect(thumbs).toHaveLength(3);
    expect(thumbs[1]!.querySelector("img")).toHaveAttribute("src", link("p2", "thumb"));
    expect(thumbs[0]).toHaveAttribute("aria-current", "true");
    expect(screen.getByTestId("gallery-previous")).toBeDisabled();
    // The button is named by what it does and described by the photo's place.
    expect(screen.getByTestId("gallery-main")).toHaveAccessibleName("post.gallery.enlarge");
    expect(screen.getByTestId("gallery-main")).toHaveAccessibleDescription(
      "post.preview.photoCount",
    );

    fireEvent.click(thumbs[2]!);
    expect(screen.getByTestId("gallery-count")).toHaveTextContent("3 / 3");
    expect(mainImage()).toHaveAttribute("src", link("p3", "card"));
    expect(screen.getAllByTestId("gallery-thumb")[2]).toHaveAttribute("aria-current", "true");
    expect(screen.getAllByTestId("gallery-thumb")[0]).not.toHaveAttribute("aria-current");
    expect(screen.getByTestId("gallery-next")).toBeDisabled();

    fireEvent.click(screen.getByTestId("gallery-previous"));
    expect(screen.getByTestId("gallery-count")).toHaveTextContent("2 / 3");
    expect(screen.getByTestId("gallery-next")).toBeEnabled();
  });

  it("GAL-3 a swipe moves one photo and opens nothing; a short tap opens the viewer; a swipe past the end stays", () => {
    render(<PhotoGallery photos={THREE} />);
    const main = screen.getByTestId("gallery-main");

    drag(main, 300, 200);
    fireEvent.click(main);
    expect(screen.getByTestId("gallery-count")).toHaveTextContent("2 / 3");
    expect(screen.queryByTestId("gallery-viewer")).toBeNull();

    drag(main, 200, 300);
    fireEvent.click(main);
    expect(screen.getByTestId("gallery-count")).toHaveTextContent("1 / 3");
    drag(main, 200, 300);
    expect(screen.getByTestId("gallery-count")).toHaveTextContent("1 / 3");

    // An up-and-down move is the page scrolling, not a swipe, and not a tap.
    fireEvent.pointerDown(main, { clientX: 200, clientY: 100, pointerType: "touch" });
    fireEvent.pointerUp(main, { clientX: 230, clientY: 260, pointerType: "touch" });
    fireEvent.click(main);
    expect(screen.getByTestId("gallery-count")).toHaveTextContent("1 / 3");
    expect(screen.queryByTestId("gallery-viewer")).toBeNull();

    drag(main, 200, 203);
    fireEvent.click(main);
    expect(screen.getByTestId("gallery-viewer")).toBeInTheDocument();
  });

  it("GAL-4 the viewer inside a sheet: it takes the focus, arrow keys and its arrows move, a double click zooms, and Escape closes the viewer only (the primitive's layer stack)", async () => {
    // The preview sheet is the one dialog's screen variant too.
    const sheetClose = vi.fn();
    render(
      <Dialog open onOpenChange={sheetClose}>
        <DialogContent variant="screen" aria-describedby={undefined}>
          <DialogTitle>t</DialogTitle>
          <PhotoGallery photos={THREE} />
        </DialogContent>
      </Dialog>,
    );
    const main = await screen.findByTestId("gallery-main");
    main.focus();
    fireEvent.click(main);
    const viewer = await screen.findByTestId("gallery-viewer");
    await waitFor(() => expect(viewer).toHaveFocus());
    expect(within(viewer).getAllByTestId("gallery-thumb")).toHaveLength(3);

    fireEvent.keyDown(document.activeElement ?? document.body, { key: "ArrowRight" });
    expect(within(viewer).getByTestId("gallery-viewer-count")).toHaveTextContent("2 / 3");
    fireEvent.click(within(viewer).getByTestId("gallery-viewer-next"));
    expect(within(viewer).getByTestId("gallery-viewer-count")).toHaveTextContent("3 / 3");
    expect(within(viewer).getByTestId("gallery-viewer-image")).toHaveAttribute(
      "src",
      link("p3", "cover"),
    );
    fireEvent.keyDown(document.activeElement ?? document.body, { key: "ArrowLeft" });
    expect(within(viewer).getByTestId("gallery-viewer-count")).toHaveTextContent("2 / 3");

    const image = within(viewer).getByTestId("gallery-viewer-image");
    expect(image).not.toHaveClass("scale-200");
    fireEvent.doubleClick(image);
    expect(image).toHaveClass("scale-200");
    // A zoomed photo is panned, not swiped away.
    drag(image, 300, 100);
    expect(within(viewer).getByTestId("gallery-viewer-count")).toHaveTextContent("2 / 3");

    fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" });
    await waitFor(() => expect(screen.queryByTestId("gallery-viewer")).toBeNull());
    expect(sheetClose).not.toHaveBeenCalled();
    expect(screen.getByTestId("gallery-count")).toHaveTextContent("2 / 3");
    await waitFor(() => expect(main).toHaveFocus());
  });
});

/**
 * D158 (bundle 13 turn 6) — a photo held while photo screening was off is marked
 * in staff's preview only; a buyer's or the seller's gallery shows no mark.
 */
describe("PhotoGallery — a held photo (D158)", () => {
  it("GAL-5 staff's preview marks the held photo it shows, and only when asked", () => {
    const held: GalleryPhoto = { ...photo("p2"), unscreened: true };
    const { unmount } = render(<PhotoGallery photos={[photo("p1"), held]} markUnscreened />);
    expect(screen.queryByTestId("gallery-unscreened")).toBeNull();
    fireEvent.click(screen.getByTestId("gallery-next"));
    expect(screen.getByTestId("gallery-unscreened").textContent).toBe("post.gallery.unscreened");
    unmount();

    render(<PhotoGallery photos={[held]} />);
    expect(screen.queryByTestId("gallery-unscreened")).toBeNull();
  });

  it("GAL-7 a photo the check judged is marked as waiting for review (bundle 16 turn 4b, D178)", () => {
    const judged: GalleryPhoto = { ...photo("p3"), unscreened: true, inReview: true };
    render(<PhotoGallery photos={[judged]} markUnscreened />);
    expect(screen.getByTestId("gallery-unscreened").textContent).toBe("post.gallery.inReview");
  });
});

/**
 * D162 (the operator, 2026-10-13: "Add a middle size") — the page's photo is
 * drawn from the card or the middle size; the full size is fetched for the
 * full-screen viewer only.
 */
describe("PhotoGallery — the thumbnails' strip (INC-717, INC-720)", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "ResizeObserver",
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    );
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("GAL-8 moving to the tenth photo keeps its thumbnail inside the strip; the page never scrolls", () => {
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
    const ten = Array.from({ length: 10 }, (_, i) => photo(`p${i + 1}`));
    render(<PhotoGallery photos={ten} />);
    const strip = screen.getByTestId("gallery-thumbs");
    // jsdom measures nothing: the strip shows two thumbnails of a hundred each.
    Object.defineProperty(strip, "clientWidth", { configurable: true, value: 200 });
    Object.defineProperty(strip, "scrollWidth", { configurable: true, value: 1000 });
    Object.defineProperty(strip, "scrollLeft", { configurable: true, writable: true, value: 0 });
    [...strip.children].forEach((li, i) => {
      Object.defineProperty(li, "offsetLeft", { configurable: true, value: i * 100 });
      Object.defineProperty(li, "offsetWidth", { configurable: true, value: 100 });
    });

    for (let step = 0; step < 9; step++) fireEvent.click(screen.getByTestId("gallery-next"));
    expect(screen.getByTestId("gallery-count")).toHaveTextContent("10 / 10");
    // The tenth thumbnail (offset 900, 100 wide) lies fully inside the strip.
    expect(strip.scrollLeft).toBe(900 + 100 - 200);
    expect(900).toBeGreaterThanOrEqual(strip.scrollLeft);
    expect(900 + 100).toBeLessThanOrEqual(strip.scrollLeft + 200);
    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  it("GAL-9 the viewer's row is centred safely, so its first photos stay reachable (INC-720)", () => {
    render(<PhotoGallery photos={THREE} />);
    fireEvent.click(screen.getByTestId("gallery-main"));
    const row = screen.getByTestId("gallery-viewer-thumbs");
    expect(row).toHaveClass("justify-center-safe");
    expect(row.className).not.toMatch(/(?:^|\s)justify-center(?:\s|$)/);
  });

  it("GAL-10 fill: the gallery grows to its card's height from 32rem; without it nothing changes (DEC-197)", () => {
    const { unmount } = render(<PhotoGallery photos={THREE} fill />);
    expect(screen.getByTestId("listing-detail-gallery")).toHaveClass("@min-[32rem]:h-full");
    expect(screen.getByTestId("gallery-main").parentElement).toHaveClass("@min-[32rem]:flex-col");
    const filledImage = mainImage();
    expect(filledImage).toHaveClass("@min-[32rem]:object-top");
    expect(screen.getByTestId("gallery-thumbs").parentElement).toHaveClass(
      "@min-[32rem]:self-start",
    );
    unmount();

    render(<PhotoGallery photos={THREE} />);
    expect(screen.getByTestId("listing-detail-gallery")).not.toHaveClass("@min-[32rem]:h-full");
    expect(mainImage()).toHaveClass("@min-[32rem]:object-top");
  });

  it("GAL-11 the tier's flag sits in its own measured corner over the main photo; without one nothing is drawn (Sage S5)", () => {
    const { unmount } = render(<PhotoGallery photos={THREE} />);
    expect(screen.queryByTestId("gallery-flag")).toBeNull();
    unmount();
    render(<PhotoGallery photos={THREE} flag={<span data-testid="scratch-flag" />} />);
    const corner = screen.getByTestId("gallery-flag");
    expect(corner).toHaveClass("@container", "pointer-events-none", "absolute", "inset-0");
    expect(within(corner).getByTestId("scratch-flag")).toBeInTheDocument();
    expect(corner.parentElement).toBe(screen.getByTestId("gallery-main").parentElement);
    expect(screen.getByTestId("gallery-main").parentElement).not.toHaveClass("@container");
  });

  it("GAL-12 the ribbon takes the tier's palette; its band is clipped to the photo's corners and its caps are not (Sage S5)", () => {
    render(<PhotoGallery photos={THREE} ribbon="Reserved" palette="gold" />);
    const band = screen.getByTestId("listing-ribbon");
    expect(band).toHaveAttribute("data-ribbon", "gold");
    expect(band.parentElement).toHaveClass("overflow-hidden", "rounded-row");
    const ends = screen.getByTestId("listing-ribbon-ends");
    expect(ends).toHaveAttribute("data-ribbon", "gold");
    expect(ends.closest(".overflow-hidden")).toBeNull();
    expect(screen.getByTestId("gallery-main")).not.toContainElement(ends);
  });

  it("GAL-13 the chosen thumbnail takes the tier's edge and the others a hairline; the photo and arrows wear the Sage frame (Sage S5)", () => {
    render(<PhotoGallery photos={THREE} thumbOn="border-gold" />);
    const [first, second] = screen.getAllByTestId("gallery-thumb");
    expect(first).toHaveClass("rounded-thumb", "border-gold");
    expect(first).not.toHaveClass("border-primary");
    expect(second).toHaveClass("rounded-thumb", "border-transparent", "outline-hairline");
    expect(screen.getByTestId("gallery-main")).toHaveClass("rounded-row", "bg-photo-empty");
    expect(screen.getByTestId("gallery-next")).toHaveClass("bg-card/92", "shadow-arrow");
    fireEvent.click(second);
    expect(second).toHaveClass("border-gold");
    expect(first).toHaveClass("border-transparent");
  });
});

describe("PhotoGallery — the middle size (D162)", () => {
  it("GAL-6 a photo with a middle size offers the card and the middle size, never the cover; the viewer draws the cover", () => {
    const withMiddle: GalleryPhoto = { ...photo("p1"), middle: link("p1", "mid") };
    render(<PhotoGallery photos={[withMiddle, photo("p2")]} />);
    expect(mainImage()).toHaveAttribute("src", link("p1", "card"));
    expect(mainImage()).toHaveAttribute(
      "srcset",
      `${link("p1", "card")} 480w, ${link("p1", "mid")} 960w`,
    );
    fireEvent.click(screen.getByTestId("gallery-main"));
    expect(screen.getByTestId("gallery-viewer-image")).toHaveAttribute("src", link("p1", "cover"));
    fireEvent.click(screen.getByTestId("gallery-viewer-close"));
    // A photo stored before the middle size keeps the cover in its page sizes.
    fireEvent.click(screen.getByTestId("gallery-next"));
    expect(mainImage()).toHaveAttribute(
      "srcset",
      `${link("p2", "card")} 480w, ${link("p2", "cover")} 1600w`,
    );
  });
});

describe("PhotoGallery — each size's real width (INC-1122)", () => {
  it("GSW-1 a portrait photo declares its variants' real widths, narrower than their long edges", () => {
    const portrait: GalleryPhoto = {
      ...photo("p1"),
      middle: link("p1", "mid"),
      width: 3000,
      height: 4000,
    };
    render(<PhotoGallery photos={[portrait]} />);
    expect(mainImage()).toHaveAttribute(
      "srcset",
      `${link("p1", "card")} 360w, ${link("p1", "mid")} 720w`,
    );
  });

  it("GSW-2 a landscape photo declares its long edges as its widths", () => {
    const landscape: GalleryPhoto = {
      ...photo("p1"),
      middle: link("p1", "mid"),
      width: 4000,
      height: 3000,
    };
    render(<PhotoGallery photos={[landscape]} />);
    expect(mainImage()).toHaveAttribute(
      "srcset",
      `${link("p1", "card")} 480w, ${link("p1", "mid")} 960w`,
    );
  });
});
