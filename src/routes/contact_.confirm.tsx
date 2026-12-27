import { createFileRoute, redirect } from "@tanstack/react-router";

import { movedAddress } from "@/lib/contact-search";
import { safeReturnPath } from "@/lib/return-path";

/**
 * lovable-lx6 (item 0) — the confirmation page's old address: a confirmation mail's link lands
 * here, and it moves (301) to /help/confirm with its token, where nothing is done on opening.
 */
export const Route = createFileRoute("/contact_/confirm")({
  beforeLoad: ({ location }) => {
    throw redirect({
      href: safeReturnPath(movedAddress("/help/confirm", location.searchStr, location.hash)),
      statusCode: 301,
    });
  },
});
