import { Fragment, useId, useState } from "react";

import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useI18n } from "@/i18n";
import { formatNumber } from "@/lib/format";
import { numberOf, parseNumber } from "@/lib/parse-input";

import { FilterRow } from "./filter-row";
import { readRange, type TableRangeUnit, type TableRangeValue } from "./table-filters";

/** A converted number as box text: at most six decimals, never an exponent's tail of noise. */
function boxText(value: number): string {
  return Number.isFinite(value) ? String(Number(value.toFixed(6))) : "";
}
function convert(text: string, by: (value: number) => number): string {
  const value = numberOf(parseNumber(text, { min: 0 }));
  // A text that is no number travels as typed, so the row and the filter both say so.
  return value === null ? text : boxText(by(value));
}
const same = (a: TableRangeValue, b: TableRangeValue) => a.min === b.min && a.max === b.max;

/**
 * L5A1 — a list filter's NUMBER RANGE: a lowest and a highest box in one FilterRow with the unit's
 * short name. Either box alone is a range. A text that is no number, or a lowest above the
 * highest, is said in one line under the row, and the filter reads as not valid
 * (`tableFiltersValid`), so a panel's Show waits. With `otherUnit` a switch changes the unit typed
 * and a hint gives the value in the stored unit; the value handed on is always the stored unit's.
 * The boxes are filter boxes (DEC-338): never in a Field.
 */
export function FilterRange({
  id,
  testId,
  name,
  value,
  onChange,
  unit,
  otherUnit,
  wrapName = false,
}: {
  id: string;
  testId: string;
  name: string;
  value: TableRangeValue;
  onChange: (next: TableRangeValue) => void;
  unit: string;
  otherUnit?: TableRangeUnit;
  /** L5A2 (ruling 5) — the rows' names shown whole, wrapped. */
  wrapName?: boolean;
}) {
  const { t, tv, language } = useI18n();
  const labelId = useId();
  const faultId = useId();
  const [other, setOther] = useState(false);
  // What was typed in the other unit, with the stored value it gave: the boxes keep the typed text
  // while the value is still the one they gave, and follow the value when anything else moves it.
  const [typed, setTyped] = useState<{ text: TableRangeValue; gave: TableRangeValue } | null>(null);
  const typing = other && otherUnit !== undefined;
  const shown: TableRangeValue = !typing
    ? value
    : typed !== null && same(typed.gave, value)
      ? typed.text
      : {
          min: convert(value.min, otherUnit.fromStored),
          max: convert(value.max, otherUnit.fromStored),
        };
  const read = readRange(value);
  const fault =
    read.fault === "order"
      ? t("find.range.order")
      : read.fault === "notNumber"
        ? t("find.range.notNumber")
        : null;
  const change = (side: "min" | "max", text: string) => {
    const next = { ...shown, [side]: text };
    if (!typing) {
      onChange(next);
      return;
    }
    const gave = {
      min: convert(next.min, otherUnit.toStored),
      max: convert(next.max, otherUnit.toStored),
    };
    setTyped({ text: next, gave });
    onChange(gave);
  };
  const stored =
    typing && read.fault === "none"
      ? [read.min, read.max]
          .filter((side): side is number => side !== undefined)
          .map((side) => formatNumber(side, language))
          .join("–")
      : "";
  const unitShown = typing ? otherUnit.label : unit;
  return (
    <div data-filter-range={id} data-testid={testId} className="flex min-w-0 flex-col gap-1">
      <FilterRow label={name} labelId={labelId} wrapName={wrapName}>
        <div role="group" aria-labelledby={labelId} className="flex min-w-0 items-center gap-2">
          {(["min", "max"] as const).map((side) => (
            <Fragment key={side}>
              {side === "max" ? (
                <span aria-hidden="true" className="shrink-0 text-muted-foreground">
                  –
                </span>
              ) : null}
              <Input
                id={`${id}-${side}`}
                data-testid={`${testId}-${side}`}
                type="text"
                inputMode="decimal"
                autoComplete="off"
                className="min-h-11 min-w-0 flex-1 md:pointer-fine:min-h-9"
                aria-label={
                  side === "min"
                    ? tv("find.range.minOf", { name })
                    : tv("find.range.maxOf", { name })
                }
                aria-invalid={fault === null ? undefined : true}
                aria-describedby={fault === null ? undefined : faultId}
                placeholder={side === "min" ? t("find.range.min") : t("find.range.max")}
                value={shown[side]}
                onChange={(event) => change(side, event.target.value)}
              />
            </Fragment>
          ))}
          {unitShown === "" ? null : (
            <span data-testid={`${testId}-unit`} className="shrink-0 text-sm text-muted-foreground">
              {unitShown}
            </span>
          )}
        </div>
      </FilterRow>
      {otherUnit === undefined ? null : (
        <FilterRow
          label={tv("find.range.typeIn", { unit: otherUnit.label })}
          htmlFor={`${id}-other`}
          wrapName={wrapName}
        >
          <Switch
            id={`${id}-other`}
            data-testid={`${testId}-other`}
            checked={other}
            onCheckedChange={(next) => {
              setTyped(null);
              setOther(next);
            }}
          />
        </FilterRow>
      )}
      {stored === "" ? null : (
        <p data-testid={`${testId}-stored`} className="text-sm text-muted-foreground">
          {tv("find.range.stored", { value: stored, unit }).trim()}
        </p>
      )}
      {fault === null ? null : (
        <p id={faultId} data-testid={`${testId}-fault`} className="text-sm text-destructive">
          {fault}
        </p>
      )}
    </div>
  );
}
