/**
 * Lovable L8 (INC-1370) — the legal editor's two acts: save a draft and publish one. The route
 * declares them (`staticData.acts`, read by route-acts.ts), so the editor opens for a viewer who
 * may do at least one; the Edit draft links read this same list through `useMayCall`, so a viewer
 * is never sent to an editor that turns them away. One list, never a second copy.
 *
 * Plain data with no import: the route carries it into the entry, where neither admin code (BC-16)
 * nor the permission seam (scripts/check-browse-imports.sh) may ride. Each use site types it: the
 * route's `staticData.acts` and `mayCall` both take a door the manifest names.
 */
export const LEGAL_EDITOR_ACTS = [
  { door: "admin_save_legal_draft" },
  { door: "admin_publish_legal_version" },
] as const;
