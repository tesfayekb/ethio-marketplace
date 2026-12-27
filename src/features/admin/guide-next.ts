import type { FileRoutesByPath } from "@tanstack/react-router";

import { ADMIN_SECTIONS, sectionById, type AdminSectionId } from "./sections";

/**
 * P-1c (D313) — WHERE A GUIDE'S "WHAT TO DO NEXT" LEADS.
 *
 * A block's Guide names its next step as a typed `{ section, block? }`, never a
 * translation key or a path: the section is one of sections.ts's ids (the one
 * register — F3's permission comes with it), the block the anchor of a frame on
 * that section's page (`BlockGuide`'s `anchor`, DataTable's frame id). The link
 * resolves here, in one place: the section's path and the block as the hash. A
 * section the caller may not see resolves to the admin landing, where the grid
 * shows what they may — never a page that answers "no permission".
 *
 * P-1c turn (b) (D315) — a page's Guide (seller's and buyer's pages) names its
 * next step as `{ to, hash? }`: `to` is a full path of the route register the
 * router generates (`FileRoutesByPath`, the router's own module augmentation —
 * read from the router package, never from the generated file, whose import
 * the usage map would follow into every route), so it is a route of this site
 * at compile time — one without a parameter and never an API route — and no
 * path is ever built from data. Outside the admin shell there are no
 * permissions to ask; a section form met there resolves to the landing, as a
 * refused section does.
 */
export type GuideRoute = Exclude<
  FileRoutesByPath[keyof FileRoutesByPath]["fullPath"],
  `${string}$${string}` | `/api/${string}`
>;

export type GuideNext =
  | {
      readonly section: AdminSectionId | "search";
      /** The frame to land on inside that section's page (its anchor id). */
      readonly block?: string;
    }
  | {
      /** A parameterless route of this site, from the router's own register. */
      readonly to: GuideRoute;
      /** The id of the piece to land on inside that page. */
      readonly hash?: string;
    };

export type ResolvedGuideNext = {
  to: string;
  hash: string | undefined;
  /** False when the caller lacks the section's permission (the link then leads to the landing). */
  allowed: boolean;
};

const LANDING = "/admin";

export function resolveGuideNext(
  next: GuideNext,
  /**
   * The admin shell's answer to "may this viewer open that section" (the carrier's
   * `mayOpenSection`, admin-context.tsx); null outside the admin shell. PL1: this module rides
   * the Guide sheet's chunk, which public pages draw, so it asks and never resolves a permission
   * itself — it carries neither the door map nor a typed permission.
   */
  mayOpenSection: ((section: AdminSectionId) => boolean) | null,
): ResolvedGuideNext {
  if ("to" in next) return { to: next.to, hash: next.hash, allowed: true };
  // Search's blocks land before its registered page; never link to an absent page.
  const section =
    next.section === "search"
      ? ADMIN_SECTIONS.find((entry) => entry.id === next.section)
      : sectionById(next.section);
  if (section === undefined) {
    return { to: LANDING, hash: undefined, allowed: false };
  }
  if (mayOpenSection === null || !mayOpenSection(section.id)) {
    return { to: LANDING, hash: undefined, allowed: false };
  }
  return { to: section.path, hash: next.block, allowed: true };
}
