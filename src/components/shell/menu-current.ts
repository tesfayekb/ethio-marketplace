/**
 * R1d-c (R1d Item 3) — ONE RULE FOR "THE CURRENT ITEM" IN EVERY MENU: the category list,
 * the admin, account and seller menus, their side panels and the phone strip. An item is
 * current when the URL's path is its path or lies beneath it; an ANCHORED item (a section
 * of a page another item owns, U6-C1-R3a) is current only when the path and the hash both
 * match exactly, so exactly one item is ever current. "/" is current on "/" alone.
 *
 * INC-1661 — AMONG ONE MENU'S ROWS THE LONGEST MATCHING PATH WINS (`isCurrentAmong`): a row is not
 * current on a page that a deeper row of the same menu owns, so /my-listings/notifications marks
 * Notifications alone, never My listings above it. Guard: menu-current.census.test.ts (MCR-1).
 */
export type MenuTarget = { path?: string; hash?: string };
export type MenuAt = { pathname: string; hash: string };

export function isCurrentAt(target: MenuTarget, at: MenuAt, anchored = false): boolean {
  const path = target.path;
  if (path === undefined) return false;
  if (anchored) return at.pathname === path && at.hash === (target.hash ?? "");
  if (path === "/") return at.pathname === "/";
  return at.pathname === path || at.pathname.startsWith(`${path}/`);
}

/**
 * INC-1661 — a row is the current one among its menu's rows when the place is its own (isCurrentAt,
 * anchored when a row of the menu names a section of its page) and no other row that also matches
 * has a longer path. Two rows of one path and no anchor would both answer yes: that is a fault of
 * the menu's list, which the census MCR-1 refuses.
 */
export function isCurrentAmong(
  target: MenuTarget,
  targets: readonly MenuTarget[],
  at: MenuAt,
): boolean {
  /** The length of the address by which this row claims the place; 0 when it does not. */
  const claim = (row: MenuTarget): number => {
    const anchored = targets.some((other) => other.path === row.path && other.hash !== undefined);
    return isCurrentAt(row, at, anchored) ? (row.path?.length ?? 0) : 0;
  };
  const length = claim(target);
  return length > 0 && !targets.some((other) => claim(other) > length);
}

/** The category page's own path (the category list's items). */
export const categoryPath = (slug: string) => `/c/${encodeURIComponent(slug)}`;

/**
 * The router's Link marks itself `aria-current="page"` by its own matching, which would
 * overrule this rule (it lit "Sign-in and security" on /settings). Every menu row's Link
 * takes these options, so the router's own mark is only ever a subset of this rule's.
 */
export const MENU_LINK_ACTIVE = { exact: true, includeHash: true, includeSearch: false } as const;

/**
 * INC-1812 — the same for a link whose page tells its views or its rows apart by the address's search
 * (`?view=`, `?c=`): left to itself the router marks the plain address on every view, and a parent
 * page's link on every page beneath it. Guard: menu-current.census.test.ts (MCR-3).
 */
export const VIEW_LINK_ACTIVE = { exact: true } as const;

/** The part of the router's state the chosen mark reads (a structural subset). */
export type MenuAtState = {
  status: string;
  location: { pathname: string; hash: string };
  matches: ReadonlyArray<{ routeId: string; pathname: string }>;
};

/**
 * D263/D271 (turn C2, DEC-317 item 1) — THE CHOSEN MARK MOVES AT ONCE. While a navigation is
 * in flight the router's location is already the chosen page; the frame still reads the shown
 * page (useShownPathname, INC-581), but a menu item's mark reads the chosen one. Once the
 * navigation settles — or a later one supersedes it — the location and the shown page agree
 * again, so a cancelled choice brings the old mark back by itself. Returned as one string,
 * `pathname#hash`, so the selector's result compares by value.
 */
export function menuAtOf(state: MenuAtState): string {
  const hash = state.location.hash.replace(/^#/, "");
  if (state.status === "pending") return `${state.location.pathname}#${hash}`;
  const leaf = state.matches[state.matches.length - 1];
  const shown =
    leaf !== undefined && leaf.routeId !== "__root__" ? leaf.pathname : state.location.pathname;
  return `${shown}#${hash}`;
}

/** Splits menuAtOf's string back into the rule's place. */
export function parseMenuAt(key: string): MenuAt {
  const cut = key.indexOf("#");
  return { pathname: key.slice(0, cut), hash: key.slice(cut + 1) };
}

/** The sections a path can belong to (a subset of PanelId). */
export type PathPanel = "account" | "admin" | "my-listings";

/**
 * Turn C fix 1 (INC-1032) — ONE RULE FOR "WHICH SECTION A PATH BELONGS TO". The frame
 * (app-shell.tsx, INC-058) and the bottom bar's marks (D271) both read it. INC-359 (the
 * operator's walk, 2026-09-18): the posting pages belong to My Listings — /post is never
 * its own current item (the Post disc is an action).
 */
export function panelOf(pathname: string, signedIn = false): PathPanel | null {
  const under = (path: string) => isCurrentAt({ path }, { pathname, hash: "" });
  if (under("/settings") || under("/account")) return "account";
  // INC-1756; lovable-lx8 — Help and the pages beneath it (Contact us, the confirmation) are
  // public; for a signed-in person they are their Account's Help.
  if (signedIn && under("/help")) return "account";
  if (under("/admin")) return "admin";
  if (under("/post") || under("/my-listings")) return "my-listings";
  return null;
}

/**
 * Turn W3 — THE PANEL AT A PATH: the section the path belongs to (panelOf), else the person's
 * choice. The frame reads it at the shown page (app-shell.tsx, INC-581); the panel tabs' mark
 * at the chosen one (useMenuAt), so a pressed tab is current before its page lands.
 */
export function panelAt<Choice extends string>(
  pathname: string,
  choice: Choice,
  signedIn = false,
): PathPanel | Choice {
  return panelOf(pathname, signedIn) ?? choice;
}
