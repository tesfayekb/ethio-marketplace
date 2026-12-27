import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  type CategoryNode,
  searchLeaves,
  useCategoryTree,
} from "@/features/categories/category-tree";
import { findLeaves, FINDER_MAX, FINDER_MIN } from "@/features/categories/find-leaves";
import type { SearchReading } from "@/features/feed/feed-page";
import { useI18n } from "@/i18n";
import { entityName } from "@/i18n/entity";
import { routerValue } from "@/lib/own-key";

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
 * L5B — WHAT A SEARCH SAYS ABOVE ITS ADS, inside the find bar's on-demand part: the spelling it
 * used when a word was read otherwise (`corrected`), or that no ad held every word and which words
 * the ads have (`relaxed`); then a way to a narrower or a wider list with the same words: from every
 * category, a link to each category the words name; from one category, a link to all of them.
 * L5B3 (DEC-860) — a search that found no ad still leads somewhere: its categories are then the way
 * on, each opened as it is (the words would find nothing there either).
 */
export function SearchLines({
  words,
  searched,
  categoryId,
  none,
}: {
  /** The words in the address. */
  words: string;
  /** What the search did with them, or null while it is asked or when it failed. */
  searched: SearchReading | null;
  categoryId: string | null;
  /** The list holds no ad for the words. */
  none: boolean;
}) {
  const { t, tv, entities } = useI18n();
  const { tree } = useCategoryTree();
  const found = useFinderCategories(categoryId === null ? words : null);
  const search = { q: routerValue(words) };
  const categories: CategoryNode[] =
    categoryId !== null
      ? []
      : found === null
        ? words.length < FINDER_MIN || words.length > FINDER_MAX
          ? []
          : searchLeaves(tree, words, entities, SEARCH_CATEGORIES)
        : found.flatMap((id) => tree.byId.get(id) ?? []).slice(0, SEARCH_CATEGORIES);
  const said =
    searched === null
      ? null
      : searched.relaxed
        ? tv("search.relaxed", { words: searched.usedQuery })
        : searched.corrected !== null
          ? tv("search.corrected", { words: searched.corrected })
          : null;
  const label = (category: string) =>
    none ? tv("search.browseCategory", { category }) : tv("search.inCategory", { category });
  return (
    <>
      {said === null ? null : (
        <p role="status" data-testid="search-reading" className="mt-2 text-sm text-foreground">
          {said}
        </p>
      )}
      {categoryId !== null ? (
        <div className="mt-2 flex min-w-0">
          <Button asChild variant="outline" className={PLACE}>
            <Link to="/" search={search} data-testid="search-everywhere">
              {t("search.allCategories")}
            </Link>
          </Button>
        </div>
      ) : categories.length > 0 ? (
        <nav
          aria-label={t("search.categories")}
          data-testid="search-categories"
          className="mt-2 flex min-w-0 flex-wrap gap-2"
        >
          {categories.map((node) => (
            <Button key={node.id} asChild variant="outline" className={PLACE}>
              <Link
                to="/c/$slug"
                params={{ slug: node.slug }}
                {...(none ? {} : { search })}
                data-testid={`search-category-${node.slug}`}
              >
                {label(entityName("category", node, entities))}
              </Link>
            </Button>
          ))}
        </nav>
      ) : null}
    </>
  );
}
