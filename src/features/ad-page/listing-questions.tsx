import { useRef, useState } from "react";

import { useNearViewport } from "@/lib/use-near-viewport";

import {
  ListingQuestionsRows,
  type ListingQuestionsRowsProps,
  type QuestionsState,
} from "./listing-questions-rows";

/**
 * lovable-lx2 part 1 (DEC-672) — "QUESTIONS AND ANSWERS" UNDER AN AD, its place on the page. The
 * place is an empty anchor that is always drawn, whose `data-questions` says "waiting", "empty",
 * "shown" or "failed". The read, the pairs and the Ask seller button are drawn only once the place
 * nears the screen (as similar ads), so a buyer who never scrolls down asks for nothing; with no
 * pair the section draws nothing at all (INC-704). The rows are part of the page's own code, not
 * fetched late: a late part in the page's flow must hold a box (INC-940), and a section that
 * mostly draws nothing has none to hold.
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
      {near ? <ListingQuestionsRows {...props} onState={setState} /> : null}
    </>
  );
}

export default ListingQuestions;
