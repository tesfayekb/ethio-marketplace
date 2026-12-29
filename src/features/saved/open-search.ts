import { writeAreaCookie, writeEverywhereCookie } from "@/components/shell/location-data";
import { findQuery } from "@/features/feed/find-spec";
import { siteHref } from "@/lib/safe-href";

import type { SavedSearch } from "./searches-service";

/**
 * STAGE 5, LANE L5C — THE LIST A KEPT SEARCH OPENS. Its category and its find are the address; its
 * place is the area the shell keeps (an address names none), so it is written as a pick and the
 * list is opened afresh: the server then reads its first page for that place.
 */
export function addressOfSearch(search: SavedSearch, slug: string | null): string {
  const query = findQuery(search.find);
  const page = slug === null ? "/" : `/c/${slug}`;
  return query === "" ? page : `${page}?${query}`;
}

export function openList(search: SavedSearch, slug: string | null): void {
  if (search.locationId === null) writeEverywhereCookie();
  else if (search.locationCountry !== null)
    writeAreaCookie(search.locationCountry, search.locationId);
  const list = siteHref(window.location.origin, addressOfSearch(search, slug));
  if (list !== null) window.location.assign(list);
}
