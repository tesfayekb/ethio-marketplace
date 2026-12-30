import { Field } from "@/components/forms/field";
import { FieldSelect } from "@/components/forms/field-select";
import type { FormGate } from "@/components/forms/use-form-gate";
import { NativeSelect } from "@/components/ui/native-select";
import { useI18n } from "@/i18n";
import type { MarketScope, MarketScopeMode } from "@/lib/market-scope";
import type { RefusalFamily } from "@/lib/refusal";

import { useCountryChoices } from "./use-country-choices";

const MODES = ["every", "only", "except"] as const satisfies readonly MarketScopeMode[];
const MODE_WORDS = {
  every: "admin.markets.every",
  only: "admin.markets.only",
  except: "admin.markets.except",
} as const;

/** The same countries kept where the new choice can hold them. */
function withMode(scope: MarketScope, mode: MarketScopeMode): MarketScope {
  if (mode === scope.mode) return scope;
  const codes = scope.mode === "every" ? [] : scope.codes;
  if (mode === "every") return { mode };
  return mode === "only" ? { mode, codes, also: [] } : { mode, codes };
}

/**
 * LWM part 2 — THE ONE CONTROL OF A SCOPE, for a category, a question, a category's link to it and
 * one answer: every country, only these (and who lists it below their own), or every one except
 * these. A choice between countries that names none is held by the form's gate.
 */
export function MarketScopeField({
  id,
  value,
  onChange,
  gate,
  family,
  label,
}: {
  id: string;
  value: MarketScope;
  onChange: (next: MarketScope) => void;
  gate?: FormGate;
  family: RefusalFamily;
  /** What is scoped, in the caller's words; "Countries" where the place says it. */
  label?: string;
}) {
  const { t } = useI18n();
  const choices = useCountryChoices();
  const list = { ...choices, family, multiple: true };
  return (
    <div className="min-w-0 space-y-3" data-testid={id}>
      <Field
        id={`${id}-mode`}
        label={label ?? t("admin.markets.label")}
        required={false}
        refusal={null}
        family={family}
      >
        {(control) => (
          <NativeSelect
            {...control}
            data-testid={`${id}-mode`}
            className="w-full"
            value={value.mode}
            onChange={(event) => {
              const mode = MODES.find((entry) => entry === event.target.value);
              if (mode !== undefined) onChange(withMode(value, mode));
            }}
          >
            {MODES.map((mode) => (
              <option key={mode} value={mode}>
                {t(MODE_WORDS[mode])}
              </option>
            ))}
          </NativeSelect>
        )}
      </Field>
      {value.mode === "every" ? null : (
        <FieldSelect
          {...list}
          key={value.mode}
          id={`${id}-codes`}
          field={`${id}-codes`}
          label={t("admin.markets.codes")}
          required
          gate={gate}
          refusal={gate?.marks.find((mark) => mark.field === `${id}-codes`) ?? null}
          value={value.codes}
          onChange={(codes) =>
            onChange(
              value.mode === "only"
                ? { ...value, codes, also: value.also.filter((code) => !codes.includes(code)) }
                : { ...value, codes },
            )
          }
        />
      )}
      {value.mode === "only" && value.codes.length > 0 ? (
        <FieldSelect
          {...list}
          id={`${id}-also`}
          field={`${id}-also`}
          label={t("admin.markets.also")}
          required={false}
          hint={
            <p className="min-w-0 break-words text-xs text-muted-foreground">
              {t("admin.markets.alsoHint")}
            </p>
          }
          refusal={null}
          options={choices.options.filter((option) => !value.codes.includes(option.value))}
          value={value.also}
          onChange={(also) => onChange({ ...value, also })}
        />
      ) : null}
    </div>
  );
}
