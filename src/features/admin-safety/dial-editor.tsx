import { useState } from "react";

import { Field } from "@/components/forms/field";
import { controlClass } from "@/components/forms/control-class";
import { useFormGate } from "@/components/forms/use-form-gate";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { useI18n } from "@/i18n";
import { formatNumber } from "@/lib/format";
import { parseNumber } from "@/lib/parse-input";
import { formatCountryName } from "@/lib/reader-locale";

import { SafetyConfirm } from "./safety-confirm";
import {
  SAFETY_REFUSALS,
  type MarketSwitch,
  type SafetyDial,
  type SetSafetyDialInput,
} from "./safety-service";

/** A sealed numeric dial's site or market value; the reason and second factor stay shared. */
export function DialEditor({
  entry,
  entries,
  markets,
  name,
  help,
  busy,
  refusal,
  onCancel,
  onSave,
}: {
  entry: SafetyDial & { numbers: true };
  entries: readonly SafetyDial[];
  markets: readonly MarketSwitch[];
  name: string;
  help: string | null;
  busy: boolean;
  refusal: string | null;
  onCancel: () => void;
  onSave: (input: SetSafetyDialInput) => void;
}) {
  const { t, tv, language } = useI18n();
  const prefix = `safety-dial-edit-${entry.dial}-${entry.country ?? "site"}`;
  const [country, setCountry] = useState<string | null>(entry.country);
  const [value, setValue] = useState(String(entry.value));
  const [invalid, setInvalid] = useState(false);
  const gate = useFormGate();
  const site = entries.find((row) => row.dial === entry.dial && row.country === null) ?? entry;
  const selected =
    entries.find((row) => row.dial === entry.dial && row.country === country) ?? site;
  const limits = selected.numbers
    ? tv("admin.safety.dials.sealedLimits", {
        lowest: formatNumber(selected.floor, language, "exact"),
        highest: formatNumber(selected.ceiling, language, "exact"),
      })
    : null;
  const gateRefusal = gate.marks.find((mark) => mark.field === "value") ?? null;

  const chooseCountry = (next: string) => {
    const countryNext = next === "" ? null : next;
    const row =
      entries.find((item) => item.dial === entry.dial && item.country === countryNext) ?? site;
    setCountry(countryNext);
    setValue(row.numbers ? String(row.value) : "");
    setInvalid(false);
  };

  return (
    <SafetyConfirm
      testid={prefix}
      open
      title={tv("admin.safety.dials.editTitle", { name })}
      body={
        <div className="space-y-1 text-sm">
          <p>{t("admin.safety.dials.editBody")}</p>
          {help === null ? null : <p className="text-muted-foreground">{help}</p>}
        </div>
      }
      action={t("admin.safety.dials.saveValue")}
      busy={busy}
      refusal={refusal}
      onCancel={onCancel}
      onConfirm={(reason) => {
        setInvalid(false);
        if (!gate.try()) return;
        const parsed = parseNumber(value);
        if (parsed.kind !== "number") {
          setInvalid(true);
          return;
        }
        onSave({ dial: entry.dial, country, value: parsed.value, reason });
      }}
    >
      <Field
        id={`${prefix}-market`}
        field="country"
        label={t("admin.safety.dials.market")}
        required
        marked={false}
        refusal={null}
      >
        {(control) => (
          <NativeSelect
            {...control}
            data-testid={`${prefix}-market`}
            className="w-full"
            disabled={busy}
            value={country ?? ""}
            heldLabel={formatCountryName(country ?? "", language)}
            onChange={(event) => chooseCountry(event.target.value)}
          >
            <option value="">{t("admin.safety.dials.wholeSite")}</option>
            {markets.map((market) => (
              <option key={market.country} value={market.country}>
                {formatCountryName(market.country, language)}
              </option>
            ))}
          </NativeSelect>
        )}
      </Field>
      {selected === site && country !== null ? (
        <p data-testid={`${prefix}-follows`} className="text-sm text-muted-foreground">
          {t("admin.safety.dials.followsBeforeSave")}
        </p>
      ) : null}
      <Field
        id={`${prefix}-value`}
        field="value"
        label={t("admin.safety.dials.value")}
        required
        gate={gate}
        blank={value.trim() === ""}
        refusal={invalid ? { field: "value", reason: "badType" } : gateRefusal}
        family={SAFETY_REFUSALS}
        refusalTestId={`${prefix}-value-refusal`}
        hint={
          <p data-testid={`${prefix}-limits`} className="text-xs text-muted-foreground">
            {limits}
          </p>
        }
      >
        {(control) => (
          <Input
            {...control}
            data-testid={`${prefix}-value`}
            inputMode="decimal"
            className={controlClass(invalid || gateRefusal !== null, value.trim() === "", "dialog")}
            value={value}
            disabled={busy}
            onChange={(event) => {
              setValue(event.target.value);
              setInvalid(false);
            }}
          />
        )}
      </Field>
    </SafetyConfirm>
  );
}

export default DialEditor;
