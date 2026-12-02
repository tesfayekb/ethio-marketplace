import { clientError, ok, readFailure, upstreamFailed, upstreamUnavailable } from "@/server/answer";
import { clientAddress, hashAddress } from "@/server/catalog-find.server";
import { DIALS } from "@/lib/dials";
import { ReaderError } from "@/lib/reader-failure";
import { spend } from "@/server/dials";
import { logRouteError } from "@/server/supabase/user-client";
import { log } from "@/server/log";

const SESSION_PATTERN = /^[A-Za-z0-9-]{16,64}$/;

/**
 * INC-1134 — Postgres's foreign-key violation: the ad was removed between the door's read of it
 * and its counter's write, so the write has no ad to link to. The door answers false for an ad it
 * cannot find; this is the same absence one step later, and nothing was written.
 */
const MISSING_LINK = "23503";

/** The typed context the route hands over: the parsed body, the verified caller. */
export type AdViewContext = {
  body: { publicId: string; session?: unknown };
  userId: string | null;
  request: Request;
};

/** D201 rule 10 — the address dial precedes the existing counter door.
    Turn 23: with a valid browser session id, one counted view per session
    and ad (24-hour gate), behind an address-and-ad hourly ceiling; without
    a session, the original one-per-address-and-ad-hour path is unchanged.
    Foundations turn 3: the shape and the caller are the route's (defineRoute);
    dials in the handler: the spent answer is {counted:false}, not an envelope — INC-859. */
export async function countAdView({ body, userId, request }: AdViewContext): Promise<Response> {
  const publicId = body.publicId;
  const address = clientAddress(request);
  const rate = await spend(DIALS.listingViewAddress, address);
  if (!rate.allowed) return ok({ counted: false });
  const rawSession = body.session;
  const session =
    typeof rawSession === "string" && SESSION_PATTERN.test(rawSession) ? rawSession : null;
  let rateKey = hashAddress(address);
  if (session) {
    const sessionKey = hashAddress(session);
    const sessionGate = await spend(DIALS.listingViewSession, `${sessionKey}:${publicId}`);
    if (!sessionGate.allowed) return ok({ counted: false });
    const ceiling = await spend(DIALS.listingViewAddressAd, `${address}:${publicId}`);
    if (!ceiling.allowed) return ok({ counted: false });
    rateKey = `s:${sessionKey}`;
  }
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error, status } = await supabaseAdmin.rpc("count_listing_view", {
    p_public_id: publicId,
    p_rate_key: rateKey,
    p_viewer: userId ?? undefined,
  });
  if (upstreamFailed(error, status)) {
    return upstreamUnavailable("/api/listings/view", "view", status);
  }
  if (error?.code === MISSING_LINK) {
    log.info("[ad-view] /api/listings/view listingNotFound");
    return clientError("listingNotFound", 404);
  }
  if (error) {
    logRouteError("/api/listings/view", error.message);
    return ok({ counted: false });
  }
  // INC-1383: the counter door answers a boolean; any other answer is a failed read, never `false`.
  if (typeof data !== "boolean") {
    return readFailure(
      "/api/listings/view",
      "view",
      new ReaderError({ class: "malformed", message: "count_listing_view: answer out of shape" }),
    );
  }
  return ok({ counted: data });
}
