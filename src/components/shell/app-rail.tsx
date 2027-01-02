import { CutText } from "@/components/ui/cut-text";
import * as DialogPrimitive from "@/components/ui/dialog-primitive";
import { Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, House, LogOut, Star, type LucideIcon } from "lucide-react";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";

import { useShell } from "@/components/shell-context";
import { useFavouriteCategory } from "@/components/shell/favourite-category";
import { RailVariantContext } from "@/components/shell/rail-variant";
import { useCategoryGlyphs } from "@/components/shell/use-category-glyphs";
import { PanelHeader } from "@/components/shell/panel-header";
import { useMenuAt, useShownPathname } from "@/components/shell/use-shown-pathname";
import { levelFor, setMenuLevel, useMenuLevel } from "@/components/shell/menu-level";
import {
  MENU_LINK_ACTIVE,
  categoryPath,
  isCurrentAmong,
  isCurrentAt,
} from "@/components/shell/menu-current";
import {
  MENU_FIT_MAX,
  SUBMENU_SIGNALS,
  submenuTriggerProps,
} from "@/components/shell/submenu/submenu-signal";
import { useOverlays } from "@/components/ui/overlay-loader";

import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { PANELS, categoryIcon, visibleItems } from "@/config/panels";
import { RowMark, RowMarkReason, type RowMarkState } from "@/components/shell/row-mark";
import type { NavAlertStates, NavItem } from "@/config/panels.types";
import { usePanelDots } from "@/components/shell/use-panel-dots";
import { panelOfNotices } from "@/features/notices/notice-panels";
import { navMarkWords, useAdminNav, type AdminNavLayer } from "@/components/shell/admin-nav-layer";
import {
  childrenOf,
  feedRouteOf,
  pathOf,
  rootsOf,
  useCategoryTree,
  type CategoryNode,
  type CategoryTree,
} from "@/features/categories/category-tree";
import { isE2E } from "@/lib/env-flags";
import { useI18n } from "@/i18n";
import { entityName } from "@/i18n/entity";
import type { MessageKey } from "@/i18n";
import { MENU_WIDTH } from "@/components/shell/menu-width";
import { cn } from "@/lib/utils";
import {
  ITEM_ACTIVE,
  ITEM_CORE,
  ITEM_IDLE,
  ITEM_TILE,
  ITEM_TILE_ICON,
  ITEM_TILE_ICON_SM,
  ITEM_TILE_SM,
} from "@/components/shell/menu-row";
import { ownValue } from "@/lib/own-key";
import { useRailCollapsed } from "@/providers/rail-state";
import { FailedMark } from "./failed-mark";
import { FailureNotice } from "./failure-notice";
import { useFailureKind } from "./failure-reason";

/**
 * COLLAPSE — an OPTION on md+, never the default and never on mobile.
 *
 * Layout keys off `html[data-rail="collapsed"]`, which the pre-paint script in
 * AppShell has already written, so the collapsed rail is correct on the FIRST
 * painted frame (no flash). React state only drives behaviour that cannot be
 * expressed in CSS — the toggle's aria-pressed and whether hovering a row
 * shows its label as a tooltip.
 *
 * One ☰ per width, top-left: below 768 it opens the phone menu; from 768
 * it folds the persistent menu. Only the stored choice activates rail-icons.
 */
const HIDE_WHEN_COLLAPSED = "rail-icons:hidden";
/** DEC-288 item 7 — a phone row: 32–40 px with a fine pointer, at least 44 px with a coarse one (C2). */
const COMPACT_ROW = "flex min-h-8 max-h-10 flex-1 flex-col";
const COMPACT_HEAD = "h-8 min-h-8 max-h-10 flex-1";

const ITEM_ICONS = "rail-icons:justify-center rail-icons:ps-0 rail-icons:pe-0";
const ITEM_BASE = `${ITEM_CORE} ${ITEM_ICONS}`;

/**
 * C5i PART B.3 — THE STORED ICON IS THE GLYPH.
 *
 * `categories.icon` (the allowlisted lucide name the suggester writes) is the
 * operator's chosen glyph, so the public rail renders IT. The slug map in
 * src/config/panels.ts stays the fallback for rows that carry no icon yet, and
 * `Package` is the last resort for a name that is not in this map — exactly the
 * server-side allowlist's fallback, so console and rail never disagree.
 */

/** True only after hydration on a collapsed desktop rail. */

const CollapsedContext = createContext(false);
/** Icons-only hiding belongs to the persistent rail alone. */
function useHide(): string {
  return useContext(RailVariantContext) === "rail" ? HIDE_WHEN_COLLAPSED : "";
}
function useItemBase(): string {
  return useContext(RailVariantContext) === "rail" ? ITEM_BASE : ITEM_CORE;
}

/**
 * Hover label for the icons-only rail. Expanded rails need no tooltip.
 *
 * INC-089 — THE ASCHILD/REF CONTRACT. Every `asChild` parent (Radix Slot)
 * composes ITS OWN ref — often a `useState` setter — onto the child it is
 * given. If that child cannot hold a ref (a Fragment) or is a Root/provider
 * component that never forwards one, the composed setter is written with
 * `null` on every render pass: `setRef` → `dispatchSetState` → re-render →
 * `setRef` again. Mapped rows multiply the churn until React aborts with #185.
 *
 * So: the non-collapsed branch returns `children` UNWRAPPED (no Fragment), and
 * no caller may hand this component's output to another `asChild` parent — the
 * tooltip always sits OUTSIDE the trigger, never between a trigger and its DOM
 * element. See RailRow's collapsible branch.
 */
function WithTooltip({
  label,
  children,
  skip,
}: {
  label: string;
  children: ReactNode;
  skip?: boolean;
}) {
  const collapsed = useContext(CollapsedContext);
  if (!collapsed || skip) return children as React.ReactElement;
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent side="right" data-testid="rail-tooltip">
        {label}
      </TooltipContent>
    </Tooltip>
  );
}

