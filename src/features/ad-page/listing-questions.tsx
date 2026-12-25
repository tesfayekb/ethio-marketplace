import { Suspense, useRef, useState } from "react";

import { resilientLazy } from "@/lib/resilient-lazy";
import { useNearViewport } from "@/lib/use-near-viewport";

import type { ListingQuestionsRowsProps, QuestionsState } from "./listing-questions-rows";

const LazyRows = resilientLazy<ListingQuestionsRowsProps>(
  () => import("./listing-questions-rows").then((module) => module.ListingQuestionsRows),
  "the ad's questions and answers",
  () => null,
);

/**
 * lovable-lx2 part 1 (DEC-672) — "QUESTIONS AND ANSWERS" UNDER AN AD, its place on the page. The
 * page carries this shell alone: an empty anchor that is always drawn, whose `data-questions`
 * says "waiting", "empty", "shown" or "failed". The read, the pairs and the Ask seller button
 * arrive on demand once the place nears the screen (as similar ads), so a buyer who never scrolls
 * down downloads none of it; with no pair the section draws nothing at all (INC-704).
 */
export function ListingQuestions(props: Omit<ListingQuestionsRowsProps, "onState">) {
  const anchorRef = useRef<HTMLDivElement | null>(null);
  const near = useNearViewport(anchorRef);
  const [state, setState] = useState<QuestionsState>("waiting");
  return (
    <>
      <div
        ref={anchorRef}
        aria-hidden="true"
        className="h-px"
        data-testid="listing-questions-anchor"
        data-questions={state}
      />
      {near ? (
        <Suspense fallback={null}>
          <LazyRows {...props} onState={setState} />
        </Suspense>
      ) : null}
    </>
  );
}

export default ListingQuestions;
