import { groupAt, sectionAt } from "@/components/shell/admin-nav-layer";
import type { NavAlertId } from "@/config/panels.types";
import type { MessageKey } from "@/i18n";

/**
 * The admin epoch's section register (DEC-014, U0).
 *
 * ONE source of truth: nav, breadcrumbs, the landing grid, the deep-link guard
 * and every section page read this list. Components never name a section.
 *
 * Law F3: `permission` decides what the UI RENDERS. The server (RLS /
 * has_permission) remains the sole authorization authority for every action a
 * section will later perform.
 *
 * TAGS (REQ-041) is INTENTIONALLY ABSENT until U7 creates its own resource and
 * permission. It must never be gated on a borrowed permission.
 */
type AdminSectionShape = {
  readonly id: string;
  readonly path: string;
  readonly permission: string;
  readonly titleKey: MessageKey;
  readonly bodyKey: MessageKey;
  /**
   * C3-UX-2 — the MENU GROUP this section hangs under, when it has one. The
   * group is presentation only: it carries NO permission of its own and every
   * sub-item keeps its own gate (law F3 unchanged).
   */
  readonly group?: AdminGroupId;
  /** Bundle 22 turn 20 (DEC-219) — the menu alert the server raises for this section. */
  readonly alert?: NavAlertId;
};

/** The admin nav's groups. Brands and Tags join `categories` when they land. */
export const ADMIN_GROUPS = {
  // IE-1r PART C — the LABEL is "Catalog"; the id, route and testid carrier
  // (`admin-group-categories`) are unchanged.
  categories: { id: "categories", titleKey: "admin.nav.group.catalog" },
  // LOCATIONS ERA L2b-C1 — geography folds into ONE group the way Catalog did:
  // Places (the tree) and Countries (the markets); the plans moved to
  // Monetisation's Posting caps in P-1b. The group owns the overview page; it still carries no permission of its
  // own, and each child section keeps its gate (F3).
  locations: {
    id: "locations",
    titleKey: "admin.nav.group.locations",
    path: "/admin/locations",
  },
  // Bundle 11, the Listings console, L2 (D134) — All listings and the Screening
  // queue under one group, as Catalog holds Categories; no page of its own.
  listings: { id: "listings", titleKey: "admin.nav.group.listings" },
  // P-1b (D290) — the credits model's products and console: one section today
  // (Markets, Levels, Per-category perks, Reach, Prices, Posting caps), right
  // after Listings in the menu. No page of its own; the section keeps its gate (F3).
  monetisation: { id: "monetisation", titleKey: "admin.nav.group.monetisation" },
  // Bundle 13 turn 5 (D158, DEC-091) — the outside services the product pays
  // for; AI first. No page of its own; each section keeps its gate (F3).
  services: { id: "services", titleKey: "admin.nav.group.services" },
} as const satisfies Record<
  string,
  { readonly id: string; readonly titleKey: MessageKey; readonly path?: string }
>;

export type AdminGroupId = keyof typeof ADMIN_GROUPS;