/** A node the rail can render: either a config NavItem or a live category. */
type RailNode = {
  key: string;
  /** Stable hook for tests; config items pass their item id. */
  testid?: string;
  label: string;
  favourite?: boolean;
  accessibleLabel?: string;
  icon?: NavItem["icon"];
  /** INC-974 (row 60) — the glyph map is still on its way: the row holds the glyph's box. */
  glyphPending?: boolean;
  path?: string;
  /**
   * U6-C1-R3a — an ANCHOR item: a section of a page another item already owns
   * ("Sign-in and security" inside /settings). Two items sharing one path both
   * highlighted, which told the seller nothing; the hash separates them.
   */
  hash?: string;
  /** Route params for a dynamic path (U0l: /c/$slug). */
  params?: Record<string, string>;
  active?: boolean;
  ancestorActive?: boolean;
  categoryBranch?: boolean;
  /** DEC-288 — the row opens a side panel of its sub-items (submenu-signal.ts). */
  submenu?: string;
  preload?: "intent";
  onSelect?: () => void;
  children?: RailNode[];
  /** C3-UX-2 — a group that renders expanded on its first frame. */
  defaultOpen?: boolean;
  /** A visual cluster with always-present sub-items; its header may own a page. */
  group?: boolean; /** Bundle 22 turn 20 (DEC-219) — the server says this section needs attention: a dot on its icon. */
  alert?: boolean;
  /** INC-1407 — the mark's read failed: its reader's failure class, drawn as the grey marker. */
  alertFailed?: RowMarkState["alertFailed"];
  /** INC-1598 — the mark's reason in words, drawn beside the row's name. */
  reason?: string;
  /** Stage 3 (LS3A, DEC-659) — the row's unseen count (its panel's), as drawn: "3", "99+". */
  count?: string;
  /**
   * LS3B (INC-1659) — the row holds a Notifications row that is out of sight (a group that opens a
   * side panel, a closed sub-menu) and that row's panel holds something unseen: a dot on its icon,
   * so the panel's dot always leads to the notices.
   */
  groupDot?: boolean;
};

/**
 * ONE recursive renderer for every rail node, at any depth. A node with
 * children becomes an expand/collapse submenu (ui/collapsible — the primitive
 * already in the kit, not a re-implementation); a node without children is a
 * leaf row. Depth adds start-padding only, so the 44px tap target and the
 * 360px fit hold all the way down.
 */
