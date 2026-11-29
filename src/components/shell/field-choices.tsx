import type { FieldControl } from "@/components/forms/field";
import { RadioChip, RadioGroup } from "@/components/ui/radio-group";
import { Check } from "lucide-react";
import { useId } from "react";

import { choicePillClass, choicePillTestId, type FilterChoice } from "./choice-pill";

/** One Field answer: radio roles, checked states and arrow keys belong to the primitive. */
export function FieldChoices({
  control,
  testid,
  label,
  value,
  options,
  onChange,
}: {
  control: FieldControl;
  testid: string;
  label: string;
  value: string;
  options: FilterChoice[];
  onChange: (value: string) => void;
}) {
  const labelId = useId();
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
              data-testid={choicePillTestId(testid, option.value)}
              className={choicePillClass(chosen)}
            >
              {chosen ? <Check aria-hidden="true" className="size-4 shrink-0" /> : null}
              <span className="min-w-0 truncate">{option.label}</span>
            </RadioChip>
          );
        })}
      </RadioGroup>
    </div>
  );
}
