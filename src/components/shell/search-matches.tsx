import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { useShell } from "@/components/shell-context";
import { LIST_LABEL, LIST_ROW, LIST_SEPARATOR, LIST_SURFACE } from "@/components/shell/menu-row";
import { CutText } from "@/components/ui/cut-text";
import { canonicalSegment } from "@/features/ad-page/address";
import {
  pathOf,
  searchLeaves,
  useCategoryTree,
  type CategoryNode,
} from "@/features/categories/category-tree";
import { findLeaves, FINDER_MAX, FINDER_MIN } from "@/features/categories/find-leaves";
import { feedPath, parseFeedPage, type FeedListing } from "@/features/feed/feed-page";
import { useI18n } from "@/i18n";
import { entityName } from "@/i18n/entity";
import { cutWords, routerValue } from "@/lib/own-key";
import { callRoute } from "@/lib/route-client";
import { cn } from "@/lib/utils";

/**
 * L5B3 (DEC-859) — WHAT THE WORDS IN THE HEADER'S BOX MATCH, WHILE THEY ARE TYPED: the categories the
 * words name and the first ads that hold them, each one press away, and a last row that opens every
 * result (Enter does the same). The categories come at once from the names the page already holds,
 * then from the catalog finder (src/features/categories/find-leaves.ts), the posting form's own, which
 * leaves out a category that holds no ad (DEC-868). Both reads say they are typed ones (`for=typing`,
 * INC-2010), so they never spend a search of the buyer's; both wait for a pause in the typing and drop
 * an answer to words no longer in the box. A read that fails draws nothing: this panel is a shortcut,
 * and the search itself says what went wrong.
 */
export const MATCH_PAUSE_MS = 250;
export const MATCH_CATEGORIES = 5;
export const MATCH_ADS = 4;
/** The fewest characters the ads are asked for. */
export const MATCH_ADS_MIN = 3;

type Held<T> = { of: string; rows: T } | null;

/** A read that failed draws nothing and says so in one console line; one the typing left behind is silent. */
function missed(signal: AbortSignal, part: "ads" | "categories", error: unknown): void {
  if (!signal.aborted) console.warn("[search-shortcuts]", part, error);
}

/** `words` once the typing has paused; "" before that. */
function usePaused(words: string): string {
  const [paused, setPaused] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setPaused(words), MATCH_PAUSE_MS);
    return () => clearTimeout(timer);
  }, [words]);
  return paused === words ? paused : "";
}

function useFinderIds(words: string, lang: string, market: string | null): Held<string[]> {
  const [held, setHeld] = useState<Held<string[]>>(null);
  useEffect(() => {
    if (words.length < FINDER_MIN || words.length > FINDER_MAX) return;
    const controller = new AbortController();
    findLeaves(words, lang, controller.signal, { market }).then(
      (hits) => setHeld({ of: words, rows: [...new Set(hits.map((hit) => hit.leafId))] }),
      (error: unknown) => missed(controller.signal, "categories", error),
    );
    return () => controller.abort();
  }, [words, lang, market]);
  return held !== null && held.of === words ? held : null;
}

function useFirstAds(words: string, placeId: string | null): Held<FeedListing[]> {
  const [held, setHeld] = useState<Held<FeedListing[]>>(null);
  useEffect(() => {
    if ([...words].length < MATCH_ADS_MIN) return;
    const controller = new AbortController();
    const find = new URLSearchParams({ q: words, for: "typing" }).toString();
    callRoute(feedPath(null, placeId, null, MATCH_ADS, find), {
      auth: "none",
      signal: controller.signal,
    }).then(
      (answer) => {
        const page = answer.kind === "answered" && answer.ok ? parseFeedPage(answer.payload) : null;
        if (page === null) missed(controller.signal, "ads", answer.kind);
        else setHeld({ of: words, rows: page.cards.slice(0, MATCH_ADS) });
      },
      (error: unknown) => missed(controller.signal, "ads", error),
    );
    return () => controller.abort();
  }, [words, placeId]);
  return held !== null && held.of === words ? held : null;
}

export function SearchMatches({
  typed,
  onPick,
  className,
}: {
  /** The box's text as it stands. */
  typed: string;
  /** A row was pressed: the box closes its panel. */
  onPick: () => void;
  className?: string;
}) {
  const { t, tv, entities } = useI18n();
  const { tree } = useCategoryTree();
  const { locationPath, locationCountry } = useShell();
  const placeId = locationPath[locationPath.length - 1]?.id ?? null;
  const words = cutWords(typed);
  const paused = usePaused(words);
  const finder = useFinderIds(paused, entities.lang, locationCountry);
  const ads = useFirstAds(paused, placeId);
  if (words.length < FINDER_MIN) return null;

  const named: CategoryNode[] =
    finder === null
      ? searchLeaves(tree, words, entities, MATCH_CATEGORIES)
      : finder.rows.flatMap((id) => tree.byId.get(id) ?? []).slice(0, MATCH_CATEGORIES);
  const trail = (node: CategoryNode) =>
    pathOf(tree, node.id)
      .map((step) => entityName("category", step, entities))
      .join(" › ");
  const row = cn(LIST_ROW, "cursor-pointer");

  return (
    <div
      role="group"
      aria-label={t("search.matches.label")}
      data-testid="search-matches"
      className={cn(LIST_SURFACE, "absolute inset-x-0 top-full z-50 mt-1 text-start", className)}
      // INC-2017 — a press here moves no focus. An engine that gives a pressed link none (WebKit)
      // would blur the box first, and the box would put this panel away before the press lands.
      onMouseDown={(event) => event.preventDefault()}
    >
      {named.length > 0 ? (
        <>
          <p className={LIST_LABEL}>{t("search.matches.categories")}</p>
          {named.map((node) => (
            <Link
              key={node.id}
              to="/c/$slug"
              params={{ slug: node.slug }}
              data-testid={`search-match-category-${node.slug}`}
              className={row}
              onClick={onPick}
            >
              <CutText text={trail(node)} />
            </Link>
          ))}
        </>
      ) : null}
      {ads !== null && ads.rows.length > 0 ? (
        <>
          <p className={LIST_LABEL}>{t("search.matches.ads")}</p>
          {ads.rows.map((ad) =>
            ad.publicId === null ? null : (
              <Link
                key={ad.id}
                to="/l/$slug"
                params={{ slug: canonicalSegment(ad.title, ad.publicId) }}
                data-testid="search-match-ad"
                data-listing={ad.id}
                className={row}
                onClick={onPick}
              >
                <CutText text={ad.title} />
              </Link>
            ),
          )}
        </>
      ) : null}
      {named.length > 0 || (ads !== null && ads.rows.length > 0) ? (
        <div className={LIST_SEPARATOR} />
      ) : null}
      <Link
        to="/"
        search={{ q: routerValue(words) }}
        data-testid="search-match-all"
        className={cn(row, "font-semibold")}
        onClick={onPick}
      >
        <CutText text={tv("search.matches.all", { words })} />
      </Link>
    </div>
  );
}
