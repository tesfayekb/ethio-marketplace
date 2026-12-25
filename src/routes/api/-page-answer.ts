import { errorText } from "@/lib/error-text";
import { encodeCursor } from "@/lib/schemas/cursor";
import { ok } from "@/server/answer";
import { log } from "@/server/log";
import { PHOTO_LINK_SECONDS, readAndSignPhotoLinks } from "@/server/media/links";

/**
 * Cursor stage 5 (C5B) — ONE PAGE OF CARDS AS A ROUTE ANSWERS IT, shared by the feed and the search (the
 * `-` prefix keeps the router from reading this file as a route): the readers' shape checked, the cursor
 * encoded, the covers' links signed for a visitor, one cache rule.
 */

type SignClient = Parameters<typeof readAndSignPhotoLinks>[0];

/** The page a reader answered, as far as a route reads it. */
export type CardPage = {
  cards: unknown[];
  levels: unknown[];
  ladder: unknown[];
  steps: unknown[];
  next?: unknown;
  find?: unknown;
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

/** The reader's page, or null when the answer is none. */
export function pageOf(data: unknown, withFind: boolean): CardPage | null {
  if (!isRecord(data)) return null;
  const { cards, levels, ladder, steps } = data;
  if (
    !Array.isArray(cards) ||
    !Array.isArray(levels) ||
    !Array.isArray(ladder) ||
    !Array.isArray(steps) ||
    (withFind && !isRecord(data["find"]))
  ) {
    return null;
  }
  return { cards, levels, ladder, steps, next: data["next"], find: data["find"] };
}

/** The page as the client reads it, with what the route adds beside it. */
export async function pageAnswer(
  path: string,
  supabase: SignClient,
  page: CardPage,
  extra: Record<string, unknown>,
): Promise<Response> {
  // P-2 (c) c2a — the level rows' dictionary rides the answer once (DEC-351 §8).
  const body: Record<string, unknown> = {
    cards: page.cards,
    levels: page.levels,
    ladder: page.ladder,
    steps: page.steps,
    next: page.next === null || page.next === undefined ? null : encodeCursor(page.next),
    ...extra,
  };
  // DEC-195 — the covers' card and thumb links ride INSIDE the answer, signed
  // for a visitor exactly as /api/media/photo-links signs them (one shared
  // reader-and-signer, the route's own anonymous client), so the first page's
  // cards ask no second request. A failed or empty signing never fails the
  // page: the cards answer without `coverLinks` (one [feed-links] line) and
  // the client falls back to the request.
  const coverIds = [
    ...new Set(
      (page.cards as { coverPhotoId?: unknown }[])
        .map((card) => card.coverPhotoId)
        .filter((id): id is string => typeof id === "string" && id !== ""),
    ),
  ];
  if (coverIds.length > 0) {
    try {
      const links = await readAndSignPhotoLinks(supabase, coverIds, ["card", "thumb"]);
      if (Object.keys(links).length > 0) {
        body.coverLinks = links;
        body.linksExpireIn = PHOTO_LINK_SECONDS;
      } else {
        log.error("[feed-links]", path, "signing answered no links");
      }
    } catch (linksError) {
      log.error("[feed-links]", path, errorText(linksError));
    }
  }
  return ok(body, {
    cache: "public, max-age=60, stale-while-revalidate=300",
    headers: { Vary: "Accept-Encoding" },
  });
}
