import { noticeLine } from "@/features/notices/notice-words";
import { siteHref } from "@/lib/safe-href";

/**
 * Stage 3 a2 (ruling 1, premise 6) — WHERE A MAIL OPENS. The notice rows' own builder
 * (`noticeLine`, src/features/notices/notice-words.ts) names the page an event leads to: the ad's
 * page in My listings for the `listing.*` events and `appeal.result`, a staff page for a staff item,
 * the action's safety page for `staff.setting_changed`. The server imports that builder (its runtime
 * imports are plain libraries, no page's code) and writes the address from the same answer, so a
 * mail and the notice row can never lead to two places.
 *
 * An event whose facts name no page (the builder answers no link) opens the panel's own
 * notifications page: the seller's for a member, the safety page for staff.
 */
const MEMBER_FALLBACK = "/my-listings/notifications";
const STAFF_FALLBACK = "/admin/safety";

/** The facts as strings alone: a notice's facts are codes and ids, and the builder reads strings. */
export function stringFacts(facts: Readonly<Record<string, unknown>>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(facts)) if (typeof value === "string") out[key] = value;
  return out;
}

export function openPath(
  event: string,
  facts: Readonly<Record<string, string>>,
  audience: "member" | "staff",
): string {
  const link = noticeLine({ event, facts }).link;
  if (link === undefined) return audience === "staff" ? STAFF_FALLBACK : MEMBER_FALLBACK;
  return "params" in link ? link.to.replace("$listingId", link.params.listingId) : link.to;
}

/** The absolute address on the site's own origin, or null when the origin is not a web origin. */
export function openHref(
  origin: string,
  event: string,
  facts: Readonly<Record<string, string>>,
  audience: "member" | "staff",
): string | null {
  return siteHref(origin, openPath(event, facts, audience));
}
