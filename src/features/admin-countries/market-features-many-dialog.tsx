import { useState } from "react";

import { Field } from "@/components/forms/field";
import { noteFailure } from "@/components/shell/failure-reason";
import { CategoryModal } from "@/components/ui/category-modal";
import { Checkbox } from "@/components/ui/checkbox";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { useI18n } from "@/i18n";
import { formatNumber } from "@/lib/format";
import { formatCountryName } from "@/lib/reader-locale";
import { readRefusal } from "@/lib/refusal";

import { CountryDialogActions, CountryDialogAlert } from "./country-dialogs";
import { COUNTRY_REFUSALS, countryRefusalWords, useCountryRefusal } from "./country-refusals";
import { FEATURE_NOTE_MAX } from "./market-feature-confirm";
import { featureName } from "./market-feature-words";
import { manyFeatures, manyTargets, type ManyFailure } from "./market-features-many";
import type { MarketRow } from "./market-readiness";
import { useMarketFeatureMany } from "./use-countries";

const ON = "on";
const OFF = "off";

/**
 * lovable-lset11 (INC-1820, DEC-720; the operator, 1 January 2027: "I want to do same for many more
 * markets") — A FEATURE TURNED ON OR OFF IN MANY MARKETS: the feature, the change, the open markets it
 * would touch, one note. Turning on marks the checks as passed where they are not, and says so. A
 * feature that charges people is not offered: it starts market by market, by a person. A market that
 * is refused stays ticked, with its reason; the rest are done.
 */
