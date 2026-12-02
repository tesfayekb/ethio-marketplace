import { useMutation, useQueries, useQuery, useQueryClient } from "@tanstack/react-query";

import { refreshAfterWrite } from "@/lib/refresh-after-write";
import { AUTH_DERIVED_ROOT } from "@/lib/query-keys";

import {
  deleteAttribute,
  linkAttribute,
  listAttributes,
  listAttributeCategories,
  listCategoryLinks,
  listEffectiveCategoryLinks,
  listOptionCoverage,
  mergeAttributes,
  setAttributeLinkOrder,
  setCardAttributes,
  setFactAttributes,
  readAttributeHolders,
  unlinkAttribute,
  updateAttributeLink,
  upsertAttribute,
  type UpsertAttributeInput,
  type LinkCellName,
  type VisibleWhen,
} from "./attributes-service";

/**
 * U1g-3 purge law: the key starts at AUTH_DERIVED_ROOT so a sign-out drops
 * every attributes-console read with one removeQueries().
 */
export const ADMIN_ATTRIBUTES_KEY = [AUTH_DERIVED_ROOT, "admin", "attributes"] as const;
/** The roster reports attribute_count / card_attribute_count, so it re-reads too. */
const ADMIN_CATEGORIES_KEY = [AUTH_DERIVED_ROOT, "admin", "categories"] as const;

export function useAdminAttributes() {
  return useQuery({
    queryKey: [...ADMIN_ATTRIBUTES_KEY, "list"],
    queryFn: listAttributes,
    staleTime: 30_000,
  });
}

/**
 * DEC-050 L3a — Amharic option coverage for the whole library, read once per
 * page load. Report-only: nothing gates on it.
 */
export function useAttributeCoverage({ enabled = true }: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: [...ADMIN_ATTRIBUTES_KEY, "coverage"],
    queryFn: listOptionCoverage,
    staleTime: 30_000,
    enabled,
  });
}

export function useCategoryLinks(categoryId: string | null) {
  return useQuery({
    queryKey: [...ADMIN_ATTRIBUTES_KEY, "links", categoryId ?? "none"],
    queryFn: () => listCategoryLinks(categoryId as string),
    enabled: categoryId !== null,
    staleTime: 10_000,
    // INC-814's class: the dialog re-reads the links fresh each time it opens,
    // so a link removed meanwhile is never sent to the order/fact/card doors.
    refetchOnMount: "always",
  });
}

function useInvalidateAttributes() {
  const queryClient = useQueryClient();
  return async () => {
    await refreshAfterWrite(queryClient, { queryKey: ADMIN_ATTRIBUTES_KEY });
    await refreshAfterWrite(queryClient, { queryKey: ADMIN_CATEGORIES_KEY });
  };
}

export function useUpsertAttribute() {
  const invalidate = useInvalidateAttributes();
  return useMutation({
    // INC-558's class — the page's editors are seeded from this read (useSettling).
    mutationKey: ADMIN_ATTRIBUTES_KEY,
    mutationFn: (input: UpsertAttributeInput) => upsertAttribute(input),
    onSettled: invalidate,
  });
}

export function useDeleteAttribute() {
  const invalidate = useInvalidateAttributes();
  return useMutation({
    mutationFn: (input: { id: string; confirmKey: string }) => deleteAttribute(input),
    onSettled: invalidate,
  });
}

export function useMergeAttributes() {
  const invalidate = useInvalidateAttributes();
  return useMutation({
    mutationFn: (input: { targetId: string; sourceIds: string[] }) => mergeAttributes(input),
    onSettled: invalidate,
  });
}

export function useLinkAttribute() {
  const invalidate = useInvalidateAttributes();
  return useMutation({
    mutationFn: (input: {
      categoryId: string;
      attributeId: string;
      isRequired: boolean;
      isFilterable: boolean;
      displayOrder: number | null;
      allowedOptions?: string[];
      defaultValue?: unknown;
      visibleWhen?: VisibleWhen;
    }) => linkAttribute(input),
    onSettled: invalidate,
  });
}

/** FIX-SCAN-1 ISSUE 1 — the atomic Required/Filterable toggle. */
export function useUpdateAttributeLink() {
  const invalidate = useInvalidateAttributes();
  return useMutation({
    mutationFn: (input: {
      linkId: string;
      isRequired?: boolean;
      isFilterable?: boolean;
      allowedOptions?: string[];
      defaultValue?: unknown;
      visibleWhen?: VisibleWhen;
      clearCells?: LinkCellName[];
    }) => updateAttributeLink(input),
    onSettled: invalidate,
  });
}

