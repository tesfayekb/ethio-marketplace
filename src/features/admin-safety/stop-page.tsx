import { Link } from "@tanstack/react-router";
import { OctagonAlert, Play } from "lucide-react";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { noteFailure } from "@/components/shell/failure-reason";
import { CARD_SURFACE } from "@/components/layout/surface";
import { FailureNotice } from "@/components/shell/failure-notice";
import { TableActionButton, TableActions } from "@/components/shell/table-actions";
import { ActionMessage } from "@/components/ui/action-message";
import { Button } from "@/components/ui/button";
import { LoadingState } from "@/components/ui/loading-state";
import { stepUpAbortKey } from "@/features/auth/mfa/mfa-service";
import { StepUpGate } from "@/features/auth/mfa/step-up-gate";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { useMayCall } from "@/features/permissions/use-may-call";
import { useI18n } from "@/i18n";
import { formatCountryName } from "@/lib/reader-locale";
import { readRefusal, refusalText } from "@/lib/refusal";
import { refreshAfterWrite } from "@/lib/refresh-after-write";

import { SafetyConfirm } from "./safety-confirm";
import { SafetyTabs } from "./safety-tabs";
import {
  openScreeningMarket,
  REASON_MAX,
  SAFETY_OVERVIEW_KEY,
  STOP_REFUSALS,
  stopScreening,
  useSafetyOverview,
  type MarketSwitch,
} from "./safety-service";

type Active = { kind: "stop" } | { kind: "open"; market: MarketSwitch } | null;

type Notice = { text: string; waiting: boolean } | null;

export function SafetyStopPage() {
  const { t } = useI18n();
  const { mayCall, loading, error } = useMayCall();
  const mayStop = !loading && mayCall({ door: "admin_stop_screening" });
  const mayRead = !loading && mayCall({ door: "admin_screening_overview" });
  const mayOpen = !loading && mayCall({ door: "admin_open_screening_market" });
  return (
    <StepUpGate>
      {(guard) => (
        <div data-testid="admin-section-safetyStop" className="min-w-0 space-y-6">
          <TableActions testid="safety-stop-header" title={t("admin.safety.stop.title")} />
          <SafetyTabs active="stop" />
          {error === null || error === undefined ? null : (
            <FailureNotice error={error} testid="safety-stop-permissions-error" size="line" />
          )}
          <StopBody guard={guard} mayStop={mayStop} mayRead={mayRead} mayOpen={mayOpen} />
        </div>
      )}
    </StepUpGate>
  );
}

