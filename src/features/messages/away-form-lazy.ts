import { resilientLazy } from "@/lib/resilient-lazy";

/**
 * LX1 part 2 — Away mode's form on demand: it arrives with "Set time away" or "Change", never
 * with Seller settings. A failed download reports through the shell's one notice (INC-911).
 */
export const LazyAwayForm = resilientLazy(
  () => import("./away-form").then((module) => module.AwayForm),
  "the Away form",
  () => null,
);
