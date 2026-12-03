import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import { useEffect } from "react";
import type { ShareAdProps } from "./share-ad";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { i18nStandIn } from "@/test/i18n-stand-in";
const countShare = vi.hoisted(() => vi.fn());
const lifetime = vi.hoisted(() => ({ render: vi.fn(), leave: vi.fn() }));
vi.mock("./share-ad-dialog-lazy", async (original) => {
  const real = await original<typeof import("./share-ad-dialog-lazy")>();
  return {
    LazyShareAdDialog: (
      props: ShareAdProps & { open: boolean; onOpenChange: (open: boolean) => void },
    ) => {
      lifetime.render(props.open);
      useEffect(() => () => lifetime.leave(), []);
      return <real.LazyShareAdDialog {...props} />;
    },
  };
});
vi.mock("./count-view", () => ({ countShare }));
vi.mock("@/i18n", () => ({
  useI18n: () => ({ ...i18nStandIn((key: string) => ownValue(en, key)) }),
}));
import { ShareAd } from "./share-ad";
const props = {
  publicId: "2345678923",
  canonicalPath: "/l/scratch-2345678923",
  title: "Scratch",
  priceText: "100 ETB",
};
const writeText = vi.fn();
beforeEach(() => {
  vi.clearAllMocks();
  writeText.mockResolvedValue(undefined);
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
  Object.defineProperty(navigator, "share", { configurable: true, value: undefined });
});
describe("SH-5 Share sheet", () => {
  it.each(["100 ETB", null])(
    "rows and encoded text for price %s, all five channels counted once",
    async (priceText) => {
      render(<ShareAd {...props} priceText={priceText} />);
      fireEvent.click(screen.getByTestId("listing-share-open"));
      await screen.findByTestId("listing-share-copy");
      const url = window.location.origin + props.canonicalPath;
      const text =
        priceText === null
          ? `Scratch on ethio.com: ${url}`
          : `Scratch — 100 ETB on ethio.com: ${url}`;
      expect(screen.getByTestId("listing-share-telegram").getAttribute("href")).toBe(
        `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text.replace(/: .*$/, ""))}`,
      );
      expect(screen.getByTestId("listing-share-whatsapp")).toHaveAttribute(
        "href",
        `https://wa.me/?text=${encodeURIComponent(text)}`,
      );
      expect(screen.getByTestId("listing-share-facebook")).toHaveAttribute(
        "href",
        `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
      );
      expect(
        Array.from(
          screen.getByRole("dialog").querySelectorAll('[data-testid^="listing-share-"]'),
        ).map((n) => n.getAttribute("data-testid")),
      ).toEqual([
        "listing-share-telegram",
        "listing-share-whatsapp",
        "listing-share-facebook",
        "listing-share-copy",
        "listing-share-qr",
      ]);
      // Avoid navigation while retaining the channel tap.
      for (const channel of ["telegram", "whatsapp", "facebook"] as const) {
        const link = screen.getByTestId(`listing-share-${channel}`);
        link.addEventListener("click", (e) => e.preventDefault());
        fireEvent.click(link);
      }
      fireEvent.click(screen.getByTestId("listing-share-copy"));
      await waitFor(() =>
        expect(screen.getByTestId("listing-share-status")).toHaveAttribute("data-state", "copied"),
      );
      expect(writeText).toHaveBeenCalledExactlyOnceWith(url);
      fireEvent.click(screen.getByTestId("listing-share-qr"));
      expect(screen.getByTestId("listing-share-qr-image")).toHaveAttribute(
        "src",
        `/l/${props.publicId}/qr.svg`,
      );
      expect(screen.getByTestId("listing-share-qr-download")).toHaveAttribute(
        "download",
        `ethio-${props.publicId}-qr.svg`,
      );
      expect(countShare.mock.calls).toEqual(
        ["telegram", "whatsapp", "facebook", "copy", "qr"].map((c) => [props.publicId, c]),
      );
      expect(screen.queryByTestId("listing-share-more")).toBeNull();
    },
  );
  it("copy failure is visible; native sharing exists only when supported and is not counted", async () => {
    const share = vi.fn().mockRejectedValue(new Error("dismissed"));
    Object.defineProperty(navigator, "share", { configurable: true, value: share });
    writeText.mockRejectedValue(new Error("denied"));
    render(<ShareAd {...props} />);
    fireEvent.click(screen.getByTestId("listing-share-open"));
    await screen.findByTestId("listing-share-copy");
    fireEvent.click(screen.getByTestId("listing-share-copy"));
    await waitFor(() =>
      expect(screen.getByTestId("listing-share-status")).toHaveAttribute("data-state", "failed"),
    );
    fireEvent.click(screen.getByTestId("listing-share-more"));
    expect(share).toHaveBeenCalledExactlyOnceWith({
      title: "Scratch",
      text: "Scratch — 100 ETB on ethio.com",
      url: window.location.origin + props.canonicalPath,
    });
    expect(countShare).toHaveBeenCalledExactlyOnceWith(props.publicId, "copy");
  });
});

describe("D224 the caller-opened way", () => {
  it("renders no opener of its own and opens the sheet with the right address", async () => {
    const onOpenChange = vi.fn();
    render(<ShareAd {...props} open onOpenChange={onOpenChange} />);
    expect(screen.queryByTestId("listing-share-open")).toBeNull();
    const url = window.location.origin + props.canonicalPath;
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    expect(screen.getByTestId("listing-share-telegram").getAttribute("href")).toContain(
      encodeURIComponent(url),
    );
    fireEvent.click(screen.getByTestId("listing-share-copy"));
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("closed stays closed and the close path reports to the caller", async () => {
    const onOpenChange = vi.fn();
    const { rerender } = render(<ShareAd {...props} open={false} onOpenChange={onOpenChange} />);
    expect(screen.queryByTestId("listing-share-open")).toBeNull();
    expect(screen.queryByRole("dialog")).toBeNull();
    rerender(<ShareAd {...props} open onOpenChange={onOpenChange} />);
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    fireEvent.keyDown(document.body, { key: "Escape" });
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("the default way is unchanged: its own opener opens the sheet", async () => {
    render(<ShareAd {...props} />);
    expect(screen.queryByRole("dialog")).toBeNull();
    fireEvent.click(screen.getByTestId("listing-share-open"));
    await screen.findByTestId("listing-share-copy");
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
  });
});

describe("Sage S5 the ghost opener's ink", () => {
  it("SH-6 takes the ad page's accent, the site green by default", () => {
    const { unmount } = render(<ShareAd {...props} />);
    expect(screen.getByTestId("listing-share-open")).toHaveClass("text-primary");
    unmount();
    render(<ShareAd {...props} ink="text-tier-premium-ink" />);
    expect(screen.getByTestId("listing-share-open")).toHaveClass("text-tier-premium-ink");
    expect(screen.getByTestId("listing-share-open")).not.toHaveClass("text-primary");
  });
});

it("DP-U23 the once-opened Share stays mounted closed and resets its content on reopening", async () => {
  render(<ShareAd {...props} />);
  const opener = screen.getByTestId("listing-share-open");
  opener.focus();
  fireEvent.click(opener);
  await screen.findByTestId("listing-share-copy");
  fireEvent.click(screen.getByTestId("listing-share-qr"));
  expect(screen.getByTestId("listing-share-qr-image")).toBeInTheDocument();
  fireEvent.keyDown(document.body, { key: "Escape" });
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  await waitFor(() => expect(opener).toHaveFocus());
  expect(lifetime.render).toHaveBeenLastCalledWith(false);
  expect(lifetime.leave).not.toHaveBeenCalled();
  fireEvent.click(opener);
  await screen.findByTestId("listing-share-copy");
  expect(screen.queryByTestId("listing-share-qr-image")).toBeNull();
});

it("UFP-36 the QR code's Download is a link to the ad's QR file, saved under the ad's number uf:S2.11", async () => {
  render(<ShareAd {...props} />);
  fireEvent.click(screen.getByTestId("listing-share-open"));
  fireEvent.click(await screen.findByTestId("listing-share-qr"));
  const download = screen.getByRole("link", { name: en["adPage.share.download"] });
  expect(download).toHaveAttribute("data-testid", "listing-share-qr-download");
  expect(download).toHaveAttribute("href", `/l/${props.publicId}/qr.svg`);
  expect(download).toHaveAttribute("download", `ethio-${props.publicId}-qr.svg`);
});

it("UFP-15 Copy link says the link was copied, or that it could not be copied uf:S2.12", async () => {
  render(<ShareAd {...props} />);
  fireEvent.click(screen.getByTestId("listing-share-open"));
  fireEvent.click(await screen.findByTestId("listing-share-copy"));
  expect(await screen.findByRole("status")).toHaveTextContent(en["adPage.share.copied"]);
  writeText.mockRejectedValue(new Error("denied"));
  fireEvent.click(screen.getByTestId("listing-share-copy"));
  await waitFor(() =>
    expect(screen.getByTestId("listing-share-status")).toHaveTextContent(
      en["adPage.share.copyFailed"],
    ),
  );
});
