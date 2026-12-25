import { UUID_RE } from "@/lib/uuid";

/**
 * lovable-lx2 part 3 — THE ADDRESS OF THE SELLER'S MESSAGES. A route's `validateSearch` is not
 * split, so this file rides in the entry every page downloads: it checks shape alone and imports
 * nothing but the uuid's shape. A value of another shape is dropped, never guessed.
 */

/** A shop's list shows all, those nobody has, or those the reader has. */
export type ShopFilter = "nobody" | "mine";

export type SellerMessagesSearch = {
  c?: string;
  view?: "questions";
  shop?: string;
  who?: ShopFilter;
};

function idOf(value: unknown): string | undefined {
  const id = typeof value === "string" ? value.trim() : "";
  return UUID_RE.test(id) ? id.toLowerCase() : undefined;
}

/**
 * `c` opens one conversation and `shop` with `who` names the list it stands in; `view=questions`
 * opens the questions, and only when no conversation is named.
 */
export function sellerMessagesSearch(search: Record<string, unknown>): SellerMessagesSearch {
  const out: SellerMessagesSearch = {};
  const c = idOf(search["c"]);
  if (c === undefined && search["view"] === "questions") return { view: "questions" };
  if (c !== undefined) out.c = c;
  const shop = idOf(search["shop"]);
  if (shop !== undefined) out.shop = shop;
  const who = search["who"];
  if (who === "nobody" || who === "mine") out.who = who;
  return out;
}
