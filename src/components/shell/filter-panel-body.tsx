import { useEffect, useState } from "react";
import { Switch } from "@/components/ui/switch";
import { preloadSelectList } from "../select-list-loader";
import { FilterRow } from "./filter-row";
import { FilterSelect } from "./filter-select";
import { FilterText } from "./filter-text";
import { FilterDates } from "./filter-dates";
import { FilterRange } from "./filter-range";
import { FilterPrice } from "./filter-price";
import type { TableFilter, TableFilterWords } from "./table-filters";

/** Only the on-demand overlay imports the real row controls; words arrive from its facade. */
export function FilterPanelBody({
  filters,
  words,
  wrapNames = false,
}: {
  filters: readonly TableFilter[];
  words: TableFilterWords;
  /** L5A2 (ruling 5) — every row's name is shown whole, wrapped; the default cuts it to one line. */
  wrapNames?: boolean;
}) {
  const [openSelect, setOpenSelect] = useState<string | null>(null);
  // The panel's body arrives on demand; it fetches its selects' open list as it mounts, so a
  // filter's list never waits twice (register row 48).
  useEffect(() => {
    preloadSelectList();
  }, []);
  return (
    <div
      data-filter-rows=""
      className="flex min-w-0 flex-col gap-3"
      onClickCapture={(event) => {
        // Decision M: never move in-flow rows on pointer-down; close on the landed click.
        if (event.target instanceof Element && !event.target.closest("[data-filter-select]"))
          setOpenSelect(null);
      }}
    >
      {filters.map((filter) =>
        filter.kind === "select" ? (
          <FilterSelect
            key={filter.id}
            id={filter.id}
            testId={filter.id}
            rowLabel={filter.name}
            wrapName={wrapNames}
            open={openSelect === filter.id}
            onOpenChange={(open) => setOpenSelect(open ? filter.id : null)}
            options={filter.options}
            value={filter.value}
            onChange={filter.onChange}
            multiple={filter.multiple ?? false}
            max={filter.max ?? 20}
            placeholder={words.all}
            searchLabel={words.search}
            noneLabel={words.none}
            maxLabel={words.max}
            {...(filter.allLabel === undefined ? {} : { allLabel: filter.allLabel })}
          />
        ) : filter.kind === "dates" ? (
          <FilterDates
            key={filter.id}
            id={`${filter.id}-from`}
            testId={filter.id}
            from={filter.value.from}
            to={filter.value.to}
            onChange={filter.onChange}
            fromLabel={filter.fromLabel}
            toLabel={filter.toLabel}
            maxDate={filter.maxDate}
          />
        ) : filter.kind === "range" ? (
          <FilterRange
            key={filter.id}
            id={filter.id}
            testId={filter.id}
            name={filter.name}
            wrapName={wrapNames}
            value={filter.value}
            onChange={filter.onChange}
            unit={filter.unit}
            {...(filter.otherUnit === undefined ? {} : { otherUnit: filter.otherUnit })}
          />
        ) : filter.kind === "price" ? (
          <FilterPrice
            key={filter.id}
            filter={filter}
            words={words}
            wrapNames={wrapNames}
            openSelect={openSelect}
            onOpenSelect={setOpenSelect}
          />
        ) : filter.kind === "text" ? (
          <FilterRow key={filter.id} label={filter.name} htmlFor={filter.id} wrapName={wrapNames}>
            <FilterText
              id={filter.id}
              testId={filter.id}
              value={filter.value}
              onChange={filter.onChange}
              placeholder={filter.placeholder}
            />
          </FilterRow>
        ) : filter.kind === "switch" ? (
          <FilterRow key={filter.id} label={filter.name} htmlFor={filter.id} wrapName={wrapNames}>
            <Switch
              id={filter.id}
              data-testid={filter.id}
              checked={filter.value}
              onCheckedChange={filter.onChange}
            />
          </FilterRow>
        ) : // A kind no branch names draws no row; filter-kinds.test.ts fails on it by name.
        null,
      )}
    </div>
  );
}
