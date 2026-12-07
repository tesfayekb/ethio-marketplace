import { pageHead } from "@/lib/page-head";
import { createFileRoute, useNavigate } from "@tanstack/react-router";

import { editSearch } from "@/features/posting/edit-box-search";
import { EditWizard } from "@/features/posting/wizard";
import { requireSignedIn } from "@/lib/signed-in-route";

/**
 * Bundle 17 turn 2 (D194) — `/my-listings/<id>/edit`: THE EDIT IS THE WIZARD.
 * The seller's Edit (a row's menu, the ad page's bar) opens the posting wizard
 * in edit mode on its Review step: every section with its Edit link but the
 * Category, each step saving on Next through `edit_my_listing` and coming back
 * to the Review, Done returning to the ad's page. The stacked boxes of bundle
 * 16 (turns R2, E2b) are gone with it.
 *
 * Signed-in only, with the sign-in standard of `/post` (D20): a signed-out
 * visitor goes to sign in and comes back here. `ssr: false` for the same reason
 * as `/post` — the session lives in the browser. The door stays the authority:
 * another seller's ad answers "not yours" whatever the address says, and a
 * draft's address is `/post/<id>` (the row's own link), never this one.
 *
 * The second trailing underscore (`$listingId_`) keeps this screen its own leaf
 * instead of a child rendered inside the ad's page (which draws no <Outlet />).
 */
export const Route = createFileRoute("/my-listings_/$listingId_/edit")({
  ssr: false,
  // Stage 2 part C — `box`: the box a screening reason's Fix it names, one of five; anything else dropped.
  validateSearch: (search: Record<string, unknown>) => editSearch(search),
  beforeLoad: async ({ params }) => {
    await requireSignedIn(`/my-listings/${encodeURIComponent(params.listingId)}/edit`);
  },
  head: () => ({
    meta: [
      ...pageHead(
        "head.site.pattern.title",
        "head.editAd.description",
        "post.edit.title",
        null,
        "Edit your ad — ethio.com",
        "Change one of your ads on ethio.com, step by step.",
      ).meta,
      { name: "robots", content: "noindex" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  // DEC-258 — this screen shows the member strings layer; the shell's gate loads it first.
  staticData: { strings: ["member"] },
  component: MyListingEditRoute,
});

function MyListingEditRoute() {
  const { listingId } = Route.useParams();
  const { box } = Route.useSearch();
  const navigate = useNavigate();
  return (
    <EditWizard
      listingId={listingId}
      actor="seller"
      openAt={box ?? null}
      onDone={() => void navigate({ to: "/my-listings/$listingId", params: { listingId } })}
    />
  );
}
