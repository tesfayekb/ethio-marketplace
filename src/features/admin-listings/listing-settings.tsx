import { LoadingState } from "@/components/ui/loading-state";
import { Field } from "@/components/forms/field";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Settings } from "lucide-react";
import { useState } from "react";

import { TableActionButton } from "@/components/shell/table-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";

import { CategoryModal } from "@/components/ui/category-modal";
import { stepUpAbortKey } from "@/features/auth/mfa/mfa-service";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { useI18n } from "@/i18n";
import { supabase } from "@/integrations/supabase/client";
import { refreshAfterWrite } from "@/lib/refresh-after-write";

import {
  daysOf,
  parsePolicy,
  POLICY_KEY,
  settingsErrorKey,
  type ListingPolicy,
} from "./listing-policy";
import { readFailed } from "@/lib/reader-failure";
import { FailureNotice } from "@/components/shell/failure-notice";

/**
 * Bundle 16 turn R2 (D174 3, D175 2; spec v2 §2) — ADMIN › LISTINGS › SETTINGS:
 * the two renew settings, `listing_policy` (one row): whether a seller may renew an
 * expired ad, and the days a renewal gives (30 at launch). Read by any signed-in
 * user; written only through `admin_set_listing_policy` — listings:enforce with a
 * fresh second factor, 1 to 365 days, audited `listing.policy_set`. The header's
 * Settings button opens it for listings:enforce only.
 *
 * Testids: the button `listings-settings`, the dialog `listings-settings-dialog`,
 * its switch `listings-settings-renew`, its days `listings-settings-days`, the
 * problem line `listings-settings-problem`, Save `listings-settings-save`, Cancel
 * `listings-settings-cancel`; a failed read `listings-settings-load-error`.
 */

async function readPolicy(): Promise<ListingPolicy> {
  const { data, error } = await supabase
    .from("listing_policy")
    .select("renew_allowed, renew_days")
    .maybeSingle();
  if (error) throw readFailed(error);
  const policy = parsePolicy(data);
  if (policy === null) throw new Error("listing_policy: malformed answer");
  return policy;
}

export function ListingSettings({
  guard,
  onSaved,
}: {
  guard: GuardFn;
  /** The saved line, said where the page says its outcomes. */
  onSaved: (text: string) => void;
}) {
  const { t } = useI18n();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [renewAllowed, setRenewAllowed] = useState(true);
  const [days, setDays] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [daysRefused, setDaysRefused] = useState(false);

  const query = useQuery({ queryKey: POLICY_KEY, queryFn: readPolicy, enabled: open });
  const [shown, setShown] = useState<ListingPolicy | null>(null);
  // The form opens on the row as read, once (INC-558's rule: never measured against a re-read).
  if (open && query.data !== undefined && shown === null) {
    setShown(query.data);
    setRenewAllowed(query.data.renewAllowed);
    setDays(String(query.data.renewDays));
  }

  const close = () => {
    setOpen(false);
    setShown(null);
    setProblem(null);
    setDaysRefused(false);
  };

  const save = async () => {
    const value = daysOf(days);
    if (value === null) {
      setDaysRefused(true);
      setProblem(t("admin.listings.settings.daysHelp"));
      return;
    }
    setBusy(true);
    setDaysRefused(false);
    setProblem(null);
    try {
      await guard(async () => {
        const { error } = await supabase.rpc("admin_set_listing_policy", {
          p_renew_allowed: renewAllowed,
          p_renew_days: value,
        });
        if (error) throw readFailed(error);
      });
    } catch (error) {
      setBusy(false);
      const abort = stepUpAbortKey(error);
      // A cancelled second factor leaves the dialog open, as it was.
      if (abort === null) return;
      const message =
        error !== null && typeof error === "object" && "message" in error
          ? String((error as { message: unknown }).message)
          : "";
      setProblem(t(abort ?? settingsErrorKey(message)));
      return;
    }
    setBusy(false);
    await refreshAfterWrite(queryClient, { queryKey: POLICY_KEY });
    close();
    onSaved(t("admin.listings.settings.saved"));
  };

  return (
    <>
      <TableActionButton
        data-testid="listings-settings"
        icon={<Settings />}
        label={t("admin.listings.settings.open")}
        onClick={() => setOpen(true)}
      />
      {open ? (
        <CategoryModal
          testid="listings-settings-dialog"
          openedBy="listings-settings"
          title={t("admin.listings.settings.title")}
          onClose={close}
          description={t("admin.listings.settings.body")}
          size="default"
          footer={
            <>
              {" "}
              <Button
                type="button"
                variant="outline"
                size="touch"
                data-testid="listings-settings-cancel"
                disabled={busy}
                onClick={close}
              >
                {t("common.cancel")}
              </Button>
              <Button
                type="button"
                size="touch"
                data-testid="listings-settings-save"
                disabled={busy || shown === null}
                onClick={() => void save()}
              >
                {t("admin.listings.settings.save")}
              </Button>{" "}
            </>
          }
        >
          <div className="min-w-0 space-y-4">
            {query.isError ? (
              <FailureNotice
                error={query.error}
                testid="listings-settings-load-error"
                subject={t("admin.listings.settings.loadError")}
                onRetry={() => void query.refetch()}
              />
            ) : shown === null ? (
              <LoadingState label={t("common.loading")} className="text-sm text-muted-foreground" />
            ) : (
              <>
                <div className="flex min-h-11 items-center justify-between gap-3">
                  <Field
                    id={"listings-settings-renew"}
                    label={<>{t("admin.listings.settings.renewAllowed")}</>}
                    required={false}
                    refusal={null}
                    layout="inline"
                    field="renewAllowed"
                  >
                    {(control) => (
                      <Switch
                        {...control}
                        data-testid="listings-settings-renew"
                        checked={renewAllowed}
                        onCheckedChange={(checked) => {
                          setRenewAllowed(checked);
                          setProblem(null);
                        }}
                      />
                    )}
                  </Field>
                </div>
                <div className="flex min-w-0 flex-col gap-2">
                  <Field
                    id={"listings-settings-days"}
                    label={<>{t("admin.listings.settings.renewDays")}</>}
                    required={false}
                    refusal={null}
                    layout="stack"
                    field="renewDays"
                  >
                    {(control) => (
                      <Input
                        {...control}
                        data-testid="listings-settings-days"
                        inputMode="numeric"
                        value={days}
                        maxLength={3}
                        aria-invalid={daysRefused || undefined}
                        aria-describedby={
                          daysRefused
                            ? "listings-settings-days-help listings-settings-problem"
                            : "listings-settings-days-help"
                        }
                        onChange={(event) => {
                          setDays(event.target.value);
                          setProblem(null);
                          setDaysRefused(false);
                        }}
                      />
                    )}
                  </Field>
                  <p id="listings-settings-days-help" className="text-xs text-muted-foreground">
                    {t("admin.listings.settings.daysHelp")}
                  </p>
                </div>
              </>
            )}
            {problem !== null ? (
              <p
                role="alert"
                id="listings-settings-problem"
                data-testid="listings-settings-problem"
                className="text-sm text-destructive"
              >
                {problem}
              </p>
            ) : null}
          </div>
        </CategoryModal>
      ) : null}
    </>
  );
}

export default ListingSettings;
