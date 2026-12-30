import { createContext, useContext, useMemo } from "react";

import type { CatalogTokens } from "@/i18n";
import { useI18n } from "@/i18n";

/**
 * Bundle 4 steps 28–29 — WHAT THE POSTING SCREENS DRAW CATALOGUE TOKENS WITH.
 *
 * The wizard resolves the country and the category paths once and provides them
 * here; every seller and buyer screen under it reads this scope and hands it to
 * the one renderer (`@/i18n/catalog-tokens`). `moveTo` is the {category:…}
 * button's action — null where no move is possible (a pointer then reads as
 * plain words).
 */
export interface CatalogScope extends CatalogTokens {
  moveTo: ((slug: string) => void) | null;
  /** The market whose questions and choices the form offers; null, every market's (form-market.ts). */
  market: string | null;
}

/** Provided by `CatalogScopeProvider` (./catalog-scope-provider). */
export const ScopeContext = createContext<CatalogScope | null>(null);

const NO_PATH = () => null;

/** The scope in force; outside a provider: the fallback country words, no pointers. */
export function useCatalogScope(): CatalogScope {
  const scope = useContext(ScopeContext);
  const { t } = useI18n();
  const fallback = t("post.catalog.yourCountry");
  return useMemo(
    () => scope ?? { country: fallback, categoryPath: NO_PATH, moveTo: null, market: null },
    [scope, fallback],
  );
}
