import { pageHead } from "@/lib/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { SellerSettingsPage } from "@/features/notices/seller-settings-page";
import { requireSignedIn } from "@/lib/signed-in-route";

/** LS3B (INC-1658, DEC-702) — the Seller Centre's own page, Seller settings; its first section is Notifications. */
export const Route = createFileRoute("/my-listings_/settings")({
  ssr: false,
  beforeLoad: async () => {
    await requireSignedIn("/my-listings/settings");
  },
  head: () => ({
    meta: [
      ...pageHead(
        "head.site.pattern.title",
        "head.sellerSettings.description",
        "head.sellerSettings.title",
        null,
        "Seller settings — ethio.com",
        "Your Seller Centre settings on ethio.com.",
      ).meta,
      { name: "robots", content: "noindex" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  // DEC-258 — this screen shows the member strings layer; the shell's gate loads it first.
  staticData: { strings: ["member"] },
  component: SellerSettingsPage,
});