export function MarketFeaturesManyDialog({
  markets,
  guard,
  onClose,
}: {
  markets: readonly MarketRow[];
  guard: GuardFn;
  onClose: () => void;
}) {
  const reader = useI18n();
  const { t, tv, language } = reader;
  const change = useMarketFeatureMany();
  const { message, clear, fail } = useCountryRefusal();
  const features = manyFeatures(markets);
  const [feature, setFeature] = useState(features[0]?.feature ?? "");
  const [on, setOn] = useState(true);
  const [ticked, setTicked] = useState<readonly string[]>([]);
  const [note, setNote] = useState("");
  const [asked, setAsked] = useState<{ done: number; total: number } | null>(null);
  const [changed, setChanged] = useState<number | null>(null);
  const [failures, setFailures] = useState<readonly ManyFailure[]>([]);

  const targets = manyTargets(markets, feature, on);
  const chosen = targets.filter((one) => ticked.includes(one.code));
  const busy = change.isPending;
  const words = note.trim();
  const tooLong = Array.from(words).length > FEATURE_NOTE_MAX;
  /** Another feature or another change is another question: nothing of the last one stays. */
  const ask = (next: () => void) => {
    next();
    setTicked([]);
    setChanged(null);
    setFailures([]);
    clear();
  };

  const run = () => {
    if (busy || chosen.length === 0 || words === "" || tooLong) return;
    clear();
    setChanged(null);
    setFailures([]);
    const total = chosen.length;
    void guard(() =>
      change.mutateAsync({
        targets: chosen,
        feature,
        on,
        note: words,
        onEach: (done) => setAsked({ done, total }),
      }),
    )
      .then((refused) => {
        for (const one of refused)
          if (readRefusal(one.error, COUNTRY_REFUSALS, reader.has).branch === "generic")
            noteFailure("[countries] unmapped refusal", one.error);
        setFailures(refused);
        setChanged(total - refused.length);
        setTicked(refused.map((one) => one.code));
      })
      .catch(fail)
      .finally(() => setAsked(null));
  };

  return (
    <CategoryModal
      testid="market-features-many"
      openedBy="market-features-many-open"
      title={t("admin.countries.many.title")}
      description={t("admin.countries.many.description")}
      onClose={onClose}
      footer={
        <CountryDialogActions
          onCancel={onClose}
          onSubmit={run}
          busy={busy || chosen.length === 0 || words === "" || tooLong}
          submitTestId="market-features-many-run"
          submitLabel={t(
            on ? "admin.countries.features.turnOn" : "admin.countries.features.turnOff",
          )}
        />
      }
    >
      <Field
        id="market-features-many-feature"
        label={t("admin.countries.many.feature")}
        required
        marked={false}
        refusal={null}
        hint={<p className="text-xs text-muted-foreground">{t("admin.countries.many.charges")}</p>}
      >
        {(control) => (
          <NativeSelect
            {...control}
            data-testid="market-features-many-feature"
            value={feature}
            disabled={busy}
            onChange={(event) => ask(() => setFeature(event.target.value))}
          >
            {features.map((one) => (
              <option key={one.feature} value={one.feature}>
                {featureName(one, t)}
              </option>
            ))}
          </NativeSelect>
        )}
      </Field>
      <Field
        id="market-features-many-change"
        label={t("admin.countries.many.change")}
        required
        marked={false}
        refusal={null}
      >
        {(control) => (
          <NativeSelect
            {...control}
            data-testid="market-features-many-change"
            value={on ? ON : OFF}
            disabled={busy}
            onChange={(event) => ask(() => setOn(event.target.value === ON))}
          >
            <option value={ON}>{t("admin.countries.features.turnOn")}</option>
            <option value={OFF}>{t("admin.countries.features.turnOff")}</option>
          </NativeSelect>
        )}
      </Field>
      {targets.length === 0 ? (
        <p data-testid="market-features-many-none" className="text-sm text-muted-foreground">
          {t("admin.countries.many.none")}
        </p>
      ) : (
        <fieldset data-testid="market-features-many-markets" className="min-w-0 space-y-2">
          <legend className="text-sm font-medium text-foreground">
            {t("admin.countries.many.markets")}
          </legend>
          <Field
            id="market-features-many-every"
            field="everyMarket"
            label={t("admin.countries.many.every")}
            required={false}
            layout="choice"
            refusal={null}
          >
            {(control) => (
              <Checkbox
                {...control}
                data-testid="market-features-many-every"
                checked={chosen.length === targets.length}
                disabled={busy}
                onCheckedChange={(checked) =>
                  setTicked(checked === true ? targets.map((one) => one.code) : [])
                }
              />
            )}
          </Field>
          <div className="grid min-w-0 gap-2 sm:grid-cols-2">
            {targets.map(({ code }) => (
              <Field
                key={code}
                id={`market-features-many-${code}`}
                field={`market-${code}`}
                label={formatCountryName(code, language)}
                required={false}
                layout="choice"
                refusal={null}
              >
                {(control) => (
                  <Checkbox
                    {...control}
                    data-testid={`market-features-many-${code}`}
                    checked={ticked.includes(code)}
                    disabled={busy}
                    onCheckedChange={(checked) =>
                      setTicked((now) =>
                        checked === true ? [...now, code] : now.filter((one) => one !== code),
                      )
                    }
                  />
                )}
              </Field>
            ))}
          </div>
          {chosen.some((one) => one.ready) ? (
            <p data-testid="market-features-many-ready" className="text-sm">
              {t("admin.countries.many.marksReady")}
            </p>
          ) : null}
        </fieldset>
      )}
      <Field
        id="market-features-many-note"
        field="note"
        label={t("admin.countries.features.note")}
        required
        refusal={tooLong ? { field: "note", reason: "noteLength" } : null}
        family={COUNTRY_REFUSALS}
        hint={
          <p className="text-xs text-muted-foreground">{t("admin.countries.features.noteHelp")}</p>
        }
      >
        {(control) => (
          <Textarea
            {...control}
            rows={2}
            data-testid="market-features-many-note"
            value={note}
            disabled={busy}
            onChange={(event) => setNote(event.target.value)}
          />
        )}
      </Field>
      {asked === null && changed === null ? null : (
        <p role="status" data-testid="market-features-many-status" className="text-sm">
          {asked !== null
            ? tv("admin.countries.many.progress", {
                done: formatNumber(asked.done, language),
                total: formatNumber(asked.total, language),
              })
            : tv("admin.countries.many.result", { count: formatNumber(changed ?? 0, language) })}
        </p>
      )}
      {failures.length === 0 ? null : (
        <ul
          role="alert"
          data-testid="market-features-many-failed"
          className="space-y-1 text-sm text-destructive"
        >
          {failures.map((one) => (
            <li key={one.code}>
              {tv("admin.countries.many.failedOne", {
                country: formatCountryName(one.code, language),
                reason: countryRefusalWords(one.error, reader) ?? "",
              })}
            </li>
          ))}
        </ul>
      )}
      <CountryDialogAlert message={message} testid="market-features-many-error" />
    </CategoryModal>
  );
}

export default MarketFeaturesManyDialog;
