import { groupAt, sectionAt } from "@/components/shell/admin-nav-layer";
import type { NavAlertId, NoticePanel } from "@/config/panels.types";
import type { PermissionedDoor, RowResourceDoor } from "@/features/permissions/use-may-call";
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
 * PL1 — A SECTION NAMES THE DOOR ITS PAGE READS FIRST, never a permission. Its permission is
 * that door's, read from the manifest's own cell where it is asked (`doorPermission(section.door)`,
 * use-may-call.ts), so the day a door moves to another permission the menu line, the page gate, the landing grid
 * and every link to the page follow by themselves. This file stays plain data (the door's type
 * is erased): the Guide sheet a public page draws reads it (guide-next.ts), and the door map
 * rides admin chunks only. The Images page draws nothing yet and names the catalogue's read
 * until its console lands with a read of its own.
 *
 * TAGS (REQ-041) is INTENTIONALLY ABSENT until U7 creates its own resource and
 * permission. It must never be gated on a borrowed permission.
 */
type AdminSectionShape = {
  readonly id: string;
  readonly path: string;
  /**
   * The door the section's page reads first; the section's permission is that door's. A door whose
   * row names its resource (a letter desk's cases) asks any one of its list (`doorAsks`).
   */
  readonly door: PermissionedDoor | RowResourceDoor;
  readonly titleKey: MessageKey;
  readonly bodyKey: MessageKey;
  /**
   * lovable-lx6 (item 0) — the words a person may look for this section by when its name is
   * another: plain data, never drawn. Every section has one (LXK-1, section-search.census.test.ts).
   */
  readonly searchKey: string;
  /**
   * Admin menu by relation — the menu's word for the section when it differs from its title: the
   * rail item and the breadcrumb show it; the page heading and the home card keep `titleKey`.
   */
  readonly navKey?: MessageKey;
  /**
   * C3-UX-2 — the MENU GROUP this section hangs under, when it has one. The
   * group is presentation only: it carries NO permission of its own and every
   * sub-item keeps its own gate (law F3 unchanged).
   */
  readonly group?: AdminGroupId;
  /** Bundle 22 turn 20 (DEC-219) — the menu alert the server raises for this section. */
  readonly alert?: NavAlertId;
  /** Stage 3 (LS3A, DEC-659) — the section is a panel's Notifications row: its menu line carries that panel's unseen count. */
  readonly unseen?: NoticePanel;
};

/** The admin nav's groups. Brands and Tags join `categories` when they land. */
export const ADMIN_GROUPS = {
  // Admin menu by relation (INC-1499) — the menu follows the flow of the work: daily work first
  // (Listings, AI and safety, People), then the marketplace's set-up (Catalog, Locations,
  // Monetisation, Content), then watching the site (System). The rail's order is the sections'
  // order below; a group sits at its first section's place.
  // Bundle 11, the Listings console, L2 (D134) — All listings and the Screening
  // queue under one group, as Catalog holds Categories; no page of its own.
  listings: { id: "listings", titleKey: "admin.nav.group.listings" },
  // lovable-lx6 (item 0) — the id stays `inbox`; its label is "Help": the help requests and the
  // Help answers. No page of its own (F3).
  inbox: { id: "inbox", titleKey: "admin.nav.group.inbox" },
  // lovable-lx6 (item 0) — Reports: what waits for a person's decision (reports, the AI's own
  // decisions, conversations). Right after Help, before AI and safety. No page of its own (F3).
  reports: { id: "reports", titleKey: "admin.nav.group.reports" },
  // Bundle 13 turn 5 (D158, DEC-091) — the id stays `services`; its label is "AI and safety":
  // the automatic screening's pages and the AI features. No page of its own (F3).
  services: { id: "services", titleKey: "admin.nav.group.services" },
  // Users and Roles & Permissions. No page of its own (F3).
  people: { id: "people", titleKey: "admin.nav.group.people" },
  // IE-1r PART C — the LABEL is "Catalog"; the id, route and testid carrier
  // (`admin-group-categories`) are unchanged.
  categories: { id: "categories", titleKey: "admin.nav.group.catalog" },
  // LOCATIONS ERA L2b-C1 — Places (the tree) and Countries (the markets). The group owns the
  // overview page; it still carries no permission of its own, and each child keeps its gate (F3).
  locations: {
    id: "locations",
    titleKey: "admin.nav.group.locations",
    path: "/admin/locations",
  },
  // P-1b (D290) — the credits model's products and console: one section. No page of its own (F3).
  monetisation: { id: "monetisation", titleKey: "admin.nav.group.monetisation" },
  // Translations and Legal. No page of its own (F3).
  content: { id: "content", titleKey: "admin.nav.group.content" },
  // Operations, Errors and Audit & Security. No page of its own (F3).
  system: { id: "system", titleKey: "admin.nav.group.system" },
  // LS3B (DEC-702) — "Admin settings": the SITE-WIDE settings, area by area, and nothing personal
  // (a person's own settings live in My settings and Seller settings). Its first area is
  // Notification control. The menu's last row (its first section is the list's last); no page of
  // its own and no permission of its own, so it is drawn only for a person who may open an area (F3).
  settings: { id: "settings", titleKey: "admin.nav.group.settings" },
} as const satisfies Record<
  string,
  { readonly id: string; readonly titleKey: MessageKey; readonly path?: string }
