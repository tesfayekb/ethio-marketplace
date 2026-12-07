import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { DIALS } from "@/lib/dials";
import { uuid } from "@/lib/schemas/primitives";
import { afterAnswer } from "@/server/after-answer";
import { ok } from "@/server/answer";
import { defineRoute } from "@/server/route";

/**
 * Stage 2 B3, Part A — THE SCREEN ROUTE.
 *
 *   POST /api/listings/screen  { listingId }  →  { ok: true }
 *
 * The browser's call after an edit or a renewal it made through a door: the ad is in review again
 * with a queued job, and this route starts the judgement now instead of at the next minute. It
 * answers at once and hands the start to `afterAnswer`; the judges run after the answer.
 *
 * No ownership check, by ruling: the aimed claim takes only a queued, due job of that ad, which the
 * minute job would take within the minute anyway, and the answer carries no count and no state, so
 * a stranger learns nothing. The one dial is the seller's `screenStart` (spent after the parse).
 */

const PATH = "/api/listings/screen";

export const ScreenBody = z.object({ listingId: uuid }).strict();

export const Route = createFileRoute("/api/listings/screen")({
  server: {
    handlers: {
      POST: defineRoute({
        path: PATH,
        auth: "user",
        body: ScreenBody,
        rate: [{ dial: DIALS.screenStart, key: "user" }],
        handler: async ({ body, service }) => {
          afterAnswer(async () => {
            const { startScreening } = await import("@/server/jobs/screening-run");
            await startScreening(await service(), body.listingId);
          });
          return ok({ ok: true });
        },
      }),
    },
  },
});
