import { createFileRoute, redirect } from "@tanstack/react-router";

import { movedAddress } from "@/lib/contact-search";
import { safeReturnPath } from "@/lib/return-path";

/**
 * lovable-lx6 (item 0) — Help's old address: it moves (301) to /help with its whole query and
 * mark, so a link written before the move (`?about=`, `?topic=`) opens what it always opened.
 */
export const Route = createFileRoute("/contact")({
  beforeLoad: ({ location }) => {
    throw redirect({
      href: safeReturnPath(movedAddress("/help", location.searchStr, location.hash)),
      statusCode: 301,
    });
  },
});
