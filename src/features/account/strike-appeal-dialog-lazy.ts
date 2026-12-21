import { resilientLazy } from "@/lib/resilient-lazy";

/**
 * LX1 part 3 — the appeal of a Messages strike on demand: its box and its door arrive on the first
 * tap of Appeal, never with Account. A failed download reports through the shell's one notice.
 */
export const LazyStrikeAppealDialog = resilientLazy(
  () => import("./strike-appeal-dialog").then((module) => module.StrikeAppealDialog),
  "the strike appeal dialog",
  () => null,
);
