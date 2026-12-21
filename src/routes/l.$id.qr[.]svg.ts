import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { publicId } from "@/lib/schemas/primitives";
import { bytes, plain } from "@/server/answer";
import { qrSvg } from "@/server/qr";
import { defineRoute, type RouteContext } from "@/server/route";
import { siteOrigin } from "@/server/site-origin";

/**
 * D201 §2 — the short address `/l/<id>` is what the QR carries. No database,
 * auth or rate dial. Foundations turn 10 (INC-862): on `defineRoute`; the id is
 * `publicId`-shaped first; the SVG is immutable. Cursor stage 5, lane C-2
 * (INC-1440): the address is built on the site's origin (`siteOrigin`), never on
 * a host a request merely claims — a QR code is the address a person carries away.
 */

const Params = z.object({ id: publicId });

export const Route = createFileRoute("/l/$id/qr.svg")({
  server: {
    handlers: {
      GET: defineRoute({
        path: "/l/$id/qr.svg",
        auth: "none",
        params: Params,
        badShape: () => plain("not found", 404),
        handler: async (ctx: RouteContext<unknown, z.infer<typeof Params>>) =>
          bytes(
            new TextEncoder().encode(qrSvg(`${siteOrigin(ctx.request)}/l/${ctx.params.id}`)),
            "image/svg+xml; charset=utf-8",
            {
              headers: {
                "Cache-Control": "public, max-age=31536000, immutable",
                "X-Content-Type-Options": "nosniff",
              },
            },
          ),
      }),
    },
  },
});
