import { useState } from "react";

import { Field } from "@/components/forms/field";
import { controlClass } from "@/components/forms/control-class";
import { useFormGate } from "@/components/forms/use-form-gate";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Switch } from "@/components/ui/switch";
import { useI18n } from "@/i18n";
import { formatCountryName } from "@/lib/reader-locale";

import { POLICY_KIND_HELP, POLICY_KIND_WORDS } from "./policy-words";
import { SafetyConfirm } from "./safety-confirm";
import {
  POLICY_REFUSALS,
  type MarketSwitch,
  type SafetyPolicyEntry,
  type SetSafetyPolicyInput,
} from "./safety-service";

const CODE_SHAPE = /^[a-z][a-z0-9_]{1,40}$/;
const KINDS = ["severe", "rule", "fixable"] as const;

type CodeProblem = "codeShape" | "codeExists" | null;

/** Add writes a new code only; Edit changes one existing code whole. Retiring is Active off. */
export function PolicyEditor({
  entry,
  entries,
  markets,
  marketsAnswered,
  marketsFailed,
  busy,
  refusal,
  onCancel,
  onSave,
}: {
  entry: SafetyPolicyEntry | null;
  entries: readonly SafetyPolicyEntry[];
  markets: readonly MarketSwitch[];
  marketsAnswered: boolean;
  marketsFailed: boolean;
  busy: boolean;
  refusal: string | null;
  onCancel: () => void;
  onSave: (input: SetSafetyPolicyInput) => void;
}) {
  const { t, language } = useI18n();
  const prefix = entry === null ? "safety-policy-editor" : `safety-policy-edit-${entry.code}`;
  const [code, setCode] = useState(entry?.code ?? "");
  const [kind, setKind] = useState<SafetyPolicyEntry["kind"]>(entry?.kind ?? "rule");
  const [country, setCountry] = useState<string | null>(entry?.country ?? null);
  const [active, setActive] = useState(entry?.active ?? true);
  const [codeProblem, setCodeProblem] = useState<CodeProblem>(null);
  const gate = useFormGate();
  const gateRefusal = gate.marks.find((mark) => mark.field === "code") ?? null;
  const localCodeRefusal = codeProblem === null ? null : { field: "code", reason: codeProblem };
  const marketCountries = markets.map((market) => market.country);
  const ownMarket = entry?.country ?? null;
  if (ownMarket !== null && !marketCountries.includes(ownMarket))
    marketCountries.unshift(ownMarket);

  return (
    <SafetyConfirm
      testid={prefix}
      open
      title={t(entry === null ? "admin.safety.policy.addTitle" : "admin.safety.policy.editTitle")}
      body={<p className="text-sm">{t("admin.safety.policy.editorBody")}</p>}
      action={t(
        entry === null ? "admin.safety.policy.addAction" : "admin.safety.policy.saveAction",
      )}
      busy={busy}
      refusal={refusal}
      onCancel={onCancel}
      onConfirm={(reason) => {
        setCodeProblem(null);
        if (!gate.try()) return;
        if (entry === null && !CODE_SHAPE.test(code)) {
          setCodeProblem("codeShape");
          return;
        }
        if (entry === null && entries.some((row) => row.code === code)) {
          setCodeProblem("codeExists");
          return;
        }
        onSave({ code, kind, country, active, reason });
      }}
    >
      <Field
        id={`${prefix}-code`}
        field="code"
        label={t("admin.safety.policy.col.code")}
        required
        gate={gate}
        blank={code.trim() === ""}
        refusal={localCodeRefusal ?? gateRefusal}
        family={POLICY_REFUSALS}
        refusalTestId={`${prefix}-code-refusal`}
        hint={
          entry === null ? (
            <p className="text-xs text-muted-foreground">{t("admin.safety.policy.codeHint")}</p>
          ) : null
        }
      >
        {(control) => (
          <Input
            {...control}
            data-testid={`${prefix}-code`}
            className={controlClass(
              localCodeRefusal !== null || gateRefusal !== null,
              code.trim() === "",
              "dialog",
            )}
            value={code}
            readOnly={entry !== null}
            disabled={busy}
            onChange={(event) => {
              setCode(event.target.value);
              setCodeProblem(null);
            }}
          />
        )}
      </Field>
      <Field
        id={`${prefix}-kind`}
        field="kind"
        label={t("admin.safety.policy.col.kind")}
        required
        marked={false}
        refusal={null}
        hint={
          <p data-testid={`${prefix}-kind-help`} className="text-xs text-muted-foreground">
            {t(POLICY_KIND_HELP[kind])}
          </p>
        }
      >
        {(control) => (
          <NativeSelect
            {...control}
            data-testid={`${prefix}-kind`}
            className="w-full"
            value={kind}
            disabled={busy}
            onChange={(event) => setKind(event.target.value as SafetyPolicyEntry["kind"])}
          >
            {KINDS.map((value) => (
              <option key={value} value={value}>
                {t(POLICY_KIND_WORDS[value])}
              </option>
            ))}
          </NativeSelect>
        )}
      </Field>
      <Field
        id={`${prefix}-market`}
        field="country"
        label={t("admin.safety.policy.col.market")}
        required
        marked={false}
        refusal={null}
        hint={
          marketsAnswered ? null : (
            <p
              data-testid={`${prefix}-markets-unavailable`}
              className="text-xs text-muted-foreground"
            >
              {t(
                marketsFailed
                  ? "admin.safety.policy.marketsUnavailable"
                  : "admin.safety.policy.marketsLoading",
              )}
            </p>
          )
        }
      >
        {(control) => (
          <NativeSelect
            {...control}
            data-testid={`${prefix}-market`}
            className="w-full"
            value={country ?? ""}
            heldLabel={formatCountryName(country ?? "", language)}
            disabled={busy}
            onChange={(event) => setCountry(event.target.value === "" ? null : event.target.value)}
          >
            <option value="">{t("admin.safety.policy.everyMarket")}</option>
            {marketCountries.map((country) => (
              <option key={country} value={country}>
                {formatCountryName(country, language)}
              </option>
            ))}
          </NativeSelect>
        )}
      </Field>
      <Field
        id={`${prefix}-active`}
        field="active"
        label={t("admin.safety.policy.activeField")}
        required
        marked={false}
        refusal={null}
        layout="inline"
      >
        {(control) => (
          <Switch
            {...control}
            data-testid={`${prefix}-active`}
            checked={active}
            disabled={busy}
            onCheckedChange={setActive}
          />
        )}
      </Field>
    </SafetyConfirm>
  );
}

export default PolicyEditor;
