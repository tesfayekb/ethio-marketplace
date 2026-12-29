import { Scale } from "lucide-react";
import { useEffect, useState } from "react";

import { FIND_TOOL, FIND_TOOL_WORDS, FindTool } from "@/components/marketplace/find-tool";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n";

import { drawTicks } from "./choosing";
import { say } from "./choosing-state";
import { CompareBar } from "./compare-bar";
import { takeResume, useCompareList } from "./compare-list";
import { CompareTick } from "./compare-tick";

/**
 * STAGE 5, LANE L5K — COMPARE ON A LIST (a category's, a search's, the saved ads): the button beside
 * Filters and Sort, and the bar at the foot. `categories` are those of the ads on the list; none,
 * no button. Nothing is asked of the server: which categories offer Compare is the catalogue's own
 * switch (lane C5K), and until it stands every category does. A press puts a tick on every card;
 * pressing again, or Done, takes them away and keeps what was chosen.
 */
export function CompareOnList({ categories }: { categories: readonly string[] }) {
  const { t } = useI18n();
  const { category } = useCompareList();
  const [choosing, setChoosing] = useState(false);
  const ready = categories.length > 0;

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
          <span className={FIND_TOOL_WORDS}>{t("compare.button")}</span>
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
