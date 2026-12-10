import { useEffect, useState } from "react";

import { LoadFailedHere } from "@/components/shell/on-demand-notice";
import { LoadingState } from "@/components/ui/loading-state";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { useI18n } from "@/i18n";
import { loadOnce } from "@/lib/load-once";
import { logOnDemandFailure } from "@/lib/on-demand-failure";

/**
 * LTR-1 — the kit's place on the one-language page. The panel (its doors, its forms, its words'
 * readers) is fetched on demand the first time the Term list choice is opened, so the Interface
 * and Data choices' first paint never carries it (kit-scope.census.test.ts judges the imports).
 * A failed download says so in this place with the shell's Refresh (INC-911), never a blank.
 */
const kitPanel = loadOnce(() => import("./kit-panel").then((mod) => mod.KitPanel));

type Panel = Awaited<ReturnType<typeof kitPanel.load>>;

export function KitScope(props: { lang: string; rtl: boolean; guard: GuardFn }) {
  const { t } = useI18n();
  const [panel, setPanel] = useState<{ draw: Panel } | "failed" | null>(() => {
    const ready = kitPanel.ready();
    return ready === null ? null : { draw: ready };
  });

  useEffect(() => {
    if (panel !== null) return;
    let live = true;
    kitPanel.load().then(
      (draw) => {
        if (live) setPanel({ draw });
      },
      (error: unknown) => {
        // A piece the person has left writes no abandoned-download report.
        if (!live) return;
        if (logOnDemandFailure("the term list", error)) setPanel("failed");
      },
    );
    return () => {
      live = false;
    };
  }, [panel]);

  if (panel === "failed")
    return <LoadFailedHere testid="kit-load-failed" refreshTestid="kit-load-failed-refresh" />;
  if (panel === null)
    return (
      <LoadingState
        label={t("admin.translations.kit.loading")}
        className="text-sm text-muted-foreground"
      />
    );
  const Draw = panel.draw;
  return <Draw {...props} />;
}
