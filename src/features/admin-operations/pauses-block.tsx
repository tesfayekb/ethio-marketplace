import { noteFailure } from "@/components/shell/failure-reason";
import { offered } from "@/i18n/read-with-values";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { CARD_SURFACE } from "@/components/layout/surface";
import { FailureNotice } from "@/components/shell/failure-notice";
import { TableActions } from "@/components/shell/table-actions";
import { ActionMessage } from "@/components/ui/action-message";
import { LoadingState } from "@/components/ui/loading-state";
import { Field } from "@/components/forms/field";
import { Switch } from "@/components/ui/switch";
import { stepUpAbortKey } from "@/features/auth/mfa/mfa-service";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { useI18n } from "@/i18n";
import { refreshAfterWrite } from "@/lib/refresh-after-write";
import { fill, readRefusal, refusalText } from "@/lib/refusal";
import { cn } from "@/lib/utils";

import { PauseConfirm } from "./pause-confirm";
import {
  PAUSE_REFUSALS,
  PAUSE_SWITCHES,
  PAUSE_WORDS,
  PAUSES_KEY,
  setPause,
  usePauses,
  type PauseSwitch,
} from "./pauses-service";

type Notice = { text: string; tone: "done" | "error" } | null;

/**
 * L5 Part A (D3) — THE INCIDENT PAUSES BLOCK. Three rows (sign-ups, posting, contact reveals),
 * each its name, what it stops and the shared switch, which always shows the state last READ.
 * On asks first (PauseConfirm); off asks nothing; every set goes through the page's guard. The
 * door decides; `mayManage` (admin_set_pause, useMayCall) only draws the switches read-only.
 *
 * Testids: `admin-operations-pauses`, rows `admin-operations-pause-<switch>` (data-state on|off),
 * switches `admin-operations-pause-switch-<switch>`, `admin-operations-pauses-loading`,
 * `admin-operations-pauses-error`, `admin-operations-pauses-read-only`,
 * `admin-operations-pauses-notice`, `admin-operations-permissions-error`.
 */
export function PausesBlock({
  guard,
  mayManage,
  permissionsLoading,
  permissionsError,
}: {
  guard: GuardFn;
  mayManage: boolean;
  permissionsLoading: boolean;
  permissionsError: unknown;
}) {
  const { t, tv, language } = useI18n();
  const queryClient = useQueryClient();
  const pauses = usePauses();
  const [asking, setAsking] = useState<PauseSwitch | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);

  const nameOf = (name: PauseSwitch) => t(PAUSE_WORDS[name].name);
  const permissionFailed = permissionsError !== null && permissionsError !== undefined;
  const editable = mayManage && !permissionsLoading && !permissionFailed;

  const send = async (name: PauseSwitch, paused: boolean) => {
    setBusy(true);
    setNotice(null);
    let changed: boolean;
    try {
      changed = await guard(() => setPause(name, paused));
    } catch (error) {
      setBusy(false);
      const abort = stepUpAbortKey(error);
      if (abort === null) return;
      if (abort !== undefined) {
        setNotice({ text: t(abort), tone: "error" });
        return;
      }
      noteFailure("[operations] pause set refused", error);
      setNotice({
        text: refusalText(readRefusal(error, PAUSE_REFUSALS), t, undefined, language),
        tone: "error",
      });
      return;
    }
    setBusy(false);
    setNotice({
      text: changed
        ? tv(
            paused ? "admin.operations.pauses.done.on" : "admin.operations.pauses.done.off",
            offered({
              name: nameOf(name),
            }),
          )
        : t("admin.operations.pauses.unchanged"),
      tone: "done",
    });
    await refreshAfterWrite(queryClient, { queryKey: PAUSES_KEY });
  };

  return (
    <section data-testid="admin-operations-pauses" className="min-w-0 space-y-3">
      <TableActions
        testid="admin-operations-pauses-header"
        level="h2"
        title={t("admin.operations.pauses.title")}
      />
      {pauses.isLoading ? (
        <LoadingState
          testid="admin-operations-pauses-loading"
          label={t("common.loading")}
          className="text-sm"
        />
      ) : pauses.data === undefined ? (
        <FailureNotice
          error={pauses.error}
          testid="admin-operations-pauses-error"
          subject={t("admin.operations.pauses.error")}
          onRetry={() => void pauses.refetch()}
        />
      ) : (
        <ul className="min-w-0 space-y-2">
          {PAUSE_SWITCHES.map((name) => {
            const on = pauses.data[name];
            return (
              <li
                key={name}
                data-testid={`admin-operations-pause-${name}`}
                data-state={on ? "on" : "off"}
                className={cn(CARD_SURFACE, "min-w-0 p-4")}
              >
                <Field
                  id={`admin-operations-pause-${name}-switch`}
                  label={nameOf(name)}
                  hint={t(PAUSE_WORDS[name].help)}
                  required={false}
                  refusal={null}
                  layout="inline"
                >
                  {(control) => (
                    <Switch
                      id={control.id}
                      aria-describedby={control["aria-describedby"]}
                      data-testid={`admin-operations-pause-switch-${name}`}
                      checked={on}
                      disabled={!editable || busy}
                      onCheckedChange={(next) => {
                        if (next) setAsking(name);
                        else void send(name, false);
                      }}
                    />
                  )}
                </Field>
              </li>
            );
          })}
        </ul>
      )}
      {permissionFailed ? (
        <FailureNotice
          error={permissionsError}
          testid="admin-operations-permissions-error"
          size="line"
        />
      ) : !permissionsLoading && !mayManage ? (
        <p
          data-testid="admin-operations-pauses-read-only"
          className="text-sm text-muted-foreground"
        >
          {t("admin.operations.pauses.readOnly")}
        </p>
      ) : null}
      <ActionMessage
        persistent
        role="status"
        testid="admin-operations-pauses-notice"
        tone={notice?.tone ?? "done"}
        text={notice?.text ?? null}
        className={notice?.tone === "error" ? undefined : "text-foreground"}
      />
      <PauseConfirm
        name={asking === null ? null : nameOf(asking)}
        onCancel={() => setAsking(null)}
        onConfirm={() => {
          const name = asking;
          setAsking(null);
          if (name !== null) void send(name, true);
        }}
      />
    </section>
  );
}

export default PausesBlock;
