import { resilientLazy } from "@/lib/resilient-lazy";

/** The pause's appeal is fetched on opening; a failed download uses the shell's one notice. */
export const LazyMinorAppealDialog = resilientLazy(
  () => import("./minor-appeal-dialog").then((module) => module.MinorAppealDialog),
  "the paused account appeal dialog",
  () => null,
);
