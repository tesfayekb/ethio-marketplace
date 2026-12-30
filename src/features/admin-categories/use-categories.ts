import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { refreshAfterWrite } from "@/lib/refresh-after-write";
import type { MarketScope } from "@/lib/market-scope";
import { AUTH_DERIVED_ROOT } from "@/lib/query-keys";

import {
  addCategoryPointer,
  createCategory,
  deleteCategory,
  listCategories,
  listCategoryPointers,
  moveCategoryPointer,
  reactivateCategory,
  removeCategoryPointer,
  setPrimaryPointer,
  reorderCategories,
  retireCategory,
  setCategoryWindow,
  setCategoryMarkets,
  updateCategory,
  type CreateCategoryInput,
  type UpdateCategoryInput,
} from "./categories-service";

/**
 * U1g-3 purge law: the key starts at AUTH_DERIVED_ROOT so a sign-out drops
 * every categories-console read with one removeQueries().
 */
export const ADMIN_CATEGORIES_KEY = [AUTH_DERIVED_ROOT, "admin", "categories"] as const;

export function useAdminCategories() {
  return useQuery({
    queryKey: [...ADMIN_CATEGORIES_KEY, "list"],
    queryFn: listCategories,
    staleTime: 30_000,
    // INC-814's class: the console re-reads the roster fresh each time it
    // opens, so a row removed meanwhile is never sent to the reorder door.
    refetchOnMount: "always",
  });
}

function useInvalidateCategories() {
  const queryClient = useQueryClient();
  return () => refreshAfterWrite(queryClient, { queryKey: ADMIN_CATEGORIES_KEY });
}

export function useCreateCategory() {
  const invalidate = useInvalidateCategories();
  return useMutation({
    mutationFn: (input: CreateCategoryInput) => createCategory(input),
    onSettled: invalidate,
  });
}

export function useUpdateCategory() {
  const invalidate = useInvalidateCategories();
  return useMutation({
    // INC-558's class — a write the roster's order and records are computed from (useSettling).
    mutationKey: ADMIN_CATEGORIES_KEY,
    mutationFn: (input: UpdateCategoryInput) => updateCategory(input),
    onSettled: invalidate,
  });
}

export function useSetCategoryWindow() {
  const invalidate = useInvalidateCategories();
  return useMutation({
    mutationFn: (input: { id: string; visibleFrom: string | null; visibleUntil: string | null }) =>
      setCategoryWindow(input),
    onSettled: invalidate,
  });
}

export function useSetCategoryMarkets() {
  const invalidate = useInvalidateCategories();
  return useMutation({
    mutationFn: (input: { id: string; markets: MarketScope }) => setCategoryMarkets(input),
    onSettled: invalidate,
  });
}

export function useRetireCategory() {
  const invalidate = useInvalidateCategories();
  return useMutation({
    mutationFn: (input: { id: string; reassignTo: string | null }) => retireCategory(input),
    onSettled: invalidate,
  });
}

export function useAddCategoryPointer() {
  const invalidate = useInvalidateCategories();
  return useMutation({
    mutationFn: (input: { parentId: string; childId: string }) => addCategoryPointer(input),
    onSettled: invalidate,
  });
}

/** C2b — the browse paths of one category (pointer-listing contract). */
export function useCategoryPointers(categoryId: string | null) {
  return useQuery({
    queryKey: [...ADMIN_CATEGORIES_KEY, "pointers", categoryId ?? "none"],
    queryFn: () => listCategoryPointers(categoryId as string),
    enabled: categoryId !== null,
    staleTime: 30_000,
  });
}

export function useMoveCategoryPointer() {
  const invalidate = useInvalidateCategories();
  return useMutation({
    mutationFn: (input: { pointerId: string; newParentId: string | null }) =>
      moveCategoryPointer(input),
    onSettled: invalidate,
  });
}

export function useRemoveCategoryPointer() {
  const invalidate = useInvalidateCategories();
  return useMutation({
    mutationFn: (pointerId: string) => removeCategoryPointer(pointerId),
    onSettled: invalidate,
  });
}

export function useSetPrimaryPointer() {
  const invalidate = useInvalidateCategories();
  return useMutation({
    mutationFn: (pointerId: string) => setPrimaryPointer(pointerId),
    onSettled: invalidate,
  });
}

export function useReorderCategories() {
  const invalidate = useInvalidateCategories();
  return useMutation({
    // INC-558's class — a write the roster's order and records are computed from (useSettling).
    mutationKey: ADMIN_CATEGORIES_KEY,
    mutationFn: (input: { parentId: string | null; orderedChildIds: string[] }) =>
      reorderCategories(input),
    onSettled: invalidate,
  });
}

/** C2d — lifecycle mutations; both invalidate the roster on settle. */
export function useReactivateCategory() {
  const invalidate = useInvalidateCategories();
  return useMutation({
    mutationFn: (input: { id: string }) => reactivateCategory(input),
    onSettled: invalidate,
  });
}

export function useDeleteCategory() {
  const invalidate = useInvalidateCategories();
  return useMutation({
    mutationFn: (input: { id: string; confirmSlug: string }) => deleteCategory(input),
    onSettled: invalidate,
  });
}