function RailRow({ node, depth = 0 }: { node: RailNode; depth?: number }) {
  const variant = useContext(RailVariantContext);
  const strip = variant === "strip";
  const compact = variant === "strip" || variant === "menu";
  const hide = useHide();
  const collapsed = useContext(CollapsedContext);
  const itemBase = useItemBase();
  const testid =
    node.testid && (strip ? `strip-${node.testid.replace(/^rail-/, "")}` : node.testid);
  // INC-756 — a phone row fills its item by flex: a percentage height (h-full)
  // under the nav's min-h-full resolved to the row's content, 24 px (run 1038).
  const compactClass =
    compact &&
    cn(
      "min-h-0 flex-1",
      strip ? "justify-center ps-0 pe-0" : "justify-start gap-3 ps-[var(--rail-pad)] pe-2",
    );
  const hasChildren = (node.children?.length ?? 0) > 0;
  // An active descendant keeps its ancestor open.
  const containsActive = (n: RailNode): boolean =>
    Boolean(n.active) || (n.children ?? []).some(containsActive);
  const [open, setOpen] = useState(
    () => hasChildren && (containsActive(node) || Boolean(node.defaultOpen)),
  );

  const trigger = node.submenu ? submenuTriggerProps(node.submenu) : undefined;

  const Icon = node.icon;
  const inner = (
    <>
      {Icon || node.glyphPending ? (
        <span
          data-testid={Icon ? undefined : "rail-glyph-box"}
          aria-hidden={Icon ? undefined : "true"}
          className={cn(ITEM_TILE, compact && ITEM_TILE_SM)}
        >
          {Icon ? (
            <Icon className={compact ? ITEM_TILE_ICON_SM : ITEM_TILE_ICON} aria-hidden="true" />
          ) : null}
          {node.favourite ? (
            <Star
              className="absolute -end-1 -top-1 h-3 w-3 fill-gold text-gold"
              aria-hidden="true"
            />
          ) : null}
          <RowMark alert={node.alert} alertFailed={node.alertFailed} />
          {/* LS3A — a folded rail has no room for the count: the row's icon carries the dot. */}
          {node.count !== undefined && (collapsed || strip) ? (
            <span
              aria-hidden="true"
              data-testid="rail-count-dot"
              className="absolute -end-0.5 -top-0.5 h-2 w-2 rounded-full bg-destructive"
            />
          ) : null}
          {/* LS3B (INC-1659) — the row's Notifications row is out of sight: the dot leads to it. */}
          {node.groupDot ? (
            <span
              aria-hidden="true"
              data-testid="rail-group-dot"
              className="absolute -end-0.5 -top-0.5 h-2 w-2 rounded-full bg-destructive"
            />
          ) : null}
        </span>
      ) : null}
      <CutText className={cn(hide, strip && "sr-only")} text={node.label} />
      {/* INC-1598 — the mark's reason in words; the folded rail keeps the mark, its name the words. */}
      {node.reason !== undefined && !strip ? (
        <RowMarkReason
          reason={node.reason}
          failed={node.alertFailed !== undefined}
          className={hide}
        />
      ) : null}
      {node.count !== undefined && !strip ? (
        <span
          aria-hidden="true"
          data-testid="rail-count"
          className={cn(
            hide,
            "ms-auto shrink-0 rounded-full bg-destructive px-1.5 text-xs font-semibold leading-5 text-destructive-foreground",
          )}
        >
          {node.count}
        </span>
      ) : null}
    </>
  );
  const pad = { "--rail-pad": `${0.75 + depth * 1}rem` } as React.CSSProperties;

  // D205 — painted strip rows are not navigation controls; the strip opens the menu.
  if (strip) {
    return (
      <li className={cn(hasChildren ? "flex flex-1 flex-col" : COMPACT_ROW)}>
        <span
          data-testid={testid}
          data-alert={node.alert ? "true" : undefined}
          data-alert-failed={node.alertFailed ? "true" : undefined}
          aria-label={node.accessibleLabel ?? node.label}
          aria-current={node.ancestorActive ? "true" : node.active ? "page" : undefined}
          style={pad}
          className={cn(
            itemBase,
            node.active || node.ancestorActive ? ITEM_ACTIVE : ITEM_IDLE,
            compactClass,
            hasChildren && COMPACT_HEAD,
          )}
        >
          {inner}
        </span>
        {hasChildren ? (
          <ul className="mt-0.5 flex flex-1 flex-col gap-0.5">
            {(node.children ?? []).map((child) => (
              <RailRow key={child.key} node={child} depth={depth + 1} />
            ))}
          </ul>
        ) : null}
      </li>
    );
  }

  // C3-UX-2 amended — a GROUP is a visual cluster, NOT an accordion. A group
  // MAY own a page; only then is its header a link. Its sub-items remain
  // indented and always present, and categories remains non-interactive.
  if (hasChildren && node.group) {
    const groupClassName = cn(
      itemBase,
      containsActive(node) ? ITEM_ACTIVE : ITEM_IDLE,
      compactClass,
      compact && COMPACT_HEAD,
    );
    return (
      <li className={cn(compact && (hasChildren ? "flex flex-1 flex-col" : COMPACT_ROW))}>
        {node.path ? (
          <Link
            data-tick=""
            to={node.path}
            activeOptions={MENU_LINK_ACTIVE}
            onClick={node.onSelect}
            data-testid={testid}
            data-alert={node.alert ? "true" : undefined}
            data-alert-failed={node.alertFailed ? "true" : undefined}
            aria-label={node.accessibleLabel ?? node.label}
            aria-current={node.active ? "page" : containsActive(node) ? "true" : undefined}
            style={pad}
            className={groupClassName}
          >
            {inner}
          </Link>
        ) : (
          <div
            data-testid={testid}
            data-alert={node.alert ? "true" : undefined}
            data-alert-failed={node.alertFailed ? "true" : undefined}
            aria-label={node.accessibleLabel ?? node.label}
            aria-current={containsActive(node) ? "true" : undefined}
            style={pad}
            className={groupClassName}
          >
            {inner}
          </div>
        )}
        <ul className={cn("mt-0.5 flex flex-col gap-0.5", compact && "flex-1")}>
          {(node.children ?? []).map((child) => (
            <RailRow key={child.key} node={child} depth={depth + 1} />
          ))}
        </ul>
      </li>
    );
  }

  if (hasChildren) {
    return (
      <li className={cn(compact && (hasChildren ? "flex flex-1 flex-col" : COMPACT_ROW))}>
        <Collapsible
          open={open}
          onOpenChange={setOpen}
          className={cn(compact && "flex flex-1 flex-col")}
        >
          {/* INC-089 — the tooltip wraps the TRIGGER, never sits between the
              trigger and its DOM element: `CollapsibleTrigger asChild` must
              receive a ref-holding child, and WithTooltip's collapsed branch
              renders a Tooltip Root (no ref) while its expanded branch used to
              render a Fragment (no ref). Either one left Radix's composed
              state-setting ref writing null on every render — the #185 loop,
              multiplied by every mapped row. */}
          <WithTooltip label={node.label}>
            <CollapsibleTrigger asChild>
              <Button
                bare
                type="button"
                data-testid={strip ? "strip-submenu-trigger" : "rail-submenu-trigger"}
                aria-expanded={open}
                aria-label={node.accessibleLabel ?? node.label}
                style={pad}
                className={cn(
                  itemBase,
                  containsActive(node) ? ITEM_ACTIVE : ITEM_IDLE,
                  compactClass,
                  compact && COMPACT_HEAD,
                )}
              >
                {inner}
                {!compact ? (
                  <ChevronRight
                    aria-hidden="true"
                    className={cn(
                      "ms-auto h-4 w-4 shrink-0 transition-transform",
                      open && "rotate-90",
                      hide,
                    )}
                  />
                ) : null}
              </Button>
            </CollapsibleTrigger>
          </WithTooltip>

          <CollapsibleContent asChild>
            <ul
              data-testid={strip ? "strip-submenu" : "rail-submenu"}
              className={cn("mt-0.5 flex flex-col gap-0.5", compact && "flex-1")}
            >
              {(node.children ?? []).map((child) => (
                <RailRow key={child.key} node={child} depth={depth + 1} />
              ))}
            </ul>
          </CollapsibleContent>
        </Collapsible>
      </li>
    );
  }

  if (node.path) {
    return (
      <li className={cn(compact && (hasChildren ? "flex flex-1 flex-col" : COMPACT_ROW))}>
        <WithTooltip label={node.label} skip={Boolean(node.submenu)}>
          <Link
            data-tick=""
            {...trigger}
            to={node.path}
            activeOptions={MENU_LINK_ACTIVE}
            params={node.params}
            hash={node.hash}
            preload={node.preload}
            onClick={(event) => {
              trigger?.onClick(event);
              node.onSelect?.();
            }}
            data-testid={testid}
            data-alert={node.alert ? "true" : undefined}
            data-alert-failed={node.alertFailed ? "true" : undefined}
            aria-current={node.ancestorActive ? "true" : node.active ? "page" : undefined}
            aria-label={node.accessibleLabel ?? node.label}
            style={pad}
            className={cn(
              itemBase,
              node.active || node.ancestorActive ? ITEM_ACTIVE : ITEM_IDLE,
              compactClass,
            )}
          >
            {inner}
            {node.categoryBranch ? (
              <ChevronRight
                aria-hidden="true"
                className={cn("ms-auto h-4 w-4 shrink-0 rtl:rotate-180", hide)}
              />
            ) : null}
          </Link>
        </WithTooltip>
      </li>
    );
  }

  if (node.onSelect) {
    return (
      <li className={cn(compact && (hasChildren ? "flex flex-1 flex-col" : COMPACT_ROW))}>
        <WithTooltip label={node.label}>
          <Button
            bare
            type="button"
            onClick={node.onSelect}
            data-testid={testid}
            data-alert={node.alert ? "true" : undefined}
            data-alert-failed={node.alertFailed ? "true" : undefined}
            aria-current={node.active ? "true" : undefined}
            aria-label={node.accessibleLabel ?? node.label}
            style={pad}
            className={cn(
              itemBase,
              node.active || node.ancestorActive ? ITEM_ACTIVE : ITEM_IDLE,
              compactClass,
            )}
          >
            {inner}
          </Button>
        </WithTooltip>
      </li>
    );
  }

  // No path yet: the item's page is a later feature. U0f — it still carries its
  // testid, so every rail item is addressable regardless of how it renders.
  return (
    <li className={cn(compact && (hasChildren ? "flex flex-1 flex-col" : COMPACT_ROW))}>
      <WithTooltip label={node.label}>
        <span
          style={pad}
          data-testid={testid}
          data-alert={node.alert ? "true" : undefined}
          data-alert-failed={node.alertFailed ? "true" : undefined}
          className={cn(itemBase, "text-muted-foreground", compactClass)}
          aria-disabled="true"
          aria-label={node.accessibleLabel ?? node.label}
        >
          {inner}
        </span>
      </WithTooltip>
    </li>
  );
}

/** The first panel opens beside the rail itself. */
const railEdge = (opener: HTMLElement): Element => opener.closest("aside") ?? opener;

/** D246 — the URL's level: the open category's children, or a leaf's siblings (its parent). */
function urlLevelOf(tree: CategoryTree, selected: CategoryNode | undefined): string | null {
  if (!selected) return null;
  return childrenOf(tree, selected.id).length > 0
    ? selected.id
    : (tree.parentOf.get(selected.id) ?? null);
}

/**
 * D255 (R1d-c) — the phone strip's back item, at a sub-level only: the open category's icon;
 * a tap does what the menu's "‹" row does (one level up, no navigation) without opening the
 * menu. It reads the one level state the menu reads (menu-level.ts).
 */