function StopBody({
  guard,
  mayStop,
  mayRead,
  mayOpen,
}: {
  guard: GuardFn;
  mayStop: boolean;
  mayRead: boolean;
  mayOpen: boolean;
}) {
  const { t, tv, language } = useI18n();
  const queryClient = useQueryClient();
  const overview = useSafetyOverview(mayRead);
  const [active, setActive] = useState<Active>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [dialsLink, setDialsLink] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);

  const refreshStates = async () => {
    if (mayRead) await refreshAfterWrite(queryClient, { queryKey: SAFETY_OVERVIEW_KEY });
  };

  const open = (next: Exclude<Active, null>) => {
    setProblem(null);
    setDialsLink(false);
    setNotice(null);
    setActive(next);
  };

  const write = async (reason: string) => {
    if (active === null) return;
    const writing = active;
    setBusy(true);
    setProblem(null);
    setDialsLink(false);
    setNotice(null);
    try {
      if (writing.kind === "stop") {
        const closed = await guard(() => stopScreening(reason));
        setNotice({
          text:
            closed === 0
              ? t("admin.safety.stop.done.none")
              : tv("admin.safety.stop.done.closed", { count: closed }),
          waiting: closed > 0,
        });
      } else {
        await guard(() => openScreeningMarket(writing.market.country, reason));
        setNotice({
          text: tv("admin.safety.stop.done.opened", {
            market: formatCountryName(writing.market.country, language),
          }),
          waiting: false,
        });
      }
      await refreshStates();
      setActive(null);
    } catch (error) {
      const abort = stepUpAbortKey(error);
      if (abort === undefined) noteFailure("[safety] stop switch failed", error);
      if (abort === null) return;
      if (abort !== undefined) {
        setProblem(t(abort));
      } else {
        const refusal = readRefusal(error, STOP_REFUSALS);
        if (
          refusal.key === "admin.safety.stop.error.alreadyOn" ||
          refusal.key === "admin.safety.stop.error.unknownMarket"
        ) {
          await refreshStates();
        }
        setDialsLink(refusal.key === "admin.safety.stop.error.passMarkUnsealed");
        setProblem(refusalText(refusal, t, { max: REASON_MAX }, language));
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      {mayStop ? (
        <section
          data-testid="safety-stop-action"
          className={`${CARD_SURFACE} min-w-0 space-y-3 border-2 border-destructive p-4`}
        >
          <h2 className="text-base font-semibold">{t("admin.safety.stop.actionTitle")}</h2>
          <p className="text-sm text-muted-foreground">{t("admin.safety.stop.actionHelp")}</p>
          <TableActionButton
            data-testid="safety-stop-open-confirm"
            variant="destructive"
            icon={<OctagonAlert />}
            label={t("admin.safety.stop.action")}
            onClick={() => open({ kind: "stop" })}
          />
        </section>
      ) : null}

      <ActionMessage
        persistent
        role="status"
        testid="safety-stop-notice"
        tone="done"
        text={notice?.text ?? null}
      />
      {notice?.waiting ? (
        <p data-testid="safety-stop-waiting" className="text-sm text-muted-foreground">
          {t("admin.safety.stop.done.waiting")}
        </p>
      ) : null}

      {mayRead ? (
        <section data-testid="safety-stop-markets" className="min-w-0 space-y-3">
          <h2 className="text-base font-semibold">{t("admin.safety.stop.markets")}</h2>
          {mayOpen ? (
            <p data-testid="safety-stop-super-admin" className="text-sm text-muted-foreground">
              {t("admin.safety.stop.superAdminHelp")}
            </p>
          ) : null}
          {overview.isLoading ? (
            <LoadingState testid="safety-stop-loading" label={t("common.loading")} />
          ) : overview.error ? (
            <FailureNotice
              testid="safety-stop-error"
              error={overview.error}
              onRetry={() => void overview.refetch()}
            />
          ) : overview.data ? (
            overview.data.markets.length === 0 ? (
              <p data-testid="safety-stop-empty" className="text-sm text-muted-foreground">
                {t("admin.safety.overview.noMarkets")}
              </p>
            ) : (
              <ul className="grid min-w-0 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {overview.data.markets.map((market) => (
                  <li
                    key={market.country}
                    data-testid={`safety-stop-market-${market.country}`}
                    className={`${CARD_SURFACE} min-w-0 space-y-3 p-4`}
                  >
                    <p className="break-words font-medium">
                      {formatCountryName(market.country, language)}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {t(market.on ? "admin.safety.overview.on" : "admin.safety.overview.off")}
                    </p>
                    {mayOpen && !market.on ? (
                      <Button
                        type="button"
                        variant="outline"
                        className="min-h-11"
                        data-testid={`safety-stop-turn-on-${market.country}`}
                        onClick={() => open({ kind: "open", market })}
                      >
                        <Play aria-hidden="true" />
                        {t("admin.safety.stop.turnOn")}
                      </Button>
                    ) : null}
                  </li>
                ))}
              </ul>
            )
          ) : null}
        </section>
      ) : null}

      {active !== null ? (
        <SafetyConfirm
          testid={
            active.kind === "stop"
              ? "safety-stop-confirm"
              : `safety-stop-open-${active.market.country}`
          }
          open
          title={t(
            active.kind === "stop"
              ? "admin.safety.stop.confirmTitle"
              : "admin.safety.stop.openTitle",
          )}
          body={
            <div className="space-y-2 text-sm">
              <p>
                {active.kind === "stop"
                  ? t("admin.safety.stop.confirmBody")
                  : tv("admin.safety.stop.openBody", {
                      market: formatCountryName(active.market.country, language),
                    })}
              </p>
              {dialsLink ? (
                <Link
                  to="/admin/safety/dials"
                  data-testid="safety-stop-dials-link"
                  className="inline-flex min-h-11 items-center text-primary underline"
                >
                  {t("admin.safety.stop.dialsLink")}
                </Link>
              ) : null}
            </div>
          }
          action={t(
            active.kind === "stop" ? "admin.safety.stop.action" : "admin.safety.stop.turnOn",
          )}
          busy={busy}
          refusal={problem}
          onCancel={() => {
            if (!busy) setActive(null);
          }}
          onConfirm={(reason) => void write(reason)}
        />
      ) : null}
    </>
  );
}

export default SafetyStopPage;
