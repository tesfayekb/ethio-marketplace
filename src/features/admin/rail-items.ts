import {
  Bell,
  BellRing,
  Activity,
  BadgeDollarSign,
  BookCheck,
  ChartColumn,
  CircleHelp,
  FlaskConical,
  Bug,
  ClipboardCheck,
  Coins,
  Contact,
  FileText,
  Flag,
  ListChecks,
  FolderTree,
  Bot,
  BotMessageSquare,
  LifeBuoy,
  MessageCircleQuestion,
  MessagesSquare,
  Radio,
  LockKeyhole,
  ShieldAlert,
  Gauge,
  Globe2,
  Image,
  Languages,
  LibraryBig,
  List,
  MapPin,
  OctagonAlert,
  Plug,
  Sparkles,
  Store,
  TextSearch,
  ScrollText,
  Scale,
  Server,
  Shield,
  ShieldCheck,
  ShieldHalf,
  Settings,
  SlidersHorizontal,
  Users,
  WholeWord,
  type LucideIcon,
} from "lucide-react";

import type { NavItem } from "@/config/panels.types";
import { doorAsks } from "@/features/permissions/use-may-call";

import {
  ADMIN_GROUPS,
  ADMIN_SECTIONS,
  sectionGroupId,
  type AdminGroupId,
  type AdminSection,
  type AdminSectionId,
} from "./sections";

/**
 * The Admin panel's shell rail/drawer items (U0b, INC-069).
 *
 * DERIVED, never a second list: sections.ts stays the single source of truth
 * for which sections exist, their order, their route and their permission.
 * This module only adds the presentation layer's glyph opinion, exactly as
 * src/config/panels.ts does for category slugs.
 *
 * Law F3: `requiredPermission` decides what the shell RENDERS. The server
 * (RLS / has_permission) remains the sole authorization authority.
 */
const SECTION_ICONS: Record<AdminSectionId, LucideIcon> = {
  users: Users,
  roles: ShieldCheck,
  audit: ScrollText,
  errors: Bug,
  locations: MapPin,
  countries: Flag,
  categories: FolderTree,
  attributes: SlidersHorizontal,
  images: Image,
  // Stage 5 (L5B2) — the search's rules: words under a lens.
  search: TextSearch,
  translations: Languages,
  legal: Scale,
  screening: ClipboardCheck,
  // P-1b (D290) — the console's glyph; the group's is the money badge.
  monetisation: Coins,
  listings: List,
  ai: Sparkles,
  // Stage 3 (LS3A, DEC-686) — the notice control page: the bell that rings for the whole site.
  noticeControl: BellRing,
  // Stage 2 screens, part A — the AI and safety area.
  safety: ShieldHalf,
  safetyExceptions: ListChecks,
  safetyLog: ScrollText,
  safetyNotices: Bell,
  safetyReadings: ClipboardCheck,
  safetyDials: Gauge,
  safetyPolicy: BookCheck,
  safetyWords: WholeWord,
  safetyLanguages: FlaskConical,
  safetyQuality: ChartColumn,
  safetyStop: OctagonAlert,
  // lovable-lx2 part 2a; lovable-lx6 — Help (requests, answers) and Reports (reports, the AI's
  // decisions, conversations).
  inbox: LifeBuoy,
  inboxReports: ShieldAlert,
  inboxDecisions: Bot,
  inboxConversations: MessagesSquare,
  inboxAnswers: MessageCircleQuestion,
  // lovable-lx7 (item 2) — the AI's drafted answers.
  inboxDrafts: BotMessageSquare,
  // lovable-lx6 (items 6, 7) — our channels: the broadcast; the holds: the lock that keeps a record.
  siteChannels: Radio,
  inboxHolds: LockKeyhole,
  // L5 (D1) — the operations page: the incident pauses and the scheduled jobs.
  operations: Activity,
};

/**
 * Bundle 11 V2b (the operator's walk) — a group never shares its glyph with
 * one of its sections: the Catalog group is a library, Categories keeps the
 * folder tree.
 */
const GROUP_ICONS: Record<AdminGroupId, LucideIcon> = {
  categories: LibraryBig,
  locations: Globe2,
  listings: Store,
  // lovable-lx6 (item 0) — Help: the question in a circle; each child keeps its own glyph.
  inbox: CircleHelp,
  // lovable-lx6 (item 0) — Reports: the plain shield; Reports itself keeps the shield's alert.
  reports: Shield,
  monetisation: BadgeDollarSign,
  services: Plug,
  // Admin menu by relation — each differs from every child's glyph.
  people: Contact,
  content: FileText,
  system: Server,
  // LS3B (DEC-702) — Admin settings: the site-wide settings' cog; its child keeps the ringing bell.
  settings: Settings,
};

function toItem(section: AdminSection): NavItem {
  // One permission for a permissioned door, the list (any one is enough) for a row-resource door.
  const asks = doorAsks(section.door);
  const [only] = asks;
  return {
    id: `ad-${section.id}`,
    // The menu's word when the section has one (navKey); the home card keeps the title.
    labelKey: "navKey" in section ? section.navKey : section.titleKey,
    icon: SECTION_ICONS[section.id],
    path: section.path,
    requiredPermission: asks.length === 1 && only !== undefined ? only : asks,
    ...("alert" in section ? { alert: section.alert } : {}),
    ...("unseen" in section ? { unseen: section.unseen } : {}),
  };
}

/**
 * LS3B (ASF-6) — THE MENU HAS NO ROW OF ITS OWN: every row is a section of `ADMIN_SECTIONS` or a
 * section's group, so every row waits for the person's permissions (a row with no permission was
 * drawn before they were read, ahead of every other row). AMR-7 holds it.
 *
 * C3-UX-2 — GROUPED, still derived. A section that declares a group folds into
 * ONE parent item at the position of the group's first member; the group holds
 * no permission of its own, so `visibleItems` drops it only when every child
 * was filtered out (law F3: each sub-item keeps its own gate).
 */
export const ADMIN_NAV_ITEMS: readonly NavItem[] = (() => {
  const items: NavItem[] = [];
  const groups = new Map<AdminGroupId, NavItem>();
  for (const section of ADMIN_SECTIONS) {
    const groupId = sectionGroupId(section);
    if (!groupId) {
      items.push(toItem(section));
      continue;
    }
    let group = groups.get(groupId);
    if (!group) {
      const config = ADMIN_GROUPS[groupId];
      const groupPath = "path" in config ? config.path : undefined;
      const created: NavItem = {
        id: `ad-group-${groupId}`,
        testid: `admin-group-${groupId}`,
        labelKey: config.titleKey,
        icon: GROUP_ICONS[groupId],
        path: groupPath,
        defaultOpen: true,
        group: true,
        children: [],
      };
      groups.set(groupId, created);
      items.push(created);
      group = created;
    }
    group.children?.push(toItem(section));
  }
  // LS3B (INC-1659) — THE MENU'S OWN ORDER, never the sections': a row that carries a panel's
  // unseen count (Notifications) is placed first, so the panel's dot always leads to a row in
  // sight; the sections' list keeps its order (the home cards, the gate, A-7).
  const first = items.filter((item) => item.unseen !== undefined);
  const rest = items.filter((item) => item.unseen === undefined);
  return [...first, ...rest];
})();
