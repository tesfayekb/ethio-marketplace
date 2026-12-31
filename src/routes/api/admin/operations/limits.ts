/**
 * Stage 5 (lane R5D, DEC-880) — GET /api/admin/operations/limits?hours=24: for each limit the
 * site counts, how many keys were counted in the last hours, how many reached the limit and how
 * many went over it (src/server/limits-reached.ts). Staff with `operations:view`. No key, address
 * or account is answered: counts only.
 */
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { clientError, ok } from "@/server/answer";
import { HOURS_MAX, readLimitsReached } from "@/server/limits-reached";
import { defineRoute, type RouteContext } from "@/server/route";

const PATH = "/api/admin/operations/limits";

const Query = z
  .object({
    hours: z
      .string()
      .regex(/^[1-9][0-9]{0,2}$/)
      .transform(Number)
      .refine((hours) => hours <= HOURS_MAX)
      .optional(),
  })
  .strict();

async function handler(
  ctx: RouteContext<unknown, unknown, z.infer<typeof Query>>,
): Promise<Response> {
  const hours = ctx.query.hours ?? 24;
  return ok({ hours, limits: await readLimitsReached(await ctx.service(), hours) });
}

export const Route = createFileRoute("/api/admin/operations/limits")({
  server: {
    handlers: {
      GET: defineRoute({
        path: PATH,
        auth: { staff: { resource: "operations", action: "view" } },
        query: Query,
        badShape: () => clientError("badShape", 400),
        handler,
      }),
    },
  },
});