function StripBack() {
  const { t, entities } = useI18n();
  const { activePanel, selectedCategorySlug } = useShell();
  const { tree } = useCategoryTree();
  const glyphs = useCategoryGlyphs();
  const stored = useMenuLevel();
  if (activePanel !== "marketplace") return null;
  const selected = tree.nodes.find((category) => category.slug === selectedCategorySlug);
  const levelId = levelFor(stored, selectedCategorySlug, urlLevelOf(tree, selected));
  const level = levelId ? tree.byId.get(levelId) : undefined;
  if (!level) return null;
  const parentId = tree.parentOf.get(level.id) ?? null;
  const parent = parentId ? tree.byId.get(parentId) : undefined;
  const Icon = (level.icon ? glyphs.glyphOf(level.icon) : categoryIcon(level.slug)) ?? ChevronLeft;
  // The menu's "‹" row's own words: where the tap goes (the parent, or the main menu).
  const name = parent ? entityName("category", parent, entities) : t("shell.mainMenu");
  return (
    <Button
      bare
      type="button"
      data-testid="strip-back"
      aria-label={name}
      title={name}
      onClick={(event) => {
        event.stopPropagation();
        setMenuLevel({ slug: selectedCategorySlug, id: parentId });
      }}
      className={cn(ITEM_CORE, ITEM_IDLE, "min-h-11 shrink-0 justify-center gap-0 ps-0 pe-0")}
    >
      <ChevronLeft aria-hidden="true" className="h-3 w-3 shrink-0 rtl:rotate-180" />
      <span className={cn(ITEM_TILE, ITEM_TILE_SM)}>
        <Icon className={ITEM_TILE_ICON_SM} aria-hidden="true" />
      </span>
    </Button>
  );
}

/** Marketplace rail = the LIVE category tree, read from the database (exported for RFT, rail-first-paint.test.tsx). */
export function CategoryNav({ onNavigate }: { onNavigate: () => void }) {
  const variant = useContext(RailVariantContext);
  const strip = variant === "strip";
  const compact = variant === "strip" || variant === "menu";
  const hide = useHide();
  const { t, entities } = useI18n();
  const {
    tree,
    isLoading: treeLoading,
    error,
    failure,
    retry: retryTree,
    firstRail,
  } = useCategoryTree();
  // INC-974 (row 60) — the names draw at once (the server's first-rail seed or the read);
  // the glyph map arrives after the first paint and fills each row's fixed box.
  const glyphs = useCategoryGlyphs();
  const isLoading = treeLoading && firstRail !== true;
  const { selectedCategorySlug } = useShell();
  const favourite = useFavouriteCategory();
  const favouriteCategory = tree.nodes.find((category) => category.slug === favourite.slug);
  const collapsed = useContext(CollapsedContext);
  const selected = tree.nodes.find((category) => category.slug === selectedCategorySlug);
  const fromUrl = urlLevelOf(tree, selected);
  // D246 — the phone menu opens at the URL's level (the open category's children, or a
  // leaf's siblings); back rows move up without navigating, and a navigation follows the URL.
  // D255 (R1d-c) — the menu and the strip read ONE level state (menu-level.ts).
  const storedLevel = useMenuLevel();
  // D263 (turn C2) — the chosen row is marked at once (useMenuAt); the frame keeps the shown page.
  // Categories are never anchored: the path alone marks the current row.
  const at = { pathname: useMenuAt().pathname, hash: "" };
  // D246 — the current row is in view once per opening (no smooth scroll).
  const navRef = useRef<HTMLElement>(null);
  const currentInView = useRef(false);
  useEffect(() => {
    if (variant !== "menu" || currentInView.current || treeLoading) return;
    const current = navRef.current?.querySelector('[aria-current="page"]');
    if (!current) return;
    currentInView.current = true;
    current.scrollIntoView({ block: "nearest" });
  });
  const iconsOnly = strip || (variant === "rail" && collapsed);
  const levelId = levelFor(storedLevel, selectedCategorySlug, fromUrl);
  // DEC-288 — from 768 px the rail keeps the main rows; sub-items open in the side panel.
  // D255 — below 768 the menu and the strip show the same level.
  const level = variant !== "rail" && levelId ? tree.byId.get(levelId) : undefined;
  const panels = variant === "rail";
  const overlays = useOverlays();
  const parentId = level ? tree.parentOf.get(level.id) : undefined;
  const parent = parentId ? tree.byId.get(parentId) : undefined;
  const roots = rootsOf(tree);
  const ancestors = selected ? pathOf(tree, selected.id) : [];
  const toNode = (category: CategoryNode): RailNode => ({
    key: category.id,
    testid: `rail-category-${category.slug}`,
    label: entityName("category", category, entities),
    icon: category.icon
      ? (glyphs.glyphOf(category.icon) ?? undefined)
      : categoryIcon(category.slug),
    glyphPending: category.icon !== null && !glyphs.settled,
    active: isCurrentAt({ path: categoryPath(category.slug) }, at),
    ancestorActive: !level && ancestors.some((ancestor) => ancestor.id === category.id),
    categoryBranch: !iconsOnly && childrenOf(tree, category.id).length > 0,
    submenu: panels && childrenOf(tree, category.id).length > 0 ? category.id : undefined,
    path: "/c/$slug",
    params: { slug: category.slug },
    preload: "intent",
    onSelect: () => {
      if (childrenOf(tree, category.id).length === 0) onNavigate();
      else if (!panels) setMenuLevel({ slug: category.slug, id: category.id });
    },
  });
  // D259 (R1d-c) — the main level's first row is Home: every category's listings ("/").
  const home: RailNode = {
    key: "home",
    testid: "rail-home",
    label: t("nav.home"),
    icon: House,
    path: "/",
    active: isCurrentAt({ path: "/" }, at),
    onSelect: onNavigate,
  };
  // D255 — the strip's sub-level shows the sub-items; its back item sits above (StripBack).
  const nodes = level
    ? (strip ? childrenOf(tree, level.id) : [level, ...childrenOf(tree, level.id)]).map(toNode)
    : [home, ...roots.map(toNode)];
  // DEC-288 — a panel's rows come from the same seeded tree: no request of their own.
  const itemsOf = (id: string) => {
    const opened = tree.byId.get(id);
    if (!opened) return null;
    return {
      header: entityName("category", opened, entities),
      items: childrenOf(tree, id).map((category) => ({
        key: category.id,
        label: entityName("category", category, entities),
        testid: `rail-category-${category.slug}`,
        // D248 — each row shows its category's own glyph, as the rail's rows do.
        icon: category.icon
          ? (glyphs.glyphOf(category.icon) ?? undefined)
          : categoryIcon(category.slug),
        to: "/c/$slug",
        params: { slug: category.slug },
        active: isCurrentAt({ path: categoryPath(category.slug) }, at),
        ancestorActive: ancestors.some((ancestor) => ancestor.id === category.id),
        hasChildren: childrenOf(tree, category.id).length > 0,
      })),
    };
  };

  return (
    <nav
      ref={navRef}
      aria-label={t("shell.categoriesLabel")}
      className={cn(compact && "flex min-h-full flex-col", panels && "rail-spread-nav")}
    >
      <ul
        // D247 — the list fits its region before it scrolls (src/styles.css `.menu-fit`).
        className={cn("menu-fit flex flex-col", compact && "flex-1", panels && "rail-spread")}
        data-many={
          nodes.length + (level && !strip ? 1 : 0) + (!level && favouriteCategory ? 1 : 0) >
          MENU_FIT_MAX
            ? ""
            : undefined
        }
        data-rail-ready={!isLoading && (level || roots.length > 0) ? "1" : undefined}
      >
        {level && !strip ? (
          <li className={cn(compact && COMPACT_ROW)}>
            <Button
              variant="ghost"
              data-testid="rail-menu-back"
              onClick={() => setMenuLevel({ slug: selectedCategorySlug, id: parent?.id ?? null })}
              style={{ "--rail-pad": "0.75rem" } as React.CSSProperties}
              className={cn(
                ITEM_CORE,
                ITEM_IDLE,
                "justify-start",
                compact && "min-h-0 flex-1 gap-3 pe-2",
              )}
            >
              <span aria-hidden="true" className={cn(ITEM_TILE, compact && ITEM_TILE_SM)}>
                <ChevronLeft
                  aria-hidden="true"
                  className={cn(compact ? ITEM_TILE_ICON_SM : ITEM_TILE_ICON, "rtl:rotate-180")}
                />
              </span>
              <CutText
                text={parent ? entityName("category", parent, entities) : t("shell.mainMenu")}
              />
            </Button>
          </li>
        ) : null}
        {!level && !isLoading ? <RailRow node={home} /> : null}
        {!level && favouriteCategory ? (
          <>
            <RailRow
              node={{
                ...toNode(favouriteCategory),
                key: "favourite",
                testid: "rail-favourite",
                favourite: true,
                accessibleLabel: `${entityName("category", favouriteCategory, entities)} — ${t("shell.favouriteBadge")}`,
              }}
            />
            <li aria-hidden="true" className="shrink-0 border-b border-neutral-soft" />
          </>
        ) : null}
        {/* INC-050: while the tree is being read the rail shows placeholder
            rows at the real pointer-dependent row height, so the sidebar does not jump when
            the categories arrive. Cached reads skip this entirely. */}
        {isLoading
          ? Array.from({ length: 6 }).map((_, index) => (
              <li
                className={cn(compact && COMPACT_ROW)}
                key={`skeleton-${index}`}
                data-testid={strip ? "strip-category-skeleton" : "rail-category-skeleton"}
                aria-hidden="true"
              >
                <div
                  className={cn(
                    "flex min-h-11 md:pointer-fine:min-h-8 items-center gap-2 px-3",
                    compact && "min-h-0 flex-1",
                    strip ? "justify-center ps-0 pe-0" : compact && "justify-start gap-3 ps-3 pe-2",
                  )}
                >
                  <span
                    className={cn(
                      "shrink-0 animate-pulse rounded-full bg-muted",
                      compact ? ITEM_TILE_SM : "size-7.5",
                    )}
                  />
                  <span
                    className={cn(
                      "h-3 w-24 animate-pulse rounded bg-muted",
                      hide,
                      compact && "hidden",
                    )}
                  />
                </div>
              </li>
            ))
          : nodes
              .filter((node) => node !== home)
              .map((node, index) => (
                <RailRow key={node.key} node={node} depth={level && !strip && index > 0 ? 1 : 0} />
              ))}
        {!compact && !isLoading && !error && roots.length === 0 ? (
          <li className={cn("px-3 text-sm text-muted-foreground", hide)}>
            {t("shell.categoriesEmpty")}
          </li>
        ) : null}
      </ul>
      {panels && overlays ? (
        <overlays.submenu.SubmenuLayer
          itemsOf={itemsOf}
          edgeOf={railEdge}
          showHeader={collapsed}
          signals={SUBMENU_SIGNALS}
        />
      ) : null}
      {error ? (
        <TreeFailed
          failure={failure}
          strip={strip}
          className={cn("px-3", hide)}
          retry={retryTree}
        />
      ) : null}
    </nav>
  );
}

