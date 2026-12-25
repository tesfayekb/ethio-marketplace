import { useId } from "react";

import { Field } from "@/components/forms/field";

/** One of the two answers: its word and the line that says who sees it. */
export type AudienceOption<T extends string> = Readonly<{
  value: T;
  label: string;
  /** The line under the word; a choice that needs none has none. */
  help?: string;
}>;

/**
 * lovable-lx2 part 1 (DEC-672) — WHO SEES IT: one choice of two, each with its line, for the
 * buyer's question (private message or public question) and the seller's answer (public or
 * private). The first option is the one chosen at first; the holder says which is chosen.
 * lovable-lx2 part 2b — and what a request to the staff is about: one choice of three, by word alone.
 */
export function AudienceChoice<T extends string>({
  legend,
  options,
  value,
  disabled,
  onChange,
  testid,
}: {
  legend: string;
  options: readonly AudienceOption<T>[];
  value: T;
  disabled: boolean;
  onChange: (value: T) => void;
  testid: string;
}) {
  const id = useId();
  return (
    <fieldset data-testid={testid} className="min-w-0 space-y-1">
      <legend className="text-sm font-medium text-foreground">{legend}</legend>
      {options.map((option) => (
        <Field
          key={option.value}
          id={`${id}-${option.value}`}
          field="audience"
          label={
            <span className="min-w-0 break-words">
              <span className="block font-medium">{option.label}</span>
              {option.help === undefined ? null : (
                <span className="block text-muted-foreground">{option.help}</span>
              )}
            </span>
          }
          required={true}
          marked={false}
          refusal={null}
          layout="choice"
        >
          {(field) => (
            <input
              type="radio"
              {...field}
              name={`${id}-audience`}
              value={option.value}
              className="mt-0.5 size-5 shrink-0 accent-primary"
              data-testid={`${testid}-${option.value}`}
              checked={value === option.value}
              disabled={disabled}
              onChange={() => onChange(option.value)}
            />
          )}
        </Field>
      ))}
    </fieldset>
  );
}

export default AudienceChoice;
