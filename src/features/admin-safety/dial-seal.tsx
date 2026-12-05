import { useState } from "react";

import { Field } from "@/components/forms/field";
import { controlClass } from "@/components/forms/control-class";
import { useFormGate } from "@/components/forms/use-form-gate";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/i18n";
import { parseNumber } from "@/lib/parse-input";

import { SafetyConfirm } from "./safety-confirm";
import { SAFETY_REFUSALS, type SafetyDial, type SealSafetyDialInput } from "./safety-service";

/** The one-time form that fixes an unsealed dial's value and limits. No browser spec presses it. */
export function DialSeal({
  entry,
  name,
  help,
  busy,
  refusal,
  onCancel,
  onSeal,
}: {
  entry: SafetyDial & { numbers: true };
  name: string;
  help: string | null;
  busy: boolean;
  refusal: string | null;
  onCancel: () => void;
  onSeal: (input: SealSafetyDialInput) => void;
}) {
  const { t, tv } = useI18n();
  const prefix = `safety-dial-seal-${entry.dial}`;
  const [values, setValues] = useState({
    value: String(entry.value),
    floor: String(entry.floor),
    ceiling: String(entry.ceiling),
  });
  const [invalid, setInvalid] = useState<keyof typeof values | null>(null);
  const gate = useFormGate();
  const change = (field: keyof typeof values, next: string) => {
    setValues((current) => ({ ...current, [field]: next }));
    setInvalid(null);
  };
  const field = (nameOf: keyof typeof values, label: string) => {
    const gateRefusal = gate.marks.find((mark) => mark.field === nameOf) ?? null;
    return (
      <Field
        id={`${prefix}-${nameOf}`}
        field={nameOf}
        label={label}
        required
        gate={gate}
        blank={values[nameOf].trim() === ""}
        refusal={invalid === nameOf ? { field: nameOf, reason: "badType" } : gateRefusal}
        family={SAFETY_REFUSALS}
        refusalTestId={`${prefix}-${nameOf}-refusal`}
      >
        {(control) => (
          <Input
            {...control}
            data-testid={`${prefix}-${nameOf}`}
            inputMode="decimal"
            className={controlClass(
              invalid === nameOf || gateRefusal !== null,
              values[nameOf].trim() === "",
              "dialog",
            )}
            value={values[nameOf]}
            disabled={busy}
            onChange={(event) => change(nameOf, event.target.value)}
          />
        )}
      </Field>
    );
  };

  return (
    <SafetyConfirm
      testid={prefix}
      open
      title={tv("admin.safety.dials.sealTitle", { name })}
      body={
        <div className="space-y-1 text-sm">
          <p>{t("admin.safety.dials.sealBody")}</p>
          {help === null ? null : <p className="text-muted-foreground">{help}</p>}
        </div>
      }
      action={t("admin.safety.dials.sealAction")}
      busy={busy}
      refusal={refusal}
      onCancel={onCancel}
      onConfirm={(reason) => {
        setInvalid(null);
        if (!gate.try()) return;
        const parsed = {
          value: parseNumber(values.value),
          floor: parseNumber(values.floor),
          ceiling: parseNumber(values.ceiling),
        };
        const bad = (["value", "floor", "ceiling"] as const).find(
          (nameOf) => parsed[nameOf].kind !== "number",
        );
        if (bad !== undefined) {
          setInvalid(bad);
          return;
        }
        if (
          parsed.value.kind !== "number" ||
          parsed.floor.kind !== "number" ||
          parsed.ceiling.kind !== "number"
        ) {
          return;
        }
        onSeal({
          dial: entry.dial,
          value: parsed.value.value,
          floor: parsed.floor.value,
          ceiling: parsed.ceiling.value,
          reason,
        });
      }}
    >
      {field("value", t("admin.safety.dials.value"))}
      {field("floor", t("admin.safety.dials.lowest"))}
      {field("ceiling", t("admin.safety.dials.highest"))}
    </SafetyConfirm>
  );
}

export default DialSeal;
