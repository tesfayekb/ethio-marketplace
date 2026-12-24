import { FilterRange } from "./filter-range";
import { FilterSelect } from "./filter-select";
import {
  priceCurrency,
  type TableFilterWords,
  type TablePriceFilter,
  type TablePriceValue,
} from "./table-filters";

/**
 * L5A1 — a list filter's PRICE: the range row with the chosen currency as its unit, the currency's
 * select (the options are data; the first is the default) and, when the list offers periods, the
 * period's select. One value each; the lists open in the panel's flow, one at a time, as every
 * filter row's does (`openSelect` is the panel body's).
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
    "id" | "name" | "value" | "onChange" | "currencies" | "currencyName" | "periods" | "periodName"
  >;
  words: TableFilterWords;
  openSelect: string | null;
  onOpenSelect: (id: string | null) => void;
  /** L5A2 (ruling 5) — each row's name shown whole, wrapped. */
  wrapNames?: boolean;
}) {
  const { id, value, onChange } = filter;
  const currency = priceCurrency(filter);
  const currencyId = `${id}-currency`;
  const periodId = `${id}-period`;
  const withPeriod = (period: string | undefined): TablePriceValue => ({
    min: value.min,
    max: value.max,
    currency,
    ...(period === undefined ? {} : { period }),
  });
  const list = { placeholder: words.all, searchLabel: words.search, noneLabel: words.none };
  return (
    <div data-filter-price={id} className="flex min-w-0 flex-col gap-3">
      <FilterRange
        id={id}
        testId={id}
        name={filter.name}
        wrapName={wrapNames}
        value={{ min: value.min, max: value.max }}
        onChange={(next) => onChange({ ...value, ...next, currency })}
        unit={filter.currencies.find((option) => option.value === currency)?.label ?? currency}
      />
      <FilterSelect
        {...list}
        id={currencyId}
        testId={currencyId}
        rowLabel={filter.currencyName}
        wrapName={wrapNames}
        open={openSelect === currencyId}
        onOpenChange={(open) => onOpenSelect(open ? currencyId : null)}
        options={filter.currencies}
        value={currency === "" ? [] : [currency]}
        // The list's "All" is no currency: the row goes back to the first one, the default.
        onChange={(next) =>
          onChange({ ...value, currency: next[0] ?? filter.currencies[0]?.value ?? currency })
        }
        multiple={false}
      />
      {filter.periods === undefined ? null : (
        <FilterSelect
          {...list}
          id={periodId}
          testId={periodId}
          rowLabel={filter.periodName ?? ""}
          wrapName={wrapNames}
          open={openSelect === periodId}
          onOpenChange={(open) => onOpenSelect(open ? periodId : null)}
          options={filter.periods}
          value={value.period === undefined ? [] : [value.period]}
          onChange={(next) => onChange(withPeriod(next[0]))}
          multiple={false}
        />
      )}
    </div>
  );
}
