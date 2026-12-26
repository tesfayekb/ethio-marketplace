import { pageHead, searchRobots } from "@/lib/page-head";
import { createFileRoute } from "@tanstack/react-router";

import { Suspense } from "react";

import { Feed } from "@/components/marketplace/feed";
import { FeedFallback } from "@/components/marketplace/feed-fallback";

export const Route = createFileRoute("/")({
  head: ({ match }) => ({
    meta: [
      ...pageHead("head.home.title", "head.home.description").meta,
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      ...searchRobots(match.search),
    ],
  }),
  component: Index,
});

function Index() {
  // D234 S6 — the feed reads the server's first page as the page streams: the shell
  // is sent at once, the feed's cards follow in the same response.
  return (
    <Suspense fallback={<FeedFallback />}>
      <Feed />
    </Suspense>
  );
}
