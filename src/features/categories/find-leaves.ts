import { callRoute, routeFailure } from "@/lib/route-client";

/**
 * THE CATALOG FINDER'S ONE READER in the browser: `GET /api/catalog/find` answers the categories a
 * text names, by their names, their other names and their choices (docs/features/catalog-finder.md).
 * The posting form's category search (src/features/posting/catalog-finder.ts) and the category links
 * of a search (L5B, src/components/marketplace/search-lines.tsx) ask it here.
 */

/** The route's own bounds of a text (src/routes/api/catalog.find.ts). */
export const FINDER_MIN = 2;
export const FINDER_MAX = 64;

export interface FinderMatch {
  key: string;
  value: string;
}

export interface FinderHit {
  leafId: string;
  matches: FinderMatch[];
}

function shapeMatches(raw: unknown): FinderMatch[] {
  if (!Array.isArray(raw)) return [];
  const out: FinderMatch[] = [];
  for (const entry of raw) {
    if (entry === null || typeof entry !== "object") continue;
    const row = entry as Record<string, unknown>;
    if (typeof row["key"] === "string" && typeof row["value"] === "string") {
      out.push({ key: row["key"], value: row["value"] });
    }
  }
  return out;
}

/** The matches under the search box (L5C): counted apart from every other read, with the words of the
 *  country looked at, and without a category that holds no ad (DEC-868). */
export interface TypedLook {
  market: string | null;
}

export async function findLeaves(
  term: string,
  lang: string,
  signal: AbortSignal,
  typed?: TypedLook,
  /** The posting form's market: its own everyday words answer beside every market's. */
  market: string | null = typed?.market ?? null,
): Promise<FinderHit[]> {
  const params = new URLSearchParams({ q: term, lang });
  if (typed !== undefined) params.set("for", "typing");
  if (market !== null) params.set("market", market);
  const answer = await callRoute(`/api/catalog/find?${params.toString()}`, {
    auth: "none",
    signal,
  });
  if (answer.kind !== "answered" || !answer.ok) throw await routeFailure(answer);
  const body = (answer.payload ?? {}) as { results?: unknown };
  const rows = Array.isArray(body.results) ? (body.results as Record<string, unknown>[]) : [];
  return rows
    .filter((row) => typeof row["leaf_id"] === "string")
    .filter((row) => typed === undefined || row["live"] !== false)
    .map((row) => ({ leafId: row["leaf_id"] as string, matches: shapeMatches(row["matches"]) }));
}
