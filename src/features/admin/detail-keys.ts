import { AUTH_DERIVED_ROOT } from "@/lib/query-keys";

/**
 * lovable-lpw (INC-1788) — THE KEYS OF THE STAFF DETAIL READS, apart from the services behind them.
 *
 * The shell's last crumb (src/components/shell/admin-detail-crumbs.tsx) draws what the page's own
 * read filled and asks nothing itself. It needs the read's key and never the read: while it
 * imported the hooks, every staff refusal word those services name counted as a word the shell can
 * show, so all of them rode every visitor's first download (scripts/conformance/strings-layers.ts
 * follows imports). The page's hooks and the crumb both read the key here.
 */
/** Auth-derived: one removeQueries() on sign-out purges every console's cache (U1g-3). */
export const ADMIN_ROLES_KEY = [AUTH_DERIVED_ROOT, "admin", "roles"] as const;
export const ADMIN_USERS_KEY = [AUTH_DERIVED_ROOT, "admin", "users"] as const;
export const ADMIN_TRANSLATIONS_KEY = [AUTH_DERIVED_ROOT, "admin", "translations"] as const;
export const ADMIN_LISTINGS_KEY = [AUTH_DERIVED_ROOT, "admin", "listings"] as const;

export const adminRoleKey = (roleId: string) => [...ADMIN_ROLES_KEY, "detail", roleId] as const;
export const adminUserDetailKey = (userId: string) =>
  [...ADMIN_USERS_KEY, "detail", userId] as const;
export const adminLanguagesKey = [...ADMIN_TRANSLATIONS_KEY, "languages"] as const;
/** INC-1292 — the one cache key of an ad's console read; the Edit wizard fills it from its own read. */
export const adminListingKey = (listingId: string) =>
  [...ADMIN_LISTINGS_KEY, "detail", listingId] as const;
