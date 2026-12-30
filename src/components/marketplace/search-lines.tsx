import { Link } from "@tanstack/react-router";
import { X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import {
  type CategoryNode,
  searchLeaves,
  useCategoryTree,
} from "@/features/categories/category-tree";
import { findLeaves, FINDER_MAX, FINDER_MIN } from "@/features/categories/find-leaves";
import type { SearchReading } from "@/features/feed/feed-page";
import { readFindCount } from "@/features/feed/find-reads";
import { useI18n } from "@/i18n";
import { entityName } from "@/i18n/entity";
import { routerValue } from "@/lib/own-key";

import { FIND_TOOL, FindTool, InFindRow } from "./find-tool";

/** The categories a search names, at most this many. */
export const SEARCH_CATEGORIES = 3;
const PLACE = "h-11 md:pointer-fine:h-9 max-w-full";

/**
 * The categories the catalog finder names for a search, asked once for its words and the reader's
 * language; null until it answers, and when it fails. An answer to words no longer asked is dropped.
 * L5B3 (INC-2008): a failed look is no notice. The categories are a shortcut beside the search's own
 * answer, so the names the page already holds stay the list and the failure is one console line.
 */
function useFinderCategories(words: string | null): string[] | null {
  const { language } = useI18n();
  const [named, setNamed] = useState<{ of: string; ids: string[] } | null>(null);
  useEffect(() => {
    if (words === null || words.length < FINDER_MIN || words.length > FINDER_MAX) return;
    const controller = new AbortController();
    findLeaves(words, language, controller.signal).then(
      (hits) => setNamed({ of: words, ids: [...new Set(hits.map((hit) => hit.leafId))] }),
      (error: unknown) => {
        if (!controller.signal.aborted) console.warn("[search-shortcuts] name matches only", error);
      },
    );
    return () => controller.abort();
  }, [words, language]);
  return named !== null && named.of === words ? named.ids : null;
}

/**
 * L5B4 (DEC-868) — of `ids`, the ones that hold an ad for `find` in ANY place; null until every one has
 * answered. A category with none in the chosen place and some farther out stays. One whose count
 * cannot be read is left out: these links are a shortcut.
 */
function useHoldingAds(ids: readonly string[], find: string): string[] | null {
  const asked = ids.join(" ");
  const of = `${find} ${asked}`;
  const [held, setHeld] = useState<{ of: string; ids: string[] } | null>(null);
  useEffect(() => {
    if (asked === "") return;
    const controller = new AbortController();
    const each = asked.split(" ");
    Promise.all(
      each.map((id) =>
        readFindCount(id, null, find, controller.signal).then(
          (answer) => answer.state === "ready" && answer.count > 0,
          (error: unknown) => {
            if (!controller.signal.aborted) console.warn("[search-shortcuts] no count", error);
            return false;
          },
        ),
      ),
    ).then((holds) => {
      if (!controller.signal.aborted) setHeld({ of, ids: each.filter((_, at) => holds[at]) });
    });
    return () => controller.abort();
  }, [asked, find, of]);
  return held !== null && held.of === of ? held.ids : null;
}

/**
 * L5B — WHAT A SEARCH SAYS ABOVE ITS ADS, inside the find bar's on-demand part: the spelling it
 * used when a word was read otherwise (`corrected`), or that no ad held every word and which words
 * the ads have (`relaxed`); then the ways on from it.
 * L5B4 (DEC-868, DEC-870) — Clear search leaves the words and keeps the category and the place. From
 * every category, a link with the same words to each category of the ads found, then to others the
 * words name that hold such an ad in any place: never one that holds none. From one category, a link to all of them. A search that found no ad leads on by the
 * categories its words name, each opened as it is, and only one that holds an ad.
 * L5K (DEC-877) — the ways on stand in the buttons' own row, Clear search as an icon with its name;
 * only the categories a search with no ad leads on by keep a row of their own.
 */
export function SearchLines({
  words,
  searched,
  categoryId,
  foundIn,
  none,
  slot,
  save = null,
}: {
  /** The words in the address. */
  words: string;
  /** What the search did with them, or null while it is asked or when it failed. */
  searched: SearchReading | null;
  categoryId: string | null;
  /** The categories of the ads found, in the list's order. */
  foundIn: readonly string[];
  /** The search has answered and holds no ad for the words, anywhere. */
  none: boolean;
  /** L5K — the place in the buttons' row where these tools are drawn; null until it is there. */
  slot?: HTMLElement | null;
  /** L5K — Save this search, drawn before them, or null. */
  save?: ReactNode;
}) {
  const { t, tv, entities } = useI18n();
  const { tree } = useCategoryTree({ named: [categoryId, ...foundIn] });
  const lost = none && categoryId === null;
  // The ads on the list name their own categories; the words may name others, whose ads are farther out.
  const short =
    categoryId === null && (lost || foundIn.length > 0) && foundIn.length < SEARCH_CATEGORIES;
  const named = useFinderCategories(short ? words : null);
  // The finder's own names, or the page's until it answers and when it cannot.
  const candidates = !short
    ? []
    : named !== null
      ? named
      : words.length < FINDER_MIN || words.length > FINDER_MAX
        ? []
        : searchLeaves(tree, words, entities, SEARCH_CATEGORIES).map((node) => node.id);
  const more = candidates.filter((id) => !foundIn.includes(id)).slice(0, SEARCH_CATEGORIES);
  const holding = useHoldingAds(more, lost ? "" : new URLSearchParams({ q: words }).toString());
  const categories: CategoryNode[] =
    categoryId !== null
      ? []
      : [...foundIn, ...(holding ?? [])]
          .flatMap((id) => tree.byId.get(id) ?? [])
          .slice(0, SEARCH_CATEGORIES);
  const search = { q: routerValue(words) };
  const here = categoryId === null ? undefined : tree.byId.get(categoryId);
  const said =
    searched === null
      ? null
      : searched.relaxed
        ? tv("search.relaxed", { words: searched.usedQuery })
        : searched.corrected !== null
          ? tv("search.corrected", { words: searched.corrected })
          : null;
  const label = (category: string) =>
    lost ? tv("search.browseCategory", { category }) : tv("search.inCategory", { category });
  const cleared = (
    <>
      <X aria-hidden="true" />
      <span>{t("feed.recent.clear")}</span>
    </>
  );
  const links =
    categories.length === 0 ? null : (
      <nav
        aria-label={t("search.categories")}
        data-testid="search-categories"
        className="flex min-w-0 flex-wrap gap-1.5 md:gap-2"
      >
        {categories.map((node) => (
          <Button key={node.id} asChild variant="outline" className={PLACE}>
            <Link
              to="/c/$slug"
              params={{ slug: node.slug }}
              {...(lost ? {} : { search })}
              data-testid={`search-category-${node.slug}`}
            >
              {label(entityName("category", node, entities))}
            </Link>
          </Button>
        ))}
      </nav>
    );
  return (
    <>
      {said === null ? null : (
        <p role="status" data-testid="search-reading" className="mt-2 text-sm text-foreground">
          {said}
        </p>
      )}
      <InFindRow slot={slot}>
        {save}
        <FindTool label={t("shell.searchClear")}>
          <Button asChild variant="outline" className={FIND_TOOL}>
            {here === undefined ? (
              <Link to="/" aria-label={t("shell.searchClear")} data-testid="search-clear-all">
                {cleared}
              </Link>
            ) : (
              <Link
                to="/c/$slug"
                params={{ slug: here.slug }}
                aria-label={t("shell.searchClear")}
                data-testid="search-clear-all"
              >
                {cleared}
              </Link>
            )}
          </Button>
        </FindTool>
        {categoryId === null ? (
          lost ? null : (
            links
          )
        ) : (
          <Button asChild variant="outline" className={PLACE}>
            <Link to="/" search={search} data-testid="search-everywhere">
              {t("search.allCategories")}
            </Link>
          </Button>
        )}
      </InFindRow>
      {/* A search that found nothing leads on by its categories, in words of their own row. */}
      {lost && links !== null ? <div className="mt-2">{links}</div> : null}
    </>
  );
}