export const ADMIN_SECTIONS = [
  {
    id: "listings",
    path: "/admin/listings",
    permission: "listings:view",
    titleKey: "admin.section.listings.title",
    bodyKey: "admin.section.listings.body",
    group: "listings",
  },
  {
    id: "screening",
    path: "/admin/screening",
    permission: "listings:review",
    titleKey: "admin.section.screening.title",
    bodyKey: "admin.section.screening.body",
    group: "listings",
  },
  {
    // P-1b (D290, D303): the levels, the reach, their per-category perks and
    // prices per market, the free baseline and the paid-levels switch per
    // country, and (until P-2) the free plan's posting caps. /admin/packages
    // and /admin/coverage redirect here.
    id: "monetisation",
    path: "/admin/monetisation",
    permission: "packages:view",
    titleKey: "admin.section.monetisation.title",
    bodyKey: "admin.section.monetisation.body",
    group: "monetisation",
  },
  {
    id: "users",
    path: "/admin/users",
    permission: "profiles:view",
    titleKey: "admin.section.users.title",
    bodyKey: "admin.section.users.body",
  },
  {
    id: "roles",
    path: "/admin/roles",
    permission: "roles:view",
    titleKey: "admin.section.roles.title",
    bodyKey: "admin.section.roles.body",
  },
  {
    id: "audit",
    path: "/admin/audit",
    permission: "audit_logs:view",
    titleKey: "admin.section.audit.title",
    bodyKey: "admin.section.audit.body",
  },
  {
    id: "errors",
    path: "/admin/errors",
    permission: "errors:view",
    titleKey: "admin.section.errors.title",
    bodyKey: "admin.section.errors.body",
  },
  {
    id: "locations",
    path: "/admin/places",
    permission: "locations:view",
    titleKey: "admin.section.places.title",
    bodyKey: "admin.section.places.body",
    group: "locations",
  },
  {
    id: "countries",
    path: "/admin/countries",
    permission: "countries:view",
    titleKey: "admin.section.countries.title",
    bodyKey: "admin.section.countries.body",
    group: "locations",
  },
  {
    id: "categories",
    path: "/admin/categories",
    permission: "categories:view",
    titleKey: "admin.section.categories.title",
    bodyKey: "admin.section.categories.body",
    group: "categories",
  },
  {
    id: "attributes",
    path: "/admin/attributes",
    permission: "categories:view",
    titleKey: "admin.section.attributes.title",
    bodyKey: "admin.section.attributes.body",
    group: "categories",
  },
  {
    id: "images",
    path: "/admin/images",
    permission: "categories:view",
    titleKey: "admin.section.images.title",
    bodyKey: "admin.section.images.body",
    group: "categories",
  },
  {
    id: "translations",
    path: "/admin/translations",
    permission: "translations:view",
    titleKey: "admin.section.translations.title",
    bodyKey: "admin.section.translations.body",
  },
  {
    id: "legal",
    path: "/admin/legal",
    permission: "legal:view",
    titleKey: "admin.section.legal.title",
    bodyKey: "admin.section.legal.body",
    alert: "legalReview",
  },
  {
    id: "ai",
    path: "/admin/ai",
    permission: "services:view",
    titleKey: "admin.section.ai.title",
    bodyKey: "admin.section.ai.body",
    group: "services",
  },
  {
    id: "operations",
    path: "/admin/operations",
    permission: "services:view",
    titleKey: "admin.section.operations.title",
    bodyKey: "admin.section.operations.body",
    group: "services",
    alert: "jobsAttention",
  },
] as const satisfies readonly AdminSectionShape[];

export type AdminSection = (typeof ADMIN_SECTIONS)[number];
export type AdminSectionId = AdminSection["id"];

/** The section that owns a pathname, or null for the landing / unknown paths. */
export function sectionForPath(pathname: string): AdminSection | null {
  return sectionAt(ADMIN_SECTIONS, pathname);
}

/** Section id → its page's own section record (used by each section route). */
export function sectionById(id: AdminSectionId): AdminSection {
  const found = ADMIN_SECTIONS.find((section) => section.id === id);
  // Law F4 — a missing section is a programming error, never a silent blank.
  if (!found) throw new Error(`[admin] unknown section id: ${id}`);
  return found;
}

/** The group a section hangs under, or null when it sits at the top level. */
export function groupForSection(section: AdminSection) {
  const id = sectionGroupId(section);
  return id ? ADMIN_GROUPS[id] : null;
}

/** The group whose own page exactly matches this pathname, when one exists. */
export function groupForPath(pathname: string) {
  return groupAt(Object.values(ADMIN_GROUPS), pathname);
}

/** The declared group id of a section (the literal union hides the optional). */
export function sectionGroupId(section: AdminSection): AdminGroupId | null {
  return (section as { group?: AdminGroupId }).group ?? null;
}
