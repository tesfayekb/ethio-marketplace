import { Link } from "@tanstack/react-router";
import { createPortal } from "react-dom";

import { NOTICE_DOCK, NOTICE_DOCK_SURFACE } from "@/components/shell/notice-dock";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n";
import { cn } from "@/lib/utils";

import { say, useChoosing } from "./choosing-state";
import { clearCompare, compareAds, COMPARE_MOST, useCompareList } from "./compare-list";

const ACTION = "h-11 md:pointer-fine:h-9";

/**
 * STAGE 5, LANE L5K — THE BAR AT THE PAGE'S FOOT. While ads are being chosen: how many of four,
 * what a refused press has to say, Clear, Done and Compare. Else, while the list holds an ad:
 * Compare with its number, and Clear. It is docked on the phone's bottom bar as every notice is.
 */
export function CompareBar({
  choosing,
  onDone,
  onChoose,
  leavesFrom = false,
}: {
  choosing: boolean;
  onDone?: () => void;
  /** Fewer than two ads: the page's own way to choose more, when it has one. */
  onChoose?: () => void;
  /** This page is a list: the comparison leads back to it. */
  leavesFrom?: boolean;
}) {
  const { t, tv } = useI18n();
  const { ads, category } = useCompareList();
  const { said } = useChoosing();
  if (!choosing && ads.length === 0) return null;

  /** The comparison leads back to this list, as it stands when it is left. */
  const leave = () => {
    if (!leavesFrom || category === null) return;
    const { pathname, search } = window.location;
    compareAds(ads, category, `${pathname}${search}`);
  };
  const name = ads.length === 0 ? t("compare.button") : tv("compare.open", { count: ads.length });

  return createPortal(
    <div
      data-testid="compare-bar"
      data-choosing={choosing}
      className={cn(
        "fixed inset-x-2 bottom-[calc(var(--view-as-bar)+0.5rem)] z-30 mx-auto flex max-w-xl flex-col gap-2 rounded-card border border-card-rule bg-card p-3 shadow-lg",
        NOTICE_DOCK,
        NOTICE_DOCK_SURFACE,
      )}
    >
      <div role="status" className="min-w-0 text-sm text-foreground empty:hidden">
        {choosing ? (
          <p data-testid="compare-count" className="font-medium">
            {tv("compare.chosen", { count: ads.length, most: COMPARE_MOST })}
          </p>
        ) : null}
        {said === null ? null : (
          <p data-testid="compare-said" data-kind={said.kind}>
            {said.kind === "full"
              ? tv("compare.full", { most: COMPARE_MOST })
              : t(said.kind === "few" ? "compare.few" : "compare.other")}
          </p>
        )}
      </div>
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        {said?.kind === "other" ? (
          <Button
            type="button"
            variant="outline"
            className={ACTION}
            data-testid="compare-anew"
            onClick={() => {
              compareAds([said.publicId], said.category);
              say(null);
            }}
          >
            {t("compare.anew")}
          </Button>
        ) : null}
        {ads.length === 0 ? null : (
          <Button
            type="button"
            variant="ghost"
            className={ACTION}
            data-testid="compare-clear"
            onClick={() => {
              clearCompare();
              say(null);
            }}
          >
            {t("compare.clear")}
          </Button>
        )}
        {choosing ? (
          <Button
            type="button"
            variant="outline"
            className={cn("ms-auto", ACTION)}
            data-testid="compare-done"
            onClick={onDone}
          >
            {t("compare.done")}
          </Button>
        ) : null}
        {ads.length < 2 ? (
          <Button
            type="button"
            className={cn(!choosing && "ms-auto", ACTION)}
            data-testid="compare-open"
            onClick={() => {
              say({ kind: "few" });
              onChoose?.();
            }}
          >
            {name}
          </Button>
        ) : (
          <Button asChild className={cn(!choosing && "ms-auto", ACTION)}>
            <Link
              to="/compare-ads"
              search={{ ads: ads.join(",") }}
              data-testid="compare-open"
              onClick={leave}
            >
              {name}
            </Link>
          </Button>
        )}
      </div>
    </div>,
    document.body,
  );
}
