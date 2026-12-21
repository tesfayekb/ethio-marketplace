import { pageHead } from "@/lib/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { SellerMessagesPage } from "@/features/messages/seller-messages-page";
import { requireSignedIn } from "@/lib/signed-in-route";
import { UUID_RE } from "@/lib/uuid";

export const Route = createFileRoute("/my-listings_/messages")({
  ssr: false,
  beforeLoad: async () => {
    await requireSignedIn("/my-listings/messages");
  },
  head: () => ({
    meta: [
      ...pageHead(
        "head.site.pattern.title",
        "head.messages.description",
        "nav.messages",
        null,
        "Messages — ethio.com",
        "Your conversations on ethio.com.",
      ).meta,
      { name: "robots", content: "noindex" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  // The conversation the page opens: a conversation id's shape, or the list alone.
  validateSearch: (search: Record<string, unknown>): { c?: string } => {
    const c = typeof search["c"] === "string" ? search["c"].trim() : "";
    return UUID_RE.test(c) ? { c: c.toLowerCase() } : {};
  },
  // DEC-258 — this screen shows the member strings layer; the shell's gate loads it first.
  staticData: { strings: ["member"] },
  component: SellerMessagesPage,
});
