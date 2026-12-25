import { Check, CircleAlert, Pause, Play, Save, CalendarClock } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";

import { Field } from "@/components/forms/field";
import { FieldSelect } from "@/components/forms/field-select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { useI18n, type MessageKey } from "@/i18n";

import { CountryDialogAlert } from "./country-dialogs";
import { useCountryRefusal } from "./country-refusals";
import { MarketFeatures, type FeatureRights } from "./market-features";
import { MarketOpenFeatures } from "./market-open-features";
import type { CountryRow } from "./countries-service";
import {
  changedMarketKeys,
  marketFieldsOf,
  missingChecks,
  timeZoneChoices,
  type MarketFields,
  type MarketRow,
  type MarketStatus,
} from "./market-readiness";
import { useSetMarket } from "./use-countries";

/** The browser's time-zone names; an engine without the list offers only the stored value. */
function supportedTimeZones(): readonly string[] {
  const intl = Intl as typeof Intl & { supportedValuesOf?: (key: "timeZone") => string[] };
  return typeof intl.supportedValuesOf === "function" ? intl.supportedValuesOf("timeZone") : [];
}

/**
 * L5 part 3 — THE COUNTRY EDITOR'S MARKET PART. The three fields `admin_set_market` takes besides
 * status (Save market sends only the changed keys, a cleared field as null) and the reader's
 * checks; status changes by its own verbs (Open, Pause, Plan), each sending only `status`. Open
 * and Pause confirm first; Open names the missing checks. An inactive country with no market is
 * read-only. The door re-checks permission, step-up and every value (F3).
 *
 * lovable-lx2 part 1 (DEC-720) — under the checks, the market's features, one switch each
 * (market-features.tsx); the Open confirm says which features start with the market and which
 * stay off, with the reason of each.
 */