/**
 * D12 — a failed read of the tree is never also "No categories yet"; Retry asks for it again.
 * INC-1813 — the phone's painted strip has room for a mark, never for words: the menu it opens says
 * what failed and offers the Retry.
 */
function TreeFailed({
  failure,
  strip,
  className,
  retry,
}: {
  failure: unknown;
  strip: boolean;
  className: string;
  retry: () => void;
}) {
  const { kind, diagnostic } = useFailureKind(failure);
  if (strip)
    return (
      <span className="relative mx-auto my-2 block size-6">
        <FailedMark testId="strip-categories-failed" reason={kind} diagnostic={diagnostic} />
      </span>
    );
  return (
    <FailureNotice
      error={failure}
      testid="rail-categories-failed"
      className={className}
      onRetry={retry}
    />
  );
}

const NO_ITEMS: readonly NavItem[] = [];
const NO_ALERTS: NavAlertStates = new Map();

/**
 * Non-Marketplace rails: config items, sectioned and/or nested. INC-1042 (housekeeping
 * turn 4) — the admin panel's items and alerts come with the admin navigation layer
 * (admin-nav-layer.ts); until it is in, the admin rail holds no item. The alerts' words
 * are the shell's own (NAV_ALERT_LABELS, base keys: the rail draws outside the strings gate).
 */
function MenuNav({ onNavigate }: { onNavigate: () => void }) {
  const { activePanel } = useShell();
  const adminNav = useAdminNav();
  if (activePanel !== "admin")
    return <PanelMenuNav items={PANELS[activePanel].items} onNavigate={onNavigate} />;
  return adminNav === null ? (
    <PanelMenuNav items={NO_ITEMS} onNavigate={onNavigate} />
  ) : (
    <AdminMenuNav layer={adminNav} onNavigate={onNavigate} />
  );
}

/** The admin panel's rail: the layer's items, marked by the layer's alerts. */
function AdminMenuNav({ layer, onNavigate }: { layer: AdminNavLayer; onNavigate: () => void }) {
  const { auth } = useShell();
  const alerts = layer.useNavAlerts(true, auth.permissions);
  return <PanelMenuNav items={layer.items} alerts={alerts} onNavigate={onNavigate} />;
}

