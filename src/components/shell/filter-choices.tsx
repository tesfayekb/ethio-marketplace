import type { FieldControl } from "@/components/forms/field";
import { Button } from "@/components/ui/button";
import { RadioChip, RadioGroup } from "@/components/ui/radio-group";
import { Check } from "lucide-react";
import { useId } from "react";

import { cn } from "@/lib/utils";

/**
 * Bundle 11 V2 (D132, INC-543) — ONE FILTER, ONE TAP. A filter inside the
 * Filters panel is a row of pills, one per choice, the chosen one filled with a
 * tick: no dropdown inside a panel, so nothing has to open over something that
 * is already open (a phone could not open the native list inside the panel,
 * INC-543). Choosing a pill applies it at once.
 *
 * Testids: the group `testid`; each pill `${testid}-${value}`, and the empty
 * value ("all") `${testid}-all`. `aria-pressed` carries the choice.
 *
 * L4 Part B — AN ANSWER IN A FIELD. Given its Field's `control`, the row is a radio group (one
 * answer, WAI-ARIA 1.2 radiogroup) and each pill a radio (`aria-checked`): the group takes the
 * Field's `aria-required`, `aria-invalid` and `aria-describedby`, which a plain group does not.
 */
export interface FilterChoice {
  value: string;
  label: string;
}

export function FilterChoices({
  testid,
  label,
  value,
  options,
  onChange,
  control,
}: {
  /** The Field's control: the choices are then one answer, a radio group. */
  control?: FieldControl;
  testid: string;
  label: string;
  value: string;
  options: FilterChoice[];
  onChange: (value: string) => void;
}) {
  const labelId = useId();
  const pillClass = (chosen: boolean) =>
    cn(
      "inline-flex h-11 md:pointer-fine:h-10 min-w-0 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
      chosen
        ? "border-primary bg-primary font-semibold text-primary-foreground shadow-tile-on"
        : "border-input bg-card font-medium text-foreground shadow-xs hover:bg-accent",
    );
  const pillTestId = (option: FilterChoice) =>
    `${testid}-${option.value === "" ? "all" : option.value}`;
  const pillBody = (option: FilterChoice, chosen: boolean) => (
    <>
      {chosen ? <Check aria-hidden="true" className="size-4 shrink-0" /> : null}
      <span className="min-w-0 truncate">{option.label}</span>
    </>
  );
  if (control !== undefined) {
    return (
      <div className="flex min-w-0 flex-col gap-2">
        <span id={labelId} className="text-sm font-semibold text-foreground">
          {label}
        </span>
        <RadioGroup
          {...control}
          aria-labelledby={labelId}
          data-testid={testid}
          value={value}
          onValueChange={onChange}
          className="flex min-w-0 flex-wrap gap-2"
        >
          {options.map((option) => {
            const chosen = option.value === value;
            return (
              <RadioChip
                key={option.value === "" ? "all" : option.value}
                value={option.value}
                data-testid={pillTestId(option)}
                className={pillClass(chosen)}
              >
                {pillBody(option, chosen)}
              </RadioChip>
            );
          })}
        </RadioGroup>
      </div>
    );
  }
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <span id={labelId} className="text-sm font-semibold text-foreground">
        {label}
      </span>
      <div
        role="group"
        aria-labelledby={labelId}
        data-testid={testid}
        className="flex min-w-0 flex-wrap gap-2"
      >
        {options.map((option) => {
          const chosen = option.value === value;
          return (
            <Button
              bare
              key={option.value === "" ? "all" : option.value}
              type="button"
              aria-pressed={chosen}
              data-testid={pillTestId(option)}
              onClick={() => onChange(option.value)}
              className={pillClass(chosen)}
            >
              {pillBody(option, chosen)}
            </Button>
          );
        })}
      </div>
    </div>
  );
}

export default FilterChoices;
