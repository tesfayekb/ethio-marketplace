import { useId } from "react";

import { FilterRange } from "./filter-range";
import { FilterRow } from "./filter-row";
import { FilterSelect } from "./filter-select";
import {
  EMPTY_PRICE,
  type TableFilterWords,
  type TablePriceFilter,
  type TablePriceValue,
} from "./table-filters";

/**
 * L5A1, DEC-944 — a list filter's PRICE. The currency comes first and is a filter of its own: none
 * chosen is every currency, which hides nothing and is what the row starts from; one chosen keeps
 * the ads priced in it. The amounts are read in the chosen currency, so until one is chosen a line
 * stands in their place; the chosen currency's code is their unit. When the list offers periods,
 * the period's select follows the amounts. One value each; the lists open in the panel's flow, one
 * at a time, as every filter row's does (`openSelect` is the panel body's).
 */
export function FilterPrice({
  filter,
  words,
  openSelect,
  onOpenSelect,
  wrapNames = false,
}: {
  filter: Pick<
    TablePriceFilter,
    | "id"
    | "name"
    | "value"
    | "onChange"
    | "currencies"
    | "currencyName"
    | "allCurrencies"
    | "chooseCurrency"
    | "periods"
    | "periodName"
  >;
  words: TableFilterWords;
  openSelect: string | null;
  onOpenSelect: (id: string | null) => void;
  /** L5A2 (ruling 5) — each row's name shown whole, wrapped. */
  wrapNames?: boolean;
}) {
  const labelId = useId();
  const { id, value, onChange } = filter;
  const { currency } = value;
  const currencyId = `${id}-currency`;
  const periodId = `${id}-period`;
  const withPeriod = (period: string | undefined): TablePriceValue => ({
    min: value.min,
    max: value.max,
    currency,
    ...(period === undefined ? {} : { period }),
  });
  const list = { searchLabel: words.search, noneLabel: words.none, multiple: false };
  return (
    <div data-filter-price={id} className="flex min-w-0 flex-col gap-3">
      <FilterSelect
        {...list}
        placeholder={filter.allCurrencies}
        id={currencyId}
        testId={currencyId}
        rowLabel={filter.currencyName}
        wrapName={wrapNames}
        open={openSelect === currencyId}
        onOpenChange={(open) => onOpenSelect(open ? currencyId : null)}
        options={filter.currencies}
        value={currency === "" ? [] : [currency]}
        // Another currency keeps the amounts typed; every currency asks for no amount.
        onChange={([next]) =>
          onChange(next === undefined ? EMPTY_PRICE : { ...value, currency: next })
        }
      />
      {currency === "" ? (
        <FilterRow label={filter.name} labelId={labelId} wrapName={wrapNames}>
          <div role="group" aria-labelledby={labelId}>
            <p data-testid={`${id}-choose`} className="min-w-0 text-sm text-muted-foreground">
              {filter.chooseCurrency}
            </p>
          </div>
        </FilterRow>
      ) : (
        <FilterRange
          id={id}
          testId={id}
          name={filter.name}
          wrapName={wrapNames}
          value={{ min: value.min, max: value.max }}
          onChange={(next) => onChange({ ...value, ...next })}
          unit={currency}
        />
      )}
      {filter.periods === undefined || currency === "" ? null : (
        <FilterSelect
          {...list}
          placeholder={words.all}
          id={periodId}
          testId={periodId}
          rowLabel={filter.periodName ?? ""}
          wrapName={wrapNames}
          open={openSelect === periodId}
          onOpenChange={(open) => onOpenSelect(open ? periodId : null)}
          options={filter.periods}
          value={value.period === undefined ? [] : [value.period]}
          onChange={(next) => onChange(withPeriod(next[0]))}
        />
      )}
    </div>
  );
}
