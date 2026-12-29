import {
  Baby,
  Bell,
  BellPlus,
  BookOpen,
  Briefcase,
  Car,
  CircleUser,
  ClipboardList,
  Cpu,
  Dumbbell,
  Gauge,
  Heart,
  HelpCircle,
  Home,
  KeyRound,
  LayoutDashboard,
  ListChecks,
  MapPin,
  MessageSquare,
  PawPrint,
  PlusCircle,
  ScrollText,
  Settings,
  Shield,
  Shirt,
  Smartphone,
  Sofa,
  Sparkles,
  Store,
  Tag,
  Wheat,
  Wrench,
} from "lucide-react";

import type { MessageKey } from "@/i18n";
import type { LucideIcon } from "lucide-react";

import type { NavItem, Panel, PanelAuthContext, PanelId } from "./panels.types";
import { ownValue } from "@/lib/own-key";

/**
 * The panel/nav configuration — the single source of truth for the shell's
 * navigation. See docs/features/panels.md.
 *
 * Marketplace's items are NOT listed here: they are the live category tree,
 * read from public.categories at render time by the rail.
 */
export const PANELS: Record<PanelId, Panel> = {
  marketplace: {
    id: "marketplace",
    labelKey: "panel.marketplace",
    icon: Store,
    // The feed lives at "/".
    homePath: "/",
    items: [],
  },
  "my-listings": {
    id: "my-listings",
    labelKey: "panel.myListings",
    icon: ClipboardList,
    /**
     * Bundle 16 turn 2 — My Listings' own page arrived (/my-listings, D138), and
     * with it the mapping U6-C2a waited for: the shell derives this panel from
     * /my-listings as it does from /post (app-shell.tsx, `routePanel`), so the
     * panel activates by navigation like every other (useSwitchPanel).
     */
    homePath: "/my-listings",

    items: [
      /**
       * U6-C2a — THE POSTING ENTRY LIVES HERE, in MY LISTINGS.
       *
       * It sits FIRST because posting is the thing a seller comes to this panel
       * to do, and it carries an explicit testid (`post-entry`) rather than the
       * derived `rail-item-…` so the wizard's own tests address it by name. It
       * moved out of Account in C2a: Account is about the person, My Listings is
       * about what they are selling, and posting belongs to the second.
       */
      {
        id: "post-entry",
        labelKey: "nav.postListing",
        icon: PlusCircle,
        path: "/post",
        testid: "post-entry",
      },
      { id: "ml-dashboard", labelKey: "nav.dashboard", icon: LayoutDashboard },
      { id: "ml-listings", labelKey: "nav.myListings", icon: ListChecks, path: "/my-listings" },
      // LX1 part 1 (INC-1689) — the seller's inbox; LX1 part 2 (INC-1693): with its unread count.
      {
        id: "ml-messages",
        labelKey: "nav.messages",
        icon: MessageSquare,
        path: "/my-listings/messages",
        unread: "selling",
      },
      // Stage 3 (LS3A, DEC-659) — the Seller panel's own notices, with its count.
      {
        id: "ml-notifications",
        labelKey: "nav.notifications",
        icon: Bell,
        path: "/my-listings/notifications",
        unseen: "selling",
      },
      { id: "ml-featured", labelKey: "nav.featured", icon: Sparkles },
      // LS3B (INC-1658, DEC-702) — the Seller Centre's own page "Seller settings", a top row: the
      // trail reads it through panelRowAt (INC-1657).
      {
        id: "ml-settings",
        labelKey: "settings.seller",
        icon: Settings,
        path: "/my-listings/settings",
      },
    ],
  },
  account: {
    id: "account",
    labelKey: "panel.account",
    icon: CircleUser,
    homePath: "/account",
    items: [
      { id: "ac-overview", labelKey: "nav.overview", icon: Gauge, path: "/account" },
      { id: "ac-saved", labelKey: "nav.saved", icon: Heart, path: "/account/saved" },
      // L5C — the searches a buyer keeps, under the ads.
      {
        id: "ac-saved-searches",
        labelKey: "nav.savedSearches",
        icon: BellPlus,
        path: "/account/saved-searches",
      },
      { id: "ac-activity", labelKey: "nav.activity", icon: ScrollText },
      // LX1 part 1 (INC-1689) — the buyer's inbox, after Saved and before Notifications.
      {
        id: "ac-messages",
        labelKey: "nav.messages",
        icon: MessageSquare,
        path: "/account/messages",
        unread: "account",
      },
      {
        id: "ac-notifications",
        labelKey: "nav.notifications",
        icon: Bell,
        path: "/account/notifications",
        unseen: "account",
      },
      { id: "ac-addresses", labelKey: "nav.addresses", icon: MapPin },
      { id: "ac-profile", labelKey: "nav.profile", icon: CircleUser },
      // P1-f already owns this surface — link to it, never rebuild it.
      // U6-C1-R3a — an ANCHOR into that page's security section, so this item and
      // "Settings" below it are never highlighted together.
      {
        id: "ac-security",
        labelKey: "nav.signInSecurity",
        icon: KeyRound,
        path: "/settings",
        hash: "security",
      },
      { id: "ac-settings", labelKey: "settings.navLabel", icon: Settings, path: "/settings" },
      // INC-1780 (lovable-lx9) — the person's own requests to us: a private page of the Account with
      // its own row, above Help, which is public.
      {
        id: "ac-requests",
        labelKey: "nav.myRequests",
        icon: ClipboardList,
        path: "/account/requests",
      },
      // DEC-747 (lovable-lx8, which replaces DEC-736) — Help is one page for everyone (/help), and
      // the row is the current one on it and on the pages beneath it (Contact us, the confirmation).
      { id: "ac-help", labelKey: "nav.help", icon: HelpCircle, path: "/help" },
    ],
  },
  admin: {
    id: "admin",
    labelKey: "panel.admin",
    icon: Shield,
    homePath: "/admin",
    /**
     * DERIVED from src/features/admin/sections.ts (U0b, INC-069): the admin
     * panel surfaces its sections through the SAME shell panel-item seam as
     * Account and My Listings — no panel carries its own parallel navigation.
     * visibleItems() filters them with the permissions the shell already read.
     * INC-1042 (housekeeping turn 4) — they arrive with the admin navigation
     * layer (src/components/shell/admin-nav-layer.ts), never in a public page's
     * first download, so the panel's own list is empty.
     */
    items: [],
  },
};