function PanelMenuNav({
  items: panelItems,
  alerts = NO_ALERTS,
  onNavigate,
}: {
  items: readonly NavItem[];
  alerts?: NavAlertStates;
  onNavigate: () => void;
}) {
  const variant = useContext(RailVariantContext);
  const strip = variant === "strip";
  const compact = variant === "strip" || variant === "menu";
  const hide = useHide();
  const { t } = useI18n();
  const { auth } = useShell();
  const collapsed = useContext(CollapsedContext);
  const dotOf = usePanelDots();
  const items = visibleItems(panelItems, auth).filter(
    (item) => !compact || item.id !== "post-entry",
  );
  // Active state for routed items — the current section is highlighted the
  // same way for every panel (U0b).
  // D263 (turn C2) — the chosen item is marked at once; INC-581's frame (the panel) still
  // follows the page the body shows.
  const at = useMenuAt();

  /**
   * U6-C1-R3a — ONE HIGHLIGHT. "Sign-in and security" and "Settings" both live
   * at /settings, and the old rule (path prefix) lit both at once. An item that
   * names a section carries its `hash`, and a routed item is current only when
   * the path AND the hash match exactly — so exactly one item is ever current.
   * INC-1661 — and among the menu's rows the longest matching path wins (isCurrentAmong).
   */
  const everyRow = (list: readonly NavItem[]): NavItem[] =>
    list.flatMap((item) => [item, ...everyRow(item.children ?? [])]);
  const rows = everyRow(visibleItems(panelItems, auth));
  const isCurrent = (item: NavItem): boolean => isCurrentAmong(item, rows, at);
  const holdsCurrent = (item: NavItem): boolean =>
    isCurrent(item) || (item.children ?? []).some(holdsCurrent);
  // D240 (R1d-b Part 4, R1d-c) — from 768 px a group opens its items in a side panel on the
  // sub-menu mechanism (D248, D254), never in place; phones keep today's menu (D255).
  const panels = variant === "rail";
  const overlays = useOverlays();
  const opensPanel = (item: NavItem) => panels && (item.children?.length ?? 0) > 0;
  /** A group's click opens its own page, or its first permitted item's. */
  const pageOf = (item: NavItem): NavItem | undefined =>
    item.path !== undefined
      ? item
      : (item.children ?? []).map(pageOf).find((page) => page !== undefined);

  /**
   * INC-1502 — a row's mark: its own alert's; for a row whose items are out of sight (a group that opens
   * a side panel, a closed sub-menu), the first raised alert among its items, else the first failed
   * read, in the row's own name. The panel's rows carry their own marks (navLevelOf's `mark`).
   */
  const markOf = (
    item: NavItem,
  ): RowMarkState & { accessibleLabel?: string; count?: string; groupDot?: boolean } => {
    const own = (from: NavItem) =>
      from.alert === undefined ? undefined : { id: from.alert, mark: alerts.get(from.alert) };
    const all = (from: NavItem): NavItem[] => [from, ...(from.children ?? []).flatMap(all)];
    const hides = (item.children?.length ?? 0) > 0 && (opensPanel(item) || !item.group);
    const found = (hides ? all(item) : [item]).map(own);
    const raised = found.find((entry) => entry?.mark?.state === "raised");
    if (raised) {
      const reason = t(navMarkWords({ state: "raised", alert: raised.id }));
      return { alert: true, reason, accessibleLabel: `${t(item.labelKey)} — ${reason}` };
    }
    const couldNotCheck = t(navMarkWords({ state: "failed" }));
    const failed = found.find((entry) => entry?.mark?.state === "failed")?.mark;
    if (failed?.state === "failed")
      return {
        alertFailed: { reason: failed.reason, diagnostic: failed.diagnostic },
        reason: couldNotCheck,
        accessibleLabel: `${t(item.labelKey)} — ${couldNotCheck}`,
      };
    // LS3B (INC-1659) — a row whose Notifications row is out of sight carries that panel's dot
    // (or the failed mark when its count could not be read), in the row's own name: the dot
    // always leads to the notices. The Notifications row itself, once in sight, carries the count.
    if (hides) {
      // LX1 part 2 — and so does one whose Messages row is out of sight, for its unread messages.
      const inside = (item.children ?? [])
        .flatMap(all)
        .flatMap((row) => [
          ...(row.unseen === undefined ? [] : [dotOf(panelOfNotices(row.unseen), "notices")]),
          ...(row.unread === undefined ? [] : [dotOf(panelOfNotices(row.unread), "messages")]),
        ]);
      const unseen = inside.find((entry) => entry.kind === "dot");
      if (unseen?.kind === "dot")
        return { groupDot: true, accessibleLabel: `${t(item.labelKey)} — ${unseen.name}` };
      const unread = inside.find((entry) => entry.kind === "failed");
      if (unread?.kind === "failed")
        return {
          alertFailed: { reason: unread.reason, diagnostic: unread.diagnostic },
          reason: couldNotCheck,
          accessibleLabel: `${t(item.labelKey)} — ${unread.name}`,
        };
    }
    // Stage 3 (LS3A, DEC-659) — a panel's Notifications row: its panel's notices, or the failed mark.
    // LX1 part 2 (INC-1693) — a panel's Messages row: its panel's unread messages, the same way.
    const dot =
      item.unseen !== undefined
        ? dotOf(panelOfNotices(item.unseen), "notices")
        : item.unread !== undefined
          ? dotOf(panelOfNotices(item.unread), "messages")
          : undefined;
    if (dot === undefined) return {};
    if (dot.kind === "none") return {};
    const accessibleLabel = `${t(item.labelKey)} — ${dot.name}`;
    return dot.kind === "failed"
      ? {
          alertFailed: { reason: dot.reason, diagnostic: dot.diagnostic },
          reason: couldNotCheck,
          accessibleLabel,
        }
      : { count: dot.count, accessibleLabel };
  };

  const toNode = (item: NavItem): RailNode => {
    const alert = markOf(item);
    if (opensPanel(item)) {
      const page = pageOf(item);
      return {
        key: item.id,
        testid: item.testid ?? `rail-item-${item.id}`,
        label: t(item.labelKey),
        ...alert,
        icon: item.icon,
        path: page?.path,
        hash: page?.hash,
        active: item.path ? isCurrent(item) : undefined,
        ancestorActive: !(item.path && isCurrent(item)) && holdsCurrent(item),
        categoryBranch: true,
        submenu: item.id,
        onSelect: page ? onNavigate : undefined,
      };
    }
    return {
      key: item.id,
      testid: item.testid ?? `rail-item-${item.id}`,
      label: t(item.labelKey),
      ...alert,
      icon: item.icon,
      path: item.path,
      hash: item.hash,
      active: item.path ? isCurrent(item) : undefined,
      onSelect: item.path ? onNavigate : undefined,
      children: item.children?.map(toNode),
      defaultOpen: item.defaultOpen,
      group: item.group,
    };
  };

  const sections: { key: MessageKey | null; items: NavItem[] }[] = [];
  for (const item of items) {
    const key = item.section ?? null;
    const last = sections[sections.length - 1];
    if (last && last.key === key) last.items.push(item);
    else sections.push({ key, items: [item] });
  }

  return (
    <nav
      aria-label={t("shell.mainNav")}
      // INC-755 — the phone rail fills when its rows fit and scrolls when they
      // do not: a container allowed to shrink (min-h-0) under rows with a 32 px
      // floor let the rows spill over the next group (the Admin panel, the
      // operator's iPhone, 2026-10-19).
      className={cn("flex flex-col gap-3", compact && "min-h-full gap-0.5")}
    >
      {sections.map((section, index) => (
        <div
          key={section.key ?? `section-${index}`}
          className={cn(compact && "flex flex-1 flex-col")}
        >
          {section.key && !compact ? (
            <h2
              className={cn(
                "px-3 pb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground",
                hide,
              )}
            >
              {t(section.key)}
            </h2>
          ) : null}
          <ul className={cn("flex flex-col gap-0.5", compact && "flex-1")}>
            {section.items.map((item) => (
              <RailRow key={item.id} node={toNode(item)} />
            ))}
          </ul>
        </div>
      ))}
      {panels && overlays ? (
        <overlays.submenu.SubmenuLayer
          // DEC-302 (R1d-c b) — the rows are built in the on-demand layer (navLevelOf).
          itemsOf={(id: string) =>
            overlays.submenuLevels.navLevelOf(items, id, {
              // INC-1598 — a side panel's row says its mark's reason, or its count, in its own
              // words beside its name; the panel's header (the opened row) keeps its name alone.
              label: (item) => {
                const name = t(item.labelKey);
                if (item.id === id) return name;
                const mark = markOf(item);
                const beside = mark.reason ?? mark.count;
                return beside === undefined ? name : `${name} — ${beside}`;
              },
              isCurrent,
              holdsCurrent,
              opensPanel,
              pageOf,
              markOf,
            })
          }
          edgeOf={railEdge}
          Mark={RowMark}
          showHeader={collapsed}
          signals={SUBMENU_SIGNALS}
        />
      ) : null}
    </nav>
  );
}

