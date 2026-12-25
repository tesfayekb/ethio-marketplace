import { createFileRoute } from "@tanstack/react-router";
import { ShopPage } from "@/features/shops/shop-page";
import { pageHead } from "@/lib/page-head";
import { requireSignedIn } from "@/lib/signed-in-route";
export const Route = createFileRoute("/my-listings_/shop")({
  ssr: false,
  beforeLoad: async () => {
    await requireSignedIn("/my-listings/shop");
  },
  head: () => ({
    meta: [
      ...pageHead(
        "head.site.pattern.title",
        "head.shop.description",
        "shop.title",
        null,
        "Shop — ethio.com",
        "Your shop and its people on ethio.com.",
      ).meta,
      { name: "robots", content: "noindex" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  staticData: { strings: ["member"] },
  component: ShopPage,
});
