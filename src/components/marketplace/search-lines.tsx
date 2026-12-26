import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { FailureNotice } from "@/components/shell/failure-notice";
import { Button } from "@/components/ui/button";
import {
  type CategoryNode,
  type CategoryTree,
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

/** The categories a text names, as the tree on the page holds them; none for a text the finder refuses. */
type Named = { of: string; ids: string[] } | { of: string; error: unknown };

/**
 * The categories a search names, asked once for its words and the reader's language. An answer to
 * words no longer asked is dropped. A failure is a state with its error, and `ask` asks again.
 */
function useNamedCategories(words: string | null): { named: Named | null; ask: () => void } {
  const { language } = useI18n();
  const [named, setNamed] = useState<Named | null>(null);
  const [again, setAgain] = useState(0);
  useEffect(() => {
    if (words === null || words.length < FINDER_MIN || words.length > FINDER_MAX) return;
    const controller = new AbortController();
    findLeaves(words, language, controller.signal).then(
      (hits) => setNamed({ of: words, ids: [...new Set(hits.map((hit) => hit.leafId))] }),
      (error: unknown) => {
        if (!controller.signal.aborted) setNamed({ of: words, error });
      },
    );
    return () => controller.abort();
  }, [words, language, again]);
  // Another search's answer is never drawn for this one.
  return {
    named: named !== null && named.of === words ? named : null,
    ask: () => {
      setNamed(null);
      setAgain((n) => n + 1);
    },
  };
}

const nodesOf = (tree: CategoryTree, ids: readonly string[]): CategoryNode[] =>
  ids.flatMap((id) => tree.byId.get(id) ?? []).slice(0, SEARCH_CATEGORIES);

/**
 * L5B — WHAT A SEARCH SAYS ABOVE ITS ADS, inside the find bar's on-demand part: the spelling it
 * used when a word was read otherwise (`corrected`), or that no ad held every word and which words
 * the ads have (`relaxed`); then a way to a narrower or a wider list with the same words: from every
 * category, a link to each category the words name; from one category, a link to all of them.
 */
export function SearchLines({
  words,
  searched,
  categoryId,
}: {
  /** The words in the address. */
  words: string;
  /** What the search did with them, or null while it is asked or when it failed. */
  searched: SearchReading | null;
  categoryId: string | null;
}) {
  const { t, tv, entities } = useI18n();
  const { tree } = useCategoryTree();
  const { named, ask } = useNamedCategories(categoryId === null ? words : null);
  const search = { q: routerValue(words) };
  const categories = named !== null && "ids" in named ? nodesOf(tree, named.ids) : [];
  const said =
    searched === null
      ? null
      : searched.relaxed
        ? tv("search.relaxed", { words: searched.usedQuery })
        : searched.corrected !== null
          ? tv("search.corrected", { words: searched.corrected })
          : null;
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
                search={search}
                data-testid={`search-category-${node.slug}`}
              >
                {tv("search.inCategory", { category: entityName("category", node, entities) })}
              </Link>
            </Button>
          ))}
        </nav>
      ) : null}
      {named !== null && "error" in named ? (
        <div className="mt-2">
          <FailureNotice
            error={named.error}
            testid="search-categories-failed"
            size="line"
            subject={<span>{t("search.categoriesFailed")}</span>}
            onRetry={ask}
          />
        </div>
      ) : null}
    </>
  );
}
