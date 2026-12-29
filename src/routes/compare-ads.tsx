import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { getCookie, getRequest } from "@tanstack/react-start/server";

import { readIds } from "@/features/compare/compare-list";
import { ComparePage, type ComparedAd } from "@/features/compare/compare-page";
import { LANGUAGE_STAR_COOKIE } from "@/i18n";
import { pageHead } from "@/lib/page-head";
import { CompareInputSchema } from "@/lib/schemas/server-fns";

/**
 * L5K — each ad through the ad page's own public read (src/server/ad-page.ts), so a hidden,
 * removed or unpublished ad is never shown and the ad page's limit by address counts every one.
 */
const readComparedFn = createServerFn({ method: "GET" })
  .validator(CompareInputSchema)
  .handler(async ({ data }): Promise<ComparedAd[]> => {
    const { readAdPage } = await import("@/server/ad-page");
    const ids = readIds(data.ads.split(","));
    const request = getRequest();
    const language = getCookie(LANGUAGE_STAR_COOKIE) ?? null;
    const answers = await Promise.all(ids.map((id) => readAdPage(request, id, language)));
    return ids.map((id, at) => ({ id, ...(answers[at] ?? { kind: "gone" as const }) }));
  });

export const Route = createFileRoute("/compare-ads")({
  validateSearch: (search): { ads?: string } =>
    typeof search["ads"] === "string" ? { ads: search["ads"].slice(0, 200) } : {},
  loaderDeps: ({ search }) => ({ ads: search.ads ?? "" }),
  loader: ({ deps }) => (deps.ads === "" ? [] : readComparedFn({ data: { ads: deps.ads } })),
  head: () => ({
    meta: [
      ...pageHead("head.site.pattern.title", "head.compare.description", "compare.title").meta,
      { name: "robots", content: "noindex" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  // DEC-258 — this screen shows the member strings layer; the shell's gate loads it first.
  staticData: { strings: ["member"] },
  component: CompareRoute,
});

function CompareRoute() {
  return <ComparePage ads={Route.useLoaderData()} />;
}
