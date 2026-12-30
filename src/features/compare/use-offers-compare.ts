import { useCallback } from "react";

import { useCategoryTree } from "@/features/categories/category-tree";

/**
 * L5N (DEC-878) — WHICH CATEGORIES OFFER COMPARE: the catalogue's own switch, as the category tree
 * carries it. Until the tree is in, and when it cannot be read, none does: a button that would set
 * nothing side by side is never drawn. `named` are the categories of the ads on screen: an ad keeps
 * its category's switch where the visitor's market does not list that category.
 */
export function useOffersCompare(named: readonly string[]): (category: string) => boolean {
  const { tree } = useCategoryTree({ named });
  return useCallback((category) => tree.byId.get(category)?.compare === true, [tree]);
}
