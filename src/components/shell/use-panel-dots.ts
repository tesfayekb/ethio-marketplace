import type { FailureKind } from "@/components/shell/failure-reason";
import { PANELS } from "@/config/panels";
import type { PanelId } from "@/config/panels.types";
import { noticePanelOf } from "@/features/notices/notice-panels";
import { panelUnseen, unseenMark, useUnseenNotices } from "@/features/notices/use-unseen-notices";
import { useI18n } from "@/i18n";

/**
 * A panel's mark: nothing; the red dot with the count it stands for (99+ from 100); or the failed
 * mark. `name` is the words the control that carries the mark is named by, so the mark is never
 * colour alone (WCAG 2.2 1.4.1): the panel and its count, or that the count could not be checked.
 */
export type PanelDotState =
  | { readonly kind: "none"; readonly name: null }
  | { readonly kind: "dot"; readonly name: string; readonly count: string }
  | {
      readonly kind: "failed";
      readonly name: string;
      readonly reason: FailureKind;
      readonly diagnostic: string;
    };

const NONE: PanelDotState = { kind: "none", name: null };

/**
 * Stage 3 (LS3A, DEC-659) — EACH PANEL'S MARK, out of the one unseen read: the reader the top tabs
 * (from 768 px), the bottom bar (below it) and the rail's rows share, so a panel says the same
 * thing wherever it says it. LS3B (INC-1659): those are its only readers (DOT-1). A failed count is the failed mark, never a
 * zero and never nothing (LC6, INC-1591).
 */
export function usePanelDots(): (panel: PanelId) => PanelDotState {
  const { t, tv, language } = useI18n();
  const state = useUnseenNotices();
  return (panel) => {
    const unseen = panelUnseen(state, noticePanelOf(panel));
    if (unseen === undefined) return NONE;
    const label = t(PANELS[panel].labelKey);
    if (unseen.kind === "failed")
      return {
        kind: "failed",
        name: tv("shell.panelUnseenFailed", { panel: label }),
        reason: unseen.reason,
        diagnostic: unseen.diagnostic,
      };
    const mark = unseenMark(unseen.count, language);
    return mark === null
      ? NONE
      : {
          kind: "dot",
          name: tv("shell.panelUnseen", { panel: label, count: mark.count }),
          count: mark.count,
        };
  };
}
