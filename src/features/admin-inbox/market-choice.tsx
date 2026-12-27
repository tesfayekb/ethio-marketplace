import { Field } from "@/components/forms/field";
import { Checkbox } from "@/components/ui/checkbox";
import { useI18n } from "@/i18n";
import { formatCountryName } from "@/lib/reader-locale";

/**
 * lovable-lx6 (item 4) — WHERE A TOPIC OR AN ANSWER IS SHOWN: "Every market" (no market named, the
 * doors' empty list) or a choice of the site's markets. A market the stored row names and the
 * list no longer holds stays in the choice by its code, so a save never drops it. Unticking
 * "Every market" keeps what was chosen before; with none chosen the row still stands for every
 * market, which the tick says.
 */
export function MarketChoice({
  id,
  testid,
  markets,
  value,
  disabled,
  onChange,
}: {
  id: string;
  testid: string;
  /** The site's markets, by code, in the site's order. */
  markets: readonly string[];
  /** The chosen markets; none is every market. */
  value: readonly string[];
  disabled: boolean;
  onChange: (next: string[]) => void;
}) {
  const { t, language } = useI18n();
  const every = value.length === 0;
  const listed = [...markets, ...value.filter((code) => !markets.includes(code))];
  return (
    <fieldset
      data-testid={testid}
      aria-label={t("admin.inbox.answers.col.markets")}
      className="min-w-0 space-y-2"
    >
      <legend className="text-sm font-medium text-foreground">
        {t("admin.inbox.answers.col.markets")}
      </legend>
      <Field
        id={`${id}-every`}
        field="everyMarket"
        label={t("admin.inbox.topics.everyMarket")}
        required={false}
        layout="choice"
        refusal={null}
      >
        {(control) => (
          <Checkbox
            {...control}
            data-testid={`${testid}-every`}
            checked={every}
            disabled={disabled || every}
            onCheckedChange={(checked) => {
              if (checked === true) onChange([]);
            }}
          />
        )}
      </Field>
      {listed.map((code) => (
        <Field
          key={code}
          id={`${id}-${code}`}
          field={`market-${code}`}
          label={formatCountryName(code, language)}
          required={false}
          layout="choice"
          refusal={null}
        >
          {(control) => (
            <Checkbox
              {...control}
              data-testid={`${testid}-${code}`}
              checked={value.includes(code)}
              disabled={disabled}
              onCheckedChange={(checked) =>
                onChange(
                  checked === true
                    ? listed.filter((one) => one === code || value.includes(one))
                    : value.filter((one) => one !== code),
                )
              }
            />
          )}
        </Field>
      ))}
    </fieldset>
  );
}

export default MarketChoice;