>;

export type AdminGroupId = keyof typeof ADMIN_GROUPS;

export const ADMIN_SECTIONS = [
  {
    id: "listings",
    path: "/admin/listings",
    door: "admin_list_listings",
    titleKey: "admin.section.listings.title",
    bodyKey: "admin.section.listings.body",
    searchKey: "ads, adverts, posts",
    group: "listings",
  },
  {
    id: "screening",
    path: "/admin/screening",
    door: "admin_screening_queue",
    titleKey: "admin.section.screening.title",
    bodyKey: "admin.section.screening.body",
    searchKey: "review, queue, listings",
    group: "listings",
  },
  {
    // lovable-lx2 part 2a — Help requests: the requests of the three desks. Its door asks any one
    // desk's reader (a row-resource door); the menu's mark says that a request is late.
    id: "inbox",
    path: "/admin/inbox",
    door: "admin_cases",
    titleKey: "admin.section.inbox.title",
    bodyKey: "admin.section.inbox.body",
    searchKey: "support, contact, ticket, question, inbox, help desk",
    group: "inbox",
    alert: "casesOverdue",
  },
  {
    id: "inboxAnswers",
    path: "/admin/inbox/answers",
    door: "admin_desk_answers",
    titleKey: "admin.section.inboxAnswers.title",
    bodyKey: "admin.section.inboxAnswers.body",
    searchKey: "FAQ, common questions, topics",
    group: "inbox",
  },
  {
    // lovable-lx7 (item 2) — the AI's drafted answers, for staff to check. Its door is the list's
    // read (support:view); the levels and the practice questions ask support:answers.
    id: "inboxDrafts",
    path: "/admin/inbox/drafts",
    door: "admin_desk_drafts",
    titleKey: "admin.section.inboxDrafts.title",
    bodyKey: "admin.section.inboxDrafts.body",
    searchKey: "AI answers, assistant, writer, practice, trial",
    group: "inbox",
  },
  {
    id: "inboxReports",
    path: "/admin/inbox/reports",
    door: "admin_standing_cases",
    titleKey: "admin.section.inboxReports.title",
    bodyKey: "admin.section.inboxReports.body",
    searchKey: "reports, breaches, appeals",
    group: "reports",
  },
  {
    id: "inboxDecisions",
    path: "/admin/inbox/decisions",
    door: "admin_account_decisions",
    titleKey: "admin.section.inboxDecisions.title",
    bodyKey: "admin.section.inboxDecisions.body",
    searchKey: "AI, decisions, review",
    group: "reports",
  },
  {
    id: "inboxConversations",
    path: "/admin/inbox/conversations",
    door: "admin_conversations",
    titleKey: "admin.section.inboxConversations.title",
    bodyKey: "admin.section.inboxConversations.body",
    searchKey: "messages, conversations, chat",
    group: "reports",
  },
  {
    // lovable-lx6 (item 7) — the records staff keep from erasure. Its door is the list's read
    // (legal_requests:view); setting and releasing a hold ask legal_requests:work.
    id: "inboxHolds",
    path: "/admin/inbox/holds",
    door: "admin_holds",
    titleKey: "admin.section.inboxHolds.title",
    bodyKey: "admin.section.inboxHolds.body",
    searchKey: "holds, records, retention",
    group: "reports",
  },
  {
    // Stage 2 screens, part A — AI and safety: automatic screening's overview, dials, policy and
    // emergency. Its door is the overview's read (screening:view).
    id: "safety",
    path: "/admin/safety",
    door: "admin_screening_overview",
    titleKey: "admin.section.safety.title",
    bodyKey: "admin.section.safety.body",
    searchKey: "overview, screening, safety",
    // The menu says Overview; the page heading and the home card keep the title.
    navKey: "admin.safety.tabs.overview",
    group: "services",
  },
  {
    id: "safetyExceptions",
    path: "/admin/safety/exceptions",
    door: "admin_screening_exceptions",
    titleKey: "admin.section.safetyExceptions.title",
    bodyKey: "admin.section.safetyExceptions.body",
    searchKey: "exceptions, screening",
    navKey: "admin.safety.tabs.exceptions",
    group: "services",
  },
  {
    id: "safetyLog",
    path: "/admin/safety/log",
    door: "admin_screening_log",
    titleKey: "admin.section.safetyLog.title",
    bodyKey: "admin.section.safetyLog.body",
    searchKey: "decisions, log, screening",
    navKey: "admin.safety.tabs.log",
    group: "services",
  },
  {
    id: "safetyReadings",
    path: "/admin/safety/readings",
    door: "admin_screening_readings",
    titleKey: "admin.section.safetyReadings.title",
    bodyKey: "admin.section.safetyReadings.body",
    searchKey: "readings, screening",
    navKey: "admin.safety.tabs.readings",
    group: "services",
  },
  {
    // Stage 2 (LS2H Part 2) — the staff Notices page, gated by its reader door. Stage 3 (LS3A):
    // it is the Admin panel's Notifications row; its list, count and seen mark read the panel
    // doors, which ask no permission, so the section keeps this door as its gate (PL1).
    // LS3B (INC-1659): a top row of the menu, in no group and with no AI and safety tab (SAT-1),
    // named "Notifications" in the menu, on its page and on its home card. Its place in this list
    // and its address are unchanged; the menu places the row first (rail-items.ts).
    id: "safetyNotices",
    path: "/admin/safety/notices",
    door: "admin_screening_notices",
    titleKey: "nav.notifications",
    bodyKey: "admin.section.safetyNotices.body",
    searchKey: "notices, notifications",
    unseen: "admin",
  },
  {
    // Admin menu by relation — the Dials page as a section of its own, gated by its reader door.
    id: "safetyDials",
    path: "/admin/safety/dials",
    door: "admin_screening_dials",
    titleKey: "admin.section.safetyDials.title",
    bodyKey: "admin.section.safetyDials.body",
    searchKey: "dials, limits, screening",
    navKey: "admin.safety.tabs.dials",
    group: "services",
  },
  {
    // The Policy page as a section of its own, gated by its reader door.
    id: "safetyPolicy",
    path: "/admin/safety/policy",
    door: "admin_screening_policy",
    titleKey: "admin.section.safetyPolicy.title",
    bodyKey: "admin.section.safetyPolicy.body",
    searchKey: "policy, rules, screening",
    navKey: "admin.safety.tabs.policy",
    group: "services",
  },
  {
    // Lane LWORDS (INC-1630) — the forcing word list, gated by its reader door.
    id: "safetyWords",
    path: "/admin/safety/words",
    door: "admin_screening_words",
    titleKey: "admin.section.safetyWords.title",
    bodyKey: "admin.section.safetyWords.body",
    searchKey: "words, judge, screening",
    navKey: "admin.safety.tabs.words",
    group: "services",
  },
  {
    // Lane LQ — Models and languages: the test sets, gated by the sets' reader (PL1, SEC-RD-1).
    id: "safetyLanguages",
    path: "/admin/safety/languages",
    door: "admin_screening_tests",
    titleKey: "admin.section.safetyLanguages.title",
    bodyKey: "admin.section.safetyLanguages.body",
    searchKey: "languages, models, trials",
    navKey: "admin.safety.tabs.languages",
    group: "services",
  },
  {
    // Lane LQ — Quality: every viewer's scores by language, gated by the same reader.
    id: "safetyQuality",
    path: "/admin/safety/quality",
    door: "admin_screening_tests",
    titleKey: "admin.section.safetyQuality.title",
    bodyKey: "admin.section.safetyQuality.body",
    searchKey: "quality, scores, tests",
    navKey: "admin.safety.tabs.quality",
    group: "services",
  },
  {
    // Top-level, not nested under safety: a holder of the stop alone must pass the shell's gate.
    id: "safetyStop",
    path: "/admin/safety-stop",
    door: "admin_stop_screening",
    titleKey: "admin.section.safetyStop.title",
    bodyKey: "admin.section.safetyStop.body",
    searchKey: "emergency, stop, screening",
    group: "services",
  },
  {
    id: "ai",
    path: "/admin/ai",
    door: "admin_ai_features",
    titleKey: "admin.section.ai.title",
    bodyKey: "admin.section.ai.body",
    searchKey: "AI, providers, features",
    group: "services",
  },
  {
    // lovable-lx6 (item 6) — the site's own channels, where ads are posted. Its door is the
    // list's read (services:view); each write asks services:manage inside its door.
    id: "siteChannels",
    path: "/admin/channels",
    door: "admin_site_channels",
    titleKey: "admin.section.siteChannels.title",
    bodyKey: "admin.section.siteChannels.body",
    searchKey: "channels, Telegram, posts",
    group: "services",
  },
  {
    id: "users",
    path: "/admin/users",
    door: "admin_list_users",
    titleKey: "admin.section.users.title",
    bodyKey: "admin.section.users.body",
    searchKey: "people, users, accounts",
    group: "people",
  },
  {
    id: "roles",
    path: "/admin/roles",
    door: "admin_list_roles_detailed",
    titleKey: "admin.section.roles.title",
    bodyKey: "admin.section.roles.body",
    searchKey: "roles, permissions, access",
    group: "people",
  },
  {
    id: "categories",
    path: "/admin/categories",
    door: "admin_list_categories",
    titleKey: "admin.section.categories.title",
    bodyKey: "admin.section.categories.body",
    searchKey: "categories, catalog",
    group: "categories",
  },
  {
    id: "attributes",
    path: "/admin/attributes",
    door: "admin_list_attributes",
    titleKey: "admin.section.attributes.title",
    bodyKey: "admin.section.attributes.body",
    searchKey: "attributes, fields, definitions",
    group: "categories",
  },
  {
    id: "images",
    path: "/admin/images",
    door: "admin_list_categories",
    titleKey: "admin.section.images.title",
    bodyKey: "admin.section.images.body",
    searchKey: "images, pictures, categories",
    group: "categories",
  },
  {
    // Stage 5 (L5B2) — the rules the site's search reads words by, gated by their reader door.
    id: "search",
    path: "/admin/search",
    door: "admin_search_rules",
    titleKey: "admin.section.search.title",
    bodyKey: "admin.section.search.body",
    searchKey: "search, names, letters, numbers",
    group: "categories",
  },
  {
    id: "locations",
    path: "/admin/places",
    door: "admin_list_locations",
    titleKey: "admin.section.places.title",
    bodyKey: "admin.section.places.body",
    searchKey: "places, locations, areas",
    group: "locations",
  },
  {
    id: "countries",
    path: "/admin/countries",
    door: "admin_list_countries",
    titleKey: "admin.section.countries.title",
    bodyKey: "admin.section.countries.body",
    searchKey: "countries, markets",
    group: "locations",
  },
  {
    // P-1b (D290, D303): the levels, the reach, their per-category perks and
    // prices per market, the free baseline and the paid-levels switch per
    // country, and (until P-2) the free plan's posting caps. /admin/packages
    // and /admin/coverage redirect here.
    id: "monetisation",
    path: "/admin/monetisation",
    door: "admin_list_monetisation",
    titleKey: "admin.section.monetisation.title",
    bodyKey: "admin.section.monetisation.body",
    searchKey: "pricing, prices, products, credits",
    group: "monetisation",
  },
  {
    id: "translations",
    path: "/admin/translations",
    door: "admin_list_translations",
    titleKey: "admin.section.translations.title",
    bodyKey: "admin.section.translations.body",
    searchKey: "translations, languages, words",
    group: "content",
  },
  {
    id: "legal",
    path: "/admin/legal",
    door: "admin_legal_documents",
    titleKey: "admin.section.legal.title",
    bodyKey: "admin.section.legal.body",
    searchKey: "legal, terms, privacy, agreements",
    group: "content",
    alert: "legalReview",
  },
  {
    id: "operations",
    path: "/admin/operations",
    door: "admin_jobs_health",
    titleKey: "admin.section.operations.title",
    bodyKey: "admin.section.operations.body",
    searchKey: "operations, jobs, health",
    group: "system",
    alert: "jobsAttention",
  },
  {
    id: "errors",
    path: "/admin/errors",
    door: "admin_error_groups",
    titleKey: "admin.section.errors.title",
    bodyKey: "admin.section.errors.body",
    searchKey: "errors, failures, reports",
    group: "system",
  },
  {
    id: "audit",
    path: "/admin/audit",
    door: "admin_list_audit",
    titleKey: "admin.section.audit.title",
    bodyKey: "admin.section.audit.body",
    searchKey: "audit, security, history",
    group: "system",
  },
  {
    // Stage 3 (LS3A, DEC-686; LS3B, DEC-702) — the site-wide notice switches, the first area of
    // Admin settings (no AI and safety tab: SAT-1), gated by the matrix's read
    // (services:view); each write asks services:manage and a second factor inside its door.
    id: "noticeControl",
    path: "/admin/notices",
    door: "admin_notice_matrix",
    titleKey: "admin.section.noticeControl.title",
    bodyKey: "admin.section.noticeControl.body",
    searchKey: "notifications, channels, notices",
    group: "settings",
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
