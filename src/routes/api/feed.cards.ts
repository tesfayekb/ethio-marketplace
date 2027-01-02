import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { DIALS } from "@/lib/dials";
import { readFailed } from "@/lib/reader-failure";
import { publicId } from "@/lib/schemas/primitives";
import { clientError, ok, readFailure, serverError } from "@/server/answer";
import { log } from "@/server/log";
import { defineRoute, type RouteContext } from "@/server/route";

/**
 * Cursor stage 5 (C5C part 2, contract 3)
 *
 *   GET /api/feed/cards?ids=<public id>,<public id>…   (at most thirty)
 *     → { cards, levels }
 *
 * The cards of ads a device remembers having opened, those a visitor may still see, in the order
 * asked. `find_cards` read by the service client under the address's `findCardsAddress` dial.
 * Public: no bearer, no session, and nothing of who asks is kept.
 */

const PATH = "/api/feed/cards";
const MOST = 30;
const CardsQuery = z.object({
  ids: z
    .string()
    .max(MOST * 11)
    .transform((text) => text.split(","))
    .pipe(z.array(publicId).min(1).max(MOST)),
});

async function handler(
  ctx: RouteContext<unknown, unknown, z.infer<typeof CardsQuery>>,
): Promise<Response> {
  const service = await ctx.service();
  const started = Date.now();
  const { data, error, status } = await service.rpc("find_cards", { p_public_ids: ctx.query.ids });
  const took = Date.now() - started;
  if (took > 5000) log.warn("[slow-rpc]", "find_cards", took);

  if (error) return readFailure(PATH, "cards read", readFailed(error, status));
  const answer = data as { cards?: unknown; levels?: unknown } | null;
  if (answer === null || !Array.isArray(answer.cards) || !Array.isArray(answer.levels)) {
    return serverError(PATH, new Error("find_cards returned no cards"));
  }
  return ok(
    { cards: answer.cards, levels: answer.levels },
    { cache: "public, max-age=60", headers: { Vary: "Accept-Encoding" } },
  );
}

export const cardsGet = defineRoute({
  path: PATH,
  auth: "anon",
  query: CardsQuery,
  rate: [{ dial: DIALS.findCardsAddress, key: "visitor", challenge: true }],
  badShape: () => clientError("badIds", 400),
  handler,
});

export const Route = createFileRoute("/api/feed/cards")({
  server: { handlers: { GET: cardsGet } },
});
