import { resilientLazy } from "@/lib/resilient-lazy";

/**
 * LX1 part 2 — the ad page's message sheet on demand: it arrives on the first tap on Show contact
 * that finds the ad open to messages, never with the ad page. A failed download reports through
 * the shell's one notice (INC-911).
 */
export const LazyMessageSheet = resilientLazy(
  () => import("./message-sheet").then((module) => module.MessageSheet),
  "the message sheet",
  () => null,
);