function RailBody({ onNavigate }: { onNavigate: () => void }) {
  const { activePanel } = useShell();
  return activePanel === "marketplace" ? (
    <CategoryNav onNavigate={onNavigate} />
  ) : (
    <MenuNav onNavigate={onNavigate} />
  );
}

/**
 * The rail's foot, pinned above the footer line.
 *
 * Sign out here is ADDITIONAL — the account-menu item in the top bar still
 * works and stays the canonical path. Both call the same signOut().
 * The collapse toggle USED to live here; it moved to the top bar (INC-040) so
 * it is reachable without scrolling a long rail.
 */
function RailFoot({ onNavigate }: { onNavigate: () => void }) {
  const strip = useContext(RailVariantContext) === "strip";
  const { t } = useI18n();
  const { auth, requestSignOut } = useShell();
  const pad = { "--rail-pad": "0.75rem" } as React.CSSProperties;

  // Nothing but sign-out lives here now, so a logged-out rail has NO foot at
  // all — no stray hairline under the categories.
  if (!auth.isAuthenticated) return null;

  return (
    <div className="mt-auto flex flex-col gap-0.5 border-t border-border px-2 pt-2 rail-icons:px-1">
      <WithTooltip label={t("auth.signOut")}>
        <Button
          bare
          type="button"
          data-testid={strip ? "strip-sign-out" : "rail-sign-out"}
          aria-label={t("auth.signOut")}
          style={pad}
          onClick={() => {
            onNavigate();
            requestSignOut();
          }}
          className={cn(ITEM_BASE, ITEM_IDLE, strip && "h-full min-h-0 justify-center ps-0 pe-0")}
        >
          <span aria-hidden="true" className={cn(ITEM_TILE, strip && ITEM_TILE_SM)}>
            <LogOut className={strip ? ITEM_TILE_ICON_SM : ITEM_TILE_ICON} aria-hidden="true" />
          </span>
          <CutText
            className={cn(HIDE_WHEN_COLLAPSED, strip && "sr-only")}
            text={t("auth.signOut")}
          />
        </Button>
      </WithTooltip>
    </div>
  );
}

/**
 * The rail. From md up it is grid column 1 / row 2 — directly beneath the logo
 * cell. One ☰ opens the phone menu below 768 and folds the rail from 768.
 */
