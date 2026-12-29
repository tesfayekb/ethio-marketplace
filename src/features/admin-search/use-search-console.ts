import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { AUTH_DERIVED_ROOT } from "@/lib/query-keys";
import { refreshAfterWrite } from "@/lib/refresh-after-write";

import { readSearchLanguages, readSearchRules } from "./search-service";
import { readCategoryWords, type WordsCursor } from "./words-service";

/**
 * L5B2 (Stage 5) — the search console's cache namespace. It starts at AUTH_DERIVED_ROOT so a
 * sign-out drops both reads (U1g-3 purge law); a write settles both, for a changed letter changes
 * the names' order and the ads that wait.
 */
export const ADMIN_SEARCH_KEY = [AUTH_DERIVED_ROOT, "admin", "search"] as const;

/** Letters, names and numbers arrive in one read. */
export function useSearchRules() {
  return useQuery({
    queryKey: [...ADMIN_SEARCH_KEY, "rules"],
    queryFn: readSearchRules,
    staleTime: 15_000,
  });
}

/** The languages count every ad, so they are a read of their own and a failure of their own. */
export function useSearchLanguages() {
  return useQuery({
    queryKey: [...ADMIN_SEARCH_KEY, "languages"],
    queryFn: readSearchLanguages,
    staleTime: 15_000,
  });
}

/** L5W — a page of the everyday words; the page before stays drawn while the next is read. */
export function useCategoryWords(word: string, after: WordsCursor | null, size: number) {
  return useQuery({
    queryKey: [...ADMIN_SEARCH_KEY, "words", word, after, size],
    queryFn: () => readCategoryWords({ word, after, size }),
    staleTime: 15_000,
    placeholderData: keepPreviousData,
  });
}

export function useSearchWrite<TInput, TAnswer>(write: (input: TInput) => Promise<TAnswer>) {
  const queryClient = useQueryClient();
  return useMutation({
    // INC-558's class — the dialogs are seeded from these reads (useSettling).
    mutationKey: ADMIN_SEARCH_KEY,
    mutationFn: write,
    onSettled: async () => {
      await refreshAfterWrite(queryClient, { queryKey: ADMIN_SEARCH_KEY });
    },
  });
}
