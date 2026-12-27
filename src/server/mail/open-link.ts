import { noticeLine } from "@/features/notices/notice-words";
import { siteHref } from "@/lib/safe-href";

/**
 * Stage 3 a2 (ruling 1, premise 6) — WHERE A MAIL OPENS. The notice rows' own builder
 * (`noticeLine`, src/features/notices/notice-words.ts) names the page an event leads to: each
 * event's page, as the builder names it. The server imports that builder (its runtime imports are
 * plain libraries, no page's code) and writes the address from the same answer, so a mail and the
 * notice row can never lead to two places.
 *
 * An event whose facts name no page (the builder answers no link and no place) opens the panel's
 * own notifications page: the seller's for a member, the safety page for staff.
 *
 * cursor-stage3-x3 (contract 13) — a line with no `link` leads to its `place` (a question, a
 * conversation, a request, Account), with the place's own search kept, so the mail's button and a
 * Telegram message's button lead where the notice row does.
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
  const { link, place } = noticeLine({ event, facts });
  if (link !== undefined) {
    return "params" in link ? link.to.replace("$listingId", link.params.listingId) : link.to;
  }
  if (place === undefined) return audience === "staff" ? STAFF_FALLBACK : MEMBER_FALLBACK;
  if ("params" in place) return place.to.replace("$slug", place.params.slug);
  const search = "search" in place ? new URLSearchParams(stringFacts(place.search)) : null;
  const query = search?.toString() ?? "";
  return query === "" ? place.to : `${place.to}?${query}`;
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
