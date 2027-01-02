import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { refreshAfterWrite } from "@/lib/refresh-after-write";
import { listCategories, toRoster } from "@/features/admin-categories/categories-service";
import { AUTH_DERIVED_ROOT } from "@/lib/query-keys";

import {
  listCountries,
  listMarkets,
  markMarketFeatureReady,
  setMarket,
  setMarketFeature,
  setCountryActive,
  setCountryRootOrder,
  upsertCountry,
  type UpsertCountryInput,
} from "./countries-service";
import { changeFeatureInMarkets } from "./market-features-many";
import type { MarketFieldChanges, MarketStatus } from "./market-readiness";

/**
 * LOCATIONS ERA L2b-C1 — the countries console's cache namespace. It starts at
 * AUTH_DERIVED_ROOT so a sign-out drops every read with one removeQueries()
 * (U1g-3 purge law).
 */
export const ADMIN_COUNTRIES_KEY = [AUTH_DERIVED_ROOT, "admin", "countries"] as const;

/** ONE READ: search and status are client-side sieves over this roster. */
export function useAdminCountries(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: [...ADMIN_COUNTRIES_KEY, "list"],
    queryFn: listCountries,
    staleTime: 15_000,
    enabled: options?.enabled ?? true,
  });
}

/**
 * L5 part 3 — every market's readiness, one read under the console's namespace so a country write
 * refreshes it too; drawn only when `admin_markets` is allowed (`enabled`).
 */
export function useAdminMarkets(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: [...ADMIN_COUNTRIES_KEY, "markets"],
    queryFn: listMarkets,
    staleTime: 15_000,
    enabled: options?.enabled ?? true,
  });
}

/**
 * The ACTIVE ROOT categories, in the global order — the universe the rail-order
 * dialog reorders. Read through the categories console's own seam (B1/B3), so
 * there is exactly one client definition of what a root is.
 */
export const ROOT_CATEGORIES_KEY = [AUTH_DERIVED_ROOT, "admin", "categories", "roots"] as const;

export function useRootCategories() {
  return useQuery({
    queryKey: ROOT_CATEGORIES_KEY,
    queryFn: async () => {
      const roster = toRoster(await listCategories());
      return roster
        .filter((row) => row.depth === 0 && row.isActive)
        .map((row) => ({ id: row.id, slug: row.slug, nameEn: row.nameEn }));
    },
    // INC-814: the rail-order dialog sends this whole list to a door that
    // refuses a set that has changed — read it fresh each time it opens.
    staleTime: 0,
    refetchOnMount: "always",
  });
}

function useInvalidateCountries() {
  const queryClient = useQueryClient();
  return async () => {
    await refreshAfterWrite(queryClient, { queryKey: ADMIN_COUNTRIES_KEY });
    // A market's anchor and its open state are also places: the roster next
    // door must not keep a stale market in its picker (F4 — no stale truth).
    await refreshAfterWrite(queryClient, {
      queryKey: [AUTH_DERIVED_ROOT, "admin", "locations"],
    });
  };
}

export function useUpsertCountry() {
  const invalidate = useInvalidateCountries();
  return useMutation({
    // INC-558's class — the page's editors are seeded from this read (useSettling).
    mutationKey: ADMIN_COUNTRIES_KEY,
    mutationFn: (input: UpsertCountryInput) => upsertCountry(input),
    onSettled: invalidate,
  });
}

export function useSetCountryActive() {
  const invalidate = useInvalidateCountries();
  return useMutation({
    mutationFn: (input: { code: string; active: boolean; forceHide?: boolean }) =>
      setCountryActive(input),
    onSettled: invalidate,
  });
}

export function useSetCountryRootOrder() {
  const invalidate = useInvalidateCountries();
  return useMutation({
    // INC-558's class — the page's editors are seeded from this read (useSettling).
    mutationKey: ADMIN_COUNTRIES_KEY,
    mutationFn: (input: { code: string; categoryIds: string[] }) => setCountryRootOrder(input),
    onSettled: invalidate,
  });
}

export function useSetMarket() {
  const invalidate = useInvalidateCountries();
  return useMutation({
    mutationFn: (input: { code: string; changes: MarketFieldChanges | { status: MarketStatus } }) =>
      setMarket(input),
    onSettled: invalidate,
  });
}

/**
 * lovable-lx2 part 1 (DEC-720) — one feature of one market: its checks marked as passed, or the
 * feature turned on or off. Either way the markets are read again once the door has answered (a
 * refusal too: `nothingChanged` means someone else already changed it).
 */
export function useMarketFeature() {
  const invalidate = useInvalidateCountries();
  return useMutation({
    mutationFn: (
      input:
        | { kind: "ready"; code: string; feature: string; note: string }
        | { kind: "set"; code: string; feature: string; on: boolean; note: string },
    ) =>
      input.kind === "ready"
        ? markMarketFeatureReady({ code: input.code, feature: input.feature, note: input.note })
        : setMarketFeature({
            code: input.code,
            feature: input.feature,
            on: input.on,
            note: input.note,
          }),
    onSettled: invalidate,
  });
}

/**
 * lovable-lset11 (INC-1820) — one feature in many markets, with one note; the markets are read again
 * once, after the last one was asked.
 */
export function useMarketFeatureMany() {
  const invalidate = useInvalidateCountries();
  return useMutation({ mutationFn: changeFeatureInMarkets, onSettled: invalidate });
}
