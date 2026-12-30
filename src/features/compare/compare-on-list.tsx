import { Scale } from "lucide-react";
import { useEffect, useState } from "react";

import { FIND_TOOL, FindTool } from "@/components/marketplace/find-tool";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n";

import { drawTicks } from "./choosing";
import { say } from "./choosing-state";
import { CompareBar } from "./compare-bar";
import { takeResume, useCompareList } from "./compare-list";
import { CompareTick } from "./compare-tick";
import { useOffersCompare } from "./use-offers-compare";

/**
 * STAGE 5, LANE L5K — COMPARE ON A LIST (a category's, a search's, the saved ads): the button beside
 * Filters and Sort, and the bar at the foot. `categories` are those of the ads on the list; none,
 * no button. Which of them offer Compare is the catalogue's own switch (use-offers-compare.ts); on a
 * list of several categories only the cards of those take a tick. A press puts a tick on every card;
 * pressing again, or Done, takes them away and keeps what was chosen.
 */
export function CompareOnList({ categories }: { categories: readonly string[] }) {
  const { t } = useI18n();
  const { category } = useCompareList();
  const [choosing, setChoosing] = useState(false);
  const offers = useOffersCompare(categories);
  const ready = categories.some(offers);

  useEffect(() => {
    if (ready && takeResume()) setChoosing(true);
  }, [ready]);
  useEffect(() => {
    if (!ready || !choosing) return;
    drawTicks(CompareTick);
    return () => {
      drawTicks(null);
      say(null);
    };
  }, [ready, choosing]);

  if (!ready) return null;
  return (
    <>
      <FindTool label={t("compare.button")}>
        <Button
          type="button"
          variant={choosing ? "default" : "outline"}
          data-testid="compare-choose"
          aria-pressed={choosing}
          aria-label={t("compare.button")}
          className={FIND_TOOL}
          onClick={() => setChoosing((on) => !on)}
        >
          <Scale aria-hidden="true" />
          <span>{t("compare.button")}</span>
        </Button>
      </FindTool>
      {choosing || (category !== null && categories.includes(category)) ? (
        <CompareBar
          choosing={choosing}
          leavesFrom
          onDone={() => setChoosing(false)}
          onChoose={() => setChoosing(true)}
        />
      ) : null}
    </>
  );
}