export function CountryMarketPart({
  row,
  market,
  mayWrite,
  mayFeatures,
  guard,
}: {
  row: CountryRow;
  market: MarketRow | undefined;
  /** `admin_set_market` allowed: the verbs and Save are drawn. */
  mayWrite: boolean;
  /** The two feature doors allowed: Mark checks passed and the switches are drawn. */
  mayFeatures: FeatureRights;
  guard: GuardFn;
}) {
  const { t, tv, publicLanguages } = useI18n();
  const setMarket = useSetMarket();
  const { message, clear, fail } = useCountryRefusal();
  const stored = useMemo(() => marketFieldsOf(market), [market]);
  const [form, setForm] = useState<MarketFields>(stored);
  const [confirm, setConfirm] = useState<"open" | "pause" | null>(null);
  const status = market?.status ?? null;
  const readOnly = !row.isActive && status === null;
  const writable = mayWrite && !readOnly;
  const changes = changedMarketKeys(stored, form);
  const changed = Object.keys(changes).length > 0;
  const missing = market === undefined ? [] : missingChecks(market);

  const languageOptions = publicLanguages.map((language) => ({
    value: language.code,
    label: language.name_en,
  }));
  const zones = timeZoneChoices(form.timeZone, supportedTimeZones()).map((zone) => ({
    value: zone,
    label: zone,
  }));

  const send = (input: Parameters<typeof setMarket.mutateAsync>[0], after?: () => void) => {
    clear();
    void guard(async () => {
      try {
        await setMarket.mutateAsync(input);
        after?.();
      } catch (error) {
        fail(error);
      }
    }).catch(fail);
  };
  const sendStatus = (next: MarketStatus) =>
    send({ code: row.code, changes: { status: next } }, () => setConfirm(null));

  const verb = (
    suffix: string,
    labelKey: MessageKey,
    icon: ReactNode,
    onClick: () => void,
    variant: "outline" | "destructive" | "default" = "outline",
    disabled = false,
  ) => (
    <Button
      key={suffix}
      type="button"
      variant={variant}
      size="touch"
      data-testid={`country-market-${suffix}`}
      disabled={disabled || setMarket.isPending}
      onClick={onClick}
    >
      {icon}
      <span>{t(labelKey)}</span>
    </Button>
  );

  return (
    <section
      className="min-w-0 space-y-3"
      data-testid="country-market"
      aria-labelledby="country-market-title"
    >
      <h3 id="country-market-title" className="text-base font-semibold">
        {t("admin.countries.market.title")}
      </h3>
      <p className="text-sm" data-testid="country-market-status">
        {t(
          status === null
            ? "admin.countries.market.none"
            : (`admin.countries.market.status.${status}` as MessageKey),
        )}
      </p>
      {readOnly ? (
        <p className="text-sm text-muted-foreground" data-testid="country-market-inactive">
          {t("admin.countries.market.help.inactive")}
        </p>
      ) : null}

      {market !== undefined ? (
        <ul className="min-w-0 space-y-1" data-testid="country-market-checks">
          {market.checks.map((check) => (
            <li
              key={check.key}
              data-testid={`country-market-check-${check.key}`}
              data-ok={check.ok ? "true" : "false"}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 text-sm"
            >
              <span className="min-w-0">
                {t(`admin.countries.market.check.${check.key}` as MessageKey)}
              </span>
              <span
                className={
                  check.ok
                    ? "inline-flex shrink-0 items-center gap-1 text-foreground"
                    : "inline-flex shrink-0 items-center gap-1 text-muted-foreground"
                }
              >
                {check.ok ? (
                  <Check aria-hidden="true" className="size-4" />
                ) : (
                  <CircleAlert aria-hidden="true" className="size-4" />
                )}
                {t(check.ok ? "admin.countries.market.ok" : "admin.countries.market.missing")}
              </span>
            </li>
          ))}
        </ul>
      ) : null}

      {market !== undefined ? (
        <MarketFeatures
          code={row.code}
          country={row.nameEn}
          features={market.features}
          rights={readOnly ? { ready: false, set: false } : mayFeatures}
          guard={guard}
        />
      ) : null}

      <Field
        id="country-market-entity"
        field="legal_entity"
        label={t("admin.countries.market.field.legalEntity")}
        required={false}
        refusal={null}
      >
        {(control) => (
          <Input
            {...control}
            data-testid="country-market-entity"
            disabled={!writable}
            value={form.legalEntity}
            onChange={(event) => setForm((prev) => ({ ...prev, legalEntity: event.target.value }))}
          />
        )}
      </Field>
      <FieldSelect
        id="country-market-language"
        field="default_language"
        label={t("admin.countries.market.field.language")}
        required={false}
        refusal={null}
        options={languageOptions}
        value={form.defaultLanguage === "" ? [] : [form.defaultLanguage]}
        onChange={(next) => setForm((prev) => ({ ...prev, defaultLanguage: next[0] ?? "" }))}
      />
      <FieldSelect
        id="country-market-timezone"
        field="time_zone"
        label={t("admin.countries.market.field.timeZone")}
        required={false}
        refusal={null}
        options={zones}
        value={form.timeZone === "" ? [] : [form.timeZone]}
        onChange={(next) => setForm((prev) => ({ ...prev, timeZone: next[0] ?? "" }))}
      />

      <CountryDialogAlert message={message} testid="country-market-error" />

      {confirm !== null ? (
        <div className="min-w-0 space-y-2" role="group" data-testid="country-market-confirm">
          {confirm === "open" && missing.length > 0 ? (
            <>
              <p className="text-sm">{t("admin.countries.market.confirmOpen")}</p>
              <ul className="ms-4 list-disc text-sm" data-testid="country-market-confirm-missing">
                {missing.map((key) => (
                  <li key={key}>{t(`admin.countries.market.check.${key}` as MessageKey)}</li>
                ))}
              </ul>
            </>
          ) : null}
          {confirm === "open" && market !== undefined ? (
            <MarketOpenFeatures features={market.features} />
          ) : null}
          {confirm === "pause" ? (
            <p className="text-sm">
              {tv("admin.countries.market.confirmPause", { country: row.nameEn })}
            </p>
          ) : null}
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="touch"
              data-testid="country-market-confirm-cancel"
              onClick={() => setConfirm(null)}
            >
              {t("common.cancel")}
            </Button>
            {confirm === "open"
              ? verb(
                  "confirm-open",
                  "admin.countries.market.open",
                  <Play aria-hidden="true" className="size-4" />,
                  () => sendStatus("open"),
                  "default",
                )
              : verb(
                  "confirm-pause",
                  "admin.countries.market.pause",
                  <Pause aria-hidden="true" className="size-4" />,
                  () => sendStatus("paused"),
                  "destructive",
                )}
          </div>
        </div>
      ) : null}

      {writable && confirm === null ? (
        <div className="flex flex-wrap gap-2" data-testid="country-market-verbs">
          {verb(
            "save",
            "admin.countries.market.save",
            <Save aria-hidden="true" className="size-4" />,
            () => send({ code: row.code, changes }),
            "outline",
            !changed,
          )}
          {status !== "open"
            ? verb(
                "open",
                "admin.countries.market.open",
                <Play aria-hidden="true" className="size-4" />,
                () => {
                  clear();
                  setConfirm("open");
                },
              )
            : null}
          {status === "open"
            ? verb(
                "pause",
                "admin.countries.market.pause",
                <Pause aria-hidden="true" className="size-4" />,
                () => {
                  clear();
                  setConfirm("pause");
                },
                "destructive",
              )
            : null}
          {status !== "planned"
            ? verb(
                "plan",
                "admin.countries.market.plan",
                <CalendarClock aria-hidden="true" className="size-4" />,
                () => sendStatus("planned"),
              )
            : null}
        </div>
      ) : null}
    </section>
  );
}

export default CountryMarketPart;
