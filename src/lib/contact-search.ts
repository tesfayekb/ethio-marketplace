import { UUID_RE } from "@/lib/uuid";

/**
 * lovable-lx2 part 2b — THE ADDRESSES OF CONTACT AND MY REQUESTS. A route's `validateSearch` is not
 * split, so this file rides in the entry every page downloads: it checks shape alone and imports
 * nothing but the uuid's shape. A value of another shape is dropped, never guessed.
 */

/** What a link to Contact asks about; a question or a problem when it says nothing. */
export type ContactAbout = "privacy" | "place";

export function contactSearch(search: Record<string, unknown>): { about?: ContactAbout } {
  const about = search["about"];
  return about === "privacy" || about === "place" ? { about } : {};
}

/** The one-time link's token, as the confirmation mail writes it: at most 128 address-safe characters. */
const TOKEN = /^[A-Za-z0-9_-]{1,128}$/;

export function confirmSearch(search: Record<string, unknown>): { token?: string } {
  const token = search["token"];
  return typeof token === "string" && TOKEN.test(token) ? { token } : {};
}

/** The request My requests opens: a request id's shape, or the list alone. */
export function requestsSearch(search: Record<string, unknown>): { r?: string } {
  const r = typeof search["r"] === "string" ? search["r"].trim() : "";
  return UUID_RE.test(r) ? { r: r.toLowerCase() } : {};
}
