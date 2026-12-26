import type { FailureKind } from "@/components/shell/failure-reason";
import type { LucideIcon } from "lucide-react";

import type { MessageKey } from "@/i18n";

/** The four surfaces a user can be inside. Marketplace is always available. */
export type PanelId = "marketplace" | "my-listings" | "account" | "admin";

/**
 * Stage 3 (LS3A, DEC-659) — the three panels that hold notices, by the word the notice doors know
 * each by: Account, Seller Centre (`selling`) and Admin. Marketplace holds none.
 */
export type NoticePanel = "account" | "selling" | "admin";

/**
 * Permission slug required to see a nav item. Strings, not an enum: the real
 * RBAC vocabulary is owned by the (not yet built) permissions table, and the
 * shell must not become a second source of truth for it.
 */
export type Permission = string;

/** Bundle 22 turn 20 (DEC-219) — the admin menu's alerts. */
export type NavAlertId = "legalReview" | "jobsAttention" | "casesOverdue";

/**
 * INC-1407 — a mark's state: raised (the server said yes) or failed (the read failed or answered out
 * of shape, with the reader's failure class). A mark the server said no to, or whose question is not
 * asked, is absent from the map; a failed read is never drawn as absent, nor as raised.
 */
export type NavAlertMark =
  | { readonly state: "raised" }
  | {
      readonly state: "failed";
      /** The notice's own reading of the failure (`data-failure-reason`, `data-failure-class`). */
      readonly reason: FailureKind;
      readonly diagnostic: string;
    };

export type NavAlertStates = ReadonlyMap<NavAlertId, NavAlertMark>;

export interface NavItem {
  id: string;
  labelKey: MessageKey;
  icon?: LucideIcon;
  /** Absolute route path. Absent = placeholder item (its page is a later feature). */
  path?: string;
  /**
   * U6-C1-R3a — an ANCHOR item: a named SECTION of a page another item already
   * owns. Two items sharing one path both highlighted; the active rule is
   * "exact path + hash", so only one item can ever be current.
   */
  hash?: string;
  /** One more page of this row, at its own address: the row is current there and the trail passes through it. */
  owns?: string;
  /** Section heading this item sits under (admin nav is sectioned). */
  section?: MessageKey;
  /**
   * When set, the item renders only if the user holds this permission, or any one of a list
   * (a page whose door asks one of several: a row-resource door, lovable-lx2 part 2a).
   */
  requiredPermission?: Permission | readonly Permission[];
  children?: NavItem[];
  /**
   * C3-UX-2 — a GROUP that starts expanded. An active descendant always opens
   * an ancestor; this only decides the FIRST frame, so a group's sub-items are
   * reachable without a disclosure hunt.
   */
  defaultOpen?: boolean;
  /**
   * VERDICT (C3-UX-2 closeout) — a group is a VISUAL CLUSTER, not an
   * accordion: the header is non-interactive, the sub-items are indented and
   * ALWAYS present, and the header carries the active mark whenever a
   * sub-route is active. The collapsible branch stays for category trees.
   */
  group?: boolean;
  /**
   * C3-UX-2b PART E — an explicit rail testid. Routed sections keep the derived
   * `rail-item-<id>`; a GROUP carrier declares `admin-group-<id>` so it can
   * never be mistaken for a section item.
   */
  testid?: string;
  /**
   * A section the server says needs attention: the rail draws a dot on its icon and adds the alert's words to its accessible name. Never a count.
   */
  alert?: NavAlertId;
  /**
   * Stage 3 (LS3A, DEC-659) — the panel's Notifications row: the rail draws that panel's unseen
   * count beside it (a dot while the rail is folded), or the failed mark when the count's read failed.
   */
  unseen?: NoticePanel;
  /**
   * LX1 part 2 (INC-1693) — the panel's Messages row: the rail draws that panel's unread messages
   * beside it, as the Notifications row draws its notices (a dot while folded, the failed mark
   * when the one read failed). Admin holds no conversations.
   */
  unread?: Exclude<NoticePanel, "admin">;
}

export interface Panel {
  id: PanelId;
  labelKey: MessageKey;
  icon: LucideIcon;
  /**
   * The route this panel OWNS (U0e, INC-071). Activating a panel navigates
   * here, so the route-derived `activePanel` and the rendered body always
   * agree. `null` = the panel has no route yet (grandfathered state path).
   */
  homePath: string | null;
  items: NavItem[];
}

/**
 * What the panel config is allowed to know about the current user.
 *
 * Authorization doctrine (law F3): this drives what the UI *renders*. It is a
 * convenience only — the server (RLS / has_permission) remains the sole
 * authority for what the user may actually do.
 */
export interface PanelAuthContext {
  isAuthenticated: boolean;
  isAdmin: boolean;
  permissions: readonly Permission[];
}
