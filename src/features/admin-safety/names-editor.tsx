import { useState } from "react";

import { Field } from "@/components/forms/field";
import { controlClass } from "@/components/forms/control-class";
import { ActionMessage } from "@/components/ui/action-message";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { useI18n } from "@/i18n";
import { offered } from "@/i18n/read-with-values";
import { formatCountryName } from "@/lib/reader-locale";

import { namesChanges, namesText, type LineProblem } from "./names-lines";
import { SafetyConfirm } from "./safety-confirm";
import {
  NAMES_MAX,
  type MarketSwitch,
  type SafetyPolicyEntry,
  type ScreeningNames,
} from "./safety-service";

export type SaveNamesInput = Readonly<{
  country: string | null;
  changes: readonly ScreeningNames[];
  reason: string;
}>;

/**
 * INC-1959 (c) — the names people use for what each rule refuses, one market in one box: the whole list is
 * pasted once. The first AI reads them as examples. A line that cannot be read is named before any call.
 */
export function NamesEditor({
  entries,
  markets,
  busy,
  refusal,
  onCancel,
  onSave,
}: {
  entries: readonly SafetyPolicyEntry[];
  markets: readonly MarketSwitch[];
  busy: boolean;
  refusal: string | null;
  onCancel: () => void;
  onSave: (input: SaveNamesInput) => void;
}) {
  const { t, tv, language } = useI18n();
  const prefix = "safety-names";
  const [country, setCountry] = useState<string | null>(null);
  const [text, setText] = useState(() => namesText(entries, null));
  const [problem, setProblem] = useState<LineProblem | null>(null);
  const [same, setSame] = useState(false);
  const said =
    problem === null
      ? same
        ? t("admin.safety.names.same")
        : refusal
      : tv(problem.key, offered({ line: problem.line, max: NAMES_MAX }));
  return (
    <SafetyConfirm
      testid={prefix}
      open
      tone="plain"
      title={t("admin.safety.names.title")}
      body={<p className="text-sm">{t("admin.safety.names.body")}</p>}
      action={t("admin.safety.names.save")}
      busy={busy}
      refusal={null}
      onCancel={onCancel}
      onConfirm={(reason) => {
        const read = namesChanges(text, entries, country);
        setProblem(read.ok ? null : read.problem);
        setSame(read.ok && read.changes.length === 0);
        if (read.ok && read.changes.length > 0) onSave({ country, changes: read.changes, reason });
      }}
    >
      <Field
        id={`${prefix}-market`}
        field="country"
        label={t("admin.safety.policy.col.market")}
        required
        marked={false}
        refusal={null}
      >
        {(control) => (
          <NativeSelect
            {...control}
            data-testid={`${prefix}-market`}
            className="w-full"
            value={country ?? ""}
            heldLabel={formatCountryName(country ?? "", language)}
            disabled={busy}
            onChange={(event) => {
              const next = event.target.value === "" ? null : event.target.value;
              setCountry(next);
              setText(namesText(entries, next));
              setProblem(null);
              setSame(false);
            }}
          >
            <option value="">{t("admin.safety.policy.everyMarket")}</option>
            {markets.map((market) => (
              <option key={market.country} value={market.country}>
                {formatCountryName(market.country, language)}
              </option>
            ))}
          </NativeSelect>
        )}
      </Field>
      <Field
        id={`${prefix}-list`}
        field="names"
        label={t("admin.safety.names.list")}
        required={false}
        marked={false}
        refusal={null}
        hint={<p className="text-xs text-muted-foreground">{t("admin.safety.names.listHint")}</p>}
      >
        {(control) => (
          <Textarea
            {...control}
            data-testid={`${prefix}-list`}
            className={controlClass(problem !== null, text.trim() === "", "dialog")}
            rows={8}
            value={text}
            disabled={busy}
            onChange={(event) => {
              setText(event.target.value);
              setProblem(null);
              setSame(false);
            }}
          />
        )}
      </Field>
      <ActionMessage tone="error" testid={`${prefix}-said`} text={said} />
    </SafetyConfirm>
  );
}

export default NamesEditor;