/** ES1 — never cached: the count is read fresh each time the dialog asks. */
export function useAttributeHolders(attributeId: string, linkId: string | null) {
  return useQuery({
    queryKey: [...ADMIN_ATTRIBUTES_KEY, "holders", attributeId, linkId ?? "none"],
    queryFn: () => readAttributeHolders({ attributeId, linkId }),
    enabled: linkId !== null,
    staleTime: 0,
    gcTime: 0,
    retry: false,
  });
}

/**
 * Bundle 7's named item (block S56; the tidy-up round, turn T3) — THE EDITOR'S
 * HOLDERS COUNT. A save that removes options from a definition names how many
 * listings hold an answer it removes, as "Remove from a category" does; one
 * read per removed value (`admin_attribute_holders(attribute, null, value)`).
 * `known` is false until every read has answered; a failed read is `failed`,
 * never zero. Removal is never blocked.
 */
export function useRemovedAnswerHolders(attributeId: string | null, values: readonly string[]) {
  return useQueries({
    queries: values.map((value) => ({
      queryKey: [...ADMIN_ATTRIBUTES_KEY, "holders", attributeId ?? "none", "value", value],
      queryFn: () => readAttributeHolders({ attributeId: attributeId ?? "", linkId: null, value }),
      enabled: attributeId !== null,
      staleTime: 0,
      gcTime: 0,
      retry: false,
    })),
    combine: (results) => ({
      total: results.reduce((sum, result) => sum + (result.data ?? 0), 0),
      known: results.every((result) => result.data !== undefined),
      failed: results.some((result) => result.isError),
      // INC-1302 — the first failed read's own error, for the failure notice; Retry re-reads the failed ones.
      error: results.find((result) => result.isError)?.error ?? null,
      refetchFailed: () => {
        for (const result of results) if (result.isError) void result.refetch();
      },
    }),
  });
}

export function useUnlinkAttribute() {
  const invalidate = useInvalidateAttributes();
  return useMutation({
    mutationFn: (linkId: string) => unlinkAttribute(linkId),
    onSettled: invalidate,
  });
}

export function useSetCardAttributes() {
  const invalidate = useInvalidateAttributes();
  return useMutation({
    // INC-558's class — a whole list computed from the category's links (useSettling).
    mutationKey: ADMIN_ATTRIBUTES_KEY,
    mutationFn: (input: { categoryId: string; orderedAttributeIds: string[] }) =>
      setCardAttributes(input),
    onSettled: invalidate,
  });
}

export function useSetFactAttributes() {
  const invalidate = useInvalidateAttributes();
  return useMutation({
    mutationKey: ADMIN_ATTRIBUTES_KEY,
    mutationFn: (input: { categoryId: string; orderedAttributeIds: string[] }) =>
      setFactAttributes(input),
    onSettled: invalidate,
  });
}

export function useSetAttributeLinkOrder() {
  const invalidate = useInvalidateAttributes();
  return useMutation({
    // INC-558's class — a whole list computed from the category's links (useSettling).
    mutationKey: ADMIN_ATTRIBUTES_KEY,
    mutationFn: (input: { categoryId: string; orderedLinkIds: string[] }) =>
      setAttributeLinkOrder(input),
    onSettled: invalidate,
  });
}

/**
 * C3-UX-1c — the used-by chips. One read for the whole library (not per row),
 * invalidated by every link/unlink through `useInvalidateAttributes`.
 */
export function useAttributeCategories() {
  return useQuery({
    queryKey: [...ADMIN_ATTRIBUTES_KEY, "categories"],
    queryFn: listAttributeCategories,
    staleTime: 30_000,
  });
}

/**
 * C3-INH (DEC-044) — the EFFECTIVE set for one category: own links plus the
 * inherited ones, each carrying its origin. Every link/unlink invalidation
 * above reaches it because the key sits under ADMIN_ATTRIBUTES_KEY.
 */
export function useEffectiveCategoryLinks(categoryId: string | null) {
  return useQuery({
    queryKey: [...ADMIN_ATTRIBUTES_KEY, "effective", categoryId ?? "none"],
    queryFn: () => listEffectiveCategoryLinks(categoryId as string),
    enabled: categoryId !== null,
    staleTime: 10_000,
  });
}
