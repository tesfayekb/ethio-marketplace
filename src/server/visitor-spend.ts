import type { Dial } from "@/lib/dials";
import { clientError } from "@/server/answer";
import { spend } from "@/server/dials";
import { drawsRobotCheck, robotCheck } from "@/server/robot-check.server";
import type { RateVerdict } from "@/server/supabase/user-client";
import { visitorKey } from "@/server/visitor-key";

/**
 * Stage 5 (R5T, DEC-880) — THE VISITOR'S SPEND. A limit on what a visitor reads is counted for the
 * visitor's pass when the request carries one, else for the address (src/server/visitor-key.ts).
 * `challenge` is the robot check's public half when this refusal may be answered by asking for it:
 * the site declared the dial `challenge`, the caller has no pass, the caller's screen draws the box
 * and the check is on (src/server/robot-check.server.ts). A pass at its own limit is refused. The
 * count itself is the one spend's (src/server/dials.ts).
 */
export type VisitorVerdict = RateVerdict & { challenge: { siteKey: string } | null };

export async function spendVisitor(
  request: Request,
  dial: Dial,
  opts: { scope?: string; challenge?: boolean } = {},
): Promise<VisitorVerdict> {
  const visitor = visitorKey(request, opts.scope);
  const spent = await spend(dial, visitor.key);
  const ask =
    !spent.allowed && opts.challenge === true && !visitor.pass && drawsRobotCheck(request);
  return { ...spent, challenge: ask ? robotCheck() : null };
}

/** The 429 of a spent visitors' limit: `robotCheck` with the site key when it is asked, else `rateLimited`. */
export function visitorRefusal(verdict: VisitorVerdict): Response {
  const extra: Record<string, string> = {};
  if (verdict.resetsAt !== null) extra["resetsAt"] = verdict.resetsAt;
  if (verdict.challenge === null) {
    return clientError("rateLimited", 429, verdict.resetsAt !== null ? extra : undefined);
  }
  return clientError("robotCheck", 429, { ...extra, siteKey: verdict.challenge.siteKey });
}
