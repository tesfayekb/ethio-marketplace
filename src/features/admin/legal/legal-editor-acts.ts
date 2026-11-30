import type { CallTarget } from "@/features/permissions/use-may-call";

/**
 * Lovable L8 (INC-1370) — the legal editor's two acts: save a draft and publish one. The route
 * declares them (`staticData.acts`, read by route-acts.ts), so the editor opens for a viewer who
 * may do at least one; the Edit draft links read this same list through `useMayCall`, so a viewer
 * is never sent to an editor that turns them away. One list, never a second copy.
 */
export const LEGAL_EDITOR_ACTS: readonly CallTarget[] = [
  { door: "admin_save_legal_draft" },
  { door: "admin_publish_legal_version" },
];
