import { FilterRange } from "./filter-range";
import { FilterSelect } from "./filter-select";
import type { TableFilterWords, TablePriceFilter, TablePriceValue } from "./table-filters";

/**
 * L5A1, DEC-944 — a list filter's PRICE. The currency comes first and is a filter of its own: none
 * chosen is every currency, which hides nothing and is what the row starts from; one chosen keeps
 * the ads priced in it. The amounts are read in the chosen currency, whose code is their unit; while
 * none is chosen (L5N, INC-2030) they are read in the row's own `anyCurrency` and asked of every ad,
 * and a line under them says by which rate. When the list offers periods, the period's select
 * follows the amounts: under every currency once an amount stands, for a period alone asks nothing. One value each; the lists open in the panel's flow, one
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
    | "anyCurrency"
    | "anyNote"
    | "periods"
    | "periodName"
  >;
  words: TableFilterWords;
  openSelect: string | null;
  onOpenSelect: (id: string | null) => void;
  /** L5A2 (ruling 5) — each row's name shown whole, wrapped. */
  wrapNames?: boolean;
}) {
  const { id, value, onChange } = filter;
  const { currency } = value;
  const every = currency === "";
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
        // Another currency, or every currency, keeps the amounts typed.
        onChange={([next]) => onChange({ ...value, currency: next ?? "" })}
      />
      <div className="flex min-w-0 flex-col gap-1">
        <FilterRange
          id={id}
          testId={id}
          name={filter.name}
          wrapName={wrapNames}
          value={{ min: value.min, max: value.max }}
          onChange={(next) => onChange({ ...value, ...next })}
          unit={every ? filter.anyCurrency : currency}
        />
        {every ? (
          <p data-testid={`${id}-any`} className="min-w-0 text-xs text-muted-foreground">
            {filter.anyNote}
          </p>
        ) : null}
      </div>
      {filter.periods === undefined || (every && value.min === "" && value.max === "") ? null : (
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