export function AppRail() {
  const { t } = useI18n();
  const { navOpen, setNavOpen, user, auth, authLoading, activePanel } = useShell();
  const { collapsed } = useRailCollapsed();
  const pathname = useShownPathname(); // frame: INC-581 — the menu closes when the page lands
  const [peeking, setPeeking] = useState(false);
  /** INC-924 — the peek's menu has been drawn (its code arrived): its 3-second clock starts here. */
  const [peekDrawn, setPeekDrawn] = useState(false);
  const peekAttempted = useRef(false);
  const peekFocus = useRef(false);

  // D216 (the operator, 2026-10-18) changes D206's once a visit: on every
  // page load, a reload included; never on an in-app navigation. Tests opt in
  // only with the force word; production never reads or writes storage.
  useEffect(() => {
    if (
      authLoading ||
      peekAttempted.current ||
      window.innerWidth >= 768 ||
      activePanel !== "marketplace" ||
      // D234 S6 — the listings pages, read as everywhere else (feedRouteOf).
      feedRouteOf(pathname) === null
    )
      return;
    peekAttempted.current = true;
    // INC-924 (Foundations turn 34w) — a menu the person opened before the sign-in check ended is
    // theirs: the peek never takes it over (it used to, and closed it three seconds later).
    if (navOpen) return;
    if (isE2E) {
      try {
        if (sessionStorage.getItem("ethio.peek") !== "force") return;
      } catch {
        return; // A denied test opt-in means no peek.
      }
    }
    peekFocus.current = true;
    setPeeking(true);
    setNavOpen(true);
  }, [authLoading, activePanel, pathname, navOpen, setNavOpen]);

  // A person's tap, scroll or key ends the peek at once, drawn or not.
  useEffect(() => {
    if (!peeking || !navOpen) return;
    const outside = (event: Event) => {
      if (event.target instanceof Element && event.target.closest('[data-testid="rail-menu"]'))
        return;
      setNavOpen(false);
      setPeeking(false);
    };
    document.addEventListener("pointerdown", outside, true);
    document.addEventListener("scroll", outside, true);
    document.addEventListener("keydown", outside, true);
    return () => {
      document.removeEventListener("pointerdown", outside, true);
      document.removeEventListener("scroll", outside, true);
      document.removeEventListener("keydown", outside, true);
    };
  }, [peeking, navOpen, setNavOpen]);

  // INC-924 (Foundations turn 34w) — the peek shows for three seconds FROM WHEN IT IS DRAWN: on a
  // slow connection its code arrives late, and a clock started at the opening closed it before it
  // was ever seen (or a moment after).
  useEffect(() => {
    if (!peeking || !navOpen || !peekDrawn) return;
    const timer = window.setTimeout(() => {
      setNavOpen(false);
      setPeeking(false);
    }, 3000);
    return () => window.clearTimeout(timer);
  }, [peeking, navOpen, peekDrawn, setNavOpen]);

  useEffect(() => {
    if (!peeking) setPeekDrawn(false);
  }, [peeking]);

  const changeMenu = (open: boolean) => {
    peekFocus.current = false;
    setPeeking(false);
    setNavOpen(open);
  };

  return (
    <TooltipProvider delayDuration={150}>
      <CollapsedContext.Provider value={collapsed === true}>
        <aside
          data-testid="app-rail"
          // U0g-2 — FIXED, never sticky: the rail must not move at any scroll
          // offset. D252 (Foundations turn R1d-b) — it always runs from the top
          // bar to the screen's bottom; the footer lives in the middle column
          // beside it, so the two never share space.
          className={`hidden min-h-0 min-w-0 flex-col bg-sidebar shadow-rail pb-2 md:fixed md:start-0 md:top-14 md:bottom-0 md:z-20 md:flex md:h-auto md:overflow-hidden ${MENU_WIDTH}`}
        >
          {/* U0d: the panel identity band sits directly BELOW the logo cell
              (grid row 2 starts here), identical to the drawer. Hidden on the
              collapsed rail, where there is no room for a name. */}
          {/* D258 (R1d-c) — the band is one band row, flush under the top bar; folded, it
              keeps its height empty, so the rows never move when the menu folds. */}
          <PanelHeader className="rail-icons:*:invisible" />
          {/* U0f: ONLY the item region scrolls. The logo cell (grid row 1) and
              the panel band above stay fixed; RailFoot below stays pinned. */}
          <div
            data-testid="rail-scroll"
            data-menu-region=""
            className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain px-2 rail-icons:px-1 [-webkit-overflow-scrolling:touch]"
          >
            <RailBody onNavigate={() => undefined} />
          </div>
          <RailFoot onNavigate={() => undefined} />
        </aside>
      </CollapsedContext.Provider>

      <RailVariantContext.Provider value="strip">
        <div
          data-testid="rail-strip"
          onClick={() => changeMenu(true)}
          className="fixed start-0 top-13 bottom-[var(--bottom-bar)] z-[38] flex w-12 flex-col bg-sidebar shadow-rail-phone md:hidden"
        >
          {/* D255 — the one control on the strip; its painted rows stay aria-hidden (D205). */}
          <StripBack />
          {/* D255 — a sub-level can hold more rows than the strip's height: it scrolls, its
              scrollbar shown (D247). */}
          <div
            data-testid="strip-scroll"
            aria-hidden="true"
            className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain"
          >
            <RailBody onNavigate={() => undefined} />
          </div>
          {user !== null && auth.isAuthenticated ? <div className="min-h-11 shrink-0" /> : null}
        </div>
      </RailVariantContext.Provider>

      <DialogPrimitive.Root open={navOpen} onOpenChange={changeMenu} modal={false}>
        {navOpen ? (
          <div
            data-testid="rail-menu-scrim"
            aria-hidden="true"
            className="fixed inset-x-0 top-13 bottom-[var(--bottom-bar)] z-[35] bg-foreground/40 md:hidden"
            onClick={() => setNavOpen(false)}
          />
        ) : null}
        <DialogPrimitive.Content
          id="rail-menu"
          data-testid="rail-menu"
          data-panel={activePanel}
          aria-label={t("shell.menuTitle")}
          aria-describedby={undefined}
          className="fixed start-0 top-13 bottom-[var(--bottom-bar)] z-40 flex w-64 flex-col rounded-e-bar bg-sidebar shadow-rail-phone md:hidden data-[state=open]:animate-in data-[state=open]:slide-in-from-left data-[state=open]:duration-200 data-[state=closed]:animate-out data-[state=closed]:slide-out-to-left data-[state=closed]:duration-[250ms] data-[state=closed]:z-[37] motion-reduce:animate-none"
          onPointerDownCapture={() => {
            if (peeking) {
              peekFocus.current = false;
              setPeeking(false);
            }
          }}
          onPointerDownOutside={(event) => {
            if ((event.target as Element | null)?.closest('[aria-controls="rail-menu"]')) {
              event.preventDefault();
            }
          }}
          onInteractOutside={(event) => {
            if ((event.target as Element | null)?.closest('[aria-controls="rail-menu"]')) {
              event.preventDefault();
            }
          }}
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            if (peeking) {
              setPeekDrawn(true);
              return;
            }
            peekFocus.current = false;
            document
              .getElementById("rail-menu")
              ?.querySelector<HTMLElement>(
                "[data-testid='rail-scroll'] a, [data-testid='rail-scroll'] button",
              )
              ?.focus();
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            if (!peekFocus.current)
              document.querySelector<HTMLElement>('[aria-controls="rail-menu"]')?.focus();
          }}
        >
          {/* D238 (the operator, 2026-10-26) — no × here: ☰ (top-left, aria-expanded) and a tap
              outside close the menu, and Escape does; a fixed × rode the slide-in and jumped. */}
          <DialogPrimitive.Title className="sr-only">{t("shell.menuTitle")}</DialogPrimitive.Title>
          {/* The opened menu belongs to phones only and keeps its identity foot. */}
          <RailVariantContext.Provider value="menu">
            <div className="min-h-0 flex-1">
              <div
                data-testid="rail-scroll"
                data-menu-region=""
                className="h-full min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain"
              >
                <RailBody onNavigate={() => setNavOpen(false)} />
              </div>
            </div>
          </RailVariantContext.Provider>
          {user !== null && auth.isAuthenticated ? (
            <div className="flex min-h-11 shrink-0 items-center border-t border-neutral-soft px-3">
              <p data-testid="drawer-identity" className="text-sm text-muted-foreground">
                <CutText text={user.displayName ?? t("auth.signedInAs")} />
              </p>
            </div>
          ) : null}
        </DialogPrimitive.Content>
      </DialogPrimitive.Root>
    </TooltipProvider>
  );
}

export default AppRail;