/**
 * lovable-lx2 part 3 — a panel's fixed page that no menu row opens (a section of another page
 * leads there): the trail reads its name here, and the menu never draws it.
 */
const OFF_MENU_PAGES: readonly NavItem[] = [
  { id: "ml-shop", labelKey: "nav.shop", path: "/my-listings/shop" },
  { id: "ac-legal", labelKey: "footer.sectionLegal", path: "/account/legal" },
];

/**
 * INC-1756 — THE PUBLIC PAGES' NAMES IN THE TRAIL: a page of no panel is Home › its own name, and
 * one beneath another public page of another name comes after that page (Home › Help › Contact
 * us, lovable-lx8). A fixed route with no name here and no panel row fails PRW-3 (breadcrumbs-fixed-pages.census.test.ts).
 */
export const PUBLIC_PAGES: Readonly<Record<string, MessageKey>> = {
  "/help": "nav.help",
  "/help/confirm": "nav.help",
  "/help/contact": "nav.contact",
  "/why-refused": "footer.whyRefused",
  "/compare-ads": "compare.title",
  "/terms": "footer.terms",
  "/privacy": "footer.privacy",
  "/legal/terms": "footer.terms",
  "/legal/privacy": "footer.privacy",
  "/legal/accept": "footer.sectionLegal",
  "/legal/publishing": "footer.sectionLegal",
};

/**
 * INC-1657 — the row of a panel's own page at this address, or null. A panel row with a path is a
 * fixed page (My listings, Notifications …), so a reader that takes the last part of an address
 * for a row's id (the breadcrumbs' ad crumb under /my-listings/) asks here first: a fixed page is
 * never an id. It reads the panels' top rows and the pages off the menu; the census PRW-1 fails
 * when a fixed route under such a base has no row here.
 */
export function panelRowAt(pathname: string): NavItem | null {
  for (const panel of Object.values(PANELS))
    for (const item of panel.items) if (item.path === pathname) return item;
  return OFF_MENU_PAGES.find((page) => page.path === pathname) ?? null;
}

/**
 * The ordered panels this user may see.
 *   logged out            -> [marketplace]
 *   logged in, non-admin  -> [marketplace, my-listings, account]
 *   admin                 -> all four
 * Marketplace is always first and always present.
 */
export function panelsForUser(auth: PanelAuthContext): Panel[] {
  const panels: Panel[] = [PANELS.marketplace];
  if (auth.isAuthenticated) {
    panels.push(PANELS["my-listings"], PANELS.account);
  }
  if (auth.isAdmin) {
    panels.push(PANELS.admin);
  }
  return panels;
}

/** No permission asked, the one asked is held, or any one of a list is. */
function holdsRequired(asked: NavItem["requiredPermission"], held: readonly string[]): boolean {
  if (asked === undefined || asked === "") return true;
  return typeof asked === "string" ? held.includes(asked) : asked.some((one) => held.includes(one));
}

/** Items the user may see: anything gated by a permission they lack is dropped. */
export function visibleItems(items: readonly NavItem[], auth: PanelAuthContext): NavItem[] {
  return (
    items
      .filter((item) => holdsRequired(item.requiredPermission, auth.permissions))
      .map((item) =>
        item.children ? { ...item, children: visibleItems(item.children, auth) } : item,
      )
      // A group whose every member was filtered out is not an empty heading —
      // it disappears entirely.
      .filter((item) => !item.children || item.children.length > 0)
  );
}

/**
 * PER-CATEGORY ICON MAP (slug -> lucide glyph).
 *
 * Categories are DATA (public.categories), so they cannot carry a component in
 * the database. This map is the presentation layer's opinion about the seeded
 * top-level slugs, so a collapsed icon-only rail is readable WITHOUT hovering
 * (INC-039: every category previously rendered the same Tag glyph).
 *
 * Unmapped slugs (new categories, subcategories) fall back to Tag — the rail
 * still has a glyph on the single gutter, so nothing shifts.
 */
export const CATEGORY_ICONS: Record<string, LucideIcon> = {
  vehicles: Car,
  "real-estate": Home,
  property: Home,
  electronics: Cpu,
  "phones-tablets": Smartphone,
  "home-furniture": Sofa,
  "home-garden": Sofa,
  "fashion-clothing": Shirt,
  fashion: Shirt,
  "health-beauty": Sparkles,
  "baby-kids": Baby,
  "sports-hobbies": Dumbbell,
  "pets-animals": PawPrint,
  "business-industrial": Briefcase,
  jobs: Briefcase,
  services: Wrench,
  agriculture: Wheat,
  food: Wheat,
  education: BookOpen,
  books: BookOpen,
};

/** The glyph for a category slug; Tag when the slug is not mapped. */
export function categoryIcon(slug: string | null | undefined): LucideIcon {
  return (slug ? ownValue(CATEGORY_ICONS, slug) : undefined) ?? Tag;
}
