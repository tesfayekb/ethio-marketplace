import { resilientLazy } from "@/lib/resilient-lazy";
export const LazyAgePhraseEditor = resilientLazy(
  () => import("./age-phrase-editor").then((module) => module.AgePhraseEditor),
  "age phrase editor",
  () => null,
);
